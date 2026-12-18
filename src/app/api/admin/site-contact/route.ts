import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSessionFromCookies } from "@/lib/auth";
import { getCmsContent, saveCmsContent } from "@/lib/cms";
import { getDb } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function buildPhoneHref(phoneDisplay: string): string {
  const digits = phoneDisplay.replace(/\D/g, "");
  if (digits.length === 10) return `tel:+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `tel:+${digits}`;
  return `tel:+${digits}`;
}

function isValidEmail(val: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
}

// GET /api/admin/site-contact/ -> current sitewide phone & email from MongoDB
export async function GET() {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json(
      { ok: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  const cms = await getCmsContent();
  return NextResponse.json({
    ok: true,
    contact: {
      phoneDisplay: cms.business.phoneDisplay,
      phoneHref: cms.business.phoneHref,
      email: cms.business.email,
      updatedAt: cms.updatedAt || null,
    },
  });
}

// PUT /api/admin/site-contact/ -> update sitewide phone & email everywhere in MongoDB
export async function PUT(request: Request) {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json(
      { ok: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json()) as {
      phoneDisplay?: string;
      email?: string;
    };

    const phoneDisplay = String(body?.phoneDisplay || "").trim();
    const email = String(body?.email || "").trim();

    const phoneDigits = phoneDisplay.replace(/\D/g, "");
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      return NextResponse.json(
        {
          ok: false,
          message: "Please enter a valid phone number (e.g. (815) 401-2059).",
        },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { ok: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const phoneHref = buildPhoneHref(phoneDisplay);
    const currentCms = await getCmsContent();
    const prevPhone = currentCms.business.phoneDisplay;

    // 1. Update primary CMS document (powers Header, Footer, Homepage, Inner Pages, Metadata, JSON-LD & APIs)
    const saved = await saveCmsContent({
      business: {
        ...currentCms.business,
        phoneDisplay,
        phoneHref,
        email,
      },
      hero: {
        ...currentCms.hero,
        secondaryCtaText: `Call ${phoneDisplay}`,
      },
      closingCta: {
        ...currentCms.closingCta,
        secondaryCtaText: `Call ${phoneDisplay}`,
      },
    });

    // 2. Sync secondary MongoDB collections so Book Online popup, Quote Calculator & Live Chat match automatically
    if (process.env.MONGODB_URI) {
      try {
        const db = await getDb();
        const nowIso = new Date().toISOString();

        // Sync Hero Book Online popup config
        await db.collection("booking_modal_config").updateOne(
          { _id: "main" as unknown as never },
          { $set: { phoneDisplay, updatedAt: nowIso } }
        );

        // Sync Instant Quote Calculator config
        await db.collection("calculator_config").updateOne(
          { _id: "main" as unknown as never },
          { $set: { phoneDisplay, updatedAt: nowIso } }
        );

        // Sync Live Chat settings (phoneDisplay, phoneHref & any embedded phone text)
        const chatCol = db.collection("chat_settings");
        const chatDoc = await chatCol.findOne({
          _id: "main" as unknown as never,
        });
        if (chatDoc) {
          const replacePhone = (txt: unknown): string => {
            const s = String(txt ?? "");
            if (!prevPhone || prevPhone === phoneDisplay) return s;
            return s.split(prevPhone).join(phoneDisplay);
          };
          const nextQuickReplies = Array.isArray(chatDoc.quickReplies)
            ? chatDoc.quickReplies.map((r: unknown) => replacePhone(r))
            : undefined;

          const chatPatch: Record<string, unknown> = {
            phoneDisplay,
            phoneHref,
            updatedAt: nowIso,
          };
          if (typeof chatDoc.autoReplyMessage === "string") {
            chatPatch.autoReplyMessage = replacePhone(chatDoc.autoReplyMessage);
          }
          if (nextQuickReplies) {
            chatPatch.quickReplies = nextQuickReplies;
          }
          await chatCol.updateOne(
            { _id: "main" as unknown as never },
            { $set: chatPatch }
          );
        }
      } catch (syncErr) {
        console.warn("[PUT /api/admin/site-contact] Secondary sync warning:", syncErr);
      }
    }

    // 3. Revalidate entire website layout cache
    try {
      revalidatePath("/", "layout");
    } catch {
      // ignore if outside request revalidation context
    }

    return NextResponse.json({
      ok: true,
      contact: {
        phoneDisplay: saved.business.phoneDisplay,
        phoneHref: saved.business.phoneHref,
        email: saved.business.email,
        updatedAt: saved.updatedAt || new Date().toISOString(),
      },
      message:
        "Website phone & email updated across the entire site in MongoDB!",
    });
  } catch (err) {
    console.error("[PUT /api/admin/site-contact] Error:", err);
    return NextResponse.json(
      { ok: false, message: "Failed to save website phone & email." },
      { status: 500 }
    );
  }
}
