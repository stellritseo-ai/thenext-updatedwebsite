"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CmsSiteContent,
  DEFAULT_CMS_CONTENT,
  HOUSECALL_PRO_BOOKING_URL,
} from "@/lib/cms-defaults";

const INITIAL_VISIBLE_COUNT = 8; // 2 rows × 4 cards per row

export default function ServicesSection({
  data = DEFAULT_CMS_CONTENT.popularServices,
  bookingUrl = HOUSECALL_PRO_BOOKING_URL,
}: {
  data?: CmsSiteContent["popularServices"];
  bookingUrl?: string;
}) {
  const [showAll, setShowAll] = useState(false);

  const visibleItems = showAll
    ? data.items
    : data.items.slice(0, INITIAL_VISIBLE_COUNT);
  const hiddenCount = Math.max(0, data.items.length - INITIAL_VISIBLE_COUNT);

  return (
    <section
      id="popular-services"
      className="nlh-popsvc-section"
      aria-label="Popular Handyman Services with Upfront Prices"
    >
      <div className="nlh-popsvc-dots" aria-hidden="true" />

      <div className="nlh-popsvc-container">
        {/* Centered Premium Header */}
        <div className="nlh-popsvc-header">
          <div className="nlh-popsvc-badge">
            <span className="nlh-popsvc-badge-dot" aria-hidden="true" />
            <span>{data.badge}</span>
          </div>

          <h2 className="nlh-popsvc-title">{data.heading}</h2>

          <div className="nlh-popsvc-bars" aria-hidden="true">
            <span className="nlh-popsvc-bar-primary" />
            <span className="nlh-popsvc-bar-secondary" />
          </div>

          <p className="nlh-popsvc-intro">{data.intro}</p>

          {/* Upfront Pricing Guarantee Strip */}
          <div className="nlh-popsvc-guarantees">
            <span className="nlh-popsvc-guar-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              Zero Material Markups
            </span>
            <span className="nlh-popsvc-guar-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              $125 1-Hr Visit Minimum
            </span>
            <span className="nlh-popsvc-guar-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              Pay When Work Is Complete
            </span>
          </div>
        </div>

        {/* 4-Column Flat-Rate Service Cards Grid (2 Rows Initial + Show More) */}
        <div className="nlh-popsvc-grid">
          {visibleItems.map((svc) => (
            <article key={svc.id} className="nlh-popsvc-card">
              <Link
                href={svc.href || `/quote/?service=${svc.id}`}
                className="nlh-popsvc-media"
              >
                <img
                  src={svc.image}
                  alt={`${svc.name} in Bradley, IL — starting at ${svc.startingPrice}`}
                  loading="lazy"
                  className="nlh-popsvc-img"
                />
                <div className="nlh-popsvc-media-grad" aria-hidden="true" />

                <span className="nlh-popsvc-cat">{svc.category}</span>

                {svc.estimatedTime && (
                  <span className="nlh-popsvc-time-chip">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    {svc.estimatedTime}
                  </span>
                )}

                <span className="nlh-popsvc-price-pill">
                  <small>From</small>
                  <strong>{svc.startingPrice}</strong>
                </span>
              </Link>

              <div className="nlh-popsvc-body">
                <h3 className="nlh-popsvc-card-title">
                  <Link href={svc.href || `/quote/?service=${svc.id}`}>
                    {svc.name}
                  </Link>
                </h3>
                <p className="nlh-popsvc-card-desc">{svc.description}</p>

                {svc.included && (
                  <div className="nlh-popsvc-included">
                    <span className="nlh-popsvc-inc-check" aria-hidden="true">
                      ✓
                    </span>
                    <span>{svc.included}</span>
                  </div>
                )}

                <div className="nlh-popsvc-card-footer">
                  <Link
                    href={svc.href || `/quote/?service=${svc.id}`}
                    className="nlh-popsvc-link"
                  >
                    <span>See Details</span>
                    <svg
                      width="13"
                      height="13"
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
                  <Link
                    href={`/quote/?service=${encodeURIComponent(svc.id)}`}
                    className="nlh-popsvc-book-mini"
                  >
                    Book →
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Show More / Show Less Toggle Button */}
        {hiddenCount > 0 && (
          <div className="nlh-popsvc-more-wrap">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="nlh-popsvc-more-btn"
              aria-expanded={showAll}
            >
              <span>
                {showAll
                  ? "Show Less"
                  : `Show More (+${hiddenCount} More Services)`}
              </span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={showAll ? "is-rotated" : ""}
                aria-hidden="true"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
          </div>
        )}

        {/* Premium Midnight-Navy Bottom Conversion Banner */}
        <div className="nlh-popsvc-bottom-bar">
          <div className="nlh-popsvc-bottom-glow" aria-hidden="true" />
          <div className="nlh-popsvc-bottom-text">
            <span className="nlh-popsvc-bottom-eyebrow">
              Custom Projects &amp; Multi-Job Discounts
            </span>
            <strong>{data.bottomNote}</strong>
            <span>
              Combine multiple tasks in one visit with our Instant Price
              Calculator or book your opening directly online.
            </span>
          </div>
          <div className="nlh-popsvc-bottom-actions">
            <Link href="/quote/" className="nlh-popsvc-btn-orange">
              <span>Instant Price Calculator</span>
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
            <Link href="/free-estimate/" className="nlh-popsvc-btn-outline">
              Request Estimate
            </Link>
            <a
              href={bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="nlh-popsvc-btn-dark"
            >
              Book Online Now
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
