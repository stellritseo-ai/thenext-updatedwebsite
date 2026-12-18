import React from "react";
import {
  CmsSiteContent,
  GIFT_UP_CHECKOUT_URL,
  getCmsContent,
} from "@/lib/cms";
import BookOnlineTrigger from "@/components/BookOnlineTrigger";

const CTA_PERKS = [
  "Upfront Flat-Rate Prices",
  "Zero Material Markups",
  "Insured & BBB A+ Rated",
  "Nextdoor Faves 2024–2026",
];

export default async function CtaSection({
  data: dataProp,
  business: businessProp,
}: {
  data?: CmsSiteContent["closingCta"];
  business?: CmsSiteContent["business"];
}) {
  const cms = !dataProp || !businessProp ? await getCmsContent() : null;
  const data = dataProp || cms!.closingCta;
  const business = businessProp || cms!.business;
  return (
    <section className="nlh-cta2-section" aria-label="Call to Action">
      <div className="nlh-cta2-container">
        <div className="nlh-cta2-banner">
          {/* Atmospheric Background Image + Rich Navy Scrim + Glow Orbs */}
          <div className="nlh-cta2-bg" aria-hidden="true">
            <img
              src="https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376646/nextlevelhandy/images/estimate-bg__png.png"
              alt=""
              loading="lazy"
              className="nlh-cta2-bg-img"
            />
            <div className="nlh-cta2-bg-scrim" />
            <div className="nlh-cta2-glow-left" />
            <div className="nlh-cta2-glow-right" />
            <div className="nlh-cta2-top-sheen" />
          </div>

          <div className="nlh-cta2-grid">
            {/* Left Column */}
            <div className="nlh-cta2-left">
              <div className="nlh-cta2-pill">
                <span className="nlh-cta2-ping-wrap" aria-hidden="true">
                  <span className="nlh-cta2-ping-ring" />
                  <span className="nlh-cta2-ping-dot" />
                </span>
                <span>{data.badge}</span>
              </div>

              <h2 className="nlh-cta2-title">{data.heading}</h2>

              <p className="nlh-cta2-slogan">
                Don&apos;t settle. Call the Next Level.
              </p>

              <p className="nlh-cta2-desc">{data.text}</p>

              <ul className="nlh-cta2-perks" role="list">
                {CTA_PERKS.map((perk) => (
                  <li key={perk} className="nlh-cta2-perk-item">
                    <span className="nlh-cta2-perk-icon" aria-hidden="true">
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
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right Column: Frosted Action Pod */}
            <div className="nlh-cta2-right">
              <div className="nlh-cta2-action-card">
                <BookOnlineTrigger className="nlh-cta2-btn-primary">
                  <span>{data.primaryCtaText || "Book Online Now"}</span>
                  <svg
                    width="16"
                    height="16"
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

                <p className="nlh-cta2-booking-tip">
                  Lockbox/gate codes, directions, or promo/coupon codes? Add
                  them in the <strong>Additional details</strong> box when you
                  book.
                </p>

                <a
                  href={business.phoneHref || "tel:+18154012059"}
                  className="nlh-cta2-phone-card"
                  aria-label={`Call ${business.name} at ${business.phoneDisplay}`}
                >
                  <span className="nlh-cta2-phone-icon" aria-hidden="true">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                  </span>
                  <div className="nlh-cta2-phone-meta">
                    <span className="nlh-cta2-phone-label">
                      {data.secondaryCtaText || `Call ${business.phoneDisplay}`}
                    </span>
                    <span className="nlh-cta2-phone-num">
                      {business.phoneDisplay}
                    </span>
                  </div>
                </a>

                <a
                  href={business.giftCardUrl || GIFT_UP_CHECKOUT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nlh-cta2-gift-link"
                >
                  <span>Give the Gift of Home Repairs — Buy Gift Cards ↗</span>
                </a>

                <div className="nlh-cta2-availability">
                  <span className="nlh-cta2-green-dot" aria-hidden="true" />
                  <span>30-Mile Bradley Radius • Mon–Fri 9 AM–5 PM</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
