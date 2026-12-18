import { NextResponse } from "next/server";
import { getAdminSessionFromCookies } from "@/lib/auth";
import {
  getBookingModalConfig,
  resetBookingModalConfig,
  saveBookingModalConfig,
} from "@/lib/booking-catalog";
import type { BookingModalConfig } from "@/lib/booking-catalog-defaults";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json(
      { ok: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const config = await getBookingModalConfig();
    return NextResponse.json({ ok: true, config });
  } catch (err) {
    console.error("GET /api/admin/booking-config error:", err);
    return NextResponse.json(
      { ok: false, message: "Could not load booking modal config." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json(
      { ok: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json()) as Partial<BookingModalConfig>;
    const saved = await saveBookingModalConfig(body || {});
    return NextResponse.json({ ok: true, config: saved });
  } catch (err) {
    console.error("PUT /api/admin/booking-config error:", err);
    return NextResponse.json(
      { ok: false, message: "Failed to save booking popup changes." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json(
      { ok: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const reset = await resetBookingModalConfig();
    return NextResponse.json({ ok: true, config: reset });
  } catch (err) {
    console.error("DELETE /api/admin/booking-config error:", err);
    return NextResponse.json(
      { ok: false, message: "Failed to reset booking catalog." },
      { status: 500 }
    );
  }
}
