import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/inner/PageHeader";
import QuoteFrame from "@/components/QuoteFrame";
import BookOnlineTrigger from "@/components/BookOnlineTrigger";
import {
  GIFT_UP_CHECKOUT_URL,
  getCmsContent,
} from "@/lib/cms";

export const metadata: Metadata = {
  title: "Instant Price Calculator | The Next Level Handyman LLC",
  description:
    "See upfront flat-rate handyman prices in Bradley, Bourbonnais & Kankakee before you book. Build your instant quote and schedule online in minutes.",
  alternates: {
    canonical: "https://thenextlevelhandymanllc.com/quote/",
  },
};

const PRICING_PILLARS = [
  {
    value: "$125",
    label: "1-Hour Minimum Visit",
    detail: "Covers travel & setup; same-visit add-on rates apply where listed (e.g., extra fan $175, shelf $60).",
  },
  {
    value: "$0",
    label: "Material Markups",
    detail: "Provide your own fixtures or pay our exact store receipt cost.",
  },
  {
    value: "Live",
    label: "Time & Scope Preview",
    detail: "See what's included, excluded, and estimated job duration upfront.",
  },
  {
    value: "A+",
    label: "Pay When Complete",
    detail: "Insured & BBB A+ rated in Bradley, IL — zero surprise bills.",
  },
];

const HOW_STEPS = [
  {
    num: "01",
    title: "Select Your Handyman Tasks",
    copy: "Search or browse by category, pick sizes or quantities, and add multiple jobs to one visit.",
  },
  {
    num: "02",
    title: "Review & Copy Your Quote",
    copy: "See your running total, estimated hours, and included scope — then copy your summary in one click.",
  },
  {
    num: "03",
    title: "Book a Real Opening Online",
    copy: "Reserve your time slot on our live Housecall Pro calendar and paste your quote notes at checkout.",
  },
];

export default async function QuotePage() {
  const cms = await getCmsContent();
  const { phoneDisplay, phoneHref } = cms.business;
  return (
    <div className="nlh-elec-page nlh-dp-page nlh-quote-page">
      <PageHeader
        eyebrow="Upfront Flat-Rate Pricing · $0 Material Markups"
        title="Instant Price Calculator"
        subtitle="Select your handyman tasks below to see your upfront flat-rate price, included scope, and estimated booking time before you schedule."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Instant Price" },
        ]}
      />

      {/* Executive 4-Pillar Pricing Transparency Strip */}
      <section className="nlh-quote-pillars-band" aria-label="Pricing Highlights">
        <div className="nlh-dp-container">
          <div className="nlh-quote-pillars-grid">
            {PRICING_PILLARS.map((item) => (
              <div key={item.label} className="nlh-quote-pillar-card">
                <span className="nlh-quote-pillar-val">{item.value}</span>
                <div className="nlh-quote-pillar-body">
                  <strong className="nlh-quote-pillar-title">{item.label}</strong>
                  <p className="nlh-quote-pillar-desc">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Calculator Showcase Stage */}
      <section className="nlh-quote-stage-section" aria-label="Interactive Handyman Quote Calculator">
        <div className="nlh-dp-container">
          <div className="nlh-quote-stage">
            {/* Sleek Midnight-Navy Calculator Top Bar */}
            <div className="nlh-quote-stage-bar">
              <div className="nlh-quote-stage-meta">
                <span className="nlh-quote-live-pill">
                  <span className="nlh-quote-live-dot" aria-hidden="true" />
                  <span>Live Flat-Rate Calculator</span>
                </span>
                <span className="nlh-quote-stage-loc">
                  Serving Bradley, IL &amp; a 30-Mile Radius · Mon–Fri 9 AM–5 PM
                </span>
              </div>

              <div className="nlh-quote-top-actions">
                <BookOnlineTrigger className="nlh-quote-bar-btn-primary">
                  <span>Book Online Now</span>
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
                </BookOnlineTrigger>

                <a
                  href={phoneHref}
                  className="nlh-quote-bar-btn-call"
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
                  <span>{phoneDisplay}</span>
                </a>
              </div>
            </div>

            {/* Clear Booking Notes Tip Bar */}
            <div className="nlh-quote-booking-tip">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
              <span>
                Have a lockbox code, gate or door code, parking or directions,
                or a promotion or coupon code? Add it in the{" "}
                <strong>Additional details</strong> box when you book.
              </span>
            </div>

            {/* Independent Client Calculator Embed (Untouched Pricing & Logic) */}
            <Suspense
              fallback={
                <div className="nlh-quote-loading">
                  <span className="nlh-quote-spinner" aria-hidden="true" />
                  <span>Loading Instant Price Calculator…</span>
                </div>
              }
            >
              <QuoteFrame />
            </Suspense>
          </div>

          {/* 3-Step Quick Guide Row */}
          <div className="nlh-quote-steps-grid" aria-label="How to Use the Calculator">
            {HOW_STEPS.map((step) => (
              <div key={step.num} className="nlh-quote-step-card">
                <span className="nlh-quote-step-num">{step.num}</span>
                <div>
                  <h2 className="nlh-quote-step-title">{step.title}</h2>
                  <p className="nlh-quote-step-copy">{step.copy}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Executive Bottom Custom Estimate & Gift Cards Banner */}
          <div className="nlh-quote-cta-card">
            <div className="nlh-quote-cta-glow" aria-hidden="true" />
            <div className="nlh-quote-cta-left">
              <span className="nlh-quote-cta-eyebrow">
                <span className="nlh-quote-cta-dot" aria-hidden="true" />
                Custom Projects &amp; Multi-Task Lists
              </span>
              <h2 className="nlh-quote-cta-title">
                Don&apos;t See Your Exact Project Listed?
              </h2>
              <p className="nlh-quote-cta-copy">
                Send us your project details for a quick custom estimate, call
                our team directly, or gift a finished to-do list with an
                official Next Level Handyman Gift Card.
              </p>
            </div>

            <div className="nlh-quote-cta-actions">
              <Link href="/free-estimate/" className="nlh-quote-cta-btn-primary">
                <span>Request Custom Estimate</span>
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

              <div className="nlh-quote-cta-secondary-row">
                <a href={phoneHref} className="nlh-quote-cta-btn-glass">
                  Call {phoneDisplay}
                </a>
                <a
                  href={GIFT_UP_CHECKOUT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nlh-quote-cta-btn-gift"
                >
                  Gift Cards ↗
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
