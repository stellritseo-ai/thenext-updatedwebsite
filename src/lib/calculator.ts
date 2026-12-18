import fs from "node:fs";
import path from "node:path";
import { getDb } from "@/lib/mongodb";
import {
  DEFAULT_CALCULATOR_CONFIG,
  type CalculatorConfig,
  type CalculatorOption,
  type CalculatorServiceItem,
} from "@/lib/calculator-defaults";

export { DEFAULT_CALCULATOR_CONFIG };
export type { CalculatorConfig, CalculatorOption, CalculatorServiceItem };

interface CalculatorConfigDoc extends CalculatorConfig {
  _id: string;
}

function cleanStr(val: unknown, fallback: string, maxLen: number): string {
  const s = String(val ?? "")
    .replace(/\u0000/g, "")
    .trim()
    .slice(0, maxLen);
  return s || fallback;
}

function slugifyId(val: string, idx: number): string {
  const slug = val
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  return slug || `service-${idx + 1}`;
}

function sanitizeServices(input: unknown): CalculatorServiceItem[] {
  if (!Array.isArray(input) || input.length === 0) {
    return DEFAULT_CALCULATOR_CONFIG.services;
  }

  const seenIds = new Set<string>();
  const cleaned: CalculatorServiceItem[] = [];

  input.forEach((raw, idx) => {
    const obj = (raw || {}) as Partial<CalculatorServiceItem>;
    const name = cleanStr(obj.name, `Service ${idx + 1}`, 120);
    let id = slugifyId(String(obj.id || name), idx);
    while (seenIds.has(id)) {
      id = `${id}-${idx + 1}`;
    }
    seenIds.add(id);

    const rawOpts = Array.isArray(obj.options) ? obj.options : [];
    const options: CalculatorOption[] = rawOpts
      .map((o, oi) => {
        const opt = (o || {}) as Partial<CalculatorOption>;
        const price = Math.max(0, Math.min(50000, Number(opt.price) || 0));
        const hours = Math.max(0.25, Math.min(100, Number(opt.hours) || 1));
        const label = cleanStr(
          opt.label,
          `Option ${oi + 1} — $${price}`,
          140
        );
        return { label, price, hours };
      })
      .slice(0, 12);

    if (options.length === 0) {
      options.push({ label: `${name} — $125`, price: 125, hours: 1 });
    }

    cleaned.push({
      id,
      name,
      category: cleanStr(obj.category, "General Handyman", 60),
      included: cleanStr(
        obj.included,
        "Standard installation or repair included.",
        400
      ),
      excluded: cleanStr(
        obj.excluded,
        "Materials billed at exact receipt cost if supplied by us.",
        400
      ),
      options,
    });
  });

  return cleaned;
}

export async function getCalculatorConfig(): Promise<CalculatorConfig> {
  const db = await getDb();
  const col = db.collection<CalculatorConfigDoc>("calculator_config");
  const existing = await col.findOne({ _id: "main" });

  if (!existing) {
    const seeded: CalculatorConfigDoc = {
      _id: "main",
      ...DEFAULT_CALCULATOR_CONFIG,
      updatedAt: new Date().toISOString(),
    };
    await col.updateOne(
      { _id: "main" },
      { $setOnInsert: seeded },
      { upsert: true }
    );
    const { _id, ...rest } = seeded;
    void _id;
    return rest;
  }

  return {
    bookingUrl: cleanStr(
      existing.bookingUrl,
      DEFAULT_CALCULATOR_CONFIG.bookingUrl,
      500
    ),
    phoneDisplay: cleanStr(
      existing.phoneDisplay,
      DEFAULT_CALCULATOR_CONFIG.phoneDisplay,
      40
    ),
    minVisitCharge:
      typeof existing.minVisitCharge === "number" &&
      Number.isFinite(existing.minVisitCharge)
        ? Math.max(0, Math.min(10000, existing.minVisitCharge))
        : DEFAULT_CALCULATOR_CONFIG.minVisitCharge,
    summaryEyebrow: cleanStr(
      existing.summaryEyebrow,
      DEFAULT_CALCULATOR_CONFIG.summaryEyebrow,
      60
    ),
    summaryTitle: cleanStr(
      existing.summaryTitle,
      DEFAULT_CALCULATOR_CONFIG.summaryTitle,
      100
    ),
    summarySubtitle: cleanStr(
      existing.summarySubtitle,
      DEFAULT_CALCULATOR_CONFIG.summarySubtitle,
      260
    ),
    materialsNote: cleanStr(
      existing.materialsNote,
      DEFAULT_CALCULATOR_CONFIG.materialsNote,
      400
    ),
    services: sanitizeServices(existing.services),
    updatedAt: existing.updatedAt,
  };
}

