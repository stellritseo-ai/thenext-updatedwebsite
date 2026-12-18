import { getDb } from "@/lib/mongodb";
import {
  DEFAULT_SITE_POPUP,
  type PopupFrequency,
  type SitePopupConfig,
} from "@/lib/popup-defaults";

export { DEFAULT_SITE_POPUP };
export type { PopupFrequency, SitePopupConfig };

interface PopupDoc extends SitePopupConfig {
  _id: string;
}

function cleanStr(val: unknown, fallback: string, maxLen: number): string {
  const s = String(val ?? "")
    .replace(/\u0000/g, "")
    .trim()
    .slice(0, maxLen);
  return s;
}

function cleanOptionalStr(val: unknown, maxLen: number): string {
  return String(val ?? "")
    .replace(/\u0000/g, "")
    .trim()
    .slice(0, maxLen);
}

function normalizeFrequency(val: unknown, fallback: PopupFrequency): PopupFrequency {
  if (val === "once_ever" || val === "once_session" || val === "always") {
    return val;
  }
  return fallback;
}

export async function getSitePopupConfig(): Promise<SitePopupConfig> {
  const db = await getDb();
  const col = db.collection<PopupDoc>("site_popup");
  const existing = await col.findOne({ _id: "main" });

  if (!existing) {
    const seeded: PopupDoc = {
      _id: "main",
      ...DEFAULT_SITE_POPUP,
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
    enabled:
      typeof existing.enabled === "boolean"
        ? existing.enabled
        : DEFAULT_SITE_POPUP.enabled,
    campaignVersion:
      typeof existing.campaignVersion === "number" && existing.campaignVersion >= 1
        ? Math.floor(existing.campaignVersion)
        : DEFAULT_SITE_POPUP.campaignVersion,
    frequency: normalizeFrequency(existing.frequency, DEFAULT_SITE_POPUP.frequency),
    delayMs:
      typeof existing.delayMs === "number" && existing.delayMs >= 0 && existing.delayMs <= 30000
        ? Math.floor(existing.delayMs)
        : DEFAULT_SITE_POPUP.delayMs,
    imageUrl:
      cleanStr(existing.imageUrl, DEFAULT_SITE_POPUP.imageUrl, 600) ||
      DEFAULT_SITE_POPUP.imageUrl,
    imagePublicId: cleanOptionalStr(existing.imagePublicId, 300),
    imageAlt:
      cleanStr(existing.imageAlt, DEFAULT_SITE_POPUP.imageAlt, 240) ||
      DEFAULT_SITE_POPUP.imageAlt,
    badgeText: cleanOptionalStr(existing.badgeText, 120),
    headline: cleanOptionalStr(existing.headline, 180),
    description: cleanOptionalStr(existing.description, 500),
    ctaText:
      cleanStr(existing.ctaText, DEFAULT_SITE_POPUP.ctaText, 80) ||
      DEFAULT_SITE_POPUP.ctaText,
    ctaUrl:
      cleanStr(existing.ctaUrl, DEFAULT_SITE_POPUP.ctaUrl, 600) ||
      DEFAULT_SITE_POPUP.ctaUrl,
    ctaOpenNewTab:
      typeof existing.ctaOpenNewTab === "boolean"
        ? existing.ctaOpenNewTab
        : DEFAULT_SITE_POPUP.ctaOpenNewTab,
    secondaryText: cleanOptionalStr(existing.secondaryText, 80),
    secondaryUrl: cleanOptionalStr(existing.secondaryUrl, 500),
    dismissText:
      cleanStr(existing.dismissText, DEFAULT_SITE_POPUP.dismissText, 80) ||
      DEFAULT_SITE_POPUP.dismissText,
    showTextOverlayBelow:
      typeof existing.showTextOverlayBelow === "boolean"
        ? existing.showTextOverlayBelow
        : DEFAULT_SITE_POPUP.showTextOverlayBelow,
    updatedAt: existing.updatedAt,
  };
}

export async function saveSitePopupConfig(
  input: Partial<SitePopupConfig> & { bumpVersion?: boolean }
): Promise<SitePopupConfig> {
  const current = await getSitePopupConfig();
  const nextVersion = input.bumpVersion
    ? current.campaignVersion + 1
    : current.campaignVersion;

  const merged: SitePopupConfig = {
    enabled: typeof input.enabled === "boolean" ? input.enabled : current.enabled,
    campaignVersion: nextVersion,
    frequency: normalizeFrequency(input.frequency, current.frequency),
    delayMs:
      typeof input.delayMs === "number" && Number.isFinite(input.delayMs)
        ? Math.max(0, Math.min(30000, Math.floor(input.delayMs)))
        : current.delayMs,
    imageUrl:
      input.imageUrl !== undefined
        ? cleanStr(input.imageUrl, current.imageUrl, 600) || current.imageUrl
        : current.imageUrl,
    imagePublicId:
      input.imagePublicId !== undefined
        ? cleanOptionalStr(input.imagePublicId, 300)
        : current.imagePublicId,
    imageAlt:
      input.imageAlt !== undefined
        ? cleanOptionalStr(input.imageAlt, 240)
        : current.imageAlt,
    badgeText:
      input.badgeText !== undefined
        ? cleanOptionalStr(input.badgeText, 120)
        : current.badgeText,
    headline:
      input.headline !== undefined
        ? cleanOptionalStr(input.headline, 180)
        : current.headline,
    description:
      input.description !== undefined
        ? cleanOptionalStr(input.description, 500)
        : current.description,
    ctaText:
      input.ctaText !== undefined
        ? cleanStr(input.ctaText, current.ctaText, 80) || current.ctaText
        : current.ctaText,
    ctaUrl:
      input.ctaUrl !== undefined
        ? cleanStr(input.ctaUrl, current.ctaUrl, 600) || current.ctaUrl
        : current.ctaUrl,
    ctaOpenNewTab:
      typeof input.ctaOpenNewTab === "boolean"
        ? input.ctaOpenNewTab
        : current.ctaOpenNewTab,
    secondaryText:
      input.secondaryText !== undefined
        ? cleanOptionalStr(input.secondaryText, 80)
        : current.secondaryText,
    secondaryUrl:
      input.secondaryUrl !== undefined
        ? cleanOptionalStr(input.secondaryUrl, 500)
        : current.secondaryUrl,
    dismissText:
      input.dismissText !== undefined
        ? cleanOptionalStr(input.dismissText, 80)
        : current.dismissText,
    showTextOverlayBelow:
      typeof input.showTextOverlayBelow === "boolean"
        ? input.showTextOverlayBelow
        : current.showTextOverlayBelow,
    updatedAt: new Date().toISOString(),
  };

  const db = await getDb();
  await db
    .collection<PopupDoc>("site_popup")
    .updateOne({ _id: "main" }, { $set: merged }, { upsert: true });

  return merged;
}
