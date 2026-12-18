import { NextRequest, NextResponse } from "next/server";
import { getAdminSessionFromCookies } from "@/lib/auth";
import { getLiveChatSettings, saveLiveChatSettings } from "@/lib/live-chat";

export const dynamic = "force-dynamic";

// GET /api/admin/chat/config/
export async function GET() {
  const admin = await getAdminSessionFromCookies();
  if (!admin) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }
  try {
    const settings = await getLiveChatSettings();
    return NextResponse.json({ ok: true, settings });
  } catch (err) {
    console.error("[GET /api/admin/chat/config] Error:", err);
    return NextResponse.json(
      { ok: false, message: "Failed to load live chat settings." },
      { status: 500 }
    );
  }
}

// PUT /api/admin/chat/config/
export async function PUT(request: NextRequest) {
  const admin = await getAdminSessionFromCookies();
  if (!admin) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const saved = await saveLiveChatSettings(body || {});
    return NextResponse.json({ ok: true, settings: saved });
  } catch (err) {
    console.error("[PUT /api/admin/chat/config] Error:", err);
    return NextResponse.json(
      { ok: false, message: "Failed to save live chat settings." },
      { status: 500 }
    );
  }
}
