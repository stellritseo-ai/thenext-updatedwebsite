import React from "react";
import Link from "next/link";
import {
  CmsSiteContent,
  DEFAULT_CMS_CONTENT,
  HOUSECALL_PRO_BOOKING_URL,
} from "@/lib/cms";

const METRICS = [
  { value: "30+", label: "Years Experience" },
  { value: "A+", label: "BBB Accredited" },
  { value: "3×", label: "Nextdoor Faves" },
];

function getPointIcon(index: number) {
  switch (index % 5) {
    case 0:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="1" x2="12" y2="23" />
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <polyline points="9 15 11 17 15 13" />
        </svg>
      );
    case 3:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <polyline points="9 12 11 14 15 10" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      );
  }
}

export default function WhyChooseUsSection({
  data = DEFAULT_CMS_CONTENT.whyChooseUs,
  bookingUrl = HOUSECALL_PRO_BOOKING_URL,
}: {
  data?: CmsSiteContent["whyChooseUs"];
  bookingUrl?: string;
}) {
  return (
    <section className="nlh-why2-section" aria-label="Why Choose Us">
      <div className="nlh-why2-container">
        <div className="nlh-why2-grid">
          {/* Left Column: Values Statement + 5 Selling Points + Dual CTAs */}
          <div className="nlh-why2-content">
            <div className="nlh-why2-badge">
              <span className="nlh-why2-ping-wrap" aria-hidden="true">
                <span className="nlh-why2-ping-ring" />
                <span className="nlh-why2-ping-dot" />
              </span>
              <span>{data.badge}</span>
            </div>

            <h2 className="nlh-why2-title">{data.heading}</h2>

            <div className="nlh-why2-bars" aria-hidden="true">
              <span className="nlh-why2-bar-primary" />
              <span className="nlh-why2-bar-secondary" />
            </div>

            {/* Values Statement */}
            <blockquote className="nlh-why2-values-box">
              <p>{data.valuesStatement}</p>
            </blockquote>

            {/* 5 Compact Interactive Cards */}
            <div className="nlh-why2-list">
              {data.points.map((item, idx) => (
                <div key={item.id || idx} className="nlh-why2-item">
                  <div className="nlh-why2-item-icon" aria-hidden="true">
                    {getPointIcon(idx)}
                  </div>
                  <div className="nlh-why2-item-body">
                    <h3 className="nlh-why2-item-title">{item.title}</h3>
                    <p className="nlh-why2-item-desc">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="nlh-why2-actions">
              <a
                href={bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="nlh-why2-btn-orange"
              >
                <span>Book Online Now</span>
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
              </a>
              <Link href="/quote/" className="nlh-why2-btn-dark">
                <span>See Instant Prices</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Framed Ken Farris Showcase + Metrics Row */}
          <div className="nlh-why2-media-col">
            <div className="nlh-why2-photo-card">
              <img
                src={data.imageUrl}
                alt={data.imageAlt}
                loading="lazy"
                className="nlh-why2-photo"
              />
              <div className="nlh-why2-photo-scrim" aria-hidden="true" />

              <div className="nlh-why2-top-chip">
                <span className="nlh-why2-star" aria-hidden="true">★</span>
                <span>5-Star Rated on Google, Thumbtack &amp; BBB</span>
              </div>

              <div className="nlh-why2-glass-card">
                <div>
                  <span className="nlh-why2-glass-eyebrow">
                    Family Owned in Bradley, IL
                  </span>
                  <div className="nlh-why2-glass-title">Ken Farris</div>
                  <div className="nlh-why2-glass-sub">
                    Honor • Respect • Integrity — 30 Years Serving Neighbors
                  </div>
                </div>
                <span className="nlh-why2-glass-pill">BBB A+</span>
              </div>
            </div>

            <div className="nlh-why2-metrics">
              {METRICS.map((m) => (
                <div key={m.label} className="nlh-why2-metric-card">
                  <span className="nlh-why2-metric-val">{m.value}</span>
                  <span className="nlh-why2-metric-label">{m.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
