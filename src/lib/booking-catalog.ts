import { getDb } from "@/lib/mongodb";
import {
  DEFAULT_BOOKING_MODAL_CONFIG,
  type BookingCategoryItem,
  type BookingModalConfig,
  type BookingServiceItem,
  type BookingSubcategoryItem,
} from "@/lib/booking-catalog-defaults";

interface BookingConfigDoc extends BookingModalConfig {
  _id: string;
}

function cleanStr(val: unknown, fallback: string, maxLen: number): string {
  const s = String(val ?? "")
    .replace(/\u0000/g, "")
    .trim()
    .slice(0, maxLen);
  return s || fallback;
}

function makeId(prefix: string, idx: number): string {
  return `${prefix}_${Date.now().toString(36)}_${idx}_${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

function sanitizeServices(list: unknown): BookingServiceItem[] {
  if (!Array.isArray(list)) return [];
  return list.slice(0, 120).map((raw, idx) => {
    const s = (raw || {}) as Partial<BookingServiceItem>;
    const priceCents = Math.max(
      0,
      Math.min(10000000, Math.round(Number(s.priceCents) || 0))
    );
    return {
      uuid: cleanStr(s.uuid, makeId("svc", idx), 80),
      name: cleanStr(s.name, `Service ${idx + 1}`, 200),
      description: String(s.description ?? "")
        .replace(/\u0000/g, "")
        .trim()
        .slice(0, 3000),
      priceCents,
      bookableAs: s.bookableAs === "estimate" ? "estimate" : "job",
    };
  });
}

function sanitizeSubcategories(list: unknown): BookingSubcategoryItem[] {
  if (!Array.isArray(list)) return [];
  return list.slice(0, 60).map((raw, idx) => {
    const sub = (raw || {}) as Partial<BookingSubcategoryItem>;
    return {
      uuid: cleanStr(sub.uuid, makeId("sub", idx), 80),
      name: cleanStr(sub.name, `Subcategory ${idx + 1}`, 140),
      services: sanitizeServices(sub.services),
    };
  });
}

function sanitizeCategories(list: unknown): BookingCategoryItem[] {
  if (!Array.isArray(list) || list.length === 0) {
    return DEFAULT_BOOKING_MODAL_CONFIG.categories;
  }
  return list.slice(0, 40).map((raw, idx) => {
    const cat = (raw || {}) as Partial<BookingCategoryItem>;
    return {
      uuid: cleanStr(cat.uuid, makeId("cat", idx), 80),
      name: cleanStr(cat.name, `Category ${idx + 1}`, 140),
      subcategories: sanitizeSubcategories(cat.subcategories),
      directServices: sanitizeServices(cat.directServices),
    };
  });
}

function sanitizeWindows(list: unknown): string[] {
  if (!Array.isArray(list)) return DEFAULT_BOOKING_MODAL_CONFIG.arrivalWindows;
  const cleaned = list
    .map((x) => String(x ?? "").trim().slice(0, 60))
    .filter(Boolean)
    .slice(0, 20);
  return cleaned.length > 0
    ? cleaned
    : DEFAULT_BOOKING_MODAL_CONFIG.arrivalWindows;
}

export async function getBookingModalConfig(): Promise<BookingModalConfig> {
  if (!process.env.MONGODB_URI) {
    return DEFAULT_BOOKING_MODAL_CONFIG;
  }

  const db = await getDb();
  const col = db.collection<BookingConfigDoc>("booking_modal_config");
  const existing = await col.findOne({ _id: "main" });

  if (!existing) {
    const seeded: BookingConfigDoc = {
      _id: "main",
      ...DEFAULT_BOOKING_MODAL_CONFIG,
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

  const d = DEFAULT_BOOKING_MODAL_CONFIG;
  return {
    headerTitle: cleanStr(existing.headerTitle, d.headerTitle, 140),
    headerSubtitle: cleanStr(existing.headerSubtitle, d.headerSubtitle, 180),
    industryLabel: cleanStr(existing.industryLabel, d.industryLabel, 60),
    step1Heading: cleanStr(existing.step1Heading, d.step1Heading, 160),
    step1Subtitle: cleanStr(existing.step1Subtitle, d.step1Subtitle, 300),
    step2Heading: cleanStr(existing.step2Heading, d.step2Heading, 160),
    step2Subtitle: cleanStr(existing.step2Subtitle, d.step2Subtitle, 300),
    allowPhotoUpload:
      typeof existing.allowPhotoUpload === "boolean"
        ? existing.allowPhotoUpload
        : d.allowPhotoUpload,
    maxPhotos: Math.max(
      1,
      Math.min(15, Number(existing.maxPhotos) || d.maxPhotos)
    ),
    step3Heading: cleanStr(existing.step3Heading, d.step3Heading, 160),
    step3Subtitle: cleanStr(existing.step3Subtitle, d.step3Subtitle, 300),
    addressHelperText: cleanStr(
      existing.addressHelperText,
      d.addressHelperText,
      240
    ),
    smsConsentText: cleanStr(existing.smsConsentText, d.smsConsentText, 800),
    termsUrl: cleanStr(existing.termsUrl, d.termsUrl, 400),
    privacyUrl: cleanStr(existing.privacyUrl, d.privacyUrl, 400),
    step4Heading: cleanStr(existing.step4Heading, d.step4Heading, 160),
    scheduleNote: cleanStr(existing.scheduleNote, d.scheduleNote, 300),
    arrivalWindows: sanitizeWindows(existing.arrivalWindows),
    step5Heading: cleanStr(existing.step5Heading, d.step5Heading, 160),
    submitButtonLabel: cleanStr(
      existing.submitButtonLabel,
      d.submitButtonLabel,
      80
    ),
    payNote: cleanStr(existing.payNote, d.payNote, 240),
    phoneDisplay: cleanStr(existing.phoneDisplay, d.phoneDisplay, 40),
    categories: sanitizeCategories(existing.categories),
    updatedAt: existing.updatedAt,
  };
}

export async function saveBookingModalConfig(
  input: Partial<BookingModalConfig>
): Promise<BookingModalConfig> {
  const current = await getBookingModalConfig();
  const merged: BookingModalConfig = {
    headerTitle:
      input.headerTitle !== undefined
        ? cleanStr(input.headerTitle, current.headerTitle, 140)
        : current.headerTitle,
    headerSubtitle:
      input.headerSubtitle !== undefined
        ? cleanStr(input.headerSubtitle, current.headerSubtitle, 180)
        : current.headerSubtitle,
    industryLabel:
      input.industryLabel !== undefined
        ? cleanStr(input.industryLabel, current.industryLabel, 60)
        : current.industryLabel,
    step1Heading:
      input.step1Heading !== undefined
        ? cleanStr(input.step1Heading, current.step1Heading, 160)
        : current.step1Heading,
    step1Subtitle:
      input.step1Subtitle !== undefined
        ? cleanStr(input.step1Subtitle, current.step1Subtitle, 300)
        : current.step1Subtitle,
    step2Heading:
      input.step2Heading !== undefined
        ? cleanStr(input.step2Heading, current.step2Heading, 160)
        : current.step2Heading,
    step2Subtitle:
      input.step2Subtitle !== undefined
        ? cleanStr(input.step2Subtitle, current.step2Subtitle, 300)
        : current.step2Subtitle,
    allowPhotoUpload:
      typeof input.allowPhotoUpload === "boolean"
        ? input.allowPhotoUpload
        : current.allowPhotoUpload,
    maxPhotos:
      input.maxPhotos !== undefined
        ? Math.max(1, Math.min(15, Number(input.maxPhotos) || current.maxPhotos))
        : current.maxPhotos,
    step3Heading:
      input.step3Heading !== undefined
        ? cleanStr(input.step3Heading, current.step3Heading, 160)
        : current.step3Heading,
    step3Subtitle:
      input.step3Subtitle !== undefined
        ? cleanStr(input.step3Subtitle, current.step3Subtitle, 300)
        : current.step3Subtitle,
    addressHelperText:
      input.addressHelperText !== undefined
        ? cleanStr(input.addressHelperText, current.addressHelperText, 240)
        : current.addressHelperText,
    smsConsentText:
      input.smsConsentText !== undefined
        ? cleanStr(input.smsConsentText, current.smsConsentText, 800)
        : current.smsConsentText,
    termsUrl:
      input.termsUrl !== undefined
        ? cleanStr(input.termsUrl, current.termsUrl, 400)
        : current.termsUrl,
    privacyUrl:
      input.privacyUrl !== undefined
        ? cleanStr(input.privacyUrl, current.privacyUrl, 400)
        : current.privacyUrl,
    step4Heading:
      input.step4Heading !== undefined
        ? cleanStr(input.step4Heading, current.step4Heading, 160)
        : current.step4Heading,
    scheduleNote:
      input.scheduleNote !== undefined
        ? cleanStr(input.scheduleNote, current.scheduleNote, 300)
        : current.scheduleNote,
    arrivalWindows:
      input.arrivalWindows !== undefined
        ? sanitizeWindows(input.arrivalWindows)
        : current.arrivalWindows,
    step5Heading:
      input.step5Heading !== undefined
        ? cleanStr(input.step5Heading, current.step5Heading, 160)
        : current.step5Heading,
    submitButtonLabel:
      input.submitButtonLabel !== undefined
        ? cleanStr(input.submitButtonLabel, current.submitButtonLabel, 80)
        : current.submitButtonLabel,
    payNote:
      input.payNote !== undefined
        ? cleanStr(input.payNote, current.payNote, 240)
        : current.payNote,
    phoneDisplay:
      input.phoneDisplay !== undefined
        ? cleanStr(input.phoneDisplay, current.phoneDisplay, 40)
        : current.phoneDisplay,
    categories:
      input.categories !== undefined
        ? sanitizeCategories(input.categories)
        : current.categories,
    updatedAt: new Date().toISOString(),
  };

  const db = await getDb();
  await db
    .collection<BookingConfigDoc>("booking_modal_config")
    .updateOne({ _id: "main" }, { $set: merged }, { upsert: true });

  return merged;
}

export async function resetBookingModalConfig(): Promise<BookingModalConfig> {
  const fresh: BookingModalConfig = {
    ...DEFAULT_BOOKING_MODAL_CONFIG,
    updatedAt: new Date().toISOString(),
  };
  const db = await getDb();
  await db
    .collection<BookingConfigDoc>("booking_modal_config")
    .updateOne({ _id: "main" }, { $set: fresh }, { upsert: true });
  return fresh;
}
