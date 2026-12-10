"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import siteData from "@/data/siteData.json";

function normalizePath(p: string) {
  if (!p || p === "/") return "/";
  return p.endsWith("/") ? p : `${p}/`;
}

export default function Header() {
  const pathname = normalizePath(usePathname() || "/");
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

            {/* Right: Hours + 24/7 Emergency Callout with Live Status Pulse */}
            <div className="nlh-topbar-right">
              <span className="nlh-topbar-hours">Mon–Sat: 8am – 4pm</span>
              <span className="nlh-topbar-sep" aria-hidden="true">|</span>
              <a
                href="tel:(815) 401-2059"
                className="nlh-topbar-emergency"
                aria-label="Call for 24/7 Emergency Services On Weekends"
              >
                <span className="nlh-pulse-dot" aria-hidden="true"></span>
                <span>24/7 Emergency Services On Weekends</span>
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

                        {/* Rich 2-Column Dropdown Card matching electrical */}
                        {hasChildren && (
                          <div className="nlh-dropdown-menu">
                            <div className="nlh-dropdown-card nlh-dropdown-mega">
                              <div className="nlh-dropdown-header">
                                <span className="nlh-dropdown-eyebrow">
                                  Our Core Services
                                </span>
                                <Link
                                  href="/services/"
                                  className="nlh-dropdown-all-link"
                                >
                                  View All →
                                </Link>
                              </div>
                              <ul className="nlh-dropdown-grid" role="menu">
                                {item.children.map((sub) => {
                                  const subUrl = normalizePath(sub.url);
                                  const subActive = pathname === subUrl;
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
                                        <span className="nlh-dropdown-link-left">
                                          <span
                                            className="nlh-dropdown-dot"
                                            aria-hidden="true"
                                          />
                                          <span>{sub.title}</span>
                                        </span>
                                        <svg
                                          width="14"
                                          height="14"
                                          viewBox="0 0 20 20"
                                          fill="currentColor"
                                          aria-hidden="true"
                                          style={{
                                            opacity: subActive ? 1 : 0.45,
                                          }}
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
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {/* Right Cluster: Phone CTA + BBB Badge + Hamburger */}
              <div className="nlh-right-cluster">
                {/* Phone CTA Button */}
                <div className="nlh-cta-wrap" data-elementor-id="438839b">
                  <a
                    className="nlh-call-button"
                    href="tel:(815) 401-2059"
                    aria-label="Call The Next Level Handyman at (815) 401-2059"
                  >
                    <svg
                      className="nlh-phone-icon"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
                    </svg>
                    <span className="nlh-button-text-full">(815) 401-2059</span>
                    <span className="nlh-button-text-short">Call</span>
                  </a>
                </div>

                <span className="nlh-cluster-divider" aria-hidden="true" />

                {/* BBB Accredited Business Logo (Enlarged & Premium) */}
                <div className="nlh-bbb-wrap" data-elementor-id="eca4965">
                  <a
                    href="https://www.bbb.org/us/il/bradley/profile/handyman/the-next-level-handyman-llc-0654-1000104199"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nlh-bbb-link"
                    aria-label="BBB Accredited Business Profile"
                  >
                    <img
                      src="/images/bbb-logo.png"
                      alt="BBB Accredited Business"
                      className="nlh-bbb-img"
                    />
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

          {/* ==================================================================
            3. MOBILE OFF-CANVAS DRAWER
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
            {/* Drawer Header */}
            <div className="nlh-drawer-header">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                aria-label="The Next Level Handyman LLC"
              >
                <img
                  src={siteData.logo}
                  alt={siteData.siteName}
                  className="nlh-drawer-logo"
                  width={238}
                  height={216}
                />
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
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>

            {/* Drawer Body: Navigation Links */}
            <div className="nlh-drawer-body">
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

                  return (
                    <li
                      key={item.id}
                      className={`nlh-drawer-item${isActive ? " is-active" : ""}`}
                    >
                      <div className="nlh-drawer-link-row">
                        <Link
                          href={itemUrl}
                          className="nlh-drawer-link"
                          onClick={(e) => {
                            if (hasChildren) {
                              // On mobile, clicking the parent title can navigate or toggle
                              // allow link navigation if user wants /services/
                            }
                            setMobileOpen(false);
                          }}
                          aria-current={isCurrent ? "page" : undefined}
                        >
                          {item.title}
                        </Link>

                        {hasChildren && (
                          <button
                            type="button"
                            className={`nlh-drawer-accordion-btn${isSubOpen ? " is-open" : ""
                              }`}
                            aria-label={`Toggle ${item.title} submenu`}
                            aria-expanded={isSubOpen}
                            onClick={(e) => {
                              e.preventDefault();
                              setOpenSubmenuId((prev) =>
                                prev === item.id ? null : item.id
                              );
                            }}
                          >
                            <svg viewBox="0 0 20 20" fill="currentColor">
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
                            return (
                              <li
                                key={sub.id}
                                className={`nlh-drawer-subitem${subActive ? " is-active" : ""
                                  }`}
                              >
                                <Link
                                  href={subUrl}
                                  className="nlh-drawer-sublink"
                                  onClick={() => setMobileOpen(false)}
                                  aria-current={subActive ? "page" : undefined}
                                >
                                  {sub.title}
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

            {/* Drawer Footer */}
            <div className="nlh-drawer-footer">
              <a
                href="tel:(815) 401-2059"
                className="nlh-drawer-cta"
                onClick={() => setMobileOpen(false)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
                </svg>
                <span>Call Ken: (815) 401-2059</span>
              </a>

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
                  href="https://www.thumbtack.com/il/bradley/handyman/next-level-handyman-llc/service/452984072054259724?fbclid=IwY2xjawPR8TFleHRuA2FlbQIxMABicmlkETFyd2dRYnVkejVLTWVpRTNhc3J0YwZhcHBfaWQQMjIyMDM5MTc4ODIwMDg5MgABHnkjCOARome5Ty3vY829YD4ix1FtKebHV5oDWc0d65E_L1COnGqXQbk4loiU_aem_dGwOz6Iu9M2oGH3dTKgvzg"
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
                  href="https://www.google.com/maps/place/The+Next+Level+Handyman+LLC/data=!4m2!3m1!1s0x0:0xe058416277ae1f89?sa=X&ved=1t:2428&hl=en&ictx=111"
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
                <span>Licensed, Insured &amp; BBB Accredited</span>
              </div>
            </div>
          </aside>
        </div>
      </header>
    </>
  );
}
