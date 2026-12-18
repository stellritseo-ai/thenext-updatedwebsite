import React from "react";
import Link from "next/link";
import ProcessSection from "@/components/home/ProcessSection";
import CtaSection from "@/components/home/CtaSection";
import PageHeader from "./PageHeader";
import { extractPageContent, PageContentNode } from "./extractPageContent";
import { getCmsContent } from "@/lib/cms";

const STATS = [
  { value: "30+", label: "Years Exp." },
  { value: "1000+", label: "Projects" },
  { value: "100%", label: "Satisfaction" },
  { value: "A+", label: "BBB Rated" },
];

const SERVICE_TOWNS = [
  "Bradley",
  "Bourbonnais",
  "Kankakee",
  "Manteno",
  "Momence",
  "Herscher",
  "Grant Park",
  "Aroma Park",
  "Chebanse",
  "St. Anne",
  "Peotone (Will Co.)",
  "Beecher (Will Co.)",
  "Monee (Will Co.)",
  "Clifton (Iroquois Co.)",
  "Ashkum (Iroquois Co.)",
  "Watseka (Iroquois Co.)",
];

interface ParsedListItem {
  title: string;
  bodyHtml: string;
}

function parseListItems(html?: string): ParsedListItem[] {
  if (!html) return [];
  const items: ParsedListItem[] = [];
  const liRegex = /<li[^>]*>([\s\S]*?)<\/li>/gi;
  let match: RegExpExecArray | null;
  while ((match = liRegex.exec(html)) !== null) {
    const inner = match[1]
      .replace(/^<p[^>]*>/i, "")
      .replace(/<\/p>$/i, "")
      .trim();
    const strongMatch = inner.match(/^<strong>([\s\S]*?)<\/strong>\s*([\s\S]*)$/i);
    if (strongMatch) {
      const rawTitle = strongMatch[1]
        .replace(/&amp;/gi, "&")
        .replace(/&rsquo;|&#8217;/gi, "’")
        .replace(/&nbsp;/gi, " ")
        .replace(/:\s*$/, "")
        .trim();
      const bodyHtml = strongMatch[2].replace(/^(&nbsp;|\u00a0|\s)+/, "").trim();
      items.push({ title: rawTitle, bodyHtml });
    } else if (inner) {
      items.push({ title: "", bodyHtml: inner });
    }
  }
  return items;
}

function extractLeadingParagraphs(html?: string): string[] {
  if (!html) return [];
  const beforeUl = html.split(/<ul/i)[0] || html;
  const paragraphs: string[] = [];
  const pRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
  let match: RegExpExecArray | null;
  while ((match = pRegex.exec(beforeUl)) !== null) {
    const inner = match[1].trim();
    if (!inner) continue;
    const plain = inner.replace(/<[^>]+>/g, "").trim();
    if (/^we promise you:?$/i.test(plain)) continue;
    paragraphs.push(inner);
  }
  return paragraphs;
}

function renderPromiseIcon(index: number) {
  switch (index % 4) {
    case 0:
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <polyline points="9 15 11 17 15 13" />
        </svg>
      );
    case 1:
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </svg>
      );
    case 2:
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <polyline points="9 12 11 14 15 10" />
        </svg>
      );
    default:
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );
  }
}

function renderWhyIcon(index: number) {
  switch (index % 4) {
    case 0:
      return (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="8" r="6" />
          <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
        </svg>
      );
    case 1:
      return (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 17 12 22 22 17" />
          <polyline points="2 12 12 17 22 12" />
        </svg>
      );
    case 2:
      return (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 21h18" />
          <path d="M5 21V7l8-4v18" />
          <path d="M19 21V11l-6-4" />
          <path d="M9 9v.01" />
          <path d="M9 12v.01" />
          <path d="M9 15v.01" />
          <path d="M9 18v.01" />
        </svg>
      );
    default:
      return (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      );
  }
}

