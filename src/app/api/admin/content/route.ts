import { NextResponse } from "next/server";
import { getAdminSessionFromCookies } from "@/lib/auth";
import { CmsSiteContent, getCmsContent, saveCmsContent } from "@/lib/cms";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }
  const content = await getCmsContent();
  return NextResponse.json({ ok: true, content });
}

export async function PUT(request: Request) {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<CmsSiteContent>;
    const saved = await saveCmsContent(body);
    return NextResponse.json({
      ok: true,
      content: saved,
      message: "Website content saved to database.",
    });
  } catch (err) {
    console.error("Save CMS content error:", err);
    return NextResponse.json(
      { ok: false, message: "Failed to save website content." },
      { status: 500 }
    );
  }
}
