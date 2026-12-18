import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getAdminSessionFromCookies } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_STATUSES = new Set(["new", "contacted", "booked", "archived"]);

export async function GET() {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const db = await getDb();
  const leads = await db
    .collection("leads")
    .find({})
    .sort({ createdAt: -1 })
    .limit(200)
    .toArray();

  const items = leads.map((x) => {
    const fields = Array.isArray(x.fields) ? x.fields : [];
    const findVal = (rx: RegExp) =>
      (fields.find((f: { label?: string; value?: string }) => rx.test(f?.label || ""))?.value ||
        "");
    return {
      ...x,
      _id: String(x._id),
      visitorName: x.visitorName || findVal(/name/i) || "Website Visitor",
      visitorPhone: x.visitorPhone || findVal(/phone|tel|mobile|number/i) || "",
      visitorEmail: x.visitorEmail || x.replyTo || findVal(/email/i) || "",
      service: x.service || findVal(/service|project|subject/i) || "",
      message: x.message || findVal(/message|detail|note|describe/i) || "",
      status: x.status || "new",
      isRead: Boolean(x.isRead),
      notes: x.notes || "",
    };
  });

  const unreadCount = items.filter((i) => !i.isRead || i.status === "new").length;

  return NextResponse.json({
    ok: true,
    items,
    unreadCount,
  });
}

// PATCH /api/admin/leads/ -> update status, isRead, or notes
export async function PATCH(request: NextRequest) {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const id = String(body?.id || "").trim();
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ ok: false, message: "Invalid submission ID." }, { status: 400 });
    }

    const patch: Record<string, unknown> = { updatedAt: new Date() };
    if (typeof body?.status === "string" && ALLOWED_STATUSES.has(body.status)) {
      patch.status = body.status;
      if (body.status !== "new") patch.isRead = true;
    }
    if (typeof body?.isRead === "boolean") {
      patch.isRead = body.isRead;
    }
    if (typeof body?.notes === "string") {
      patch.notes = body.notes.trim().slice(0, 2000);
    }

    const db = await getDb();
    await db
      .collection("leads")
      .updateOne({ _id: new ObjectId(id) }, { $set: patch });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[PATCH /api/admin/leads] Error:", err);
    return NextResponse.json(
      { ok: false, message: "Failed to update form submission." },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/leads/?id=...
export async function DELETE(request: NextRequest) {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const id = String(request.nextUrl.searchParams.get("id") || "").trim();
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ ok: false, message: "Invalid submission ID." }, { status: 400 });
    }

    const db = await getDb();
    await db.collection("leads").deleteOne({ _id: new ObjectId(id) });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[DELETE /api/admin/leads] Error:", err);
    return NextResponse.json(
      { ok: false, message: "Failed to delete submission." },
      { status: 500 }
    );
  }
}
