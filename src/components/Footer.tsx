"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GIFT_UP_CHECKOUT_URL } from "@/lib/cms-defaults";
import { useSiteContact } from "@/components/SiteContactProvider";
import BookOnlineTrigger from "@/components/BookOnlineTrigger";

const QUICK_LINKS = [
  { text: "Home", href: "/" },
  { text: "Instant Price", href: "/quote/" },
  { text: "Services", href: "/services/" },
  { text: "About Us", href: "/about-us/" },
  { text: "Our Works", href: "/our-works/" },
  { text: "Reviews", href: "/reviews/" },
  { text: "Careers", href: "/careers/" },
  { text: "Contact Us", href: "/contact-us/" },
];

const HANDYMAN_SERVICE_LINKS = [
  { text: "TV Mounting ($185)", href: "/quote/?service=tv-mounting" },
  { text: "Light Fixtures ($150)", href: "/quote/?service=light-fixture-replacement" },
  { text: "Ceiling Fans ($225)", href: "/quote/?service=ceiling-fan-installation" },
  { text: "Faucets & Toilets ($200+)", href: "/quote/?service=faucet-replacement" },
  { text: "Drywall & Painting ($250+)", href: "/quote/?service=drywall-patch" },
  { text: "Doors & Grab Bars ($125+)", href: "/quote/?service=door-repair-adjustment" },
  { text: "Gutters & Dryer Vents ($150)", href: "/quote/?service=gutter-cleaning" },
];

const KEYWORD_TAGS = [
  {
    text: "handyman near me Bradley IL",
    href: "/2026/03/30/handyman-near-me-bradley-il/",
  },
  { text: "handyman services Kankakee County", href: "/handyman/" },
  { text: "flat-rate handyman Bourbonnais", href: "/quote/" },
  { text: "TV mounting & ceiling fan install", href: "/quote/" },
  { text: "drywall patch Bradley IL", href: "/drywall-contractors/" },
  { text: "BBB A+ rated handyman", href: "/reviews/" },
  { text: "30 years experience handyman", href: "/about-us/" },
];

const SOCIALS = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/TheNextLevelHandymanLLC/",
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
  {
    label: "Thumbtack",
    href: "https://www.thumbtack.com/il/bradley/handyman/next-level-handyman-llc/service/452984072054259724",
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
      </svg>
    ),
  },
  {
    label: "Google Maps",
    href: "https://www.google.com/maps/place/The+Next+Level+Handyman+LLC/data=!4m2!3m1!1s0x0:0xe058416277ae1f89",
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    ),
  },
];

