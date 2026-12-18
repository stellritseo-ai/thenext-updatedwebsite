import React from "react";
import Link from "next/link";
import GalleryWithLightbox from "@/components/GalleryWithLightbox";
import ProcessSection from "@/components/home/ProcessSection";
import CtaSection from "@/components/home/CtaSection";
import { getCmsContent } from "@/lib/cms";
import PageHeader from "./PageHeader";
import { extractPageContent, PageContentNode } from "./extractPageContent";

const ALL_SERVICE_LINKS = [
  { label: "Handyman Services", href: "/handyman/", slug: "handyman" },
  {
    label: "Drywall Patch & Repair",
    href: "/drywall-contractors/",
    slug: "drywall-contractors",
  },
  {
    label: "Doors & Windows",
    href: "/window-installation/",
    slug: "window-installation",
  },
  {
    label: "Instant Price Calculator",
    href: "/quote/",
    slug: "quote",
  },
  {
    label: "All Upfront Prices",
    href: "/services/",
    slug: "services",
  },
];

const QUICK_TOWNS = [
  "Bradley",
  "Bourbonnais",
  "Kankakee",
  "Manteno",
  "Momence",
  "Peotone",
  "Beecher",
  "Monee",
  "Clifton",
  "Watseka",
];

interface ParsedBlockItem {
  title: string;
  bodyHtml: string;
}

interface ParsedRichBlock {
  introHtml: string;
  items: ParsedBlockItem[];
  outroHtml: string;
}

function parseRichBlock(html?: string): ParsedRichBlock {
  if (!html || !/<ul[\s>]/i.test(html)) {
    return { introHtml: html || "", items: [], outroHtml: "" };
  }

  const ulStart = html.search(/<ul[\s>]/i);
  const ulEndMatch = html.match(/<\/ul>/i);
  if (ulStart === -1 || !ulEndMatch || ulEndMatch.index === undefined) {
    return { introHtml: html, items: [], outroHtml: "" };
  }

  const ulEnd = ulEndMatch.index + ulEndMatch[0].length;
  const introHtml = html.slice(0, ulStart).trim();
  const ulHtml = html.slice(ulStart, ulEnd);
  const outroHtml = html.slice(ulEnd).trim();

  const items: ParsedBlockItem[] = [];
  const liRegex = /<li[^>]*>([\s\S]*?)<\/li>/gi;
  let match: RegExpExecArray | null;
  while ((match = liRegex.exec(ulHtml)) !== null) {
    const inner = match[1]
      .replace(/^<p[^>]*>/i, "")
      .replace(/<\/p>$/i, "")
      .trim();
    const strongMatch = inner.match(
      /^<strong>([\s\S]*?)<\/strong>\s*([\s\S]*)$/i
    );
    if (strongMatch) {
      const title = strongMatch[1].replace(/:\s*$/, "").trim();
      const bodyHtml = strongMatch[2]
        .replace(/^(&nbsp;|\u00a0|\s|-|–|—)+/, "")
        .trim();
      items.push({ title, bodyHtml });
    } else if (inner) {
      items.push({ title: "", bodyHtml: inner });
    }
  }

  return { introHtml, items, outroHtml };
}

function isClosingBlock(heading?: string, html?: string): boolean {
  const combined = `${heading || ""} ${html || ""}`;
  return /ready to (transform|upgrade|get started|take your|refresh|begin|elevate|start)|let['’]s (build|get started|transform)|contact ken today/i.test(
    combined
  );
}

