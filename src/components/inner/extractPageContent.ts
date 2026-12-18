import { GalleryImageItem } from "@/components/GalleryWithLightbox";
import { ElementorFormField } from "@/components/ContactEstimateForm";

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface PageContentNode {
  id: string;
  elType: string;
  widgetType?: string;
  isInner?: boolean;
  settings?: Record<string, any>;
  elements?: PageContentNode[];
}

export interface ContentBlock {
  heading?: string;
  html?: string;
}

export interface BeforeAfterItem {
  id: string;
  beforeUrl: string;
  afterUrl: string;
  beforeLabel: string;
  afterLabel: string;
}

export interface ReviewBlock {
  heading: string;
  kind: "bbb" | "thumbtack" | "google";
  leaveReviewUrl?: string;
}

export interface ExtractedPageData {
  heroSubtitle?: string;
  featuredImage?: string;
  primaryCtaText?: string;
  primaryCtaHref?: string;
  blocks: ContentBlock[];
  galleryImages: GalleryImageItem[];
  beforeAfterItems: BeforeAfterItem[];
  formFields: ElementorFormField[];
  formButtonText: string;
  formName: string;
  reviewBlocks: ReviewBlock[];
}

function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export function extractPageContent(
  elements: PageContentNode[],
  pageTitle: string,
  contact?: { phoneDisplay: string; phoneHref: string; email: string }
): ExtractedPageData {
  const result: ExtractedPageData = {
    blocks: [],
    galleryImages: [],
    beforeAfterItems: [],
    formFields: [],
    formButtonText: "Send Now",
    formName: "Contact Form",
    reviewBlocks: [],
  };

  let pendingHeading: string | undefined;
  let lastReviewHeading = "Verified Customer Reviews";

  const isInlineCtaHeading = (title: string) =>
    /book your free on-site estimate/i.test(stripTags(title));

  let skipNextCtaText = false;

  function walk(node: PageContentNode) {
    const s = node.settings && !Array.isArray(node.settings) ? node.settings : {};

    if (node.elType === "widget") {
      const wt = node.widgetType;

      if (wt === "heading") {
        const rawTitle = String(s.title || "").trim();
        const cleanTitle = stripTags(rawTitle);
        if (!cleanTitle) return;

        if (isInlineCtaHeading(rawTitle)) {
          skipNextCtaText = true;
          return;
        }
        skipNextCtaText = false;

        if (
          cleanTitle.toLowerCase().startsWith(pageTitle.toLowerCase() + " |")
        ) {
          return;
        }

        if (!result.heroSubtitle) {
          result.heroSubtitle = cleanTitle;
        }
        if (pendingHeading) {
          result.blocks.push({ heading: pendingHeading });
        }
        pendingHeading = cleanTitle;
        lastReviewHeading = cleanTitle;
        return;
      }

      if (wt === "text-editor") {
        const html = String(s.editor || "").trim();
        if (!html) return;
        if (skipNextCtaText) {
          skipNextCtaText = false;
          return;
        }
        result.blocks.push({
          heading: pendingHeading,
          html,
        });
        pendingHeading = undefined;
        return;
      }

      if (wt === "image") {
        const url = s.image?.url;
        if (url && !result.featuredImage) {
          result.featuredImage = url;
        }
        return;
      }

      if (wt === "button") {
        const text = String(s.text || "").trim();
        const url = s.link?.url || "";
        if (text && /leave your review/i.test(text) && result.reviewBlocks.length > 0) {
          result.reviewBlocks[result.reviewBlocks.length - 1].leaveReviewUrl = url;
          return;
        }
        if (
          text &&
          !result.primaryCtaText &&
          !/100% verified|before & after/i.test(text)
        ) {
          result.primaryCtaText = text;
          result.primaryCtaHref = url || "/free-estimate/";
        }
        return;
      }

      if (wt === "gallery" || wt === "image-gallery") {
        const rawList = s.gallery || s.wp_gallery || [];
        if (Array.isArray(rawList)) {
          rawList.forEach((x: { id?: string | number; url?: string; alt?: string }) => {
            if (x?.url) {
              result.galleryImages.push({
                id: x.id,
                url: x.url,
                alt: x.alt || pageTitle,
              });
            }
          });
        }
        return;
      }

      if (wt === "pafe-before-after-image-comparison-slider") {
        const beforeUrl =
          s.pafe_before_after_image_comparison_slider_image_before?.url || "";
        const afterUrl =
          s.pafe_before_after_image_comparison_slider_image_after?.url || "";
        if (beforeUrl && afterUrl) {
          result.beforeAfterItems.push({
            id: node.id,
            beforeUrl,
            afterUrl,
            beforeLabel:
              s.pafe_before_after_image_comparison_slider_image_before_label ||
              "Before",
            afterLabel:
              s.pafe_before_after_image_comparison_slider_image_after_label ||
              "After",
          });
        }
        return;
      }

      if (wt === "form") {
        if (Array.isArray(s.form_fields)) {
          result.formFields = s.form_fields;
        }
        if (s.button_text) result.formButtonText = String(s.button_text);
        if (s.form_name) result.formName = String(s.form_name);
        return;
      }

      if (wt === "html") {
        const rawHtml = String(s.html || "");
        if (rawHtml.includes("elfsight-app-")) {
          result.reviewBlocks.push({
            heading: lastReviewHeading || "BBB Verified Reviews",
            kind: "bbb",
          });
        } else if (rawHtml.includes("trustindex") && rawHtml.includes("thumbtack")) {
          result.reviewBlocks.push({
            heading: lastReviewHeading || "Thumbtack Reviews",
            kind: "thumbtack",
          });
        } else if (rawHtml.includes("trustindex") && rawHtml.includes("google")) {
          result.reviewBlocks.push({
            heading: lastReviewHeading || "Google Reviews",
            kind: "google",
          });
        }
        return;
      }
    }

    if (Array.isArray(node.elements)) {
      node.elements.forEach(walk);
    }
  }

  elements.forEach(walk);

  if (pendingHeading) {
    result.blocks.push({ heading: pendingHeading });
  }

  if (contact) {
    const swapContact = (raw: string): string =>
      raw
        .replace(/tel:\+18154012059/gi, contact.phoneHref)
        .replace(/\(815\)\s*401-2059/g, contact.phoneDisplay)
        .replace(/mailto:thenextlevelhandymanllc@gmail\.com/gi, `mailto:${contact.email}`)
        .replace(/thenextlevelhandymanllc@gmail\.com/gi, contact.email)
        .replace(/Owner(?:\s|&nbsp;|\u00a0)+(?:<strong>)?Ken Farris(?:<\/strong>)?(?:\s|&nbsp;|\u00a0)+brings/gi, "The Next Level Handyman brings")
        .replace(/Owner(?:\s|&nbsp;|\u00a0)+(?:<strong>)?Ken Farris(?:<\/strong>)?/gi, "The Next Level Handyman")
        .replace(/Meet\s+Ken\s+Farris/gi, "Meet The Next Level Handyman Team")
        .replace(/contact\s+Ken\s+Farris\s+at\s+The\s+Next\s+Level\s+Handyman\s+LLC/gi, "contact The Next Level Handyman LLC")
        .replace(/contact\s+Ken\s+Farris/gi, "contact The Next Level Handyman LLC")
        .replace(/Contact\s+Ken\s+today/gi, "Contact our team today")
        .replace(/Call\s+Ken\s+Directly/gi, "Call Us Directly")
        .replace(/Ken\s+Farris(?:'s|’s)/gi, "The Next Level Handyman's")
        .replace(/Ken\s+Farris/gi, "The Next Level Handyman")
        .replace(/\bKen\s+will\b/gi, "Our team will")
        .replace(/\bKen\s+brings\b/gi, "The Next Level Handyman brings")
        .replace(/\bKen\s+started\b/gi, "The Next Level Handyman started")
        .replace(/\bKen\s+is\b/gi, "Our team is")
        .replace(/\bKen\s+has\b/gi, "Our team has")
        .replace(/\bwith\s+Ken\b/gi, "with our team")
        .replace(/\bcall\s+Ken\b/gi, "call us");

    result.blocks = result.blocks.map((b) => ({
      ...b,
      heading: b.heading ? swapContact(b.heading) : b.heading,
      html: b.html ? swapContact(b.html) : b.html,
    }));
  }

  return result;
}
