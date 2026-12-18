"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import siteData from "@/data/siteData.json";

export default function ChatyWidget() {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const { chaty } = siteData;

  if (!chaty.active || pathname.startsWith("/admin")) return null;

  return (
    <div className="chaty-widget-root" aria-label="Quick Contact">
      {/* Vertical Channel Buttons */}
      <div className={`chaty-channels${open ? " is-open" : ""}`}>
        {chaty.channels.map((ch) => (
          <div key={ch.type} className="chaty-channel-item">
            <span className="chaty-tooltip">{ch.title}</span>
            <a
              href={ch.value}
              target={ch.newWindow ? "_blank" : undefined}
              rel={ch.newWindow ? "noopener noreferrer" : undefined}
              className="chaty-channel-btn"
              style={{ backgroundColor: ch.bgColor }}
              aria-label={ch.title}
            >
              {ch.type === "phone" ? (
                <svg
                  viewBox="0 0 24 24"
                  width="26"
                  height="26"
                  fill="#ffffff"
                  aria-hidden="true"
                >
                  <path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1C10.61 21 3 13.39 3 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.46.57 3.58a1 1 0 01-.25 1.01l-2.2 2.2z" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  width="26"
                  height="26"
                  fill="#ffffff"
                  aria-hidden="true"
                >
                  <path d="M12 2C6.36 2 2 6.13 2 11.7c0 2.91 1.19 5.44 3.14 7.17.16.13.26.35.27.57l.05 1.78c.02.57.61.94 1.13.71l1.98-.87c.17-.08.36-.1.55-.06.91.25 1.87.38 2.88.38 5.64 0 10-4.13 10-9.7C22 6.13 17.64 2 12 2zm6 7.46l-2.93 4.67c-.47.73-1.47.92-2.17.4l-2.33-1.75a.6.6 0 00-.72 0l-3.15 2.4c-.42.32-.97-.18-.69-.63l2.93-4.67c.47-.73 1.47-.92 2.17-.4l2.33 1.75a.6.6 0 00.72 0l3.15-2.4c.42-.32.97.18.69.63z" />
                </svg>
              )}
            </a>
          </div>
        ))}
      </div>

      {/* Main Trigger Row */}
      <div className="chaty-main-row">
        {!open && (
          <button
            type="button"
            className="chaty-cta-bubble"
            onClick={() => setOpen(true)}
            style={{
              backgroundColor: chaty.ctaBgColor,
              color: chaty.ctaTextColor,
            }}
          >
            {chaty.ctaText}
          </button>
        )}
        <button
          type="button"
          className="chaty-trigger-btn"
          style={{
            backgroundColor: chaty.color,
            width: `${chaty.size}px`,
            height: `${chaty.size}px`,
          }}
          aria-expanded={open}
          aria-label={open ? chaty.closeButtonText : chaty.ctaText}
          onClick={() => setOpen((prev) => !prev)}
        >
          {open ? (
            <svg
              viewBox="0 0 24 24"
              width="26"
              height="26"
              fill="#ffffff"
              aria-hidden="true"
            >
              <path d="M18.3 5.71a1 1 0 00-1.41 0L12 10.59 7.11 5.7A1 1 0 005.7 7.11L10.59 12 5.7 16.89a1 1 0 101.41 1.41L12 13.41l4.89 4.89a1 1 0 001.41-1.41L13.41 12l4.89-4.89a1 1 0 000-1.4z" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              width="28"
              height="28"
              fill="#ffffff"
              aria-hidden="true"
            >
              <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-3 11H7v-2h10v2zm0-3H7V8h10v2z" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
