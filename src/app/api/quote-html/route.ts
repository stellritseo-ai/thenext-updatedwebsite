import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { getCalculatorConfig, renderCalculatorHtml } from "@/lib/calculator";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    if (process.env.MONGODB_URI) {
      const db = await getDb();
      // 1. Check for explicit raw standalone HTML upload override
      const rawDoc = await db
        .collection<{ _id: string; html: string }>("calculator_assets")
        .findOne({ _id: "quote_calculator" });
      if (rawDoc?.html && rawDoc.html.trim().length > 50) {
        return new NextResponse(rawDoc.html, {
          status: 200,
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store, max-age=0",
          },
        });
      }

      // 2. Render live from MongoDB Visual Quote Calculator config
      const config = await getCalculatorConfig();
      const renderedHtml = renderCalculatorHtml(config);
      return new NextResponse(renderedHtml, {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store, max-age=0",
        },
      });
    }
  } catch (err) {
    console.error("Quote HTML MongoDB render fallback:", err);
  }

  // 3. Fallback to standalone public/quote-calculator.html
  const filePath = path.resolve(process.cwd(), "public/quote-calculator.html");
  const html = fs.readFileSync(filePath, "utf8");
  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