export default async function DedicatedServicePage({
  slug,
  pageTitle,
  elements,
  isArticle = false,
}: {
  slug: string;
  pageTitle: string;
  elements: PageContentNode[];
  isArticle?: boolean;
}) {
  const cms = await getCmsContent();
  const { phoneDisplay, phoneHref, email } = cms.business;
  const data = extractPageContent(elements, pageTitle, {
    phoneDisplay,
    phoneHref,
    email,
  });
  const introBlock = data.blocks[0];
  const detailBlocks = data.blocks.slice(1);

  return (
    <div className="nlh-elec-page nlh-dp-page">
      <PageHeader
        eyebrow={
          isArticle
            ? "Bradley, IL Local Handyman Guide"
            : "30+ Years Experience • Licensed, Insured & BBB Accredited"
        }
        title={pageTitle}
        subtitle={
          data.heroSubtitle ||
          "Trusted local craftsmanship serving Bradley, Bourbonnais, Kankakee, and surrounding Illinois communities."
        }
        breadcrumbs={
          isArticle
            ? [{ label: "Home", href: "/" }, { label: pageTitle }]
            : [
                { label: "Home", href: "/" },
                { label: "Services", href: "/services/" },
                { label: pageTitle },
              ]
        }
      />

      {/* Section 1: Architectural Hero Intro Band (White Canvas) */}
      {introBlock && (
        <section className="nlh-dp-section is-white">
          <div className="nlh-dp-container">
            <div
              className={`nlh-dp-hero-grid${
                data.featuredImage ? "" : " is-single"
              }`}
            >
              <div className="nlh-dp-hero-copy">
                <div className="nlh-dp-badge">
                  <span className="nlh-dp-badge-dot" aria-hidden="true" />
                  <span>
                    {isArticle
                      ? "Trusted Local Craftsmanship"
                      : `${pageTitle} • Bradley, IL`}
                  </span>
                </div>

                {introBlock.heading && (
                  <h2 className="nlh-dp-h2">{introBlock.heading}</h2>
                )}

                <div className="nlh-dp-bars" aria-hidden="true">
                  <span className="nlh-dp-bar-primary" />
                  <span className="nlh-dp-bar-secondary" />
                </div>

                {introBlock.html && (
                  <div
                    className="nlh-dp-prose"
                    dangerouslySetInnerHTML={{ __html: introBlock.html }}
                  />
                )}

                <div className="nlh-dp-btn-row">
                  <Link href="/free-estimate/" className="nlh-dp-btn-primary">
                    <span>
                      {data.primaryCtaText || "Book My Free Estimate"}
                    </span>
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </Link>
                  <a href={phoneHref} className="nlh-dp-btn-outline">
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                    <span>Call {phoneDisplay}</span>
                  </a>
                </div>

                <div className="nlh-dp-mini-trust">
                  <span className="nlh-dp-mini-pill">30+ Yrs Experience</span>
                  <span className="nlh-dp-mini-pill">
                    Licensed, Bonded &amp; Insured
                  </span>
                  <span className="nlh-dp-mini-pill">BBB Accredited A+</span>
                  <span className="nlh-dp-mini-pill">Free Written Quotes</span>
                </div>
              </div>

              {data.featuredImage && (
                <div className="nlh-dp-media">
                  <div className="nlh-dp-accent-tl" aria-hidden="true" />
                  <div className="nlh-dp-accent-br" aria-hidden="true" />
                  <div className="nlh-dp-photo-frame">
                    <img
                      src={data.featuredImage}
                      alt={`${pageTitle} by The Next Level Handyman LLC`}
                      className="nlh-dp-photo"
                    />
                    <div
                      className="nlh-dp-photo-vignette"
                      aria-hidden="true"
                    />
                    <div className="nlh-dp-photo-chip">
                      <span className="nlh-dp-chip-dot" aria-hidden="true" />
                      <span>Bradley &amp; 30-Mile Radius</span>
                    </div>
                    <div className="nlh-dp-photo-glass">
                      <span className="nlh-dp-glass-eyebrow">
                        The Next Level Handyman LLC
                      </span>
                      <div className="nlh-dp-glass-title">{pageTitle}</div>
                      <div className="nlh-dp-glass-sub">
                        Trusted craftsmanship by The Next Level Handyman team
                        with zero hidden fees.
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Section 2: Detailed Service Content + Sticky Sidebar (Slate Canvas) */}
      <section className="nlh-dp-section is-slate">
        <div className="nlh-dp-container">
          <div className="nlh-dp-service-layout">
            {/* Left Column: Structured Editorial Cards + Gallery */}
            <div className="nlh-dp-main">
              {data.galleryImages.length > 0 && (
                <div className="nlh-dp-card">
                  <div className="nlh-dp-card-head-row">
                    <div>
                      <div className="nlh-dp-badge">
                        <span className="nlh-dp-badge-dot" aria-hidden="true" />
                        <span>Project Showcase</span>
                      </div>
                      <h3 className="nlh-dp-h3">Recent {pageTitle} Work</h3>
                    </div>
                    <span className="nlh-dp-count-pill">
                      {data.galleryImages.length} Photos • Click to Zoom
                    </span>
                  </div>
                  <div className="nlh-dp-bars" aria-hidden="true">
                    <span className="nlh-dp-bar-primary" />
                    <span className="nlh-dp-bar-secondary" />
                  </div>
                  <div className="nlh-dp-gallery-wrap">
                    <GalleryWithLightbox
                      images={data.galleryImages}
                      columns={2}
                      aspectRatio="3:2"
                      gap={16}
                    />
                  </div>
                </div>
              )}

              {detailBlocks.map((block, idx) => {
                const parsed = parseRichBlock(block.html);
                const isLast = idx === detailBlocks.length - 1;
                const isClosing =
                  isLast &&
                  parsed.items.length === 0 &&
                  isClosingBlock(block.heading, block.html);

                if (isClosing) {
                  return (
                    <div key={idx} className="nlh-dp-closing-card">
                      <div
                        className="nlh-dp-closing-grid-bg"
                        aria-hidden="true"
                      />
                      <div className="nlh-dp-closing-glow" aria-hidden="true" />
                      <div className="nlh-dp-closing-inner">
                        <div className="nlh-dp-dark-pill">
                          <span className="nlh-dp-live-dot" aria-hidden="true" />
                          <span>Free On-Site Estimate</span>
                        </div>
                        {block.heading && (
                          <h3 className="nlh-dp-closing-title">
                            {block.heading}
                          </h3>
                        )}
                        {block.html && (
                          <div
                            className="nlh-dp-closing-prose"
                            dangerouslySetInnerHTML={{ __html: block.html }}
                          />
                        )}
                        <div className="nlh-dp-closing-actions">
                          <Link
                            href="/free-estimate/"
                            className="nlh-dp-btn-primary"
                          >
                            <span>Schedule My Free Estimate</span>
                            <svg
                              width="15"
                              height="15"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <line x1="5" y1="12" x2="19" y2="12" />
                              <polyline points="12 5 19 12 12 19" />
                            </svg>
                          </Link>
                          <a
                            href={phoneHref}
                            className="nlh-dp-btn-glass"
                          >
                            Call Us: {phoneDisplay}
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={idx} className="nlh-dp-card">
                    <div className="nlh-dp-card-head">
                      <span className="nlh-dp-step-tag">
                        0{idx + 1}
                      </span>
                      {block.heading && (
                        <h3 className="nlh-dp-h3">{block.heading}</h3>
                      )}
                    </div>

                    <div className="nlh-dp-bars" aria-hidden="true">
                      <span className="nlh-dp-bar-primary" />
                      <span className="nlh-dp-bar-secondary" />
                    </div>

                    {parsed.introHtml && (
                      <div
                        className="nlh-dp-prose"
                        dangerouslySetInnerHTML={{ __html: parsed.introHtml }}
                      />
                    )}

                    {parsed.items.length > 0 && (
                      <div
                        className={`nlh-dp-feature-grid${
                          parsed.items.length <= 2 ? " is-single-col" : ""
                        }`}
                      >
                        {parsed.items.map((item, i) => (
                          <div key={i} className="nlh-dp-feature-tile">
                            <span
                              className="nlh-dp-feature-check"
                              aria-hidden="true"
                            >
                              <svg
                                width="13"
                                height="13"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            </span>
                            <div className="nlh-dp-feature-body">
                              {item.title && (
                                <h4 className="nlh-dp-feature-title">
                                  {item.title}
                                </h4>
                              )}
                              {item.bodyHtml && (
                                <p
                                  className="nlh-dp-feature-desc"
                                  dangerouslySetInnerHTML={{
                                    __html: item.bodyHtml,
                                  }}
                                />
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {parsed.outroHtml && (
                      <div
                        className="nlh-dp-prose is-outro"
                        dangerouslySetInnerHTML={{ __html: parsed.outroHtml }}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Right Column: Sticky Midnight Navy CTA + Services Nav + Coverage */}
            <aside className="nlh-dp-sidebar">
              <div className="nlh-dp-side-cta">
                <div className="nlh-dp-closing-grid-bg" aria-hidden="true" />
                <div className="nlh-dp-closing-glow" aria-hidden="true" />
                <div className="nlh-dp-side-cta-inner">
                  <div className="nlh-dp-dark-pill">
                    <span className="nlh-dp-live-dot" aria-hidden="true" />
                    <span>Free On-Site Quotes</span>
                  </div>

                  <h3 className="nlh-dp-side-cta-title">
                    Request Your Free Estimate
                  </h3>
                  <p className="nlh-dp-side-cta-desc">
                    Schedule an estimate with our experienced handyman team.
                    Transparent written pricing with zero hidden fees.
                  </p>

                  <div className="nlh-dp-side-actions">
                    <Link
                      href="/free-estimate/"
                      className="nlh-dp-btn-primary is-full"
                    >
                      <span>
                        {data.primaryCtaText || "Book My Free Estimate"}
                      </span>
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                      </svg>
                    </Link>

                    <a
                      href={phoneHref}
                      className="nlh-dp-btn-glass is-full"
                    >
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                      </svg>
                      <span>Call {phoneDisplay}</span>
                    </a>

                    <Link
                      href="/contact-us/"
                      className="nlh-dp-side-text-link"
                    >
                      Or send us a message online →
                    </Link>
                  </div>

                  <div className="nlh-dp-side-trust">
                    <div className="nlh-dp-side-trust-row">
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#FF6B00"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        <polyline points="9 12 11 14 15 10" />
                      </svg>
                      <span>Licensed, Bonded &amp; Insured</span>
                    </div>
                    <div className="nlh-dp-side-trust-row">
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#FF6B00"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      <span>Mon–Fri: 9 AM–5 PM · Sat–Sun: Closed</span>
                    </div>
                    <div className="nlh-dp-side-trust-row">
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#FF6B00"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <circle cx="12" cy="8" r="7" />
                        <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
                      </svg>
                      <span>30+ Years Experience • BBB A+</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* All Services Navigation */}
              <div className="nlh-dp-side-card">
                <div className="nlh-dp-side-card-head">
                  <h4 className="nlh-dp-side-card-title">All Services</h4>
                  <Link href="/services/" className="nlh-dp-side-all-link">
                    View Hub
                  </Link>
                </div>
                <ul className="nlh-dp-nav-list" role="list">
                  {ALL_SERVICE_LINKS.map((item) => {
                    const isActive = item.slug === slug;
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className={`nlh-dp-nav-link${
                            isActive ? " is-active" : ""
                          }`}
                        >
                          <span className="nlh-dp-nav-left">
                            <span
                              className="nlh-dp-nav-dot"
                              aria-hidden="true"
                            />
                            <span>{item.label}</span>
                          </span>
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <polyline points="9 18 15 12 9 6" />
                          </svg>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Service Coverage Card */}
              <div className="nlh-dp-side-card">
                <h4 className="nlh-dp-side-card-title">
                  30-Mile Service Radius
                </h4>
                <p className="nlh-dp-side-area-sub">
                  Proudly serving Kankakee County plus nearby towns in Iroquois
                  &amp; Will County:
                </p>
                <div className="nlh-dp-side-towns">
                  {QUICK_TOWNS.map((t) => (
                    <span key={t} className="nlh-dp-side-town">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <ProcessSection />
      <CtaSection />
    </div>
  );
}
