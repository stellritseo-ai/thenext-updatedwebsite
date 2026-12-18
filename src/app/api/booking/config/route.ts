import { NextResponse } from "next/server";
import { getBookingModalConfig } from "@/lib/booking-catalog";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const config = await getBookingModalConfig();
    return NextResponse.json(
      { ok: true, config },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (err) {
    console.error("GET /api/booking/config error:", err);
    return NextResponse.json(
      { ok: false, message: "Could not load booking configuration." },
      { status: 500 }
    );
  }
}
