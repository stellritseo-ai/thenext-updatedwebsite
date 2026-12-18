"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { SitePopupConfig } from "@/lib/popup-defaults";
import {
  useBookingModal,
  HCP_BOOKING_TOKEN,
  HCP_ORG_NAME,
} from "@/components/BookingModalProvider";

function getStorageKey(version: number): string {
  return `nlh_site_popup_seen_v${version}`;
}

export default function SitePopupModal() {
  const pathname = usePathname() || "/";
  const { openBookingModal } = useBookingModal();
  const [popup, setPopup] = useState<SitePopupConfig | null>(null);
  const [open, setOpen] = useState(false);

  const markSeen = useCallback((cfg: SitePopupConfig) => {
    if (typeof window === "undefined") return;
    const key = getStorageKey(cfg.campaignVersion || 1);
    try {
      if (cfg.frequency === "once_ever") {
        window.localStorage.setItem(key, "1");
      } else if (cfg.frequency === "once_session") {
        window.sessionStorage.setItem(key, "1");
      }
    } catch {
      // Ignore storage quota / private mode errors
    }
  }, []);

  const handleClose = useCallback(() => {
    setOpen(false);
    if (popup) markSeen(popup);
  }, [popup, markSeen]);

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    let active = true;
    let timerId: number | undefined;

    fetch("/api/popup/", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.ok || !json.popup) return;
        const cfg = json.popup as SitePopupConfig;
        if (!cfg.enabled) return;

        const key = getStorageKey(cfg.campaignVersion || 1);
        let alreadySeen = false;
        try {
          if (cfg.frequency === "once_ever") {
            alreadySeen = window.localStorage.getItem(key) === "1";
          } else if (cfg.frequency === "once_session") {
            alreadySeen = window.sessionStorage.getItem(key) === "1";
          }
        } catch {
          alreadySeen = false;
        }

        if (alreadySeen) return;

        setPopup(cfg);
        timerId = window.setTimeout(() => {
          if (!active) return;
          setOpen(true);
          // Mark seen immediately upon display so the visitor sees it strictly once
          markSeen(cfg);
        }, Math.max(0, cfg.delayMs ?? 1200));
      })
      .catch(() => {});

    return () => {
      active = false;
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, [pathname, markSeen]);

  // Escape key & scroll lock while open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, handleClose]);

  if (!open || !popup || pathname.startsWith("/admin")) return null;

  const isBookingPopupUrl = (u?: string) =>
    Boolean(u && /book\.housecallpro\.com/i.test(u));
  const isCtaBooking = isBookingPopupUrl(popup.ctaUrl);
  const isSecondaryBooking = isBookingPopupUrl(popup.secondaryUrl);
  const isExternalCta =
    !isCtaBooking &&
    (popup.ctaOpenNewTab || /^https?:\/\//i.test(popup.ctaUrl || ""));
  const isExternalSecondary =
    !isSecondaryBooking && /^https?:\/\//i.test(popup.secondaryUrl || "");

  return (
    <div
      className="nlh-popup-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={popup.headline || "Special Offer"}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="nlh-popup-card">
        {/* Top-Right Close Button */}
        <button
          type="button"
          className="nlh-popup-close"
          onClick={handleClose}
          aria-label="Close popup"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {/* Hero Visual Banner (Cloudinary Gift Card Artwork) */}
        {popup.imageUrl && (
          <div className="nlh-popup-media">
            {isCtaBooking ? (
              <button
                type="button"
                data-token={HCP_BOOKING_TOKEN}
                data-orgname={HCP_ORG_NAME}
                onClick={() => {
                  handleClose();
                  openBookingModal();
                }}
                className="nlh-popup-media-link"
                style={{
                  border: "none",
                  padding: 0,
                  background: "transparent",
                  width: "100%",
                  cursor: "pointer",
                  display: "block",
                }}
              >
                <img
                  src={popup.imageUrl}
                  alt={popup.imageAlt || popup.headline || "Promotional banner"}
                  className="nlh-popup-img"
                />
              </button>
            ) : isExternalCta ? (
              <a
                href={popup.ctaUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleClose}
                className="nlh-popup-media-link"
              >
                <img
                  src={popup.imageUrl}
                  alt={popup.imageAlt || popup.headline || "Promotional banner"}
                  className="nlh-popup-img"
                />
              </a>
            ) : (
              <Link
                href={popup.ctaUrl || "/"}
                onClick={handleClose}
                className="nlh-popup-media-link"
              >
                <img
                  src={popup.imageUrl}
                  alt={popup.imageAlt || popup.headline || "Promotional banner"}
                  className="nlh-popup-img"
                />
              </Link>
            )}
          </div>
        )}

        {/* Premium Action & Copy Panel */}
        <div className="nlh-popup-body">
          {popup.showTextOverlayBelow && (
            <>
              {popup.badgeText && (
                <div className="nlh-popup-badge">
                  <span className="nlh-popup-badge-dot" aria-hidden="true" />
                  <span>{popup.badgeText}</span>
                </div>
              )}
              {popup.headline && (
                <h2 className="nlh-popup-title">{popup.headline}</h2>
              )}
              {popup.description && (
                <p className="nlh-popup-desc">{popup.description}</p>
              )}
            </>
          )}

          <div className="nlh-popup-actions">
            {isCtaBooking ? (
              <button
                type="button"
                data-token={HCP_BOOKING_TOKEN}
                data-orgname={HCP_ORG_NAME}
                className="nlh-popup-cta-primary"
                onClick={() => {
                  handleClose();
                  openBookingModal();
                }}
              >
                <span>{popup.ctaText}</span>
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
              </button>
            ) : isExternalCta ? (
              <a
                href={popup.ctaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="nlh-popup-cta-primary"
                onClick={handleClose}
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="20 12 20 22 4 22 4 12" />
                  <rect width="20" height="5" x="2" y="7" />
                  <line x1="12" y1="22" x2="12" y2="7" />
                  <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
                  <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
                </svg>
                <span>{popup.ctaText}</span>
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
            ) : (
              <Link
                href={popup.ctaUrl || "/"}
                className="nlh-popup-cta-primary"
                onClick={handleClose}
              >
                <span>{popup.ctaText}</span>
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
            )}

            {popup.secondaryText && popup.secondaryUrl && (
              isSecondaryBooking ? (
                <button
                  type="button"
                  data-token={HCP_BOOKING_TOKEN}
                  data-orgname={HCP_ORG_NAME}
                  className="nlh-popup-cta-secondary"
                  onClick={() => {
                    handleClose();
                    openBookingModal();
                  }}
                >
                  {popup.secondaryText}
                </button>
              ) : isExternalSecondary ? (
                <a
                  href={popup.secondaryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nlh-popup-cta-secondary"
                  onClick={handleClose}
                >
                  {popup.secondaryText}
                </a>
              ) : (
                <Link
                  href={popup.secondaryUrl}
                  className="nlh-popup-cta-secondary"
                  onClick={handleClose}
                >
                  {popup.secondaryText}
                </Link>
              )
            )}
          </div>

          {popup.dismissText && (
            <button
              type="button"
              className="nlh-popup-dismiss"
              onClick={handleClose}
            >
              {popup.dismissText}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
