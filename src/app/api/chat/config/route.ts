import { NextResponse } from "next/server";
import { getLiveChatSettings } from "@/lib/live-chat";

export const dynamic = "force-dynamic";

// GET /api/chat/config/ -> public live chat settings from MongoDB
export async function GET() {
  try {
    const settings = await getLiveChatSettings();
    const { quickReplies, ...publicConfig } = settings;
    void quickReplies;
    return NextResponse.json({ ok: true, config: publicConfig });
  } catch (err) {
    console.error("[GET /api/chat/config] Error:", err);
    return NextResponse.json(
      { ok: false, message: "Could not load chat configuration." },
      { status: 500 }
    );
  }
}
