import React from "react";
import Link from "next/link";
import ReviewsEmbed from "@/components/ReviewsEmbed";
import CtaSection from "@/components/home/CtaSection";
import PageHeader from "./PageHeader";
import { getCmsContent } from "@/lib/cms";
import siteData from "@/data/siteData.json";
import { PageContentNode } from "./extractPageContent";
import {
  GOOGLE_REVIEWS_URL,
  HOUSECALL_PRO_BOOKING_URL,
} from "@/lib/cms";

const BBB_REVIEWS_URL =
  "https://www.bbb.org/us/il/bradley/profile/handyman/the-next-level-handyman-llc-0654-1000104199/customer-reviews";
const BBB_LEAVE_URL =
  "https://www.bbb.org/us/il/bradley/profile/handyman/the-next-level-handyman-llc-0654-1000104199/leave-a-review";
const THUMBTACK_PROFILE_URL =
  "https://www.thumbtack.com/il/bradley/handyman/next-level-handyman-llc/service/452984072054259724";

const RIBBON_VALUES = [
  "Honor",
  "Respect",
  "Integrity",
  "30 Years Experience",
  "Upfront Flat-Rate Pricing",
];

function GoogleLogoSvg({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

function FiveStars({ color = "#F59E0B" }: { color?: string }) {
  return (
    <span className="nlh-revp-stars" aria-label="5 out of 5 stars">
      {[1, 2, 3, 4, 5].map((n) => (
        <svg
          key={n}
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill={color}
          aria-hidden="true"
        >
          <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
        </svg>
      ))}
    </span>
  );
}

export default async function DedicatedReviewsPage({
  pageTitle,
}: {
  pageTitle: string;
  elements?: PageContentNode[];
}) {
  const cms = await getCmsContent();
  const { phoneDisplay, phoneHref } = cms.business;
  const bbbCount = (
    ((siteData.reviews as Record<string, { items?: { rating?: string }[] }>).bbb
      ?.items || []) as { rating?: string }[]
  ).filter((r) => parseFloat(r.rating || "5") >= 4).length;
  const thumbtackCount = siteData.reviews.thumbtack.items.filter(
    (r) => parseFloat(r.rating) >= 4
  ).length;
  const googleCount = siteData.reviews.google.items.filter(
    (r) => parseFloat(r.rating) >= 4
  ).length;

  return (
    <div className="nlh-elec-page nlh-dp-page nlh-revp-page">
      <PageHeader
        eyebrow="5-Star Rated · Nextdoor Neighborhood Faves 2024–2026"
        title={pageTitle || "Customer Reviews"}
        subtitle="Real, verified reviews from homeowners across Bradley, Bourbonnais, Kankakee, and a 30-mile radius — rated 5 stars on BBB, Thumbtack, and Google."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: pageTitle || "Reviews" }]}
      />

      {/* Executive 3-Platform Quick-Jump Overview Strip */}
      <section className="nlh-revp-overview-band" aria-label="Verified Review Platforms">
        <div className="nlh-dp-container">
          <div className="nlh-revp-platform-cards">
            {/* Platform 1: BBB */}
            <a href="#bbb-reviews" className="nlh-revp-plat-card is-bbb">
              <div className="nlh-revp-plat-logo is-bbb">
                <img
                  src="https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376645/nextlevelhandy/images/bbb-logo__png.png"
                  alt="Better Business Bureau Logo"
                  width={34}
                  height={42}
                />
              </div>
              <div className="nlh-revp-plat-body">
                <div className="nlh-revp-plat-top">
                  <strong>Better Business Bureau</strong>
                  <span className="nlh-revp-plat-pill is-bbb">A+ Rated</span>
                </div>
                <div className="nlh-revp-plat-rating">
                  <FiveStars color="#005A8B" />
                  <span>5.0 ★ · {bbbCount} Verified Reviews</span>
                </div>
                <span className="nlh-revp-plat-jump">View BBB Block ↓</span>
              </div>
            </a>

            {/* Platform 2: Thumbtack */}
            <a href="#thumbtack-reviews" className="nlh-revp-plat-card is-thumbtack">
              <div className="nlh-revp-plat-logo is-thumbtack" aria-hidden="true">
                <span>T</span>
              </div>
              <div className="nlh-revp-plat-body">
                <div className="nlh-revp-plat-top">
                  <strong>Thumbtack</strong>
                  <span className="nlh-revp-plat-pill is-thumbtack">Top Pro</span>
                </div>
                <div className="nlh-revp-plat-rating">
                  <FiveStars color="#009FD9" />
                  <span>5.0 ★ · {thumbtackCount} Featured Reviews</span>
                </div>
                <span className="nlh-revp-plat-jump">View Thumbtack Block ↓</span>
              </div>
            </a>

            {/* Platform 3: Google */}
            <a href="#google-reviews" className="nlh-revp-plat-card is-google">
              <div className="nlh-revp-plat-logo is-google">
                <GoogleLogoSvg size={28} />
              </div>
              <div className="nlh-revp-plat-body">
                <div className="nlh-revp-plat-top">
                  <strong>Google Reviews</strong>
                  <span className="nlh-revp-plat-pill is-google">5.0 ★</span>
                </div>
                <div className="nlh-revp-plat-rating">
                  <FiveStars color="#F59E0B" />
                  <span>{googleCount} Verified Local Reviews</span>
                </div>
                <span className="nlh-revp-plat-jump">View Google Block ↓</span>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* Main 3 Platform Review Blocks */}
      <section className="nlh-revp-blocks-section">
        <div className="nlh-dp-container">
          <div className="nlh-revp-blocks-stack">
            {/* BLOCK 1: BETTER BUSINESS BUREAU (BBB) */}
            <article id="bbb-reviews" className="nlh-revp-block is-bbb">
              <header className="nlh-revp-block-head">
                <div className="nlh-revp-block-brand">
                  <div className="nlh-revp-brand-logo is-bbb">
                    <img
                      src="https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376645/nextlevelhandy/images/bbb-logo__png.png"
                      alt="BBB Accredited Business Logo"
                      width={42}
                      height={52}
                    />
                  </div>
                  <div>
                    <div className="nlh-revp-block-eyebrow is-bbb">
                      Block 01 · Better Business Bureau · {bbbCount} Five-Star Reviews
                    </div>
                    <h2 className="nlh-revp-block-title">
                      BBB A+ Accredited Reviews
                    </h2>
                    <p className="nlh-revp-block-sub">
                      Verified Better Business Bureau accreditation and customer
                      feedback for The Next Level Handyman LLC in Bradley, IL.
                    </p>
                  </div>
                </div>

                <div className="nlh-revp-block-actions">
                  <a
                    href={BBB_REVIEWS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nlh-revp-btn-outline"
                  >
                    View BBB Profile ↗
                  </a>
                  <a
                    href={BBB_LEAVE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nlh-revp-btn-primary is-bbb"
                  >
                    Leave a BBB Review →
                  </a>
                </div>
              </header>

              <div className="nlh-revp-block-body">
                <ReviewsEmbed kind="bbb" layout="block" />
              </div>
            </article>

            {/* BLOCK 2: THUMBTACK */}
            <article id="thumbtack-reviews" className="nlh-revp-block is-thumbtack">
              <header className="nlh-revp-block-head">
                <div className="nlh-revp-block-brand">
                  <div className="nlh-revp-brand-logo is-thumbtack" aria-hidden="true">
                    <span>T</span>
                  </div>
                  <div>
                    <div className="nlh-revp-block-eyebrow is-thumbtack">
                      Block 02 · Thumbtack Top Pro · {thumbtackCount} Verified Reviews
                    </div>
                    <h2 className="nlh-revp-block-title">
                      Thumbtack Customer Reviews
                    </h2>
                    <p className="nlh-revp-block-sub">
                      Verified reviews from homeowners who hired Ken and our
                      team through Thumbtack across Kankakee County.
                    </p>
                  </div>
                </div>

                <div className="nlh-revp-block-actions">
                  <a
                    href={THUMBTACK_PROFILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nlh-revp-btn-outline"
                  >
                    View on Thumbtack ↗
                  </a>
                  <a
                    href={HOUSECALL_PRO_BOOKING_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nlh-revp-btn-primary is-thumbtack"
                  >
                    Book Online Now →
                  </a>
                </div>
              </header>

              <div className="nlh-revp-block-body">
                <ReviewsEmbed kind="thumbtack" layout="block" />
              </div>
            </article>

            {/* BLOCK 3: GOOGLE REVIEWS */}
            <article id="google-reviews" className="nlh-revp-block is-google">
              <header className="nlh-revp-block-head">
                <div className="nlh-revp-block-brand">
                  <div className="nlh-revp-brand-logo is-google">
                    <GoogleLogoSvg size={34} />
                  </div>
                  <div>
                    <div className="nlh-revp-block-eyebrow is-google">
                      Block 03 · Google Verified · {googleCount} Five-Star Reviews
                    </div>
                    <h2 className="nlh-revp-block-title">
                      Google Customer Reviews
                    </h2>
                    <p className="nlh-revp-block-sub">
                      Authentic 5-star Google reviews from neighbors in Bradley,
                      Bourbonnais, Kankakee, and surrounding towns.
                    </p>
                  </div>
                </div>

                <div className="nlh-revp-block-actions">
                  <a
                    href={GOOGLE_REVIEWS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nlh-revp-btn-outline"
                  >
                    Read All on Google ↗
                  </a>
                  <a
                    href={GOOGLE_REVIEWS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nlh-revp-btn-primary is-google"
                  >
                    Leave a Google Review →
                  </a>
                </div>
              </header>

              <div className="nlh-revp-block-body">
                <ReviewsEmbed kind="google" layout="block" />
              </div>
            </article>
          </div>

          {/* Bottom Quick Quote Strip */}
          <div className="nlh-revp-bottom-strip">
            <div>
              <strong>Ready to experience 5-star handyman service?</strong>
              <span>
                Check our upfront flat-rate prices online or call Ken directly at{" "}
                {phoneDisplay}.
              </span>
            </div>
            <div className="nlh-revp-bottom-actions">
              <Link href="/quote/" className="nlh-revp-btn-primary is-google">
                Instant Price Calculator →
              </Link>
              <a href={phoneHref} className="nlh-revp-btn-outline">
                Call {phoneDisplay}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Luxury Midnight Navy Credibility Ribbon */}
      <div className="nlh-rev2-ribbon" aria-label="Core Values">
        <div className="nlh-rev2-ribbon-inner">
          {RIBBON_VALUES.map((val, idx) => (
            <React.Fragment key={val}>
              {idx > 0 && (
                <span className="nlh-rev2-ribbon-star" aria-hidden="true">
                  ★
                </span>
              )}
              <span className="nlh-rev2-ribbon-word">{val}</span>
            </React.Fragment>
          ))}
        </div>
      </div>

      <CtaSection />
    </div>
  );
}
