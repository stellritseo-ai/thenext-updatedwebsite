import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  authenticateAdmin,
  createSessionToken,
} from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      username?: string;
      password?: string;
    };
    const username = (body?.username || "").trim();
    const password = String(body?.password || "");

    if (!username || !password) {
      return NextResponse.json(
        { ok: false, message: "Username and password are required." },
        { status: 400 }
      );
    }

    const session = await authenticateAdmin(username, password);
    if (!session) {
      return NextResponse.json(
        { ok: false, message: "Invalid username or password." },
        { status: 401 }
      );
    }

    const token = createSessionToken({
      username: session.username,
      displayName: session.displayName,
      role: session.role,
    });

    const response = NextResponse.json({
      ok: true,
      user: {
        username: session.username,
        displayName: session.displayName,
        role: session.role,
      },
    });

    response.cookies.set(ADMIN_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (err) {
    console.error("Admin login error:", err);
    return NextResponse.json(
      { ok: false, message: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
