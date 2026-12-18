import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { getAdminSessionFromCookies } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { ensureChatIndexes, getLiveChatSettings } from "@/lib/live-chat";
import type { ChatMessage, ChatSessionDoc } from "@/app/api/chat/route";

export const dynamic = "force-dynamic";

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

// GET /api/admin/chat/ -> list all live chat sessions + presence/typing flags
export async function GET() {
  const admin = await getAdminSessionFromCookies();
  if (!admin) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    await ensureChatIndexes();
    const db = await getDb();
    const col = db.collection<ChatSessionDoc>("chat_sessions");
    const docs = await col
      .find({})
      .sort({ lastMessageAt: -1 })
      .limit(150)
      .toArray();

    const items = docs.map((d) => ({
      sessionId: d.sessionId,
      visitorName: d.visitorName || "Website Visitor",
      visitorPhone: d.visitorPhone || "",
      visitorEmail: d.visitorEmail || "",
      pageUrl: d.pageUrl || "/",
      status: d.status || "open",
      unreadByAdmin: d.unreadByAdmin || 0,
      unreadByVisitor: d.unreadByVisitor || 0,
      visitorIsOnline: isRecent(d.visitorLastSeenAt, 20000),
      visitorIsTyping: isRecent(d.visitorTypingAt, 6000),
      lastMessageText: d.lastMessageText || "",
      lastMessageAt: d.lastMessageAt,
      lastSender: d.lastSender || "visitor",
      messages: d.messages || [],
      createdAt: d.createdAt,
      updatedAt: d.updatedAt,
    }));

    const totalUnread = items.reduce((sum, item) => sum + item.unreadByAdmin, 0);

    return NextResponse.json({ ok: true, items, totalUnread });
  } catch (err) {
    console.error("[GET /api/admin/chat] Error:", err);
    return NextResponse.json(
      { ok: false, message: "Failed to load live chats." },
      { status: 500 }
    );
  }
}

// POST /api/admin/chat/ -> send admin reply to a visitor session
export async function POST(request: NextRequest) {
  const admin = await getAdminSessionFromCookies();
  if (!admin) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const sessionId = cleanText(body?.sessionId, 120);
    const text = cleanText(body?.text, 2000);

    if (!sessionId || !text) {
      return NextResponse.json(
        { ok: false, message: "Session ID and reply text are required." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const col = db.collection<ChatSessionDoc>("chat_sessions");
    const existing = await col.findOne({ sessionId });
    if (!existing) {
      return NextResponse.json(
        { ok: false, message: "Chat session not found." },
        { status: 404 }
      );
    }

    const settings = await getLiveChatSettings();
    const now = new Date();
    const replyMessage: ChatMessage = {
      id: crypto.randomUUID(),
      sender: "admin",
      senderName: settings.agentDisplayName || admin.displayName || "Next Level Handyman",
      text,
      createdAt: now.toISOString(),
    };

    await col.updateOne(
      { sessionId },
      {
        $set: {
          status: "open",
          humanTookOver: true,
          unreadByAdmin: 0,
          adminTypingAt: null,
          lastMessageText: text,
          lastMessageAt: now,
          lastSender: "admin",
          updatedAt: now,
        },
        $inc: { unreadByVisitor: 1 },
        $push: { messages: replyMessage },
      }
    );

    return NextResponse.json({
      ok: true,
      message: replyMessage,
    });
  } catch (err) {
    console.error("[POST /api/admin/chat] Error:", err);
    return NextResponse.json(
      { ok: false, message: "Failed to send reply." },
      { status: 500 }
    );
  }
}

// PATCH /api/admin/chat/ -> mark read, typing pulse, or change status
export async function PATCH(request: NextRequest) {
  const admin = await getAdminSessionFromCookies();
  if (!admin) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const sessionId = cleanText(body?.sessionId, 120);
    const action = cleanText(body?.action, 30);
    const status = body?.status === "resolved" ? "resolved" : "open";

    if (!sessionId) {
      return NextResponse.json(
        { ok: false, message: "Missing sessionId." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const col = db.collection<ChatSessionDoc>("chat_sessions");

    if (action === "read") {
      await col.updateOne({ sessionId }, { $set: { unreadByAdmin: 0 } });
      return NextResponse.json({ ok: true });
    }

    if (action === "typing") {
      await col.updateOne(
        { sessionId },
        { $set: { adminTypingAt: body?.typing ? new Date() : null } }
      );
      return NextResponse.json({ ok: true });
    }

    if (action === "status") {
      await col.updateOne(
        { sessionId },
        { $set: { status, unreadByAdmin: 0, updatedAt: new Date() } }
      );
      return NextResponse.json({ ok: true, status });
    }

    return NextResponse.json({ ok: false, message: "Invalid action." }, { status: 400 });
  } catch (err) {
    console.error("[PATCH /api/admin/chat] Error:", err);
    return NextResponse.json(
      { ok: false, message: "Failed to update chat." },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/chat/?sessionId=...
export async function DELETE(request: NextRequest) {
  const admin = await getAdminSessionFromCookies();
  if (!admin) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const sessionId = cleanText(
      request.nextUrl.searchParams.get("sessionId"),
      120
    );
    if (!sessionId) {
      return NextResponse.json(
        { ok: false, message: "Missing sessionId." },
        { status: 400 }
      );
    }

    const db = await getDb();
    await db.collection("chat_sessions").deleteOne({ sessionId });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[DELETE /api/admin/chat] Error:", err);
    return NextResponse.json(
      { ok: false, message: "Failed to delete chat." },
      { status: 500 }
    );
  }
}
