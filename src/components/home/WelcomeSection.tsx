"use client";

import React from "react";
import Link from "next/link";
import { HOUSECALL_PRO_BOOKING_URL } from "@/lib/cms-defaults";
import { useSiteContact } from "@/components/SiteContactProvider";

const WELCOME_HIGHLIGHTS = [
  {
    id: "tv-mounting",
    href: "/quote/?service=tv-mounting",
    containerId: "bc7dce4",
    imgWidgetId: "64d0df9",
    headingWidgetId: "810e0f1",
    img: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797539392/nextlevelhandy/icons/welcome-tv-mounting.png",
    title: "TV Mounting",
    price: "From $185",
  },
  {
    id: "light-fixture-replacement",
    href: "/quote/?service=light-fixture-replacement",
    containerId: "541952d",
    imgWidgetId: "e017725",
    headingWidgetId: "dae4a2d",
    img: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797539393/nextlevelhandy/icons/welcome-light-fixture-replacement.png",
    title: "Light Fixtures",
    price: "From $150",
  },
  {
    id: "ceiling-fan-installation",
    href: "/quote/?service=ceiling-fan-installation",
    containerId: "61393c0",
    imgWidgetId: "9bdfe88",
    headingWidgetId: "a057b6b",
    img: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797539395/nextlevelhandy/icons/welcome-ceiling-fan-installation.png",
    title: "Ceiling Fans",
    price: "From $225",
  },
  {
    id: "faucet-replacement",
    href: "/quote/?service=faucet-replacement",
    containerId: "b5fa2a1",
    imgWidgetId: "c32bfcd",
    headingWidgetId: "e35fb52",
    img: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797539397/nextlevelhandy/icons/welcome-faucet-replacement.png",
    title: "Faucets & Toilets",
    price: "From $200",
  },
  {
    id: "drywall-patch",
    href: "/quote/?service=drywall-patch",
    containerId: "b102c65",
    imgWidgetId: "0e3b8f8",
    headingWidgetId: "f4aeea9",
    img: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797539398/nextlevelhandy/icons/welcome-drywall-patch.png",
    title: "Drywall Patch",
    price: "From $250",
  },
  {
    id: "interior-wall-painting",
    href: "/quote/?service=interior-wall-painting",
    containerId: "1d70031",
    imgWidgetId: "22c0169",
    headingWidgetId: "50f800d",
    img: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797539400/nextlevelhandy/icons/welcome-interior-wall-painting.png",
    title: "Interior Painting",
    price: "From $350",
  },
  {
    id: "furniture-assembly",
    href: "/quote/?service=furniture-assembly",
    containerId: "f16dd99",
    imgWidgetId: "71074fd",
    headingWidgetId: "e33d3ac",
    img: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797539401/nextlevelhandy/icons/welcome-furniture-assembly.png",
    title: "Furniture Assembly",
    price: "From $200",
  },
  {
    id: "gutter-cleaning",
    href: "/quote/?service=gutter-cleaning",
    containerId: "099fc8f",
    imgWidgetId: "893b1c0",
    headingWidgetId: "75fa9de",
    img: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797539403/nextlevelhandy/icons/welcome-gutter-cleaning.png",
    title: "Gutters & Vents",
    price: "From $150",
  },
  {
    id: "outlet-switch-smoke-detector",
    href: "/quote/?service=outlet-switch-smoke-detector",
    containerId: "099fc90",
    imgWidgetId: "893b1c1",
    headingWidgetId: "75fa9df",
    img: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797539405/nextlevelhandy/icons/welcome-outlet-switch-smoke-detector.png",
    title: "Outlets & Switches",
    price: "From $125",
  },
  {
    id: "door-repair-adjustment",
    href: "/quote/?service=door-repair-adjustment",
    containerId: "099fc91",
    imgWidgetId: "893b1c2",
    headingWidgetId: "75fa9e0",
    img: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797539406/nextlevelhandy/icons/welcome-door-repair-adjustment.png",
    title: "Doors & Hardware",
    price: "From $125",
  },
];

