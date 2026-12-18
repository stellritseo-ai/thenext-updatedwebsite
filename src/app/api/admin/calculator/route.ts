import { NextResponse } from "next/server";
import { getAdminSessionFromCookies } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import {
  getCalculatorConfig,
  saveCalculatorConfig,
  type CalculatorConfig,
} from "@/lib/calculator";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const db = await getDb();
  const [rawDoc, config] = await Promise.all([
    db
      .collection<{ _id: string; html: string; fileName?: string; updatedAt?: Date }>(
        "calculator_assets"
      )
      .findOne({ _id: "quote_calculator" }),
    getCalculatorConfig(),
  ]);

  return NextResponse.json({
    ok: true,
    hasCustomHtml: Boolean(rawDoc?.html),
    fileName: rawDoc?.fileName || "MongoDB Visual Price Editor (Active)",
    updatedAt: rawDoc?.updatedAt || config.updatedAt || null,
    sizeBytes: rawDoc?.html ? Buffer.byteLength(rawDoc.html, "utf8") : 0,
    config,
  });
}

// PUT /api/admin/calculator/ -> save full visual calculator config to MongoDB
export async function PUT(request: Request) {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<CalculatorConfig>;
    const saved = await saveCalculatorConfig(body || {});
    return NextResponse.json({
      ok: true,
      config: saved,
      hasCustomHtml: false,
      fileName: "MongoDB Visual Price Editor (Active)",
      updatedAt: saved.updatedAt,
      message: "Quote Calculator prices & services saved live to MongoDB!",
    });
  } catch (err) {
    console.error("[PUT /api/admin/calculator] Error:", err);
    return NextResponse.json(
      { ok: false, message: "Could not save calculator changes." },
      { status: 500 }
    );
  }
}

// POST /api/admin/calculator/ -> optional custom standalone HTML file override
export async function POST(request: Request) {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const contentType = request.headers.get("content-type") || "";
  let html = "";
  let fileName = "custom-calculator.html";

  if (contentType.includes("multipart/form-data")) {
    const fd = await request.formData();
    const file = fd.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { ok: false, message: "Please select an HTML calculator file." },
        { status: 400 }
      );
    }
    fileName = file.name;
    html = await file.text();
  } else {
    const body = (await request.json()) as { html?: string; fileName?: string };
    html = String(body?.html || "");
    fileName = body?.fileName || fileName;
  }

  if (html.trim().length < 50) {
    return NextResponse.json(
      { ok: false, message: "Uploaded HTML file appears empty or invalid." },
      { status: 400 }
    );
  }

  const db = await getDb();
  const now = new Date();
  await db.collection<{ _id: string }>("calculator_assets").updateOne(
    { _id: "quote_calculator" },
    { $set: { html, fileName, updatedAt: now } },
    { upsert: true }
  );

  return NextResponse.json({
    ok: true,
    hasCustomHtml: true,
    fileName,
    updatedAt: now,
    sizeBytes: Buffer.byteLength(html, "utf8"),
    message: "Custom standalone HTML calculator override activated!",
  });
}

// DELETE /api/admin/calculator/ -> remove raw HTML override and return to MongoDB Visual Editor
export async function DELETE() {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const db = await getDb();
  await db
    .collection<{ _id: string }>("calculator_assets")
    .deleteOne({ _id: "quote_calculator" });

  return NextResponse.json({
    ok: true,
    hasCustomHtml: false,
    message: "Switched back to live MongoDB Visual Price Editor.",
  });
}
