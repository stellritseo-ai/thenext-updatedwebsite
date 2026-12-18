import { NextRequest, NextResponse } from "next/server";
import { getAdminSessionFromCookies } from "@/lib/auth";
import { uploadMediaBuffer } from "@/lib/cloudinary";
import { getCmsContent } from "@/lib/cms";
import { getBookingModalConfig } from "@/lib/booking-catalog";
import { countBookingTotals } from "@/lib/booking-catalog-defaults";
import {
  createAiTrainingDoc,
  deleteAiTrainingDoc,
  extractTextFromUploadedFile,
  getRawAiChatSettings,
  listAiTrainingDocs,
  saveAiChatSettings,
  toggleAiTrainingDoc,
  toPublicAdminAiSettings,
} from "@/lib/ai-trainer";
import { generateAiChatReply, type AiTurnMessage } from "@/lib/ai-engine";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_TRAINING_FILE_BYTES = 15 * 1024 * 1024; // 15 MB
const ALLOWED_EXT_RE = /\.(pdf|docx|doc|txt|md|csv|json)$/i;

// GET /api/admin/ai-train/ -> settings + all uploaded training docs + website catalog stats
export async function GET() {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const [rawSettings, docs, cms, bookingCfg] = await Promise.all([
      getRawAiChatSettings(),
      listAiTrainingDocs(),
      getCmsContent(),
      getBookingModalConfig(),
    ]);

    const totals = countBookingTotals(bookingCfg.categories);
    return NextResponse.json({
      ok: true,
      settings: toPublicAdminAiSettings(rawSettings),
      docs,
      websiteStats: {
        servicesCount: totals.services,
        categoriesCount: totals.categories,
        faqsCount: cms.faqs?.items?.length || 0,
      },
    });
  } catch (err) {
    console.error("[GET /api/admin/ai-train] Error:", err);
    return NextResponse.json(
      { ok: false, message: "Could not load AI training data." },
      { status: 500 }
    );
  }
}

