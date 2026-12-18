"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import siteData from "@/data/siteData.json";
import { GIFT_UP_CHECKOUT_URL } from "@/lib/cms-defaults";
import { useSiteContact } from "@/components/SiteContactProvider";
import BookOnlineTrigger from "@/components/BookOnlineTrigger";

function normalizePath(p: string) {
  if (!p || p === "/") return "/";
  return p.endsWith("/") ? p : `${p}/`;
}

function getSubServiceMeta(url: string, title: string): {
  subtitle: string;
  icon: React.ReactNode;
} {
  const key = `${url} ${title}`.toLowerCase();
  if (key.includes("drywall")) {
    return {
      subtitle: "Wall & ceiling patches, tape & smooth finish",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="18" height="7" rx="1.5" />
          <path d="M12 10v11" />
          <path d="M9 18h6" />
          <path d="M7 21h10" />
        </svg>
      ),
    };
  }
  if (key.includes("door") || key.includes("window")) {
    return {
      subtitle: "Door adjustments, locksets, hinges & sealing",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17" />
          <path d="M3 21h18" />
          <circle cx="15" cy="12" r="1" fill="currentColor" />
        </svg>
      ),
    };
  }
  if (key.includes("quote") || key.includes("price") || key.includes("calculator")) {
    return {
      subtitle: "Upfront flat-rate pricing starting at $125",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="4" y="2" width="16" height="20" rx="2" />
          <line x1="8" y1="6" x2="16" y2="6" />
          <line x1="8" y1="12" x2="10" y2="12" />
          <line x1="14" y1="12" x2="16" y2="12" />
          <line x1="8" y1="16" x2="10" y2="16" />
          <line x1="14" y1="16" x2="16" y2="16" />
        </svg>
      ),
    };
  }
  return {
    subtitle: "TV mounting, fans, faucets & home fixes",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
      </svg>
    ),
  };
}

function getMobileNavMeta(url: string, title: string): {
  icon: React.ReactNode;
  badge?: { text: string; tone: "orange" | "green" | "gold" };
} {
  const key = `${url} ${title}`.toLowerCase();
  if (url === "/" || key.includes("home")) {
    return {
      icon: (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1V9.5z" />
        </svg>
      ),
    };
  }
  if (key.includes("service")) {
    return {
      icon: (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </svg>
      ),
    };
  }
  if (key.includes("quote") || key.includes("price")) {
    return {
      badge: { text: "$125+", tone: "orange" },
      icon: (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="4" y="2" width="16" height="20" rx="2" />
          <line x1="8" y1="6" x2="16" y2="6" />
          <line x1="8" y1="12" x2="10" y2="12" />
          <line x1="14" y1="12" x2="16" y2="12" />
          <line x1="8" y1="16" x2="10" y2="16" />
          <line x1="14" y1="16" x2="16" y2="16" />
        </svg>
      ),
    };
  }
  if (key.includes("about")) {
    return {
      icon: (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <polyline points="9 12 11 14 15 10" />
        </svg>
      ),
    };
  }
  if (key.includes("work") || key.includes("project") || key.includes("gallery")) {
    return {
      icon: (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
        </svg>
      ),
    };
  }
  if (key.includes("review")) {
    return {
      badge: { text: "5.0★", tone: "gold" },
      icon: (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ),
    };
  }
  if (key.includes("career")) {
    return {
      badge: { text: "Hiring", tone: "green" },
      icon: (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="7" width="20" height="14" rx="2" />
          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        </svg>
      ),
    };
  }
  return {
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    ),
  };
}

