import React from "react";
import Link from "next/link";
import FaqAccordion, { AccordionItemData } from "@/components/FaqAccordion";
import { CmsSiteContent, DEFAULT_CMS_CONTENT } from "@/lib/cms";

export default function FaqsSection({
  data = DEFAULT_CMS_CONTENT.faqs,
  business = DEFAULT_CMS_CONTENT.business,
}: {
  data?: CmsSiteContent["faqs"];
  business?: CmsSiteContent["business"];
}) {
  const accordionItems: AccordionItemData[] = data.items.map((item, idx) => ({
    _id: item.id || `faq-${idx + 1}`,
    acc_title: item.question,
    acc_content: `<p>${item.answer}</p>`,
    ekit_acc_is_active: idx === 0 ? "yes" : "",
  }));

  const cleanIntro = (data.intro || "")
    .replace(/\s*Need direct help\?.*$/i, "")
    .trim();

  return (
    <section
      className="nlh-faq2-section"
      aria-label="Frequently Asked Questions"
    >
      <div className="nlh-faq2-container">
        <div className="nlh-faq2-grid">
          {/* Left Sticky Column: Heading + Executive Concierge Card */}
          <div className="nlh-faq2-left">
            <div className="nlh-faq2-badge">
              <span className="nlh-faq2-badge-dot" aria-hidden="true" />
              <span>{data.badge}</span>
            </div>

            <h2 className="nlh-faq2-title">{data.heading}</h2>

            <div className="nlh-faq2-bars" aria-hidden="true">
              <span className="nlh-faq2-bar-primary" />
              <span className="nlh-faq2-bar-secondary" />
            </div>

            <p className="nlh-faq2-desc">
              {cleanIntro ||
                "Straightforward answers about our upfront flat-rate pricing, minimum visit charge, materials, and scheduling."}
            </p>

            {/* Midnight Navy Executive Concierge Card */}
            <div className="nlh-faq2-concierge">
              <div className="nlh-faq2-concierge-glow" aria-hidden="true" />

              <div className="nlh-faq2-concierge-top">
                <div className="nlh-faq2-concierge-avatar">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                </div>
                <span className="nlh-faq2-concierge-status">
                  <span className="nlh-faq2-status-dot" aria-hidden="true" />
                  Mon–Fri · 9 AM–5 PM
                </span>
              </div>

              <h3 className="nlh-faq2-concierge-title">
                Still Have a Question About Your Project?
              </h3>
              <p className="nlh-faq2-concierge-copy">
                Talk directly with owner <strong>{business.ownerName}</strong>{" "}
                for honest flat-rate pricing — or check your project cost
                instantly online.
              </p>

              <div className="nlh-faq2-concierge-actions">
                <Link href="/quote/" className="nlh-faq2-btn-primary">
                  <span>Instant Price Calculator</span>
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
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </Link>

                <a
                  href={business.phoneHref || "tel:+18154012059"}
                  className="nlh-faq2-btn-call"
                >
                  <svg
                    width="14"
                    height="14"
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
                  <span>Call {business.phoneDisplay}</span>
                </a>
              </div>

              <div className="nlh-faq2-concierge-perks">
                <span>✓ $0 Material Markup</span>
                <span>✓ $125 1-Hr Minimum</span>
                <span>✓ BBB A+ Rated</span>
              </div>
            </div>
          </div>

          {/* Right Column: Smooth Architectural Accordion */}
          <div className="nlh-faq2-right">
            <FaqAccordion items={accordionItems} />
          </div>
        </div>

        {/* Bottom 3-Column Elevated Trust Pillars */}
        <div className="nlh-faq2-trust-bar">
          <div className="nlh-faq2-trust-item">
            <div className="nlh-faq2-trust-icon" aria-hidden="true">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <polyline points="9 12 11 14 15 10" />
              </svg>
            </div>
            <div>
              <h3 className="nlh-faq2-trust-title">Insured &amp; BBB A+ Rated</h3>
              <p className="nlh-faq2-trust-copy">
                Family owned in Bradley with 30 years of trusted local
                craftsmanship.
              </p>
            </div>
          </div>

          <div className="nlh-faq2-trust-item">
            <div className="nlh-faq2-trust-icon" aria-hidden="true">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="12" y1="1" x2="12" y2="23" />
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            </div>
            <div>
              <h3 className="nlh-faq2-trust-title">Upfront Flat-Rate Prices</h3>
              <p className="nlh-faq2-trust-copy">
                See the price before you book, with $0 material markups and a
                $125 1-hour minimum visit charge.
              </p>
            </div>
          </div>

          <div className="nlh-faq2-trust-item">
            <div className="nlh-faq2-trust-icon" aria-hidden="true">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
            </div>
            <div>
              <h3 className="nlh-faq2-trust-title">30-Mile Bradley Radius</h3>
              <p className="nlh-faq2-trust-copy">
                Serving Kankakee County plus nearby towns in Iroquois &amp; Will
                County.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
