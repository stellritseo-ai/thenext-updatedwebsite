"use client";

import React, { useState } from "react";
import Link from "next/link";
import HeroSlideshow, { SlideItem } from "@/components/HeroSlideshow";
import {
  useBookingModal,
  HCP_BOOKING_TOKEN,
  HCP_ORG_NAME,
} from "@/components/BookingModalProvider";
import {
  CmsSiteContent,
  DEFAULT_CMS_CONTENT,
} from "@/lib/cms-defaults";

export default function HeroSection({
  hero = DEFAULT_CMS_CONTENT.hero,
  business = DEFAULT_CMS_CONTENT.business,
}: {
  hero?: CmsSiteContent["hero"];
  business?: CmsSiteContent["business"];
}) {
  const [activeSlide, setActiveSlide] = useState(0);
  const { openBookingModal } = useBookingModal();
  const slides: SlideItem[] = (hero.slides || DEFAULT_CMS_CONTENT.hero.slides).map(
    (s, idx) => ({
      id: idx + 1,
      url: s.url,
      alt: s.alt,
      caption: s.caption,
    })
  );

  return (
    <section
      className="elementor-element elementor-element-d8f5a39 nlh-hero-section"
      data-id="d8f5a39"
      data-element_type="container"
      aria-label="The Next Level Handyman Hero"
    >
      {/* 1. Full-Width 100% Background Slideshow */}
      <HeroSlideshow
        slides={slides}
        activeIndex={activeSlide}
        onSlideChange={setActiveSlide}
      />

      {/* 2. Main Hero Inner Content */}
      <div className="nlh-hero-inner">
        <div className="nlh-hero-content">
          <div className="nlh-hero-badge">
            <span className="nlh-hero-badge-star" aria-hidden="true">★</span>
            <span>{hero.badge}</span>
          </div>

          <h1 className="nlh-hero-title">
            <span className="nlh-hero-brand-line">{business.name}</span>
            <span className="nlh-hero-title-accent">{hero.headline}</span>
          </h1>

          <p className="nlh-hero-slogan">
            Don&apos;t settle. Call the Next Level.
          </p>

          <p className="nlh-hero-desc">{hero.subheadline}</p>

          <div className="nlh-hero-actions">
            <button
              type="button"
              data-token={HCP_BOOKING_TOKEN}
              data-orgname={HCP_ORG_NAME}
              onClick={openBookingModal}
              className="nlh-hero-btn-primary"
            >
              <span>{hero.primaryCtaText || "Book Online Now"}</span>
              <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            <a
              href={business.phoneHref || "tel:+18154012059"}
              className="nlh-hero-btn-secondary"
              aria-label={`Call Us at ${business.phoneDisplay || "(815) 401-2059"}`}
            >
              <span className="nlh-phone-badge" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.25 1.02l-2.2 2.2z" />
                </svg>
              </span>
              <span>Call Us {business.phoneDisplay || "(815) 401-2059"}</span>
            </a>

            <Link href="/quote/" className="nlh-hero-btn-quote">
              <span>Instant Price Calculator →</span>
            </Link>
          </div>

          <p className="nlh-hero-booking-tip">
            Have a lockbox code, gate or door code, directions, or a promotion
            or coupon code? Add it in the <strong>Additional details</strong>{" "}
            box when you book.
          </p>

          <p className="nlh-hero-trust-line">{hero.trustLine}</p>
        </div>
      </div>

      {/* 4. Interactive Slide Selectors */}
      <div className="nlh-hero-slide-nav" aria-label="Hero Slide Controls">
        {slides.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            className={`nlh-hero-slide-dot${idx === activeSlide ? " is-active" : ""}`}
            onClick={() => setActiveSlide(idx)}
            aria-label={`Switch to slide ${idx + 1}: ${slide.caption}`}
            aria-current={idx === activeSlide ? "true" : undefined}
          />
        ))}
      </div>

      {/* 5. Bottom Credibility & Stats Ribbon */}
      <div className="nlh-hero-stats-strip">
        <div className="nlh-hero-stats-inner">
          <div className="nlh-hero-stat-item">
            <span className="nlh-hero-stat-num">30+</span>
            <div className="nlh-hero-stat-text">
              <span className="nlh-hero-stat-title">Years of Experience</span>
              <span className="nlh-hero-stat-sub">Family Owned in Bradley, IL</span>
            </div>
          </div>

          <div className="nlh-hero-stat-item">
            <span className="nlh-hero-stat-num">$0</span>
            <div className="nlh-hero-stat-text">
              <span className="nlh-hero-stat-title">Material Markups</span>
              <span className="nlh-hero-stat-sub">Flat-Rate Upfront Prices</span>
            </div>
          </div>

          <div className="nlh-hero-stat-item">
            <span className="nlh-hero-stat-num">A+</span>
            <div className="nlh-hero-stat-text">
              <span className="nlh-hero-stat-title">Insured &amp; BBB Rated</span>
              <span className="nlh-hero-stat-sub">5-Star Google, Thumbtack &amp; BBB</span>
            </div>
          </div>

          <div className="nlh-hero-stat-item">
            <span className="nlh-hero-stat-num">3×</span>
            <div className="nlh-hero-stat-text">
              <span className="nlh-hero-stat-title">Nextdoor Faves Winner</span>
              <span className="nlh-hero-stat-sub">2024, 2025 &amp; 2026 Neighbor Choice</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
