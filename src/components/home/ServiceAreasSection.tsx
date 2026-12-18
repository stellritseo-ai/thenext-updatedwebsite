import React from "react";
import {
  CmsSiteContent,
  DEFAULT_CMS_CONTENT,
  HOUSECALL_PRO_BOOKING_URL,
} from "@/lib/cms";

function cleanTownName(raw: string): string {
  return raw
    .replace(/\s*\((?:iroquois|will|kankakee)\)\s*/gi, "")
    .replace(/,\s*IL\b/gi, "")
    .trim();
}

export default function ServiceAreasSection({
  data = DEFAULT_CMS_CONTENT.serviceArea,
  business = DEFAULT_CMS_CONTENT.business,
}: {
  data?: CmsSiteContent["serviceArea"];
  business?: CmsSiteContent["business"];
}) {
  const address = business.address || "349 S Fulton Ave, Bradley, IL 60915";
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(
    address
  )}&t=m&z=11&output=embed&iwloc=near`;
  const directionsHref = `https://maps.google.com/?q=${encodeURIComponent(
    address
  )}`;

  const kankakeeTowns: string[] = [];
  const iroquoisTowns: string[] = [];
  const willTowns: string[] = [];

  for (const city of data.cities || []) {
    if (/\(iroquois\)/i.test(city)) {
      iroquoisTowns.push(cleanTownName(city));
    } else if (/\(will\)/i.test(city)) {
      willTowns.push(cleanTownName(city));
    } else {
      kankakeeTowns.push(cleanTownName(city));
    }
  }

  const totalTowns =
    kankakeeTowns.length + iroquoisTowns.length + willTowns.length;

  return (
    <section className="nlh-areas2-section" aria-label="Service Areas">
      <div className="nlh-areas2-container">
        <div className="nlh-areas2-grid">
          {/* Left Column: Full-Height Framed Interactive Google Map Showcase */}
          <div className="nlh-areas2-map-col">
            <div className="nlh-areas2-map-card">
              <iframe
                loading="lazy"
                src={mapSrc}
                title={address}
                aria-label={address}
                className="nlh-areas2-map-iframe"
              />

              <div className="nlh-areas2-top-chip">
                <span className="nlh-areas2-green-dot" aria-hidden="true" />
                <span>Active Coverage · 30-Mile Radius</span>
              </div>

              <div className="nlh-areas2-hub-card">
                <div className="nlh-areas2-hub-top">
                  <div className="nlh-areas2-hub-left">
                    <span className="nlh-areas2-hub-icon" aria-hidden="true">
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                    </span>
                    <div>
                      <span className="nlh-areas2-hub-title">
                        Primary Hub · Bradley, IL
                      </span>
                      <span className="nlh-areas2-hub-sub">{address}</span>
                    </div>
                  </div>

                  <a
                    href={directionsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nlh-areas2-dir-link"
                  >
                    Directions ↗
                  </a>
                </div>

                <div className="nlh-areas2-hub-meta">
                  <span className="nlh-areas2-hub-meta-item">
                    <strong>{totalTowns}</strong> Communities
                  </span>
                  <span className="nlh-areas2-hub-sep" aria-hidden="true">
                    ·
                  </span>
                  <span className="nlh-areas2-hub-meta-item">
                    <strong>3</strong> Counties
                  </span>
                  <span className="nlh-areas2-hub-sep" aria-hidden="true">
                    ·
                  </span>
                  <span className="nlh-areas2-hub-meta-item">
                    Mon–Fri 9 AM–5 PM
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Executive 30-Mile Coverage Panel */}
          <div className="nlh-areas2-content">
            <div className="nlh-areas2-badge">
              <span className="nlh-areas2-badge-dot" aria-hidden="true" />
              <span>{data.badge}</span>
            </div>

            <h2 className="nlh-areas2-title">{data.heading}</h2>

            <div className="nlh-areas2-bars" aria-hidden="true">
              <span className="nlh-areas2-bar-primary" />
              <span className="nlh-areas2-bar-secondary" />
            </div>

            <p className="nlh-areas2-desc">{data.description}</p>

            {/* Structured County-Grouped Town Matrix */}
            <div className="nlh-areas2-counties">
              {/* Primary County: Kankakee County */}
              <div className="nlh-areas2-county-card is-primary">
                <div className="nlh-areas2-county-head">
                  <div className="nlh-areas2-county-label">
                    <span className="nlh-areas2-county-dot" aria-hidden="true" />
                    <span>Kankakee County</span>
                  </div>
                  <span className="nlh-areas2-county-count">
                    {kankakeeTowns.length} Towns
                  </span>
                </div>
                <div className="nlh-areas2-town-list">
                  {kankakeeTowns.map((town) => {
                    const isHub = town.toLowerCase() === "bradley";
                    return (
                      <span
                        key={town}
                        className={`nlh-areas2-town-chip${isHub ? " is-hub" : ""}`}
                      >
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="nlh-areas2-city-pin"
                          aria-hidden="true"
                        >
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                        <span>{town}</span>
                        {isHub && <em className="nlh-areas2-hq-tag">HQ</em>}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Neighboring Counties Split Row */}
              {(iroquoisTowns.length > 0 || willTowns.length > 0) && (
                <div className="nlh-areas2-subcounties">
                  {iroquoisTowns.length > 0 && (
                    <div className="nlh-areas2-county-card">
                      <div className="nlh-areas2-county-head">
                        <div className="nlh-areas2-county-label">
                          <span
                            className="nlh-areas2-county-dot is-slate"
                            aria-hidden="true"
                          />
                          <span>Iroquois County</span>
                        </div>
                        <span className="nlh-areas2-county-count">
                          {iroquoisTowns.length} Towns
                        </span>
                      </div>
                      <div className="nlh-areas2-town-list">
                        {iroquoisTowns.map((town) => (
                          <span key={town} className="nlh-areas2-town-chip">
                            <svg
                              width="12"
                              height="12"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="nlh-areas2-city-pin"
                              aria-hidden="true"
                            >
                              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                              <circle cx="12" cy="10" r="3" />
                            </svg>
                            <span>{town}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {willTowns.length > 0 && (
                    <div className="nlh-areas2-county-card">
                      <div className="nlh-areas2-county-head">
                        <div className="nlh-areas2-county-label">
                          <span
                            className="nlh-areas2-county-dot is-slate"
                            aria-hidden="true"
                          />
                          <span>Will County</span>
                        </div>
                        <span className="nlh-areas2-county-count">
                          {willTowns.length} Towns
                        </span>
                      </div>
                      <div className="nlh-areas2-town-list">
                        {willTowns.map((town) => (
                          <span key={town} className="nlh-areas2-town-chip">
                            <svg
                              width="12"
                              height="12"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="nlh-areas2-city-pin"
                              aria-hidden="true"
                            >
                              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                              <circle cx="12" cy="10" r="3" />
                            </svg>
                            <span>{town}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Matched-Height Action Row */}
            <div className="nlh-areas2-actions">
              <a
                href={business.bookingUrl || HOUSECALL_PRO_BOOKING_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="nlh-areas2-btn-primary"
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

              <a
                href={business.phoneHref || "tel:+18154012059"}
                className="nlh-areas2-btn-call"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <span>Call {business.phoneDisplay}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
