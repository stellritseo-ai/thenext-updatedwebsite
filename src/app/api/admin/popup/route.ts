import { NextRequest, NextResponse } from "next/server";
import { getAdminSessionFromCookies } from "@/lib/auth";
import { getSitePopupConfig, saveSitePopupConfig } from "@/lib/popup";

export const dynamic = "force-dynamic";

// GET /api/admin/popup/
export async function GET() {
  const admin = await getAdminSessionFromCookies();
  if (!admin) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }
  try {
    const popup = await getSitePopupConfig();
    return NextResponse.json({ ok: true, popup });
  } catch (err) {
    console.error("[GET /api/admin/popup] Error:", err);
    return NextResponse.json(
      { ok: false, message: "Failed to load popup settings." },
      { status: 500 }
    );
  }
}

// PUT /api/admin/popup/
export async function PUT(request: NextRequest) {
  const admin = await getAdminSessionFromCookies();
  if (!admin) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const saved = await saveSitePopupConfig(body || {});
    return NextResponse.json({ ok: true, popup: saved });
  } catch (err) {
    console.error("[PUT /api/admin/popup] Error:", err);
    return NextResponse.json(
      { ok: false, message: "Failed to save popup settings." },
      { status: 500 }
    );
  }
}
