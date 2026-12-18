import { NextResponse } from "next/server";
import { getSitePopupConfig } from "@/lib/popup";

export const dynamic = "force-dynamic";

// GET /api/popup/ -> active popup settings from MongoDB
export async function GET() {
  try {
    const popup = await getSitePopupConfig();
    return NextResponse.json({ ok: true, popup });
  } catch (err) {
    console.error("[GET /api/popup] Error:", err);
    return NextResponse.json(
      { ok: false, message: "Could not load popup configuration." },
      { status: 500 }
    );
  }
}