export default function WelcomeSection() {
  const { phoneDisplay, phoneHref } = useSiteContact();
  return (
    <section
      className="elementor-element elementor-element-653af6f e-con-full e-flex e-con e-parent nlh-welcome-section"
      data-id="653af6f"
      data-element_type="container"
      aria-label="Welcome"
    >
      <div
        className="elementor-element elementor-element-7fa8e2a e-con-full e-flex e-con e-child"
        data-id="7fa8e2a"
        data-element_type="container"
      >
        <div
          className="elementor-element elementor-element-e09c374 e-con-full e-flex e-con e-child"
          data-id="e09c374"
          data-element_type="container"
        >
          {/* Intro Text + Image Row */}
          <div
            className="elementor-element elementor-element-d4c206a e-con-full e-flex e-con e-child"
            data-id="d4c206a"
            data-element_type="container"
          >
            {/* Left Content Column */}
            <div
              className="elementor-element elementor-element-decae5d e-con-full e-flex e-con e-child nlh-welcome-left"
              data-id="decae5d"
              data-element_type="container"
            >
              {/* Trust Badge Eyebrow */}
              <div className="nlh-welcome-badge">
                <span className="nlh-welcome-badge-icon" aria-hidden="true">★</span>
                <span>Insured · BBB A+ Rated · Family Owned in Bradley</span>
              </div>

              {/* Main Headline */}
              <h2 className="nlh-welcome-title">
                Trusted Handyman Repairs with{" "}
                <span className="nlh-welcome-title-accent">
                  30 Years of Experience
                </span>
              </h2>

              {/* Lead Paragraph */}
              <p className="nlh-welcome-desc">
                Welcome to <strong>The Next Level Handyman LLC</strong>, your
                trusted local handyman for home repairs, fixture installs, and
                small home improvement projects. Owner Ken Farris brings three
                decades of hands-on experience to every job — with upfront
                flat-rate prices you see before you book, zero material markups,
                and fast online scheduling across Bradley, Bourbonnais,
                Kankakee, and a 30-mile radius.
              </p>

              {/* Value Checklist */}
              <ul className="nlh-welcome-features" role="list">
                <li>
                  <svg
                    className="nlh-check-icon"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>Upfront Flat-Rate Pricing — Zero Material Markups</span>
                </li>
                <li>
                  <svg
                    className="nlh-check-icon"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>Serving Bradley, Kankakee, Iroquois &amp; Will County (30 Miles)</span>
                </li>
                <li>
                  <svg
                    className="nlh-check-icon"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>5-Star Rated on Google, Thumbtack &amp; BBB • 3× Nextdoor Faves</span>
                </li>
              </ul>

              {/* Dual Action Buttons */}
              <div className="nlh-welcome-actions">
                <a
                  href={HOUSECALL_PRO_BOOKING_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nlh-welcome-btn-primary"
                >
                  <span>Book Online Now</span>
                  <svg
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </a>

                <a
                  href={phoneHref}
                  className="nlh-welcome-btn-secondary"
                  aria-label={`Call Ken Direct at ${phoneDisplay}`}
                >
                  <span className="nlh-welcome-phone-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.25 1.02l-2.2 2.2z" />
                    </svg>
                  </span>
                  <div className="nlh-welcome-phone-text">
                    <span className="nlh-welcome-phone-label">Call Ken Direct</span>
                    <span className="nlh-welcome-phone-val">{phoneDisplay}</span>
                  </div>
                </a>
              </div>
            </div>

            {/* Right Image Column with Floating Trust Badge */}
            <div
              className="elementor-element elementor-element-60f653b e-con-full e-flex e-con e-child nlh-welcome-right"
              data-id="60f653b"
              data-element_type="container"
            >
              <div className="nlh-welcome-img-card">
                <img
                  src="https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376644/nextlevelhandy/images/about-img__png.png"
                  alt="The Next Level Handyman LLC master craftsman Ken Farris"
                  width={370}
                  height={404}
                  loading="lazy"
                  className="nlh-welcome-photo"
                />
                <div className="nlh-welcome-floating-badge">
                  <div className="nlh-floating-badge-icon" aria-hidden="true">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="12" cy="8" r="7" />
                      <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
                    </svg>
                  </div>
                  <div className="nlh-floating-badge-text">
                    <span className="nlh-badge-title">30+ Years</span>
                    <span className="nlh-badge-sub">Master Craftsman</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 8 Specialty Icon Cards Strip - Infinite Scroll Right to Left */}
          <div
            className="elementor-element elementor-element-8250cbc e-con-full e-flex e-con e-child nlh-welcome-marquee-wrapper"
            data-id="8250cbc"
            data-element_type="container"
          >
            <div
              className="nlh-marquee-viewport"
              tabIndex={0}
              aria-label="Specialty Services Carousel"
            >
              <div className="nlh-marquee-track">
                {/* First Set of Items */}
                {WELCOME_HIGHLIGHTS.map((card) => (
                  <Link
                    key={`first-${card.id}`}
                    href={card.href}
                    className="nlh-marquee-card"
                  >
                    <div className="elementor-widget-image">
                      <img
                        src={card.img}
                        alt={card.title}
                        width={52}
                        height={52}
                        loading="lazy"
                      />
                    </div>
                    <h3 className="elementor-heading-title">{card.title}</h3>
                    <span className="nlh-marquee-price">{card.price}</span>
                  </Link>
                ))}

                {/* Duplicated Set for Seamless Infinite Loop */}
                {WELCOME_HIGHLIGHTS.map((card) => (
                  <Link
                    key={`second-${card.id}`}
                    href={card.href}
                    className="nlh-marquee-card"
                    aria-hidden="true"
                    tabIndex={-1}
                  >
                    <div className="elementor-widget-image">
                      <img
                        src={card.img}
                        alt=""
                        width={52}
                        height={52}
                        loading="lazy"
                      />
                    </div>
                    <span className="elementor-heading-title">
                      {card.title}
                    </span>
                    <span className="nlh-marquee-price">{card.price}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
