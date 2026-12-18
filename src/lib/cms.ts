import { getDb } from "@/lib/mongodb";
import {
  CmsSiteContent,
  DEFAULT_CMS_CONTENT,
} from "@/lib/cms-defaults";

export * from "@/lib/cms-defaults";

function mergeCms(doc: Partial<CmsSiteContent> | null): CmsSiteContent {
  if (!doc) return DEFAULT_CMS_CONTENT;
  return {
    seo: { ...DEFAULT_CMS_CONTENT.seo, ...(doc.seo || {}) },
    business: { ...DEFAULT_CMS_CONTENT.business, ...(doc.business || {}) },
    hero: {
      ...DEFAULT_CMS_CONTENT.hero,
      ...(doc.hero || {}),
      slides:
        Array.isArray(doc.hero?.slides) && doc.hero.slides.length > 0
          ? doc.hero.slides
          : DEFAULT_CMS_CONTENT.hero.slides,
    },
    popularServices: {
      ...DEFAULT_CMS_CONTENT.popularServices,
      ...(doc.popularServices || {}),
      items:
        Array.isArray(doc.popularServices?.items) &&
        doc.popularServices.items.length > 0
          ? doc.popularServices.items
          : DEFAULT_CMS_CONTENT.popularServices.items,
    },
    howItWorks: {
      ...DEFAULT_CMS_CONTENT.howItWorks,
      ...(doc.howItWorks || {}),
      steps:
        Array.isArray(doc.howItWorks?.steps) && doc.howItWorks.steps.length > 0
          ? doc.howItWorks.steps
          : DEFAULT_CMS_CONTENT.howItWorks.steps,
    },
    whyChooseUs: {
      ...DEFAULT_CMS_CONTENT.whyChooseUs,
      ...(doc.whyChooseUs || {}),
      points:
        Array.isArray(doc.whyChooseUs?.points) &&
        doc.whyChooseUs.points.length > 0
          ? doc.whyChooseUs.points
          : DEFAULT_CMS_CONTENT.whyChooseUs.points,
    },
    serviceArea: {
      ...DEFAULT_CMS_CONTENT.serviceArea,
      ...(doc.serviceArea || {}),
      cities:
        Array.isArray(doc.serviceArea?.cities) &&
        doc.serviceArea.cities.length > 0
          ? doc.serviceArea.cities
          : DEFAULT_CMS_CONTENT.serviceArea.cities,
    },
    faqs: {
      ...DEFAULT_CMS_CONTENT.faqs,
      ...(doc.faqs || {}),
      items:
        Array.isArray(doc.faqs?.items) && doc.faqs.items.length > 0
          ? doc.faqs.items
          : DEFAULT_CMS_CONTENT.faqs.items,
    },
    closingCta: {
      ...DEFAULT_CMS_CONTENT.closingCta,
      ...(doc.closingCta || {}),
    },
    updatedAt: doc.updatedAt,
  };
}

export async function getCmsContent(): Promise<CmsSiteContent> {
  if (!process.env.MONGODB_URI) {
    return DEFAULT_CMS_CONTENT;
  }
  try {
    const db = await getDb();
    const col = db.collection<CmsSiteContent & { _id: string }>("cms_content");
    const existing = await col.findOne({ _id: "main" });
    if (!existing) {
      const seeded: CmsSiteContent & { _id: string } = {
        _id: "main",
        ...DEFAULT_CMS_CONTENT,
        updatedAt: new Date().toISOString(),
      };
      await col.updateOne(
        { _id: "main" },
        { $setOnInsert: seeded },
        { upsert: true }
      );
      return DEFAULT_CMS_CONTENT;
    }
    return mergeCms(existing);
  } catch (err) {
    console.error("getCmsContent fallback to default:", err);
    return DEFAULT_CMS_CONTENT;
  }
}

export async function saveCmsContent(
  next: Partial<CmsSiteContent>
): Promise<CmsSiteContent> {
  const db = await getDb();
  const col = db.collection<CmsSiteContent & { _id: string }>("cms_content");
  const current = await getCmsContent();
  const merged = mergeCms({
    ...current,
    ...next,
    seo: { ...current.seo, ...(next.seo || {}) },
    business: { ...current.business, ...(next.business || {}) },
    hero: { ...current.hero, ...(next.hero || {}) },
    popularServices: {
      ...current.popularServices,
      ...(next.popularServices || {}),
    },
    howItWorks: { ...current.howItWorks, ...(next.howItWorks || {}) },
    whyChooseUs: { ...current.whyChooseUs, ...(next.whyChooseUs || {}) },
    serviceArea: { ...current.serviceArea, ...(next.serviceArea || {}) },
    faqs: { ...current.faqs, ...(next.faqs || {}) },
    closingCta: { ...current.closingCta, ...(next.closingCta || {}) },
    updatedAt: new Date().toISOString(),
  });

  await col.updateOne(
    { _id: "main" },
    { $set: { ...merged, updatedAt: new Date().toISOString() } },
    { upsert: true }
  );
  return merged;
}