export default function Header() {
  const pathname = normalizePath(usePathname() || "/");
  const { phoneDisplay, phoneHref } = useSiteContact();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openSubmenuId, setOpenSubmenuId] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);

  // Close drawer and submenu upon route change
  useEffect(() => {
    setMobileOpen(false);
    setOpenSubmenuId(null);
  }, [pathname]);

  // Scroll detection for sticky frosted-glass header
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock body scroll and handle Escape key when mobile drawer is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setMobileOpen(false);
        }
      };
      window.addEventListener("keydown", onKeyDown);
      return () => {
        document.body.style.overflow = "";
        window.removeEventListener("keydown", onKeyDown);
      };
    } else {
      document.body.style.overflow = "";
    }
  }, [mobileOpen]);

  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      {/* ==================================================================
          1. TOP ANNOUNCEMENT BAR (Scrolls away naturally; non-sticky)
          ================================================================== */}
      <div className="nlh-topbar-shell">
        <div
          className="elementor-element elementor-element-fcaf027 e-flex e-con-boxed e-con e-parent nlh-topbar nlh-topbar-premium"
          data-id="fcaf027"
          data-element_type="container"
        >
          <div className="nlh-topbar-inner">
            {/* Left: Credential Pill + Follow Us Socials */}
            <div className="nlh-topbar-left">
              <span className="nlh-topbar-cred-pill">30+ YRS EXP</span>
              <span className="nlh-topbar-cred-text">
                Licensed, Bonded &amp; Insured • Bradley, IL
              </span>
              <span className="nlh-topbar-sep" aria-hidden="true">|</span>
              <ul className="nlh-topbar-socials" role="list">
                <li>
                  <a
                    className="nlh-topbar-social-link"
                    href="https://www.facebook.com/TheNextLevelHandymanLLC/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
                    </svg>
                  </a>
                </li>
                <li>
                  <a
                    className="nlh-topbar-social-link"
                    href="https://www.thumbtack.com/il/bradley/handyman/next-level-handyman-llc/service/452984072054259724?fbclid=IwY2xjawPR8TFleHRuA2FlbQIxMABicmlkETFyd2dRYnVkejVLTWVpRTNhc3J0YwZhcHBfaWQQMjIyMDM5MTc4ODIwMDg5MgABHnkjCOARome5Ty3vY829YD4ix1FtKebHV5oDWc0d65E_L1COnGqXQbk4loiU_aem_dGwOz6Iu9M2oGH3dTKgvzg"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Thumbtack"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                    </svg>
                  </a>
                </li>
                <li>
                  <a
                    className="nlh-topbar-social-link"
                    href="https://www.google.com/maps/place/The+Next+Level+Handyman+LLC/data=!4m2!3m1!1s0x0:0xe058416277ae1f89?sa=X&ved=1t:2428&hl=en&ictx=111"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Google Maps"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12.5 10.2v3.7h5.2c-.5 2.5-2.4 4.3-5.2 4.3-3.1 0-5.7-2.6-5.7-5.7s2.6-5.7 5.7-5.7c1.4 0 2.7.5 3.7 1.4l2.7-2.7C17.3 3.9 15 3 12.5 3 7.3 3 3 7.3 3 12.5S7.3 22 12.5 22c5.5 0 9.2-3.9 9.2-9.4 0-.7-.1-1.3-.2-1.9l-9-.5z" />
                    </svg>
                  </a>
                </li>
              </ul>
            </div>

            {/* Right: Business Hours & Free Estimates */}
            <div className="nlh-topbar-right">
              <span className="nlh-topbar-hours">Mon–Fri: 9 AM–5 PM</span>
              <span className="nlh-topbar-sep" aria-hidden="true">|</span>
              <span className="nlh-topbar-hours">Sat–Sun: Closed</span>
              <span className="nlh-topbar-sep" aria-hidden="true">|</span>
              <a
                href={phoneHref}
                className="nlh-topbar-emergency"
                aria-label={`Call The Next Level Handyman LLC at ${phoneDisplay}`}
              >
                <span className="nlh-pulse-dot" aria-hidden="true"></span>
                <span>Book Online or Call {phoneDisplay}</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ==================================================================
          2. STICKY MAIN NAVIGATION HEADER (Only the menu section sticks)
          ================================================================== */}
      <header
        className={`nlh-header-wrapper${isScrolled ? " is-sticky" : ""}`}
      >
        <div className="nlh-header-inner-root">
          <div className="nlh-main-nav" data-element_type="container">
            <div className="nlh-main-nav-inner">
              {/* Logo */}
              <div className="nlh-logo-wrap" data-elementor-id="f713fe4">
                <Link
                  href="/"
                  className="nlh-logo-link"
                  aria-label="The Next Level Handyman LLC Home"
                >
                  <img
                    src={siteData.logo}
                    alt={siteData.siteName}
                    className="nlh-logo-img"
                    width={238}
                    height={216}
                    fetchPriority="high"
                  />
                </Link>
              </div>

              {/* Desktop Navigation Links */}
              <nav
                className="nlh-desktop-nav"
                data-elementor-id="9d50637"
                aria-label="Primary Navigation"
              >
                <ul className="nlh-desktop-nav-list" role="menubar">
                  {siteData.navMenu.map((item) => {
                    const itemUrl = normalizePath(item.url);
                    const isCurrent = pathname === itemUrl;
                    const hasChildren = item.children && item.children.length > 0;
                    const isChildCurrent =
                      hasChildren &&
                      item.children.some(
                        (c) => normalizePath(c.url) === pathname
                      );
                    const isActive = isCurrent || isChildCurrent;

                    return (
                      <li
                        key={item.id}
                        className={`nlh-desktop-nav-item${isActive ? " is-active" : ""
                          }${hasChildren ? " has-children" : ""}`}
                        role="none"
                      >
                        <Link
                          href={itemUrl}
                          className="nlh-desktop-nav-link"
                          role="menuitem"
                          aria-current={isCurrent ? "page" : undefined}
                          aria-haspopup={hasChildren ? "true" : undefined}
                        >
                          <span>{item.title}</span>
                          {hasChildren && (
                            <svg
                              className="nlh-dropdown-chevron"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                              aria-hidden="true"
                            >
                              <path
                                fillRule="evenodd"
                                d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                                clipRule="evenodd"
                              />
                            </svg>
                          )}
                        </Link>

                        {/* Premium 2-Column Icon Mega-Dropdown */}
                        {hasChildren && (
                          <div className="nlh-dropdown-menu">
                            <div className="nlh-dropdown-card nlh-dropdown-mega">
                              <div className="nlh-dropdown-header">
                                <span className="nlh-dropdown-eyebrow">
                                  <span className="nlh-dropdown-eyebrow-dot" aria-hidden="true" />
                                  Flat-Rate Handyman Services
                                </span>
                                <Link
                                  href="/services/"
                                  className="nlh-dropdown-all-link"
                                >
                                  View All Services →
                                </Link>
                              </div>
                              <ul className="nlh-dropdown-grid" role="menu">
                                {item.children.map((sub) => {
                                  const subUrl = normalizePath(sub.url);
                                  const subActive = pathname === subUrl;
                                  const meta = getSubServiceMeta(subUrl, sub.title);
                                  return (
                                    <li
                                      key={sub.id}
                                      className={`nlh-dropdown-item${subActive ? " is-active" : ""
                                        }`}
                                      role="none"
                                    >
                                      <Link
                                        href={subUrl}
                                        className="nlh-dropdown-link"
                                        role="menuitem"
                                        aria-current={
                                          subActive ? "page" : undefined
                                        }
                                      >
                                        <span className="nlh-dropdown-icon-box" aria-hidden="true">
                                          {meta.icon}
                                        </span>
                                        <span className="nlh-dropdown-copy">
                                          <span className="nlh-dropdown-title">
                                            {sub.title}
                                          </span>
                                          <span className="nlh-dropdown-sub">
                                            {meta.subtitle}
                                          </span>
                                        </span>
                                        <svg
                                          className="nlh-dropdown-arrow"
                                          width="15"
                                          height="15"
                                          viewBox="0 0 20 20"
                                          fill="currentColor"
                                          aria-hidden="true"
                                        >
                                          <path
                                            fillRule="evenodd"
                                            d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z"
                                            clipRule="evenodd"
                                          />
                                        </svg>
                                      </Link>
                                    </li>
                                  );
                                })}
                              </ul>
                              <div className="nlh-dropdown-footer">
                                <span className="nlh-dropdown-foot-note">
                                  Upfront flat pricing • Zero material markups
                                </span>
                                <BookOnlineTrigger className="nlh-dropdown-foot-cta">
                                  Book Online →
                                </BookOnlineTrigger>
                              </div>
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                  <li className="nlh-desktop-nav-item" role="none">
                    <a
                      href={GIFT_UP_CHECKOUT_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="nlh-desktop-nav-link nlh-nav-gift-link"
                      role="menuitem"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="20 12 20 22 4 22 4 12" />
                        <rect width="20" height="5" x="2" y="7" />
                        <line x1="12" y1="22" x2="12" y2="7" />
                        <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
                        <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
                      </svg>
                      <span>Gift Cards</span>
                    </a>
                  </li>
                </ul>
              </nav>

              {/* Right Cluster: Phone CTA + Hamburger */}
              <div className="nlh-right-cluster">
                {/* Phone CTA Button */}
                <div className="nlh-cta-wrap" data-elementor-id="438839b">
                  <a
                    className="nlh-call-button"
                    href={phoneHref}
                    aria-label={`Call The Next Level Handyman at ${phoneDisplay}`}
                  >
                    <svg
                      className="nlh-phone-icon"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
                    </svg>
                    <span className="nlh-button-text-full">{phoneDisplay}</span>
                    <span className="nlh-button-text-short">Call</span>
                  </a>
                </div>

                {/* Modern Hamburger Button (Tablet & Mobile) */}
                <button
                  type="button"
                  className="nlh-hamburger-btn"
                  aria-label="Open mobile navigation menu"
                  aria-expanded={mobileOpen}
                  aria-controls="nlh-mobile-navigation"
                  onClick={() => setMobileOpen(true)}
                >
                  <span className="nlh-hamburger-bar"></span>
                  <span className="nlh-hamburger-bar"></span>
                  <span className="nlh-hamburger-bar"></span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ==================================================================
          3. MOBILE OFF-CANVAS DRAWER (Sibling of sticky header so z-index sits above Live Chat)
          ================================================================== */}
      <div
        className={`nlh-drawer-overlay${mobileOpen ? " is-active" : ""}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      ></div>

      <aside
        id="nlh-mobile-navigation"
        className={`nlh-mobile-drawer${mobileOpen ? " is-active" : ""}`}
        aria-label="Mobile Navigation"
        aria-hidden={!mobileOpen}
      >
            {/* Executive Midnight-Navy Drawer Header */}
            <div className="nlh-drawer-header">
              <div className="nlh-drawer-header-glow" aria-hidden="true" />
              <Link
                href="/"
                className="nlh-drawer-brand"
                onClick={() => setMobileOpen(false)}
                aria-label="The Next Level Handyman LLC"
              >
                <span className="nlh-drawer-logo-pill">
                  <img
                    src={siteData.logo}
                    alt={siteData.siteName}
                    className="nlh-drawer-logo"
                    width={238}
                    height={216}
                  />
                </span>
                <span className="nlh-drawer-brand-copy">
                  <strong>Next Level Handyman</strong>
                  <span>
                    <i className="nlh-drawer-live-dot" aria-hidden="true" />
                    Bradley, IL · 30-Mile Radius
                  </span>
                </span>
              </Link>
              <button
                type="button"
                className="nlh-drawer-close"
                aria-label="Close navigation menu"
                onClick={() => setMobileOpen(false)}
              >
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M6 18L18 6M6 6l12 12"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>

            {/* Instant 2-Button Quick Action Bar */}
            <div className="nlh-drawer-quickbar">
              <BookOnlineTrigger
                className="nlh-drawer-qbtn is-book"
                onClickBefore={() => setMobileOpen(false)}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span>Book Online</span>
              </BookOnlineTrigger>

              <a
                href={phoneHref}
                className="nlh-drawer-qbtn is-call"
                onClick={() => setMobileOpen(false)}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <span>{phoneDisplay}</span>
              </a>
            </div>

            {/* Drawer Body: Premium Icon-Led Navigation Links */}
            <div className="nlh-drawer-body">
              <div className="nlh-drawer-section-label">Menu</div>
              <ul className="nlh-drawer-list">
                {siteData.navMenu.map((item) => {
                  const itemUrl = normalizePath(item.url);
                  const isCurrent = pathname === itemUrl;
                  const hasChildren = item.children && item.children.length > 0;
                  const isChildCurrent =
                    hasChildren &&
                    item.children.some(
                      (c) => normalizePath(c.url) === pathname
                    );
                  const isActive = isCurrent || isChildCurrent;
                  const isSubOpen = openSubmenuId === item.id;
                  const navMeta = getMobileNavMeta(itemUrl, item.title);

                  return (
                    <li
                      key={item.id}
                      className={`nlh-drawer-item${isActive ? " is-active" : ""}${isSubOpen ? " is-expanded" : ""}`}
                    >
                      <div className="nlh-drawer-link-row">
                        <Link
                          href={itemUrl}
                          className="nlh-drawer-link"
                          onClick={() => setMobileOpen(false)}
                          aria-current={isCurrent ? "page" : undefined}
                        >
                          <span className="nlh-drawer-nav-ico" aria-hidden="true">
                            {navMeta.icon}
                          </span>
                          <span className="nlh-drawer-nav-title">{item.title}</span>
                          {navMeta.badge && (
                            <span className={`nlh-drawer-micro-pill is-${navMeta.badge.tone}`}>
                              {navMeta.badge.text}
                            </span>
                          )}
                          {!hasChildren && (
                            <svg className="nlh-drawer-row-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <polyline points="9 18 15 12 9 6" />
                            </svg>
                          )}
                        </Link>

                        {hasChildren && (
                          <button
                            type="button"
                            className={`nlh-drawer-accordion-btn${isSubOpen ? " is-open" : ""}`}
                            aria-label={`Toggle ${item.title} submenu`}
                            aria-expanded={isSubOpen}
                            onClick={(e) => {
                              e.preventDefault();
                              setOpenSubmenuId((prev) =>
                                prev === item.id ? null : item.id
                              );
                            }}
                          >
                            <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                              <path
                                fillRule="evenodd"
                                d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </button>
                        )}
                      </div>

                      {/* Accordion Submenu */}
                      {hasChildren && isSubOpen && (
                        <ul className="nlh-drawer-sublist">
                          {item.children.map((sub) => {
                            const subUrl = normalizePath(sub.url);
                            const subActive = pathname === subUrl;
                            const meta = getSubServiceMeta(subUrl, sub.title);
                            return (
                              <li
                                key={sub.id}
                                className={`nlh-drawer-subitem${subActive ? " is-active" : ""}`}
                              >
                                <Link
                                  href={subUrl}
                                  className="nlh-drawer-sublink"
                                  onClick={() => setMobileOpen(false)}
                                  aria-current={subActive ? "page" : undefined}
                                >
                                  <span className="nlh-drawer-subicon" aria-hidden="true">
                                    {meta.icon}
                                  </span>
                                  <span className="nlh-drawer-subtext">
                                    <strong>{sub.title}</strong>
                                    <small>{meta.subtitle}</small>
                                  </span>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Luxury Compact Drawer Footer */}
            <div className="nlh-drawer-footer">
              <a
                href={GIFT_UP_CHECKOUT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="nlh-drawer-gift-banner"
                onClick={() => setMobileOpen(false)}
              >
                <span className="nlh-drawer-gift-ico" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 12 20 22 4 22 4 12" />
                    <rect x="2" y="7" width="20" height="5" />
                    <line x1="12" y1="22" x2="12" y2="7" />
                    <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
                    <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
                  </svg>
                </span>
                <span className="nlh-drawer-gift-copy">
                  <strong>Digital Gift Cards</strong>
                  <small>Give a finished to-do list</small>
                </span>
                <span className="nlh-drawer-gift-arrow" aria-hidden="true">↗</span>
              </a>

              <div className="nlh-drawer-hours-row">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span>Mon–Fri: 9 AM–5 PM · Sat–Sun: Closed</span>
              </div>

              <div className="nlh-drawer-foot-bottom">
                <div className="nlh-drawer-socials">
                  <a
                    className="nlh-drawer-social-link"
                    href="https://www.facebook.com/TheNextLevelHandymanLLC/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
                    </svg>
                  </a>
                  <a
                    className="nlh-drawer-social-link"
                    href="https://www.thumbtack.com/il/bradley/handyman/next-level-handyman-llc/service/452984072054259724"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Thumbtack"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                    </svg>
                  </a>
                  <a
                    className="nlh-drawer-social-link"
                    href="https://www.google.com/maps/place/The+Next+Level+Handyman+LLC/data=!4m2!3m1!1s0x0:0xe058416277ae1f89"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Google Maps"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12.5 10.2v3.7h5.2c-.5 2.5-2.4 4.3-5.2 4.3-3.1 0-5.7-2.6-5.7-5.7s2.6-5.7 5.7-5.7c1.4 0 2.7.5 3.7 1.4l2.7-2.7C17.3 3.9 15 3 12.5 3 7.3 3 3 7.3 3 12.5S7.3 22 12.5 22c5.5 0 9.2-3.9 9.2-9.4 0-.7-.1-1.3-.2-1.9l-9-.5z" />
                    </svg>
                  </a>
                </div>

                <div className="nlh-drawer-badge">
                  <span>Insured · BBB A+</span>
                </div>
              </div>
            </div>
          </aside>
    </>
  );
}
