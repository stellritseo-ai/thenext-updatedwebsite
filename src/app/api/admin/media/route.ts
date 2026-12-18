import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getAdminSessionFromCookies } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { deleteMedia, uploadMediaBuffer } from "@/lib/cloudinary";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const db = await getDb();
  const items = await db
    .collection("media")
    .find({})
    .sort({ updatedAt: -1 })
    .limit(250)
    .toArray();

  return NextResponse.json({
    ok: true,
    items: items.map((x) => ({ ...x, _id: String(x._id) })),
  });
}

export async function POST(request: Request) {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const alt = String(formData.get("alt") || "").trim();

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { ok: false, message: "Please select an image or video to upload." },
        { status: 400 }
      );
    }

    if (file.size > 25 * 1024 * 1024) {
      return NextResponse.json(
        { ok: false, message: "File must be smaller than 25 MB." },
        { status: 400 }
      );
    }

    const buf = Buffer.from(await file.arrayBuffer());
    const uploaded = await uploadMediaBuffer(buf, {
      folder: "nextlevelhandy/uploads",
      resourceType: "auto",
    });

    const optimizedUrl =
      uploaded.resource_type === "image"
        ? uploaded.secure_url.replace(
            "/image/upload/",
            "/image/upload/f_auto,q_auto/"
          )
        : uploaded.secure_url;

    const doc = {
      fileName: file.name,
      alt: alt || file.name.replace(/\.[^.]+$/, ""),
      publicId: uploaded.public_id,
      url: optimizedUrl,
      rawUrl: uploaded.secure_url,
      format: uploaded.format,
      width: uploaded.width,
      height: uploaded.height,
      bytes: uploaded.bytes,
      resourceType: uploaded.resource_type,
      updatedAt: new Date(),
    };

    const db = await getDb();
    const res = await db.collection("media").insertOne(doc);

    return NextResponse.json({
      ok: true,
      item: { ...doc, _id: String(res.insertedId) },
    });
  } catch (err) {
    console.error("Media upload error:", err);
    return NextResponse.json(
      { ok: false, message: "Upload failed. Please try again." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as { id?: string; alt?: string };
  if (!body?.id) {
    return NextResponse.json({ ok: false, message: "Missing media id." }, { status: 400 });
  }

  const db = await getDb();
  await db.collection("media").updateOne(
    { _id: new ObjectId(body.id) },
    { $set: { alt: String(body.alt || "").trim(), updatedAt: new Date() } }
  );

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
    return NextResponse.json({ ok: false, message: "Missing media id." }, { status: 400 });
  }

  const db = await getDb();
  const doc = await db.collection("media").findOne({ _id: new ObjectId(id) });
  if (!doc) {
    return NextResponse.json({ ok: false, message: "Media item not found." }, { status: 404 });
  }

  if (doc.publicId) {
    const rtype =
      doc.resourceType === "video"
        ? "video"
        : doc.resourceType === "raw"
          ? "raw"
          : "image";
    await deleteMedia(String(doc.publicId), rtype).catch(() => {});
  }

  await db.collection("media").deleteOne({ _id: new ObjectId(id) });
  return NextResponse.json({ ok: true });
}
