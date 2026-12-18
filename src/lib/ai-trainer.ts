import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { deleteMedia } from "@/lib/cloudinary";
import {
  DEFAULT_AI_CHAT_SETTINGS,
  type AiChatSettings,
  type AiProviderType,
  type AiTrainingDocItem,
} from "@/lib/ai-chat-defaults";

export * from "@/lib/ai-chat-defaults";

export interface StoredAiSettingsDoc {
  _id: string;
  enabled: boolean;
  pauseWhenAdminReplies: boolean;
  assistantName: string;
  provider: AiProviderType;
  model: string;
  apiKey: string;
  includeWebsiteData: boolean;
  toneInstructions: string;
  customInstructions: string;
  updatedAt: string;
}

export interface StoredAiTrainingDoc {
  _id?: ObjectId;
  title: string;
  fileName: string;
  sourceType: "pdf" | "docx" | "doc" | "txt" | "note";
  mimeType: string;
  sizeBytes: number;
  cloudinaryUrl?: string;
  cloudinaryPublicId?: string;
  extractedText: string;
  chunks: string[];
  charCount: number;
  chunkCount: number;
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

function cleanStr(val: unknown, fallback: string, maxLen: number): string {
  const s = String(val ?? "")
    .replace(/\u0000/g, "")
    .trim()
    .slice(0, maxLen);
  return s || fallback;
}

function maskKey(key: string): string {
  const k = key.trim();
  if (!k) return "";
  if (k.length <= 8) return "••••••••";
  return `${k.slice(0, 4)}••••••••${k.slice(-4)}`;
}

export function detectEnvAiProvider(): "gemini" | "groq" | "openai" | null {
  if (process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY) return "gemini";
  if (process.env.GROQ_API_KEY) return "groq";
  if (process.env.OPENAI_API_KEY) return "openai";
  return null;
}

export function normalizeExtractedText(raw: string): string {
  return raw
    .replace(/\u0000/g, "")
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

export function chunkKnowledgeText(
  text: string,
  chunkSize = 900,
  overlap = 140
): string[] {
  const normalized = normalizeExtractedText(text);
  if (!normalized) return [];
  if (normalized.length <= chunkSize) return [normalized];

  const paragraphs = normalized.split(/\n{2,}/);
  const chunks: string[] = [];
  let current = "";

  for (const para of paragraphs) {
    const p = para.trim();
    if (!p) continue;
    if ((current + "\n\n" + p).trim().length <= chunkSize) {
      current = current ? `${current}\n\n${p}` : p;
    } else {
      if (current) chunks.push(current);
      if (p.length <= chunkSize) {
        const tail = current ? current.slice(-overlap).trim() : "";
        current = tail && tail.length + p.length + 2 <= chunkSize ? `${tail}\n${p}` : p;
      } else {
        // Hard split oversized paragraph
        let offset = 0;
        while (offset < p.length) {
          chunks.push(p.slice(offset, offset + chunkSize).trim());
          offset += Math.max(200, chunkSize - overlap);
        }
        current = "";
      }
    }
  }
  if (current) chunks.push(current);

  return chunks.slice(0, 220);
}

function extractLegacyDocText(buffer: Buffer): string {
  // Best-effort readable text extraction for legacy binary .doc files (UTF-16LE + Latin1 runs)
  const utf16 = buffer.toString("utf16le");
  const utf16Runs = utf16.match(/[A-Za-z0-9$.,:;!?'"()\-/&@#%+\s]{18,}/g) || [];
  const latin1 = buffer.toString("latin1");
  const latinRuns = latin1.match(/[A-Za-z0-9$.,:;!?'"()\-/&@#%+\s]{24,}/g) || [];
  const combined = (utf16Runs.length > latinRuns.length ? utf16Runs : latinRuns)
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter((s) => /[a-zA-Z]{3,}/.test(s) && !/^Root Entry|WordDocument|SummaryInformation/i.test(s));
  return normalizeExtractedText(combined.join("\n\n"));
}

export async function extractTextFromUploadedFile(
  buffer: Buffer,
  fileName: string,
  mimeType = ""
): Promise<{
  text: string;
  sourceType: "pdf" | "docx" | "doc" | "txt";
}> {
  const lower = fileName.toLowerCase();
  const mime = mimeType.toLowerCase();

  if (lower.endsWith(".pdf") || mime === "application/pdf") {
    const { extractText } = await import("unpdf");
    const result = await extractText(new Uint8Array(buffer), {
      mergePages: true,
    });
    const rawText = Array.isArray(result.text)
      ? result.text.join("\n\n")
      : String(result.text || "");
    return {
      text: normalizeExtractedText(rawText),
      sourceType: "pdf",
    };
  }

  if (
    lower.endsWith(".docx") ||
    mime.includes("officedocument.wordprocessingml")
  ) {
    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ buffer });
    return {
      text: normalizeExtractedText(result.value || ""),
      sourceType: "docx",
    };
  }

  if (lower.endsWith(".doc") || mime === "application/msword") {
    return {
      text: extractLegacyDocText(buffer),
      sourceType: "doc",
    };
  }

  // Plain text, Markdown, CSV, JSON
  return {
    text: normalizeExtractedText(buffer.toString("utf8")),
    sourceType: "txt",
  };
}

export async function getRawAiChatSettings(): Promise<StoredAiSettingsDoc> {
  if (!process.env.MONGODB_URI) {
    return {
      _id: "main",
      enabled: DEFAULT_AI_CHAT_SETTINGS.enabled,
      pauseWhenAdminReplies: DEFAULT_AI_CHAT_SETTINGS.pauseWhenAdminReplies,
      assistantName: DEFAULT_AI_CHAT_SETTINGS.assistantName,
      provider: DEFAULT_AI_CHAT_SETTINGS.provider,
      model: DEFAULT_AI_CHAT_SETTINGS.model,
      apiKey: "",
      includeWebsiteData: DEFAULT_AI_CHAT_SETTINGS.includeWebsiteData,
      toneInstructions: DEFAULT_AI_CHAT_SETTINGS.toneInstructions,
      customInstructions: DEFAULT_AI_CHAT_SETTINGS.customInstructions,
      updatedAt: new Date().toISOString(),
    };
  }

  const db = await getDb();
  const col = db.collection<StoredAiSettingsDoc>("ai_settings");
  const existing = await col.findOne({ _id: "main" });
  if (!existing) {
    const seeded: StoredAiSettingsDoc = {
      _id: "main",
      enabled: DEFAULT_AI_CHAT_SETTINGS.enabled,
      pauseWhenAdminReplies: DEFAULT_AI_CHAT_SETTINGS.pauseWhenAdminReplies,
      assistantName: DEFAULT_AI_CHAT_SETTINGS.assistantName,
      provider: DEFAULT_AI_CHAT_SETTINGS.provider,
      model: DEFAULT_AI_CHAT_SETTINGS.model,
      apiKey: "",
      includeWebsiteData: DEFAULT_AI_CHAT_SETTINGS.includeWebsiteData,
      toneInstructions: DEFAULT_AI_CHAT_SETTINGS.toneInstructions,
      customInstructions: DEFAULT_AI_CHAT_SETTINGS.customInstructions,
      updatedAt: new Date().toISOString(),
    };
    await col.updateOne({ _id: "main" }, { $setOnInsert: seeded }, { upsert: true });
    return seeded;
  }

  return {
    _id: "main",
    enabled: typeof existing.enabled === "boolean" ? existing.enabled : true,
    pauseWhenAdminReplies:
      typeof existing.pauseWhenAdminReplies === "boolean"
        ? existing.pauseWhenAdminReplies
        : true,
    assistantName: cleanStr(
      existing.assistantName,
      DEFAULT_AI_CHAT_SETTINGS.assistantName,
      60
    ),
    provider: (["auto", "gemini", "groq", "openai", "builtin"].includes(
      existing.provider
    )
      ? existing.provider
      : "auto") as AiProviderType,
    model: cleanStr(existing.model, DEFAULT_AI_CHAT_SETTINGS.model, 80),
    apiKey: String(existing.apiKey || "").trim(),
    includeWebsiteData:
      typeof existing.includeWebsiteData === "boolean"
        ? existing.includeWebsiteData
        : true,
    toneInstructions: cleanStr(
      existing.toneInstructions,
      DEFAULT_AI_CHAT_SETTINGS.toneInstructions,
      3000
    ),
    customInstructions: String(existing.customInstructions || "")
      .replace(/\u0000/g, "")
      .trim()
      .slice(0, 12000),
    updatedAt: existing.updatedAt || new Date().toISOString(),
  };
}

export function toPublicAdminAiSettings(raw: StoredAiSettingsDoc): AiChatSettings {
  return {
    enabled: raw.enabled,
    pauseWhenAdminReplies: raw.pauseWhenAdminReplies,
    assistantName: raw.assistantName,
    provider: raw.provider,
    model: raw.model,
    hasApiKey: Boolean(raw.apiKey),
    apiKeyMasked: maskKey(raw.apiKey),
    envProviderDetected: detectEnvAiProvider(),
    includeWebsiteData: raw.includeWebsiteData,
    toneInstructions: raw.toneInstructions,
    customInstructions: raw.customInstructions,
    updatedAt: raw.updatedAt,
  };
}

export async function saveAiChatSettings(input: {
  enabled?: boolean;
  pauseWhenAdminReplies?: boolean;
  assistantName?: string;
  provider?: AiProviderType;
  model?: string;
  apiKey?: string;
  clearApiKey?: boolean;
  includeWebsiteData?: boolean;
  toneInstructions?: string;
  customInstructions?: string;
}): Promise<AiChatSettings> {
  const current = await getRawAiChatSettings();
  const nextApiKey = input.clearApiKey
    ? ""
    : typeof input.apiKey === "string" && input.apiKey.trim().length > 0
    ? input.apiKey.trim().slice(0, 300)
    : current.apiKey;

  const updated: StoredAiSettingsDoc = {
    _id: "main",
    enabled: typeof input.enabled === "boolean" ? input.enabled : current.enabled,
    pauseWhenAdminReplies:
      typeof input.pauseWhenAdminReplies === "boolean"
        ? input.pauseWhenAdminReplies
        : current.pauseWhenAdminReplies,
    assistantName: cleanStr(
      input.assistantName ?? current.assistantName,
      DEFAULT_AI_CHAT_SETTINGS.assistantName,
      60
    ),
    provider:
      input.provider &&
      ["auto", "gemini", "groq", "openai", "builtin"].includes(input.provider)
        ? input.provider
        : current.provider,
    model: cleanStr(input.model ?? current.model, current.model, 80),
    apiKey: nextApiKey,
    includeWebsiteData:
      typeof input.includeWebsiteData === "boolean"
        ? input.includeWebsiteData
        : current.includeWebsiteData,
    toneInstructions: cleanStr(
      input.toneInstructions ?? current.toneInstructions,
      DEFAULT_AI_CHAT_SETTINGS.toneInstructions,
      3000
    ),
    customInstructions:
      input.customInstructions !== undefined
        ? String(input.customInstructions).replace(/\u0000/g, "").trim().slice(0, 12000)
        : current.customInstructions,
    updatedAt: new Date().toISOString(),
  };

  const db = await getDb();
  await db
    .collection<StoredAiSettingsDoc>("ai_settings")
    .updateOne({ _id: "main" }, { $set: updated }, { upsert: true });

  return toPublicAdminAiSettings(updated);
}

export async function listAiTrainingDocs(): Promise<AiTrainingDocItem[]> {
  if (!process.env.MONGODB_URI) return [];
  const db = await getDb();
  const docs = await db
    .collection<StoredAiTrainingDoc>("ai_training_docs")
    .find({})
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray();

  return docs.map((d) => ({
    _id: String(d._id),
    title: d.title,
    fileName: d.fileName,
    sourceType: d.sourceType,
    sizeBytes: d.sizeBytes || 0,
    cloudinaryUrl: d.cloudinaryUrl || "",
    charCount: d.charCount || d.extractedText?.length || 0,
    chunkCount: d.chunkCount || d.chunks?.length || 0,
    previewText: (d.extractedText || "").slice(0, 420),
    enabled: d.enabled !== false,
    createdAt: d.createdAt ? new Date(d.createdAt).toISOString() : new Date().toISOString(),
  }));
}

export async function getActiveAiTrainingDocs(): Promise<StoredAiTrainingDoc[]> {
  if (!process.env.MONGODB_URI) return [];
  const db = await getDb();
  return db
    .collection<StoredAiTrainingDoc>("ai_training_docs")
    .find({ enabled: { $ne: false } })
    .sort({ createdAt: -1 })
    .limit(60)
    .toArray();
}

export async function createAiTrainingDoc(doc: {
  title: string;
  fileName: string;
  sourceType: "pdf" | "docx" | "doc" | "txt" | "note";
  mimeType: string;
  sizeBytes: number;
  cloudinaryUrl?: string;
  cloudinaryPublicId?: string;
  extractedText: string;
}): Promise<AiTrainingDocItem> {
  const normalized = normalizeExtractedText(doc.extractedText).slice(0, 250000);
  const chunks = chunkKnowledgeText(normalized);
  const now = new Date();
  const record: StoredAiTrainingDoc = {
    title: cleanStr(doc.title, doc.fileName, 160),
    fileName: cleanStr(doc.fileName, "training-note.txt", 180),
    sourceType: doc.sourceType,
    mimeType: doc.mimeType || "text/plain",
    sizeBytes: doc.sizeBytes || Buffer.byteLength(normalized, "utf8"),
    cloudinaryUrl: doc.cloudinaryUrl || "",
    cloudinaryPublicId: doc.cloudinaryPublicId || "",
    extractedText: normalized,
    chunks,
    charCount: normalized.length,
    chunkCount: chunks.length,
    enabled: true,
    createdAt: now,
    updatedAt: now,
  };

  const db = await getDb();
  const res = await db
    .collection<StoredAiTrainingDoc>("ai_training_docs")
    .insertOne(record);

  return {
    _id: String(res.insertedId),
    title: record.title,
    fileName: record.fileName,
    sourceType: record.sourceType,
    sizeBytes: record.sizeBytes,
    cloudinaryUrl: record.cloudinaryUrl,
    charCount: record.charCount,
    chunkCount: record.chunkCount,
    previewText: record.extractedText.slice(0, 420),
    enabled: true,
    createdAt: now.toISOString(),
  };
}

export async function toggleAiTrainingDoc(
  id: string,
  enabled: boolean
): Promise<boolean> {
  if (!ObjectId.isValid(id)) return false;
  const db = await getDb();
  const res = await db
    .collection<StoredAiTrainingDoc>("ai_training_docs")
    .updateOne(
      { _id: new ObjectId(id) },
      { $set: { enabled, updatedAt: new Date() } }
    );
  return res.matchedCount > 0;
}

export async function deleteAiTrainingDoc(id: string): Promise<boolean> {
  if (!ObjectId.isValid(id)) return false;
  const db = await getDb();
  const col = db.collection<StoredAiTrainingDoc>("ai_training_docs");
  const existing = await col.findOne({ _id: new ObjectId(id) });
  if (!existing) return false;

  if (existing.cloudinaryPublicId) {
    try {
      await deleteMedia(existing.cloudinaryPublicId, "raw");
    } catch {
      // Non-fatal if Cloudinary asset was already deleted
    }
  }

  await col.deleteOne({ _id: new ObjectId(id) });
  return true;
}
