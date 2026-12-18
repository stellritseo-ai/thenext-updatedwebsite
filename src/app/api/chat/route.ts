import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { getDb } from "@/lib/mongodb";
import { ensureChatIndexes, getLiveChatSettings } from "@/lib/live-chat";

export const dynamic = "force-dynamic";

export interface ChatMessage {
  id: string;
  sender: "visitor" | "admin" | "system";
  senderName: string;
  text: string;
  createdAt: string;
}

export interface ChatSessionDoc {
  sessionId: string;
  visitorName: string;
  visitorPhone?: string;
  visitorEmail?: string;
  pageUrl?: string;
  status: "open" | "resolved";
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

    const settings = await getLiveChatSettings();
    const now = new Date();
    const existing = await col.findOne({ sessionId });

    const visitorMessage: ChatMessage = {
      id: crypto.randomUUID(),
      sender: "visitor",
      senderName: existing?.visitorName || visitorName,
      text,
      createdAt: now.toISOString(),
    };

    if (!existing) {
      const template = settings.isOnline
        ? settings.autoReplyMessage
        : settings.offlineAutoReplyMessage;
      const autoReplyText = template.replace(/\{name\}/gi, visitorName);

      const welcomeMessage: ChatMessage = {
        id: crypto.randomUUID(),
        sender: "system",
        senderName: settings.headerTitle,
        text: autoReplyText,
        createdAt: new Date(now.getTime() + 100).toISOString(),
      };

      const newDoc: ChatSessionDoc = {
        sessionId,
        visitorName,
        visitorPhone,
        visitorEmail,
        pageUrl,
        status: "open",
        unreadByAdmin: 1,
        unreadByVisitor: 0,
        lastMessageText: text,
        lastMessageAt: now,
        lastSender: "visitor",
        visitorLastSeenAt: now,
        visitorTypingAt: null,
        adminTypingAt: null,
        messages: [visitorMessage, welcomeMessage],
        createdAt: now,
        updatedAt: now,
      };

      await col.insertOne(newDoc);

      return NextResponse.json({
        ok: true,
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

    const updatedMessages = [...(existing.messages || []), visitorMessage];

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
          ...(visitorPhone && !existing.visitorPhone ? { visitorPhone } : {}),
          ...(visitorEmail && !existing.visitorEmail ? { visitorEmail } : {}),
          ...(pageUrl ? { pageUrl } : {}),
        },
        $inc: { unreadByAdmin: 1 },
        $push: { messages: visitorMessage },
      }
    );

    return NextResponse.json({
      ok: true,
      session: {
        sessionId,
        visitorName: existing.visitorName,
        visitorPhone: existing.visitorPhone || visitorPhone,
        visitorEmail: existing.visitorEmail || visitorEmail,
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