export default function Footer() {
  const pathname = usePathname() || "/";
  const { phoneDisplay, phoneHref, email, emailHref } = useSiteContact();
  if (pathname.startsWith("/admin")) return null;

  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer className="nlh-efoot">
      <div className="nlh-efoot-grid-bg" aria-hidden="true" />
      <div className="nlh-efoot-blob-1" aria-hidden="true" />
      <div className="nlh-efoot-blob-2" aria-hidden="true" />

      <div className="nlh-efoot-container">
        <div className="nlh-efoot-main-grid">
          {/* Col 1 (Span 4): Brand Logo, Description, Socials & Trust Badges */}
          <div className="nlh-efoot-brand-col">
            <Link href="/" className="nlh-efoot-brand-link">
              <img
                src="https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376646/nextlevelhandy/images/cropped-logo-4__png.png"
                alt="The Next Level Handyman LLC Logo"
                className="nlh-efoot-logo"
              />
              <div className="nlh-efoot-brand-meta">
                <span className="nlh-efoot-brand-name">
                  The Next Level Handyman LLC
                </span>
                <span className="nlh-efoot-brand-slogan">
                  Don&apos;t settle. Call the Next Level.
                </span>
                <span className="nlh-efoot-brand-sub">
                  Bradley, IL • 30+ Years Experience
                </span>
              </div>
            </Link>

            <p className="nlh-efoot-desc">
              Trusted handyman repairs and small home improvement projects with
              upfront flat-rate pricing, no material markups, and easy online
              booking across Bradley, Bourbonnais, Kankakee, and a 30-mile
              radius.
            </p>

            <div className="nlh-efoot-socials">
              {SOCIALS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="nlh-efoot-social-btn"
                >
                  {s.icon}
                </a>
              ))}
              <a
                href={GIFT_UP_CHECKOUT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="nlh-efoot-gift-pill"
              >
                Gift Cards ↗
              </a>
            </div>

            <div className="nlh-efoot-badges">
              <span className="nlh-efoot-badge">
                <span className="nlh-efoot-dot-green" aria-hidden="true" />
                Insured &amp; BBB A+ Rated
              </span>
              <span className="nlh-efoot-badge">
                <span className="nlh-efoot-dot-green" aria-hidden="true" />
                Nextdoor Faves 2024–2026
              </span>
            </div>

            <div className="nlh-efoot-bbb-wrap">
              <a
                href="https://www.bbb.org/us/il/bradley/profile/handyman/the-next-level-handyman-llc-0654-1000104199"
                target="_blank"
                rel="noopener noreferrer"
                className="nlh-efoot-bbb-card"
                aria-label="Verify The Next Level Handyman LLC BBB Accredited Business A+ Profile"
              >
                <span className="nlh-efoot-bbb-img-box">
                  <img
                    src="https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376645/nextlevelhandy/images/bbb-logo__png.png"
                    alt="BBB Accredited Business"
                    className="nlh-efoot-bbb-img"
                  />
                </span>
                <span className="nlh-efoot-bbb-meta">
                  <span className="nlh-efoot-bbb-title">
                    BBB Accredited Business
                  </span>
                  <span className="nlh-efoot-bbb-sub">
                    A+ Rated • Click to Verify ↗
                  </span>
                </span>
              </a>
            </div>
          </div>

          {/* Col 2 (Span 2): Quick Links */}
          <div className="nlh-efoot-links-col">
            <div className="nlh-efoot-col-heading">Quick Links</div>
            <ul className="nlh-efoot-links-list">
              {QUICK_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="nlh-efoot-link">
                    {item.text}
                  </Link>
                </li>
              ))}
              <li>
                <BookOnlineTrigger className="nlh-efoot-link">
                  Book Online Now
                </BookOnlineTrigger>
              </li>
            </ul>
          </div>

          {/* Col 3 (Span 2): Handyman Services (No Remodeling) */}
          <div className="nlh-efoot-links-col">
            <div className="nlh-efoot-col-heading">Handyman Services</div>
            <ul className="nlh-efoot-links-list">
              {HANDYMAN_SERVICE_LINKS.map((item) => (
                <li key={item.text}>
                  <Link href={item.href} className="nlh-efoot-link">
                    {item.text}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4 (Span 4): Contact Info + Working Hours Card */}
          <div className="nlh-efoot-contact-hours-col">
            <div>
              <div className="nlh-efoot-col-heading">Contact Info</div>
              <ul className="nlh-efoot-contact-list">
                <li>
                  <a href={phoneHref} className="nlh-efoot-contact-row">
                    <span className="nlh-efoot-contact-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                      </svg>
                    </span>
                    <div className="nlh-efoot-contact-text">
                      <span className="nlh-efoot-contact-label">Phone</span>
                      <span className="nlh-efoot-contact-val">
                        {phoneDisplay}
                      </span>
                    </div>
                  </a>
                </li>

                <li>
                  <a
                    href={emailHref}
                    className="nlh-efoot-contact-row"
                  >
                    <span className="nlh-efoot-contact-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                        <polyline points="22,6 12,13 2,6" />
                      </svg>
                    </span>
                    <div className="nlh-efoot-contact-text">
                      <span className="nlh-efoot-contact-label">Email</span>
                      <span className="nlh-efoot-contact-val nlh-efoot-break">
                        {email}
                      </span>
                    </div>
                  </a>
                </li>

                <li>
                  <a
                    href="https://maps.google.com/?q=349+S+Fulton+Ave+Bradley+IL+60915"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nlh-efoot-contact-row"
                  >
                    <span className="nlh-efoot-contact-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                    </span>
                    <div className="nlh-efoot-contact-text">
                      <span className="nlh-efoot-contact-label">Address</span>
                      <span className="nlh-efoot-contact-val">
                        349 S Fulton Ave, Bradley, IL 60915
                      </span>
                    </div>
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <div className="nlh-efoot-col-heading">Business Hours</div>
              <div className="nlh-efoot-hours-card">
                <div className="nlh-efoot-hours-status">
                  <span className="nlh-efoot-dot-orange-wrap" aria-hidden="true">
                    <span className="nlh-efoot-dot-orange-ping" />
                    <span className="nlh-efoot-dot-orange" />
                  </span>
                  <span>Online Booking Open</span>
                </div>
                <p className="nlh-efoot-hours-copy">
                  Serving Bradley, IL and a 30-mile radius across Kankakee,
                  Iroquois &amp; Will County.
                </p>
                <div className="nlh-efoot-hours-times">
                  <span className="nlh-efoot-hours-label">Hours:</span>
                  <span>Monday to Friday: 9 a.m. to 5 p.m.</span>
                  <span>Saturday and Sunday: Closed.</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Centered Slogan & Bible Verse Underneath Contact Information */}
        <div className="nlh-efoot-verse-wrap">
          <p className="nlh-efoot-slogan-banner">
            Don&apos;t settle. Call the Next Level.
          </p>
          <p className="nlh-efoot-verse">
            &ldquo;Whatever you do, work at it with all your heart, as working
            for the Lord, not for human masters.&rdquo; &mdash;{" "}
            <span>Colossians 3:23 (NIV)</span>
          </p>
        </div>

        {/* Inline Handyman SEO Tags Strip */}
        <div className="nlh-efoot-tags-strip">
          <ul className="nlh-efoot-tags-list">
            {KEYWORD_TAGS.map((tag) => (
              <li key={tag.text}>
                {tag.href ? (
                  <Link href={tag.href} className="nlh-efoot-tag nlh-efoot-tag-link">
                    {tag.text}
                  </Link>
                ) : (
                  <span className="nlh-efoot-tag">{tag.text}</span>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom Copyright & Back to Top Bar */}
        <div className="nlh-efoot-bottom">
          <p className="nlh-efoot-copy">
            &copy; {currentYear} The Next Level Handyman LLC. All Rights
            Reserved. Developed by{" "}
            <a
              href="https://stellrit.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="nlh-efoot-designer"
            >
              StellR IT LLC
            </a>
          </p>

          <div className="nlh-efoot-bottom-right">
            <p className="nlh-efoot-creds">
              Family Owned in Bradley • Insured • BBB A+ Rated
            </p>
            <button
              type="button"
              onClick={scrollToTop}
              className="nlh-efoot-top-btn"
              aria-label="Back to top"
            >
              <span>Back to Top</span>
              <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="12" y1="19" x2="12" y2="5" />
                <polyline points="5 12 12 5 19 12" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