export async function saveCalculatorConfig(
  input: Partial<CalculatorConfig>
): Promise<CalculatorConfig> {
  const current = await getCalculatorConfig();
  const merged: CalculatorConfig = {
    bookingUrl:
      input.bookingUrl !== undefined
        ? cleanStr(input.bookingUrl, current.bookingUrl, 500)
        : current.bookingUrl,
    phoneDisplay:
      input.phoneDisplay !== undefined
        ? cleanStr(input.phoneDisplay, current.phoneDisplay, 40)
        : current.phoneDisplay,
    minVisitCharge:
      typeof input.minVisitCharge === "number" &&
      Number.isFinite(input.minVisitCharge)
        ? Math.max(0, Math.min(10000, input.minVisitCharge))
        : current.minVisitCharge,
    summaryEyebrow:
      input.summaryEyebrow !== undefined
        ? cleanStr(input.summaryEyebrow, current.summaryEyebrow, 60)
        : current.summaryEyebrow,
    summaryTitle:
      input.summaryTitle !== undefined
        ? cleanStr(input.summaryTitle, current.summaryTitle, 100)
        : current.summaryTitle,
    summarySubtitle:
      input.summarySubtitle !== undefined
        ? cleanStr(input.summarySubtitle, current.summarySubtitle, 260)
        : current.summarySubtitle,
    materialsNote:
      input.materialsNote !== undefined
        ? cleanStr(input.materialsNote, current.materialsNote, 400)
        : current.materialsNote,
    services:
      input.services !== undefined
        ? sanitizeServices(input.services)
        : current.services,
    updatedAt: new Date().toISOString(),
  };

  const db = await getDb();
  await db
    .collection<CalculatorConfigDoc>("calculator_config")
    .updateOne({ _id: "main" }, { $set: merged }, { upsert: true });

  // Clear custom raw HTML override so Visual Editor changes immediately go live on /quote/
  await db
    .collection<{ _id: string }>("calculator_assets")
    .deleteOne({ _id: "quote_calculator" });

  return merged;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function safeJsonForScript(obj: unknown): string {
  return JSON.stringify(obj, null, 2).replace(/<\/script/gi, "<\\/script");
}

export function renderCalculatorHtml(config: CalculatorConfig): string {
  const templatePath = path.resolve(process.cwd(), "public/quote-calculator.html");
  let html = fs.readFileSync(templatePath, "utf8");

  // Inject dynamic MongoDB BOOKING_URL, MIN_VISIT_CHARGE, and SERVICES array cleanly
  html = html.replace(
    /const BOOKING_URL = [^;]+;/,
    `const BOOKING_URL = ${safeJsonForScript(config.bookingUrl)};`
  );
  html = html.replace(
    /const MIN_VISIT_CHARGE = [^;]+;/,
    `const MIN_VISIT_CHARGE = ${Number(config.minVisitCharge) || 125};`
  );
  html = html.replace(
    /const SERVICES = \[[\s\S]*?\n    \];/,
    `const SERVICES = ${safeJsonForScript(config.services)};`
  );

  // Sync the HTML sidebar text, booking button href, min visit display, and materials note
  html = html.replace(
    /<a id="bookBtn" href="[^"]*"/,
    `<a id="bookBtn" href="${escapeHtml(config.bookingUrl)}"`
  );
  html = html.replace(
    /<span class="summary-eyebrow">[\s\S]*?<\/span>/,
    `<span class="summary-eyebrow">${escapeHtml(config.summaryEyebrow)}</span>`
  );
  html = html.replace(
    /<h2 class="summary-title">[\s\S]*?<\/h2>/,
    `<h2 class="summary-title">${escapeHtml(config.summaryTitle)}</h2>`
  );
  html = html.replace(
    /<p class="summary-sub">[\s\S]*?<\/p>/,
    `<p class="summary-sub">${escapeHtml(config.summarySubtitle)}</p>`
  );
  html = html.replace(
    /\$125 min visit/g,
    `$${Number(config.minVisitCharge) || 125} min visit`
  );
  html = html.replace(
    /Minimum Visit Charge \(1 hr\)<\/span><span>\$125<\/span>/,
    `Minimum Visit Charge (1 hr)</span><span>$${Number(config.minVisitCharge) || 125}</span>`
  );
  html = html.replace(
    /<div class="min-note">[\s\S]*?<\/div>/,
    `<div class="min-note">${escapeHtml(config.materialsNote)}</div>`
  );
  const phoneDigits = (config.phoneDisplay || "").replace(/\D/g, "");
  const calcPhoneHref =
    phoneDigits.length === 10
      ? `tel:+1${phoneDigits}`
      : `tel:+${phoneDigits || "18154012059"}`;
  html = html.replace(/tel:\+18154012059/gi, calcPhoneHref);
  html = html.replace(
    /\(815\) 401-2059/g,
    escapeHtml(config.phoneDisplay)
  );

  return html;
}
