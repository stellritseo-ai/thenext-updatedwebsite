import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getDb } from "@/lib/mongodb";

export const ADMIN_SESSION_COOKIE = "nlh_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

interface AdminUserDoc {
  _id?: unknown;
  username: string;
  passwordHash: string;
  displayName: string;
  email?: string;
  role: "admin";
  createdAt: Date;
  updatedAt: Date;
}

export interface AdminSession {
  username: string;
  displayName: string;
  role: string;
  exp: number;
}

function getSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.CLOUDINARY_API_SECRET ||
    "nlh-fallback-session-secret-change-in-env"
  );
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function createSessionToken(session: Omit<AdminSession, "exp">): string {
  const payload: AdminSession = {
    ...session,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token?: string | null): AdminSession | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as AdminSession;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function ensureDefaultAdminUser(): Promise<void> {
  const db = await getDb();
  const col = db.collection<AdminUserDoc>("admin_users");
  const count = await col.countDocuments();
  if (count === 0) {
    const now = new Date();
    await col.insertOne({
      username: "admin",
      passwordHash: hashPassword("admin"),
      displayName: "Ken Farris (Admin)",
      role: "admin",
      createdAt: now,
      updatedAt: now,
    });
  }
}

export async function authenticateAdmin(
  username: string,
  password: string
): Promise<AdminSession | null> {
  await ensureDefaultAdminUser();
  const db = await getDb();
  const col = db.collection<AdminUserDoc>("admin_users");
  const user = await col.findOne({
    username: username.trim().toLowerCase(),
  });
  if (!user) return null;
  if (!verifyPassword(password, user.passwordHash)) return null;
  return {
    username: user.username,
    displayName: user.displayName || "Admin",
    role: user.role || "admin",
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
}

export async function updateAdminPassword(
  username: string,
  newPassword: string
): Promise<boolean> {
  const db = await getDb();
  const col = db.collection<AdminUserDoc>("admin_users");
  const res = await col.updateOne(
    { username: username.trim().toLowerCase() },
    {
      $set: {
        passwordHash: hashPassword(newPassword),
        updatedAt: new Date(),
      },
    }
  );
  return res.matchedCount > 0;
}

export async function getAdminAccountDetails(username: string): Promise<{
  username: string;
  displayName: string;
  email: string;
  role: string;
  createdAt: string | null;
  updatedAt: string | null;
} | null> {
  await ensureDefaultAdminUser();
  const db = await getDb();
  const col = db.collection<AdminUserDoc>("admin_users");
  const user = await col.findOne({ username: username.trim().toLowerCase() });
  if (!user) return null;
  return {
    username: user.username,
    displayName: user.displayName || "Admin",
    email: user.email || "thenextlevelhandymanllc@gmail.com",
    role: user.role || "admin",
    createdAt: user.createdAt ? new Date(user.createdAt).toISOString() : null,
    updatedAt: user.updatedAt ? new Date(user.updatedAt).toISOString() : null,
  };
}

export async function updateAdminAccountProfile(
  currentUsername: string,
  updates: {
    newUsername?: string;
    displayName?: string;
    email?: string;
  }
): Promise<
  | { ok: true; session: Omit<AdminSession, "exp">; updatedAt: string }
  | { ok: false; message: string }
> {
  const db = await getDb();
  const col = db.collection<AdminUserDoc>("admin_users");
  const normalizedCurrent = currentUsername.trim().toLowerCase();
  const existing = await col.findOne({ username: normalizedCurrent });
  if (!existing) {
    return { ok: false, message: "Admin account not found." };
  }

  const nextUsername = updates.newUsername
    ? updates.newUsername.trim().toLowerCase()
    : existing.username;

  if (!/^[a-z0-9._-]{3,40}$/.test(nextUsername)) {
    return {
      ok: false,
      message:
        "Username must be 3–40 characters using only letters, numbers, dots, hyphens, or underscores.",
    };
  }

  if (nextUsername !== normalizedCurrent) {
    const conflict = await col.findOne({ username: nextUsername });
    if (conflict) {
      return {
        ok: false,
        message: "That username is already in use. Please choose another.",
      };
    }
  }

  const nextDisplayName =
    String(updates.displayName ?? existing.displayName)
      .trim()
      .slice(0, 80) || existing.displayName;
  const nextEmail = String(updates.email ?? existing.email ?? "")
    .trim()
    .slice(0, 140);

  const now = new Date();
  await col.updateOne(
    { username: normalizedCurrent },
    {
      $set: {
        username: nextUsername,
        displayName: nextDisplayName,
        email: nextEmail,
        updatedAt: now,
      },
    }
  );

  return {
    ok: true,
    updatedAt: now.toISOString(),
    session: {
      username: nextUsername,
      displayName: nextDisplayName,
      role: existing.role || "admin",
    },
  };
}

export async function getAdminSessionFromCookies(): Promise<AdminSession | null> {
  const store = await cookies();
  const token = store.get(ADMIN_SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}