// POST /api/admin/ai-train/ -> upload PDF/DOCX/DOC/TXT OR save settings / add note / test AI
export async function POST(request: NextRequest) {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const contentType = request.headers.get("content-type") || "";

    // A. Multipart File Upload (PDF / DOCX / DOC / TXT)
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");
      const customTitle = String(formData.get("title") || "").trim();

      if (!(file instanceof File) || file.size === 0) {
        return NextResponse.json(
          { ok: false, message: "Please select a PDF, DOCX, DOC, or TXT file to upload." },
          { status: 400 }
        );
      }

      if (file.size > MAX_TRAINING_FILE_BYTES) {
        return NextResponse.json(
          { ok: false, message: "Training file exceeds the 15 MB limit." },
          { status: 400 }
        );
      }

      if (!ALLOWED_EXT_RE.test(file.name)) {
        return NextResponse.json(
          {
            ok: false,
            message:
              "Unsupported file format. Upload a PDF (.pdf), Word document (.docx / .doc), or Text file (.txt / .md).",
          },
          { status: 400 }
        );
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      const { text, sourceType } = await extractTextFromUploadedFile(
        buffer,
        file.name,
        file.type || ""
      );

      if (!text || text.length < 10) {
        return NextResponse.json(
          {
            ok: false,
            message:
              "Could not extract readable text from this file. If it is a scanned image PDF, please upload a selectable-text PDF or DOCX file.",
          },
          { status: 400 }
        );
      }

      // Archive original training file to Cloudinary (non-fatal if Cloudinary unavailable)
      let cloudinaryUrl = "";
      let cloudinaryPublicId = "";
      if (
        process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET
      ) {
        try {
          const safeBase = file.name
            .replace(/[^a-zA-Z0-9._-]/g, "_")
            .slice(0, 60);
          const uploaded = await uploadMediaBuffer(buffer, {
            folder: "nextlevelhandy/ai-training",
            resourceType: "raw",
            publicId: `${Date.now()}-${safeBase}`,
          });
          cloudinaryUrl = uploaded.secure_url || "";
          cloudinaryPublicId = uploaded.public_id || "";
        } catch (cldErr) {
          console.warn("[AI Train] Cloudinary archive skipped:", cldErr);
        }
      }

      const title =
        customTitle ||
        file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();

      const item = await createAiTrainingDoc({
        title,
        fileName: file.name,
        sourceType,
        mimeType: file.type || "application/octet-stream",
        sizeBytes: file.size,
        cloudinaryUrl,
        cloudinaryPublicId,
        extractedText: text,
      });

      return NextResponse.json({
        ok: true,
        item,
        message: `Trained AI on "${item.title}" (${item.charCount.toLocaleString()} characters indexed in MongoDB)!`,
      });
    }

    // B. JSON Actions (settings | note | test)
    const body = await request.json();
    const action = String(body?.action || "settings");

    if (action === "settings") {
      const settings = await saveAiChatSettings({
        enabled: body.enabled,
        pauseWhenAdminReplies: body.pauseWhenAdminReplies,
        assistantName: body.assistantName,
        provider: body.provider,
        model: body.model,
        apiKey: body.apiKey,
        clearApiKey: Boolean(body.clearApiKey),
        includeWebsiteData: body.includeWebsiteData,
        toneInstructions: body.toneInstructions,
        customInstructions: body.customInstructions,
      });
      return NextResponse.json({
        ok: true,
        settings,
        message: "AI Live Chat settings saved to MongoDB!",
      });
    }

    if (action === "note") {
      const title = String(body?.title || "").trim();
      const content = String(body?.content || "").trim();
      if (!title || content.length < 10) {
        return NextResponse.json(
          {
            ok: false,
            message: "Please enter a title and at least 10 characters of training knowledge.",
          },
          { status: 400 }
        );
      }

      const item = await createAiTrainingDoc({
        title,
        fileName: `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40)}.txt`,
        sourceType: "note",
        mimeType: "text/plain",
        sizeBytes: Buffer.byteLength(content, "utf8"),
        extractedText: content,
      });

      return NextResponse.json({
        ok: true,
        item,
        message: `Added "${item.title}" to AI knowledge base!`,
      });
    }

    if (action === "test") {
      const message = String(body?.message || "").trim();
      const history = Array.isArray(body?.history)
        ? (body.history as AiTurnMessage[]).slice(-8)
        : [];
      if (!message) {
        return NextResponse.json(
          { ok: false, message: "Type a test question first." },
          { status: 400 }
        );
      }

      const result = await generateAiChatReply({
        visitorName: "Homeowner",
        userMessage: message,
        history,
      });

      return NextResponse.json({
        ok: true,
        ...result,
      });
    }

    return NextResponse.json(
      { ok: false, message: "Unknown action." },
      { status: 400 }
    );
  } catch (err) {
    console.error("[POST /api/admin/ai-train] Error:", err);
    return NextResponse.json(
      {
        ok: false,
        message:
          err instanceof Error
            ? err.message
            : "Failed to process AI training request.",
      },
      { status: 500 }
    );
  }
}

// PATCH /api/admin/ai-train/ -> toggle document enabled/disabled
export async function PATCH(request: NextRequest) {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const id = String(body?.id || "").trim();
    const enabled = Boolean(body?.enabled);
    const ok = await toggleAiTrainingDoc(id, enabled);
    if (!ok) {
      return NextResponse.json(
        { ok: false, message: "Training document not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Could not update training document." },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/ai-train/?id=... -> remove training document from MongoDB & Cloudinary
export async function DELETE(request: NextRequest) {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const id = String(request.nextUrl.searchParams.get("id") || "").trim();
    const ok = await deleteAiTrainingDoc(id);
    if (!ok) {
      return NextResponse.json(
        { ok: false, message: "Training document not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Could not delete training document." },
      { status: 500 }
    );
  }
}
