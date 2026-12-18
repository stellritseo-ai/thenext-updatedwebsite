import { getDb } from "@/lib/mongodb";
import {
  DEFAULT_LIVE_CHAT_SETTINGS,
  type LiveChatSettings,
} from "@/lib/live-chat-defaults";

export { DEFAULT_LIVE_CHAT_SETTINGS };
export type { LiveChatSettings };

let indexesEnsured = false;

export async function ensureChatIndexes(): Promise<void> {
  if (indexesEnsured) return;
  try {
    const db = await getDb();
    const sessions = db.collection("chat_sessions");
    await Promise.all([
      sessions.createIndex({ sessionId: 1 }, { unique: true }),
      sessions.createIndex({ lastMessageAt: -1 }),
      sessions.createIndex({ status: 1, lastMessageAt: -1 }),
    ]);
    indexesEnsured = true;
  } catch (err) {
    console.warn("[live-chat] Index check skipped:", err);
  }
}

interface ChatSettingsDoc extends LiveChatSettings {
  _id: string;
}

function cleanStr(val: unknown, fallback: string, maxLen: number): string {
  const s = String(val ?? "")
    .replace(/\u0000/g, "")
    .trim()
    .slice(0, maxLen);
  return s || fallback;
}

function cleanArray(val: unknown, fallback: string[], maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(val)) return fallback;
  const cleaned = val
    .map((x) =>
      String(x ?? "")
        .replace(/\u0000/g, "")
        .trim()
        .slice(0, maxLen)
    )
    .filter(Boolean)
    .slice(0, maxItems);
  return cleaned.length > 0 ? cleaned : fallback;
}

export async function getLiveChatSettings(): Promise<LiveChatSettings> {
  await ensureChatIndexes();
  const db = await getDb();
  const col = db.collection<ChatSettingsDoc>("chat_settings");
  const existing = await col.findOne({ _id: "main" });

  if (!existing) {
    const seeded: ChatSettingsDoc = {
      _id: "main",
      ...DEFAULT_LIVE_CHAT_SETTINGS,
      updatedAt: new Date().toISOString(),
    };
    await col.updateOne(
      { _id: "main" },
      { $setOnInsert: seeded },
      { upsert: true }
    );
    const { _id, ...rest } = seeded;
    void _id;
    return rest;
  }

  return {
    enabled:
      typeof existing.enabled === "boolean"
        ? existing.enabled
        : DEFAULT_LIVE_CHAT_SETTINGS.enabled,
    isOnline:
      typeof existing.isOnline === "boolean"
        ? existing.isOnline
        : DEFAULT_LIVE_CHAT_SETTINGS.isOnline,
    launcherLabel: cleanStr(
      existing.launcherLabel,
      DEFAULT_LIVE_CHAT_SETTINGS.launcherLabel,
      40
    ),
    logoUrl: cleanStr(
      existing.logoUrl,
      DEFAULT_LIVE_CHAT_SETTINGS.logoUrl,
      500
    ),
    headerTitle: cleanStr(
      existing.headerTitle,
      DEFAULT_LIVE_CHAT_SETTINGS.headerTitle,
      80
    ),
    onlineStatusText: cleanStr(
      existing.onlineStatusText,
      DEFAULT_LIVE_CHAT_SETTINGS.onlineStatusText,
      90
    ),
    offlineStatusText: cleanStr(
      existing.offlineStatusText,
      DEFAULT_LIVE_CHAT_SETTINGS.offlineStatusText,
      90
    ),
    agentDisplayName: cleanStr(
      existing.agentDisplayName,
      DEFAULT_LIVE_CHAT_SETTINGS.agentDisplayName,
      80
    ),
    welcomeTag: cleanStr(
      existing.welcomeTag,
      DEFAULT_LIVE_CHAT_SETTINGS.welcomeTag,
      90
    ),
    welcomeHeading: cleanStr(
      existing.welcomeHeading,
      DEFAULT_LIVE_CHAT_SETTINGS.welcomeHeading,
      120
    ),
    welcomeSubtext: cleanStr(
      existing.welcomeSubtext,
      DEFAULT_LIVE_CHAT_SETTINGS.welcomeSubtext,
      400
    ),
    autoReplyMessage: cleanStr(
      existing.autoReplyMessage,
      DEFAULT_LIVE_CHAT_SETTINGS.autoReplyMessage,
      600
    ),
    offlineAutoReplyMessage: cleanStr(
      existing.offlineAutoReplyMessage,
      DEFAULT_LIVE_CHAT_SETTINGS.offlineAutoReplyMessage,
      600
    ),
    phoneDisplay: cleanStr(
      existing.phoneDisplay,
      DEFAULT_LIVE_CHAT_SETTINGS.phoneDisplay,
      40
    ),
    phoneHref: cleanStr(
      existing.phoneHref,
      DEFAULT_LIVE_CHAT_SETTINGS.phoneHref,
      60
    ),
    bookingUrl: cleanStr(
      existing.bookingUrl,
      DEFAULT_LIVE_CHAT_SETTINGS.bookingUrl,
      500
    ),
    quickTopics: cleanArray(
      existing.quickTopics,
      DEFAULT_LIVE_CHAT_SETTINGS.quickTopics,
      8,
      80
    ),
    quickReplies: cleanArray(
      existing.quickReplies,
      DEFAULT_LIVE_CHAT_SETTINGS.quickReplies,
      12,
      400
    ),
    updatedAt: existing.updatedAt,
  };
}

