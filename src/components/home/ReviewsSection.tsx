import React from "react";
import Link from "next/link";
import ReviewsEmbed from "@/components/ReviewsEmbed";
import { GOOGLE_REVIEWS_URL } from "@/lib/cms";

const VALUE_BADGES = [
  "Honor",
  "Respect",
  "Integrity",
  "30 Years Experience",
  "Upfront Flat-Rate Pricing",
];

export default function ReviewsSection({
  googleReviewsUrl = GOOGLE_REVIEWS_URL,
}: {
  googleReviewsUrl?: string;
}) {
  return (
    <>
      <section className="nlh-rev2-section" aria-label="Client Reviews">
        <div className="nlh-rev2-container">
          {/* Header Block */}
          <div className="nlh-rev2-header">
            <div className="nlh-rev2-badge">
              <span className="nlh-rev2-badge-dot" aria-hidden="true" />
              <span>Customer Testimonials</span>
            </div>

            <h2 className="nlh-rev2-title">
              5-Star Rated by{" "}
              <span className="nlh-rev2-accent">Kankakee County Neighbors</span>
            </h2>

            <div className="nlh-rev2-bars" aria-hidden="true">
              <span className="nlh-rev2-bar-primary" />
              <span className="nlh-rev2-bar-secondary" />
            </div>

            <p className="nlh-rev2-subtitle">
              Real, verified reviews from homeowners across Bradley,
              Bourbonnais, and Kankakee — rated 5 stars on Google, Thumbtack,
              and BBB, and voted Nextdoor Neighborhood Faves 2024–2026.
            </p>

            {/* Rating Summary Trust Bar + Direct Google Reviews Link */}
            <div className="nlh-rev2-summary-strip">
              <div className="nlh-rev2-summary-stars" aria-label="5 out of 5 stars">
                {[1, 2, 3, 4, 5].map((n) => (
                  <svg
                    key={n}
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="#FBBF24"
                    aria-hidden="true"
                  >
                    <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                  </svg>
                ))}
                <span className="nlh-rev2-summary-score">5.0</span>
              </div>
              <span className="nlh-rev2-summary-sep" aria-hidden="true">•</span>
              <span className="nlh-rev2-summary-label">
                Google · Thumbtack · BBB A+ Rated
              </span>
              <span className="nlh-rev2-summary-sep" aria-hidden="true">•</span>
              <a
                href={googleReviewsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="nlh-rev2-summary-link"
              >
                Read Google Reviews ↗
              </a>
              <span className="nlh-rev2-summary-sep" aria-hidden="true">•</span>
              <Link href="/reviews/" className="nlh-rev2-summary-link">
                All Platforms →
              </Link>
            </div>
          </div>

          {/* Deduplicated Interactive Reviews Carousel (Each review shown once) */}
          <div className="nlh-rev2-embed-wrap">
            <ReviewsEmbed kind="thumbtack" layout="carousel" />
          </div>
        </div>
      </section>

      {/* Luxury Midnight Navy Value Ribbon */}
      <div className="nlh-rev2-ribbon" aria-label="Core Values Ribbon">
        <div className="nlh-rev2-ribbon-inner">
          {VALUE_BADGES.map((label, idx) => (
            <React.Fragment key={label}>
              <span className="nlh-rev2-ribbon-item">{label}</span>
              {idx < VALUE_BADGES.length - 1 && (
                <span className="nlh-rev2-ribbon-star" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                  </svg>
                </span>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </>
  );
}
