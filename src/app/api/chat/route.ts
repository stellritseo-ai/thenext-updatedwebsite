import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { getDb } from "@/lib/mongodb";
import { ensureChatIndexes, getLiveChatSettings } from "@/lib/live-chat";
import { getRawAiChatSettings } from "@/lib/ai-trainer";
import { generateAiChatReply } from "@/lib/ai-engine";
import {
  saveAiChatLeadAndNotify,
  type SaveAiLeadResult,
} from "@/lib/ai-lead-saver";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export interface ChatMessage {
  id: string;
  sender: "visitor" | "admin" | "system";
  senderName: string;
  text: string;
  isAi?: boolean;
  createdAt: string;
}

export interface ChatSessionDoc {
  sessionId: string;
  visitorName: string;
  visitorPhone?: string;
  visitorEmail?: string;
  pageUrl?: string;
  status: "open" | "resolved";
  humanTookOver?: boolean;
  unreadByAdmin: number;
  unreadByVisitor: number;
  lastMessageText: string;
  lastMessageAt: Date;
  lastSender: "visitor" | "admin" | "system";
  visitorLastSeenAt?: Date;
  visitorTypingAt?: Date | null;
  adminTypingAt?: Date | null;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

function cleanText(val: unknown, maxLen: number): string {
  return String(val ?? "")
    .replace(/\u0000/g, "")
    .trim()
    .slice(0, maxLen);
}

function isRecent(date?: Date | null, ms = 6000): boolean {
  if (!date) return false;
  return Date.now() - new Date(date).getTime() <= ms;
}

// GET /api/chat/?sessionId=...&markRead=1
export async function GET(request: NextRequest) {
  try {
    await ensureChatIndexes();
    const sessionId = cleanText(
      request.nextUrl.searchParams.get("sessionId"),
      120
    );
    const markRead = request.nextUrl.searchParams.get("markRead") === "1";

    const settings = await getLiveChatSettings();
    const { quickReplies, ...publicConfig } = settings;
    void quickReplies;

    if (!sessionId) {
      return NextResponse.json({ ok: true, session: null, config: publicConfig });
    }

    const db = await getDb();
    const col = db.collection<ChatSessionDoc>("chat_sessions");
    const doc = await col.findOne({ sessionId });

    if (!doc) {
      return NextResponse.json({ ok: true, session: null, config: publicConfig });
    }

    const now = new Date();
    const updateFields: Partial<ChatSessionDoc> = { visitorLastSeenAt: now };
    if (markRead && (doc.unreadByVisitor || 0) > 0) {
      updateFields.unreadByVisitor = 0;
      doc.unreadByVisitor = 0;
    }
    await col.updateOne({ sessionId }, { $set: updateFields });

    return NextResponse.json({
      ok: true,
      config: publicConfig,
      session: {
        sessionId: doc.sessionId,
        visitorName: doc.visitorName,
        visitorPhone: doc.visitorPhone || "",
        visitorEmail: doc.visitorEmail || "",
        status: doc.status,
        unreadByVisitor: doc.unreadByVisitor || 0,
        adminIsTyping: isRecent(doc.adminTypingAt, 6000),
        messages: doc.messages || [],
        updatedAt: doc.updatedAt,
      },
    });
  } catch (err) {
    console.error("[GET /api/chat] Error:", err);
    return NextResponse.json(
      { ok: false, message: "Could not load chat session." },
      { status: 500 }
    );
  }
}

// POST /api/chat/ -> start chat, send visitor message, or send typing pulse
export async function POST(request: NextRequest) {
  try {
    await ensureChatIndexes();
    const body = await request.json();
    const action = cleanText(body?.action, 24);
    const rawSessionId = cleanText(body?.sessionId, 120);

    const db = await getDb();
    const col = db.collection<ChatSessionDoc>("chat_sessions");

    // Typing indicator heartbeat
    if (action === "typing" && rawSessionId) {
      await col.updateOne(
        { sessionId: rawSessionId },
        {
          $set: {
            visitorTypingAt: body?.typing ? new Date() : null,
            visitorLastSeenAt: new Date(),
          },
        }
      );
      return NextResponse.json({ ok: true });
    }

    const sessionId = rawSessionId || crypto.randomUUID();
    const visitorName = cleanText(body?.visitorName, 80) || "Website Visitor";
    const visitorPhone = cleanText(body?.visitorPhone, 40);
    const visitorEmail = cleanText(body?.visitorEmail, 120);
    const pageUrl = cleanText(body?.pageUrl, 300);
    const text = cleanText(body?.text, 1500);

    if (!text) {
      return NextResponse.json(
        { ok: false, message: "Please enter a message." },
        { status: 400 }
      );
    }

    const [settings, aiSettings] = await Promise.all([
      getLiveChatSettings(),
      getRawAiChatSettings(),
    ]);
    const now = new Date();
    const existing = await col.findOne({ sessionId });

    const visitorMessage: ChatMessage = {
      id: crypto.randomUUID(),
      sender: "visitor",
      senderName: existing?.visitorName || visitorName,
      text,
      createdAt: now.toISOString(),
    };

    const shouldRunAi =
      aiSettings.enabled &&
      !(aiSettings.pauseWhenAdminReplies && existing?.humanTookOver);

    let aiReplyMessage: ChatMessage | null = null;
    let leadCaptured: SaveAiLeadResult | null = null;
    let capturedContactName = "";
    let capturedContactPhone = "";
    let capturedContactEmail = "";

    if (shouldRunAi) {
      try {
        const aiResult = await generateAiChatReply({
          visitorName: existing?.visitorName || visitorName,
          visitorPhone: existing?.visitorPhone || visitorPhone,
          visitorEmail: existing?.visitorEmail || visitorEmail,
          userMessage: text,
          history: (existing?.messages || []).map((m) => ({
            sender: m.sender,
            text: m.text,
          })),
        });
        if (aiResult.reply) {
          aiReplyMessage = {
            id: crypto.randomUUID(),
            sender: "admin",
            senderName: aiSettings.assistantName || settings.headerTitle,
            text: aiResult.reply,
            isAi: true,
            createdAt: new Date(now.getTime() + 180).toISOString(),
          };
        }

        if (aiResult.capturedLead) {
          capturedContactName = aiResult.capturedLead.visitorName || "";
          capturedContactPhone = aiResult.capturedLead.visitorPhone || "";
          capturedContactEmail = aiResult.capturedLead.visitorEmail || "";

          const transcriptMessages = [
            ...(existing?.messages || []),
            visitorMessage,
            ...(aiReplyMessage ? [aiReplyMessage] : []),
          ].slice(-14);

          const transcriptSnippet = transcriptMessages
            .map((m) => {
              const role =
                m.sender === "visitor"
                  ? m.senderName || "Visitor"
                  : m.isAi
                    ? "AI Assistant"
                    : m.senderName || "Team";
              return `${role}: ${m.text}`;
            })
            .join("\n");

          leadCaptured = await saveAiChatLeadAndNotify({
            sessionId,
            pageUrl: pageUrl || existing?.pageUrl || "/",
            lead: aiResult.capturedLead,
            transcriptSnippet,
          });
        }
      } catch (aiErr) {
        console.warn("[POST /api/chat] AI reply error:", aiErr);
      }
    }

    const resolvedName =
      capturedContactName &&
      (!existing?.visitorName || existing.visitorName === "Website Visitor")
        ? capturedContactName
        : existing?.visitorName || visitorName;
    const resolvedPhone =
      existing?.visitorPhone || visitorPhone || capturedContactPhone;
    const resolvedEmail =
      existing?.visitorEmail || visitorEmail || capturedContactEmail;

    if (!existing) {
      const initialMessages: ChatMessage[] = [visitorMessage];
      if (aiReplyMessage) {
        initialMessages.push(aiReplyMessage);
      } else {
        const template = settings.isOnline
          ? settings.autoReplyMessage
          : settings.offlineAutoReplyMessage;
        const autoReplyText = template.replace(/\{name\}/gi, resolvedName);
        initialMessages.push({
          id: crypto.randomUUID(),
          sender: "system",
          senderName: settings.headerTitle,
          text: autoReplyText,
          createdAt: new Date(now.getTime() + 100).toISOString(),
        });
      }

      const lastMsg = initialMessages[initialMessages.length - 1];
      const newDoc: ChatSessionDoc = {
        sessionId,
        visitorName: resolvedName,
        visitorPhone: resolvedPhone,
        visitorEmail: resolvedEmail,
        pageUrl,
        status: "open",
        humanTookOver: false,
        unreadByAdmin: 1,
        unreadByVisitor: 0,
        lastMessageText: aiReplyMessage ? text : lastMsg.text,
        lastMessageAt: now,
        lastSender: "visitor",
        visitorLastSeenAt: now,
        visitorTypingAt: null,
        adminTypingAt: null,
        messages: initialMessages,
        createdAt: now,
        updatedAt: now,
      };

      await col.insertOne(newDoc);

      return NextResponse.json({
        ok: true,
        ...(leadCaptured ? { leadCaptured } : {}),
        session: {
          sessionId: newDoc.sessionId,
          visitorName: newDoc.visitorName,
          visitorPhone: newDoc.visitorPhone,
          visitorEmail: newDoc.visitorEmail,
          status: newDoc.status,
          unreadByVisitor: 0,
          adminIsTyping: false,
          messages: newDoc.messages,
          updatedAt: newDoc.updatedAt,
        },
      });
    }

    const messagesToPush: ChatMessage[] = aiReplyMessage
      ? [visitorMessage, aiReplyMessage]
      : [visitorMessage];
    const updatedMessages = [...(existing.messages || []), ...messagesToPush];

    await col.updateOne(
      { sessionId },
      {
        $set: {
          status: "open",
          lastMessageText: text,
          lastMessageAt: now,
          lastSender: "visitor",
          visitorLastSeenAt: now,
          visitorTypingAt: null,
          updatedAt: now,
          ...(resolvedName && resolvedName !== existing.visitorName
            ? { visitorName: resolvedName }
            : {}),
          ...(resolvedPhone && !existing.visitorPhone
            ? { visitorPhone: resolvedPhone }
            : {}),
          ...(resolvedEmail && !existing.visitorEmail
            ? { visitorEmail: resolvedEmail }
            : {}),
          ...(pageUrl ? { pageUrl } : {}),
        },
        $inc: { unreadByAdmin: 1 },
        $push: { messages: { $each: messagesToPush } },
      }
    );

    return NextResponse.json({
      ok: true,
      ...(leadCaptured ? { leadCaptured } : {}),
      session: {
        sessionId,
        visitorName: resolvedName,
        visitorPhone: resolvedPhone,
        visitorEmail: resolvedEmail,
        status: "open",
        unreadByVisitor: 0,
        adminIsTyping: isRecent(existing.adminTypingAt, 6000),
        messages: updatedMessages,
        updatedAt: now,
      },
    });
  } catch (err) {
    console.error("[POST /api/chat] Error:", err);
    return NextResponse.json(
      { ok: false, message: "Could not send message right now." },
      { status: 500 }
    );
  }
}