export async function saveLiveChatSettings(
  input: Partial<LiveChatSettings>
): Promise<LiveChatSettings> {
  const current = await getLiveChatSettings();
  const merged: LiveChatSettings = {
    enabled: typeof input.enabled === "boolean" ? input.enabled : current.enabled,
    isOnline: typeof input.isOnline === "boolean" ? input.isOnline : current.isOnline,
    launcherLabel: cleanStr(input.launcherLabel, current.launcherLabel, 40),
    logoUrl: cleanStr(input.logoUrl, current.logoUrl, 500),
    headerTitle: cleanStr(input.headerTitle, current.headerTitle, 80),
    onlineStatusText: cleanStr(input.onlineStatusText, current.onlineStatusText, 90),
    offlineStatusText: cleanStr(input.offlineStatusText, current.offlineStatusText, 90),
    agentDisplayName: cleanStr(input.agentDisplayName, current.agentDisplayName, 80),
    welcomeTag: cleanStr(input.welcomeTag, current.welcomeTag, 90),
    welcomeHeading: cleanStr(input.welcomeHeading, current.welcomeHeading, 120),
    welcomeSubtext: cleanStr(input.welcomeSubtext, current.welcomeSubtext, 400),
    autoReplyMessage: cleanStr(input.autoReplyMessage, current.autoReplyMessage, 600),
    offlineAutoReplyMessage: cleanStr(
      input.offlineAutoReplyMessage,
      current.offlineAutoReplyMessage,
      600
    ),
    phoneDisplay: cleanStr(input.phoneDisplay, current.phoneDisplay, 40),
    phoneHref: cleanStr(input.phoneHref, current.phoneHref, 60),
    bookingUrl: cleanStr(input.bookingUrl, current.bookingUrl, 500),
    quickTopics:
      input.quickTopics !== undefined
        ? cleanArray(input.quickTopics, current.quickTopics, 8, 80)
        : current.quickTopics,
    quickReplies:
      input.quickReplies !== undefined
        ? cleanArray(input.quickReplies, current.quickReplies, 12, 400)
        : current.quickReplies,
    updatedAt: new Date().toISOString(),
  };

  const db = await getDb();
  await db
    .collection<ChatSettingsDoc>("chat_settings")
    .updateOne({ _id: "main" }, { $set: merged }, { upsert: true });

  return merged;
}
