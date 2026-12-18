import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  authenticateAdmin,
  createSessionToken,
  getAdminAccountDetails,
  getAdminSessionFromCookies,
  updateAdminAccountProfile,
} from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { pingCloudinary } from "@/lib/cloudinary";
import { getCmsContent } from "@/lib/cms";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function checkMongoHealth() {
  if (!process.env.MONGODB_URI) {
    return { connected: false, latencyMs: null as number | null, dbName: "" };
  }
  const start = Date.now();
  try {
    const db = await getDb();
    await db.command({ ping: 1 });
    return {
      connected: true,
      latencyMs: Date.now() - start,
      dbName: db.databaseName || "nextlevelhandy",
    };
  } catch {
    return { connected: false, latencyMs: null as number | null, dbName: "" };
  }
}

async function checkCloudinaryHealth() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME || "";
  if (!cloudName || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    return { connected: false, latencyMs: null as number | null, cloudName };
  }
  const start = Date.now();
  try {
    const res = await pingCloudinary();
    return {
      connected: Boolean(res?.status === "ok" || res),
      latencyMs: Date.now() - start,
      cloudName,
    };
  } catch {
    return { connected: false, latencyMs: null as number | null, cloudName };
  }
}

// GET /api/admin/account/ -> return live admin profile, site contact & real MongoDB/Cloudinary health
export async function GET() {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const [details, cms, mongoHealth, cloudinaryHealth] = await Promise.all([
    getAdminAccountDetails(session.username),
    getCmsContent(),
    checkMongoHealth(),
    checkCloudinaryHealth(),
  ]);

  if (!details) {
    return NextResponse.json({ ok: false, message: "Account not found." }, { status: 404 });
  }

  return NextResponse.json({
    ok: true,
    account: details,
    siteContact: {
      phoneDisplay: cms.business.phoneDisplay,
      phoneHref: cms.business.phoneHref,
      email: cms.business.email,
      updatedAt: cms.updatedAt || null,
    },
    security: {
      mongoConnected: mongoHealth.connected,
      cloudinaryConfigured: cloudinaryHealth.connected,
      mongo: mongoHealth,
      cloudinary: cloudinaryHealth,
      smtpConfigured: Boolean(process.env.SMTP_USER && process.env.SMTP_PASS),
      sessionTtlDays: 7,
      hashingAlgorithm: "scrypt-64-salted",
      firewallCountries: ["United States (US)", "Nepal (NP)"],
    },
  });
}

// PUT /api/admin/account/ -> update username, display name & recovery email in MongoDB
export async function PUT(request: Request) {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      newUsername?: string;
      displayName?: string;
      email?: string;
      currentPassword?: string;
    };

    const desiredUsername = String(body?.newUsername || session.username)
      .trim()
      .toLowerCase();
    const isChangingUsername = desiredUsername !== session.username.toLowerCase();

    // Require current password verification when changing login username
    if (isChangingUsername) {
      const currentPassword = String(body?.currentPassword || "");
      if (!currentPassword) {
        return NextResponse.json(
          {
            ok: false,
            message: "Please enter your current password to change your username.",
          },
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
    }

    const result = await updateAdminAccountProfile(session.username, {
      newUsername: desiredUsername,
      displayName: body?.displayName,
      email: body?.email,
    });

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, message: result.message },
        { status: 400 }
      );
    }

    // Re-sign HTTP-only session cookie so admin stays logged in seamlessly with the new username
    const token = createSessionToken(result.session);
    const res = NextResponse.json({
      ok: true,
      account: {
        ...result.session,
        email: String(body?.email || "").trim(),
        updatedAt: result.updatedAt,
      },
      message: isChangingUsername
        ? `Username changed to "${result.session.username}" and saved to MongoDB!`
        : "Account profile updated in MongoDB!",
    });

    res.cookies.set(ADMIN_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (err) {
    console.error("[PUT /api/admin/account] Error:", err);
    return NextResponse.json(
      { ok: false, message: "Failed to update account details." },
      { status: 500 }
    );
  }
}
