import { NextResponse } from "next/server";
import {
  authenticateAdmin,
  getAdminSessionFromCookies,
  updateAdminPassword,
} from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    currentPassword?: string;
    newPassword?: string;
  };
  const currentPassword = String(body?.currentPassword || "");
  const newPassword = String(body?.newPassword || "");

  if (newPassword.length < 4) {
    return NextResponse.json(
      { ok: false, message: "New password must be at least 4 characters." },
      { status: 400 }
    );
  }

  const verified = await authenticateAdmin(session.username, currentPassword);
  if (!verified) {
    return NextResponse.json(
      { ok: false, message: "Current password is incorrect." },
      { status: 400 }
    );
  }

  await updateAdminPassword(session.username, newPassword);
  return NextResponse.json({ ok: true, message: "Password updated successfully." });
}
