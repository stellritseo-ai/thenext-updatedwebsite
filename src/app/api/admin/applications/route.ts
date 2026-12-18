import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getAdminSessionFromCookies } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const db = await getDb();
  const items = await db
    .collection("career_applications")
    .find({})
    .sort({ createdAt: -1 })
    .limit(200)
    .toArray();

  return NextResponse.json({
    ok: true,
    items: items.map((x) => ({ ...x, _id: String(x._id) })),
  });
}

export async function PATCH(request: Request) {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    id?: string;
    status?: string;
    notes?: string;
  };
  if (!body?.id) {
    return NextResponse.json({ ok: false, message: "Missing application id." }, { status: 400 });
  }

  const update: Record<string, unknown> = { updatedAt: new Date() };
  if (body.status) update.status = body.status;
  if (body.notes !== undefined) update.notes = String(body.notes);

  const db = await getDb();
  await db
    .collection("career_applications")
    .updateOne({ _id: new ObjectId(body.id) }, { $set: update });

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ ok: false, message: "Missing application id." }, { status: 400 });
  }

  const db = await getDb();
  await db.collection("career_applications").deleteOne({ _id: new ObjectId(id) });
  return NextResponse.json({ ok: true });
}