export default async function DedicatedAboutPage({
  pageTitle,
  elements,
}: {
  pageTitle: string;
  elements: PageContentNode[];
}) {
  const cms = await getCmsContent();
  const { phoneDisplay, phoneHref, email } = cms.business;
  const emailHref = `mailto:${email}`;
  const data = extractPageContent(elements, pageTitle, {
    phoneDisplay,
    phoneHref,
    email,
  });

  const introBlock = data.blocks[0];
  const missionBlock =
    data.blocks.find((b) => /mission/i.test(b.heading || "")) || data.blocks[1];
  const kenBlock =
    data.blocks.find((b) => /meet ken/i.test(b.heading || "")) || data.blocks[2];
  const whyBlock =
    data.blocks.find((b) => /why homeowners/i.test(b.heading || "")) ||
    data.blocks[3];
  const areaBlock =
    data.blocks.find((b) => /service area/i.test(b.heading || "")) ||
    data.blocks[4];
  const closingBlock =
    data.blocks.find((b) => /build something great/i.test(b.heading || "")) ||
    data.blocks[5];

  const missionIntroParas = extractLeadingParagraphs(missionBlock?.html);
  const missionPromises = parseListItems(missionBlock?.html);
  const whyItems = parseListItems(whyBlock?.html);
  const areaIntroParas = extractLeadingParagraphs(areaBlock?.html).filter(
    (p) => !/we regularly serve/i.test(p)
  );
  const closingParas = extractLeadingParagraphs(closingBlock?.html).filter(
    (p) => !/call ken directly|proudly serving/i.test(p)
  );

  const featuredPhoto = data.featuredImage || "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376655/nextlevelhandy/images/ken__jpg.jpg";

  return (
    <div className="nlh-elec-page nlh-abt2-page">
      <PageHeader
        eyebrow="About The Next Level Handyman LLC"
        title={pageTitle}
        subtitle={
          introBlock?.heading ||
          "Built on 30 Years of Trust in the Bradley Community"
        }
        breadcrumbs={[{ label: "Home", href: "/" }, { label: pageTitle }]}
      />

      {/* Section 1: 2-Column Founder Showcase & Trust Metrics */}
      <section className="nlh-abt2-section is-white">
        <div className="nlh-abt2-container">
          <div className="nlh-abt2-hero-grid">
            {/* Left: Framed Portrait + Floating Glass Identity Card */}
            <div className="nlh-abt2-media">
              <div className="nlh-abt2-accent-tl" aria-hidden="true" />
              <div className="nlh-abt2-accent-br" aria-hidden="true" />

              <div className="nlh-abt2-photo-frame">
                <img
                  src={featuredPhoto}
                  alt="The Next Level Handyman LLC - Trusted Local Handyman Team in Bradley, IL"
                  className="nlh-abt2-photo"
                />
                <div className="nlh-abt2-photo-vignette" aria-hidden="true" />

                <div className="nlh-abt2-top-chip">
                  <span className="nlh-abt2-chip-dot" aria-hidden="true" />
                  <span>Est. Early 1990s • Bradley, IL</span>
                </div>

                <div className="nlh-abt2-glass-card">
                  <div className="nlh-abt2-glass-eyebrow">
                    Licensed • Insured • BBB Accredited
                  </div>
                  <div className="nlh-abt2-glass-title">
                    The Next Level Handyman
                  </div>
                  <div className="nlh-abt2-glass-sub">
                    30+ years of hands-on residential &amp; commercial
                    craftsmanship in Bradley, IL.
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Story Intro + Dual CTAs + 4 Stat Cards */}
            <div className="nlh-abt2-hero-copy">
              <div className="nlh-abt2-badge">
                <span className="nlh-abt2-badge-dot" aria-hidden="true" />
                <span>About Us | The Next Level Handyman LLC</span>
              </div>

              <h2 className="nlh-abt2-h2">
                Built on <span className="nlh-abt2-accent">30 Years of Trust</span>{" "}
                in the Bradley Community
              </h2>

              <div className="nlh-abt2-bars" aria-hidden="true">
                <span className="nlh-abt2-bar-primary" />
                <span className="nlh-abt2-bar-secondary" />
              </div>

              {introBlock?.html && (
                <div
                  className="nlh-abt2-prose"
                  dangerouslySetInnerHTML={{ __html: introBlock.html }}
                />
              )}

              <div className="nlh-abt2-btn-row">
                <Link href="/free-estimate/" className="nlh-abt2-btn-primary">
                  <span>{data.primaryCtaText || "Book an Appointment"}</span>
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

                <a href={phoneHref} className="nlh-abt2-btn-outline">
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

              <div className="nlh-abt2-stats-grid">
                {STATS.map((s) => (
                  <div key={s.label} className="nlh-abt2-stat-card">
                    <div className="nlh-abt2-stat-val">{s.value}</div>
                    <div className="nlh-abt2-stat-label">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Our Mission & Promise (Asymmetric Intro + 2x2 Promise Cards) */}
      {missionBlock && (
        <section className="nlh-abt2-section is-slate">
          <div className="nlh-abt2-container">
            <div className="nlh-abt2-mission-grid">
              <div className="nlh-abt2-mission-left">
                <div className="nlh-abt2-badge">
                  <span className="nlh-abt2-badge-dot" aria-hidden="true" />
                  <span>Our Core Philosophy</span>
                </div>

                <h2 className="nlh-abt2-h2">
                  Our Mission &amp; <span className="nlh-abt2-accent">Promise</span>
                </h2>

                <div className="nlh-abt2-bars" aria-hidden="true">
                  <span className="nlh-abt2-bar-primary" />
                  <span className="nlh-abt2-bar-secondary" />
                </div>

                {missionIntroParas.length > 0 ? (
                  <div className="nlh-abt2-prose">
                    {missionIntroParas.map((p, i) => (
                      <p key={i} dangerouslySetInnerHTML={{ __html: p }} />
                    ))}
                  </div>
                ) : (
                  missionBlock.html && (
                    <div
                      className="nlh-abt2-prose"
                      dangerouslySetInnerHTML={{ __html: missionBlock.html }}
                    />
                  )
                )}

                <div className="nlh-abt2-seal-card">
                  <div className="nlh-abt2-seal-icon" aria-hidden="true">
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#FF6B00"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                      <polyline points="9 12 11 14 15 10" />
                    </svg>
                  </div>
                  <div>
                    <div className="nlh-abt2-seal-title">
                      The Next Level Guarantee
                    </div>
                    <div className="nlh-abt2-seal-sub">
                      Treating every client’s property with the same care and
                      respect as our own — from free estimate to final
                      walk-through.
                    </div>
                  </div>
                </div>
              </div>

              {missionPromises.length > 0 && (
                <div className="nlh-abt2-promise-grid">
                  {missionPromises.map((item, idx) => (
                    <div key={idx} className="nlh-abt2-promise-card">
                      <div className="nlh-abt2-promise-top">
                        <span className="nlh-abt2-promise-icon" aria-hidden="true">
                          {renderPromiseIcon(idx)}
                        </span>
                        <span className="nlh-abt2-promise-num">
                          0{idx + 1}
                        </span>
                      </div>
                      {item.title && (
                        <h3 className="nlh-abt2-promise-title">{item.title}</h3>
                      )}
                      <p
                        className="nlh-abt2-promise-body"
                        dangerouslySetInnerHTML={{ __html: item.bodyHtml }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Section 3: Our Experience + Why Homeowners & Businesses Choose Us */}
      {(kenBlock || whyBlock) && (
        <section className="nlh-abt2-section is-white">
          <div className="nlh-abt2-container">
            <div className="nlh-abt2-ken-why-grid">
              {/* Left: Company Craftsmanship Profile Card */}
              {kenBlock && (
                <div className="nlh-abt2-ken-card">
                  <div className="nlh-abt2-ken-banner">
                    <img
                      src={featuredPhoto}
                      alt="The Next Level Handyman LLC"
                      className="nlh-abt2-ken-avatar"
                    />
                    <div className="nlh-abt2-ken-id">
                      <span className="nlh-abt2-ken-role">
                        Family Owned &amp; Operated
                      </span>
                      <h3 className="nlh-abt2-ken-name">
                        The Next Level Handyman
                      </h3>
                      <span className="nlh-abt2-ken-since">
                        30+ years of trusted local craftsmanship
                      </span>
                    </div>
                  </div>

                  <div className="nlh-abt2-ken-body">
                    <h2 className="nlh-abt2-h3">
                      30+ Years of Trusted Local Craftsmanship
                    </h2>

                    <div className="nlh-abt2-bars" aria-hidden="true">
                      <span className="nlh-abt2-bar-primary" />
                      <span className="nlh-abt2-bar-secondary" />
                    </div>

                    {kenBlock.html && (
                      <div
                        className="nlh-abt2-prose"
                        dangerouslySetInnerHTML={{ __html: kenBlock.html }}
                      />
                    )}
                  </div>

                  <div className="nlh-abt2-ken-footer">
                    <span className="nlh-abt2-ken-dot" aria-hidden="true" />
                    <span>
                      Dedicated craftsmanship on every estimate, repair &amp;
                      quality check
                    </span>
                  </div>
                </div>
              )}

              {/* Right: Why Homeowners & Businesses Choose Us */}
              {whyBlock && (
                <div className="nlh-abt2-why-col">
                  <div className="nlh-abt2-badge">
                    <span className="nlh-abt2-badge-dot" aria-hidden="true" />
                    <span>The Next Level Difference</span>
                  </div>

                  <h2 className="nlh-abt2-h2">
                    Why Homeowners &amp;{" "}
                    <span className="nlh-abt2-accent">Businesses Choose Us</span>
                  </h2>

                  <div className="nlh-abt2-bars" aria-hidden="true">
                    <span className="nlh-abt2-bar-primary" />
                    <span className="nlh-abt2-bar-secondary" />
                  </div>

                  {whyItems.length > 0 ? (
                    <div className="nlh-abt2-why-list">
                      {whyItems.map((item, idx) => (
                        <div key={idx} className="nlh-abt2-why-item">
                          <span className="nlh-abt2-why-icon" aria-hidden="true">
                            {renderWhyIcon(idx)}
                          </span>
                          <div className="nlh-abt2-why-text">
                            {item.title && (
                              <h3 className="nlh-abt2-why-title">
                                {item.title}
                              </h3>
                            )}
                            <p
                              className="nlh-abt2-why-desc"
                              dangerouslySetInnerHTML={{ __html: item.bodyHtml }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    whyBlock.html && (
                      <div
                        className="nlh-abt2-prose"
                        dangerouslySetInnerHTML={{ __html: whyBlock.html }}
                      />
                    )
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Section 4: Service Area & Direct Closing CTA Card */}
      {(areaBlock || closingBlock) && (
        <section className="nlh-abt2-section is-slate">
          <div className="nlh-abt2-container">
            <div className="nlh-abt2-bottom-grid">
              {/* Left: Our Service Area */}
              {areaBlock && (
                <div className="nlh-abt2-area-card">
                  <div className="nlh-abt2-badge">
                    <span className="nlh-abt2-badge-dot" aria-hidden="true" />
                    <span>30-Mile Radius • Kankakee, Iroquois &amp; Will County</span>
                  </div>

                  <h2 className="nlh-abt2-h3">
                    {areaBlock.heading || "Our Service Area"}
                  </h2>

                  <div className="nlh-abt2-bars" aria-hidden="true">
                    <span className="nlh-abt2-bar-primary" />
                    <span className="nlh-abt2-bar-secondary" />
                  </div>

                  {areaIntroParas.length > 0 ? (
                    <div className="nlh-abt2-prose">
                      {areaIntroParas.map((p, i) => (
                        <p key={i} dangerouslySetInnerHTML={{ __html: p }} />
                      ))}
                    </div>
                  ) : (
                    areaBlock.html && (
                      <div
                        className="nlh-abt2-prose"
                        dangerouslySetInnerHTML={{ __html: areaBlock.html }}
                      />
                    )
                  )}

                  <div className="nlh-abt2-towns-label">
                    Communities We Regularly Serve
                  </div>
                  <div className="nlh-abt2-towns-grid">
                    {SERVICE_TOWNS.map((town) => (
                      <span key={town} className="nlh-abt2-town-pill">
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#FF6B00"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                        <span>{town}, IL</span>
                      </span>
                    ))}
                  </div>

                  <div className="nlh-abt2-area-footer">
                    <span>
                      Not sure if you’re in range? Reach out to confirm your
                      location.
                    </span>
                    <Link href="/our-works/" className="nlh-abt2-text-link">
                      Explore Recent Works →
                    </Link>
                  </div>
                </div>
              )}

              {/* Right: Let's Build Something Great Together (Midnight Navy Card) */}
              {closingBlock && (
                <div className="nlh-abt2-closing-card">
                  <div className="nlh-abt2-closing-grid-bg" aria-hidden="true" />
                  <div className="nlh-abt2-closing-glow" aria-hidden="true" />

                  <div className="nlh-abt2-closing-content">
                    <div className="nlh-abt2-closing-pill">
                      <span className="nlh-abt2-live-dot" aria-hidden="true" />
                      <span>Start Your Next Project</span>
                    </div>

                    <h2 className="nlh-abt2-closing-title">
                      {closingBlock.heading ||
                        "Let’s Build Something Great Together"}
                    </h2>

                    {closingParas.length > 0 && (
                      <div className="nlh-abt2-closing-prose">
                        {closingParas.map((p, i) => (
                          <p key={i} dangerouslySetInnerHTML={{ __html: p }} />
                        ))}
                      </div>
                    )}

                    <div className="nlh-abt2-closing-contacts">
                      <a
                        href={phoneHref}
                        className="nlh-abt2-closing-row is-link"
                      >
                        <span className="nlh-abt2-closing-icon is-orange" aria-hidden="true">
                          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                          </svg>
                        </span>
                        <div>
                          <span className="nlh-abt2-closing-lbl">
                            Call Us Directly
                          </span>
                          <span className="nlh-abt2-closing-val is-lg">
                            {phoneDisplay}
                          </span>
                        </div>
                      </a>

                      <a
                        href={emailHref}
                        className="nlh-abt2-closing-row is-link"
                      >
                        <span className="nlh-abt2-closing-icon" aria-hidden="true">
                          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                            <rect width="20" height="16" x="2" y="4" rx="2" />
                            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                          </svg>
                        </span>
                        <div>
                          <span className="nlh-abt2-closing-lbl">Email</span>
                          <span className="nlh-abt2-closing-val">
                            {email}
                          </span>
                        </div>
                      </a>

                      <div className="nlh-abt2-closing-row">
                        <span className="nlh-abt2-closing-icon" aria-hidden="true">
                          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10" />
                            <polyline points="12 6 12 12 16 14" />
                          </svg>
                        </span>
                        <div>
                          <span className="nlh-abt2-closing-lbl">Hours</span>
                          <span className="nlh-abt2-closing-val">
                            Monday–Friday: 9 AM–5 PM · Saturday–Sunday: Closed
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="nlh-abt2-closing-actions">
                      <Link
                        href="/free-estimate/"
                        className="nlh-abt2-btn-primary is-full"
                      >
                        <span>Request Free Consultation &amp; Estimate</span>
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
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      <ProcessSection />
      <CtaSection />
    </div>
  );
}
