"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_BOOKING_MODAL_CONFIG,
  type BookingCategoryItem,
  type BookingModalConfig,
  type BookingServiceItem,
  type BookingSubcategoryItem,
} from "@/lib/booking-catalog-defaults";

type ScreenId =
  | "categories"
  | "subcategories"
  | "services"
  | "details"
  | "troubleshooting"
  | "contact"
  | "schedule"
  | "confirm"
  | "success";

const US_STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA",
  "KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ",
  "NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT",
  "VA","WA","WV","WI","WY","DC",
];

function formatPrice(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format((cents || 0) / 100);
}

function formatUsPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

function getNextBusinessDays(
  count: number
): { iso: string; dayLabel: string; dateLabel: string; fullLabel: string }[] {
  const out: {
    iso: string;
    dayLabel: string;
    dateLabel: string;
    fullLabel: string;
  }[] = [];
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + 1);
  while (out.length < count) {
    const dow = d.getDay();
    if (dow !== 0 && dow !== 6) {
      const iso = d.toISOString().split("T")[0];
      out.push({
        iso,
        dayLabel: d.toLocaleDateString("en-US", { weekday: "short" }),
        dateLabel: d.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        fullLabel: d.toLocaleDateString("en-US", {
          weekday: "long",
          month: "short",
          day: "numeric",
        }),
      });
    }
    d.setDate(d.getDate() + 1);
  }
  return out;
}

export default function BookOnlineModal({ onClose }: { onClose: () => void }) {
  const [config, setConfig] = useState<BookingModalConfig>(
    DEFAULT_BOOKING_MODAL_CONFIG
  );

  useEffect(() => {
    let active = true;
    fetch("/api/booking/config/", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { ok?: boolean; config?: BookingModalConfig } | null) => {
        if (active && json?.ok && json.config) {
          setConfig(json.config);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const categories = config.categories;
  const arrivalWindows =
    config.arrivalWindows && config.arrivalWindows.length > 0
      ? config.arrivalWindows
      : DEFAULT_BOOKING_MODAL_CONFIG.arrivalWindows;
  const maxPhotos = config.maxPhotos || 10;
  const phoneDigitsOnly = (config.phoneDisplay || "(815) 401-2059").replace(
    /\D/g,
    ""
  );
  const phoneHref = `tel:+1${phoneDigitsOnly.slice(-10) || "8154012059"}`;

  const bodyRef = useRef<HTMLDivElement>(null);
  const [screen, setScreen] = useState<ScreenId>("categories");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCat, setSelectedCat] = useState<BookingCategoryItem | null>(
    null
  );
  const [selectedSub, setSelectedSub] =
    useState<BookingSubcategoryItem | null>(null);
  const [selectedService, setSelectedService] =
    useState<BookingServiceItem | null>(null);

  // Step 2: Additional details & photos
  const [additionalDetails, setAdditionalDetails] = useState("");
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [photoErr, setPhotoErr] = useState("");

  // Step 3: Contact & address
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [unit, setUnit] = useState("");
  const [city, setCity] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [stateCode, setStateCode] = useState("IL");
  const [smsConsent, setSmsConsent] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Step 4: Arrival window
  const businessDays = useMemo(() => getNextBusinessDays(10), []);
  const [preferredDate, setPreferredDate] = useState("");
  const [arrivalWindow, setArrivalWindow] = useState("");

  // Submission
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Always reset modal body scroll to top when moving between steps or categories
  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
  }, [screen, selectedCat?.uuid, selectedSub?.uuid, selectedService?.uuid]);

  // Flatten all services for instant search
  const allServicesFlat = useMemo(() => {
    const list: {
      cat: BookingCategoryItem;
      sub: BookingSubcategoryItem | null;
      svc: BookingServiceItem;
    }[] = [];
    for (const cat of categories) {
      for (const svc of cat.directServices || []) {
        list.push({ cat, sub: null, svc });
      }
      for (const sub of cat.subcategories || []) {
        for (const svc of sub.services || []) {
          list.push({ cat, sub, svc });
        }
      }
    }
    return list;
  }, [categories]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return allServicesFlat
      .filter(
        ({ cat, sub, svc }) =>
          svc.name.toLowerCase().includes(q) ||
          svc.description.toLowerCase().includes(q) ||
          cat.name.toLowerCase().includes(q) ||
          (sub?.name.toLowerCase().includes(q) ?? false)
      )
      .slice(0, 24);
  }, [searchQuery, allServicesFlat]);

  // Body scroll lock + Escape key close
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  useEffect(() => {
    const urls = photoFiles.map((f) => URL.createObjectURL(f));
    setPhotoPreviews(urls);
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [photoFiles]);

  const progressStep = useMemo(() => {
    if (
      screen === "categories" ||
      screen === "subcategories" ||
      screen === "services" ||
      screen === "details"
    ) {
      return 1;
    }
    if (screen === "troubleshooting") return 2;
    if (screen === "contact") return 3;
    if (screen === "schedule") return 4;
    return 5;
  }, [screen]);

  const handleSelectCategory = (cat: BookingCategoryItem) => {
    setSelectedCat(cat);
    setSelectedService(null);
    if (cat.subcategories.length === 0) {
      setSelectedSub(null);
      setScreen("services");
    } else if (cat.subcategories.length === 1 && cat.directServices.length === 0) {
      setSelectedSub(cat.subcategories[0]);
      setScreen("services");
    } else {
      setSelectedSub(null);
      setScreen("subcategories");
    }
  };

  const handleSelectSubcategory = (sub: BookingSubcategoryItem) => {
    setSelectedSub(sub);
    setSelectedService(null);
    setScreen("services");
  };

  const handleSelectService = (
    svc: BookingServiceItem,
    cat?: BookingCategoryItem,
    sub?: BookingSubcategoryItem | null
  ) => {
    if (cat) setSelectedCat(cat);
    if (sub !== undefined) setSelectedSub(sub);
    setSelectedService(svc);
    setScreen("details");
  };

  const handleBack = () => {
    setSubmitError("");
    if (screen === "subcategories") {
      setSelectedCat(null);
      setScreen("categories");
    } else if (screen === "services") {
      if (selectedCat && selectedCat.subcategories.length > 1) {
        setSelectedSub(null);
        setScreen("subcategories");
      } else {
        setSelectedCat(null);
        setSelectedSub(null);
        setScreen("categories");
      }
    } else if (screen === "details") {
      setScreen("services");
    } else if (screen === "troubleshooting") {
      setScreen("details");
    } else if (screen === "contact") {
      setScreen("troubleshooting");
    } else if (screen === "schedule") {
      setScreen("contact");
    } else if (screen === "confirm") {
      setScreen("schedule");
    }
  };

  const handlePhotoAdd = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setPhotoErr("");
    const incoming = Array.from(files);
    const valid: File[] = [];
    for (const f of incoming) {
      if (f.size > 10 * 1024 * 1024) {
        setPhotoErr(`"${f.name}" is larger than 10 MB and was skipped.`);
        continue;
      }
      valid.push(f);
    }
    setPhotoFiles((prev) => [...prev, ...valid].slice(0, maxPhotos));
  };

  const removePhoto = (index: number) => {
    setPhotoFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const validateContactAndNext = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!firstName.trim()) errs.firstName = "First name is required";
    if (!lastName.trim()) errs.lastName = "Last name is required";
    const phoneDigits = phone.replace(/\D/g, "");
    if (phoneDigits.length < 10)
      errs.phone = "Valid 10-digit phone number is required";
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = "Valid e-mail address is required";
    }
    if (!streetAddress.trim())
      errs.streetAddress = "Street address is required";
    if (!city.trim()) errs.city = "City is required";
    if (!/^\d{5}(-\d{4})?$/.test(zipCode.trim())) {
      errs.zipCode = "Valid 5-digit ZIP code is required";
    }
    if (!stateCode.trim()) errs.stateCode = "State is required";

    setFieldErrors(errs);
    if (Object.keys(errs).length === 0) {
      setScreen("schedule");
    }
  };

  const handleConfirmBooking = async () => {
    if (!selectedService || submitting) return;
    setSubmitting(true);
    setSubmitError("");

    try {
      const fd = new FormData();
      fd.append("categoryName", selectedCat?.name || "");
      fd.append("subcategoryName", selectedSub?.name || "");
      fd.append("serviceName", selectedService.name);
      fd.append(
        "servicePriceFormatted",
        formatPrice(selectedService.priceCents)
      );
      fd.append("serviceDescription", selectedService.description);
      fd.append("additionalDetails", additionalDetails.trim());
      fd.append("firstName", firstName.trim());
      fd.append("lastName", lastName.trim());
      fd.append("phone", phone.trim());
      fd.append("email", email.trim());
      fd.append("streetAddress", streetAddress.trim());
      fd.append("unit", unit.trim());
      fd.append("city", city.trim());
      fd.append("state", stateCode.trim());
      fd.append("zipCode", zipCode.trim());
      fd.append("smsConsent", smsConsent ? "true" : "false");
      fd.append("preferredDate", preferredDate);
      fd.append("arrivalWindow", arrivalWindow);
      fd.append(
        "pageUrl",
        typeof window !== "undefined" ? window.location.href : "/"
      );

      for (const pf of photoFiles.slice(0, maxPhotos)) {
        fd.append("photos", pf);
      }

      const res = await fetch("/api/booking/", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
      } | null;

      if (!res.ok || !json?.ok) {
        setSubmitError(
          json?.message ||
            `Could not submit your appointment right now. Please call ${config.phoneDisplay}.`
        );
        return;
      }

      setScreen("success");
    } catch {
      setSubmitError(
        `Network error while submitting. Please try again or call ${config.phoneDisplay}.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  const activeServicesList: BookingServiceItem[] = selectedSub
    ? selectedSub.services
    : selectedCat?.directServices || [];

  const formattedArrivalDay = useMemo(() => {
    if (!preferredDate) return "";
    const hit = businessDays.find((b) => b.iso === preferredDate);
    if (hit) return hit.fullLabel;
    try {
      const [y, m, d] = preferredDate.split("-").map(Number);
      return new Date(y, m - 1, d).toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
      });
    } catch {
      return preferredDate;
    }
  }, [preferredDate, businessDays]);

  return (
    <div
      className="nlh-bookm-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Book Online — ${config.headerTitle}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="nlh-bookm-dialog">
        {/* Executive Top Bar with Brand Logo & 5-Step Progress Indicator */}
        <header className="nlh-bookm-topbar">
          <div className="nlh-bookm-top-row">
            <div className="nlh-bookm-brand">
              <img
                src="https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376646/nextlevelhandy/images/cropped-logo-4__png.png"
                alt={config.headerTitle}
                className="nlh-bookm-logo"
              />
              <div>
                <strong>{config.headerTitle}</strong>
                <span>{config.headerSubtitle}</span>
              </div>
            </div>

            <button
              type="button"
              className="nlh-bookm-close"
              onClick={onClose}
              aria-label="Close online booking"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div
            className="nlh-bookm-progress-wrap"
            aria-label={`Step ${progressStep} of 5`}
          >
            <div className="nlh-bookm-progress-segments">
              {[1, 2, 3, 4, 5].map((stepNum) => (
                <span
                  key={stepNum}
                  className={`nlh-bookm-prog-seg${
                    stepNum <= progressStep ? " is-done" : ""
                  }${stepNum === progressStep ? " is-current" : ""}`}
                />
              ))}
            </div>
            <div className="nlh-bookm-prog-meta">
              <span>Step {progressStep} of 5</span>
              <span>
                {progressStep === 1 && "Select Service"}
                {progressStep === 2 && "Additional Details"}
                {progressStep === 3 && "Contact & Address"}
                {progressStep === 4 && "Arrival Window"}
                {progressStep === 5 &&
                  (screen === "success" ? "Confirmed" : "Booking Confirmation")}
              </span>
            </div>
          </div>
        </header>

        {/* Scrollable Modal Body */}
        <div ref={bodyRef} className="nlh-bookm-body">
          {screen !== "categories" && screen !== "success" && (
            <div className="nlh-bookm-nav-row">
              <button
                type="button"
                className="nlh-bookm-back"
                onClick={handleBack}
              >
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
                  <polyline points="15 18 9 12 15 6" />
                </svg>
                <span>Back</span>
              </button>

              {selectedService &&
                (screen === "troubleshooting" ||
                  screen === "contact" ||
                  screen === "schedule") && (
                  <div className="nlh-bookm-selected-pill">
                    <span>{selectedService.name}</span>
                    <strong>{formatPrice(selectedService.priceCents)}</strong>
                  </div>
                )}
            </div>
          )}

          {/* ================= STEP 1A: CATEGORIES ================= */}
          {screen === "categories" && (
            <div className="nlh-bookm-stage">
              <div className="nlh-bookm-heading-block">
                <span className="nlh-bookm-industry-pill">
                  {config.industryLabel}
                </span>
                <h2>{config.step1Heading}</h2>
                <p>{config.step1Subtitle}</p>
              </div>

              <div className="nlh-bookm-search-wrap">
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
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  type="search"
                  className="nlh-bookm-search"
                  placeholder={`Search all ${allServicesFlat.length} services (e.g. TV mounting, faucet, ceiling fan, drywall)...`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="nlh-bookm-search-clear"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                  >
                    ×
                  </button>
                )}
              </div>

              {searchQuery.trim() ? (
                searchResults.length === 0 ? (
                  <div className="nlh-bookm-empty">
                    <strong>No matching services found</strong>
                    <p>
                      Try another keyword, browse categories, or call us at{" "}
                      <a href={phoneHref}>{config.phoneDisplay}</a>.
                    </p>
                  </div>
                ) : (
                  <div className="nlh-bookm-services-list">
                    {searchResults.map(({ cat, sub, svc }) => (
                      <button
                        key={svc.uuid}
                        type="button"
                        className="nlh-bookm-svc-card"
                        onClick={() => handleSelectService(svc, cat, sub)}
                      >
                        <div className="nlh-bookm-svc-main">
                          <span className="nlh-bookm-svc-crumb">
                            {cat.name}
                            {sub ? ` › ${sub.name}` : ""}
                          </span>
                          <strong>{svc.name}</strong>
                          {svc.description && <p>{svc.description}</p>}
                        </div>
                        <div className="nlh-bookm-svc-price-col">
                          <span className="nlh-bookm-svc-price">
                            {formatPrice(svc.priceCents)}
                          </span>
                          <span className="nlh-bookm-chev" aria-hidden="true">
                            ›
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )
              ) : (
                <div className="nlh-bookm-cat-grid">
                  {categories.map((cat) => {
                    const isWide = cat.name.length > 24;
                    return (
                      <button
                        key={cat.uuid}
                        type="button"
                        className={`nlh-bookm-cat-card${isWide ? " is-wide" : ""}`}
                        onClick={() => handleSelectCategory(cat)}
                      >
                        <span className="nlh-bookm-cat-name">{cat.name}</span>
                        <svg
                          width="17"
                          height="17"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <polyline points="9 18 15 12 9 6" />
                        </svg>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ================= STEP 1B: SUBCATEGORIES ================= */}
          {screen === "subcategories" && selectedCat && (
            <div className="nlh-bookm-stage">
              <div className="nlh-bookm-crumb">
                <span>{config.industryLabel}</span>
                <i>›</i>
                <span>{selectedCat.name}</span>
                <i>›</i>
                <strong>Subcategories</strong>
              </div>
              <div className="nlh-bookm-heading-block">
                <h2>{config.step1Heading}</h2>
                <p>Select a service group under {selectedCat.name}.</p>
              </div>

              <div className="nlh-bookm-cat-grid">
                {selectedCat.subcategories.map((sub) => {
                  const isWide = sub.name.length > 24;
                  return (
                    <button
                      key={sub.uuid}
                      type="button"
                      className={`nlh-bookm-cat-card${isWide ? " is-wide" : ""}`}
                      onClick={() => handleSelectSubcategory(sub)}
                    >
                      <span className="nlh-bookm-cat-name">{sub.name}</span>
                      <svg
                        width="17"
                        height="17"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </button>
                  );
                })}
              </div>

              {selectedCat.directServices.length > 0 && (
                <div className="nlh-bookm-services-list">
                  {selectedCat.directServices.map((svc) => (
                    <button
                      key={svc.uuid}
                      type="button"
                      className="nlh-bookm-svc-card"
                      onClick={() => handleSelectService(svc, selectedCat, null)}
                    >
                      <div className="nlh-bookm-svc-main">
                        <strong>{svc.name}</strong>
                        {svc.description && <p>{svc.description}</p>}
                      </div>
                      <div className="nlh-bookm-svc-price-col">
                        <span className="nlh-bookm-svc-price">
                          {formatPrice(svc.priceCents)}
                        </span>
                        <span className="nlh-bookm-chev" aria-hidden="true">
                          ›
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= STEP 1C: SERVICES LIST ================= */}
          {screen === "services" && selectedCat && (
            <div className="nlh-bookm-stage">
              <div className="nlh-bookm-crumb">
                <span>{config.industryLabel}</span>
                <i>›</i>
                <span>{selectedCat.name}</span>
                {selectedSub && (
                  <>
                    <i>›</i>
                    <span>{selectedSub.name}</span>
                  </>
                )}
                <i>›</i>
                <strong>Services</strong>
              </div>
              <div className="nlh-bookm-heading-block">
                <h2>{config.step1Heading}</h2>
                <p>
                  Select an option to review full scope details and upfront
                  flat-rate pricing.
                </p>
              </div>

              <div className="nlh-bookm-services-list">
                {activeServicesList.map((svc) => (
                  <button
                    key={svc.uuid}
                    type="button"
                    className="nlh-bookm-svc-card"
                    onClick={() => handleSelectService(svc)}
                  >
                    <div className="nlh-bookm-svc-main">
                      <strong>{svc.name}</strong>
                      {svc.description && <p>{svc.description}</p>}
                    </div>
                    <div className="nlh-bookm-svc-price-col">
                      <span className="nlh-bookm-svc-price">
                        {formatPrice(svc.priceCents)}
                      </span>
                      <span className="nlh-bookm-chev" aria-hidden="true">
                        ›
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ================= STEP 1D: SERVICE DETAILS ================= */}
          {screen === "details" && selectedService && (
            <div className="nlh-bookm-stage">
              <div className="nlh-bookm-crumb">
                <span>{config.industryLabel}</span>
                {selectedCat && (
                  <>
                    <i>›</i>
                    <span>{selectedCat.name}</span>
                  </>
                )}
                {selectedSub && (
                  <>
                    <i>›</i>
                    <span>{selectedSub.name}</span>
                  </>
                )}
              </div>

              <div className="nlh-bookm-detail-card">
                <div className="nlh-bookm-detail-head">
                  <h3>{selectedService.name}</h3>
                  <div className="nlh-bookm-detail-price">
                    {formatPrice(selectedService.priceCents)}
                  </div>
                </div>

                {selectedService.description && (
                  <p className="nlh-bookm-detail-desc">
                    {selectedService.description}
                  </p>
                )}

                <div className="nlh-bookm-detail-guarantees">
                  <span>✓ Upfront Flat-Rate Price</span>
                  <span>✓ $0 Material Markups</span>
                  <span>✓ Pay When Work Is Complete</span>
                </div>
              </div>

              <div className="nlh-bookm-tip-banner">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
                <span>
                  Have a lockbox code, gate or door code, directions, or a
                  promotion or coupon code? Add it in the{" "}
                  <strong>Additional details</strong> box on the next step.
                </span>
              </div>

              <div className="nlh-bookm-footer-cta">
                <button
                  type="button"
                  className="nlh-bookm-btn-primary"
                  onClick={() => setScreen("troubleshooting")}
                >
                  Next →
                </button>
              </div>
            </div>
          )}

          {/* ================= STEP 2: ADDITIONAL DETAILS & PHOTOS ================= */}
          {screen === "troubleshooting" && selectedService && (
            <div className="nlh-bookm-stage">
              <div className="nlh-bookm-heading-block">
                <h2>{config.step2Heading}</h2>
                <p>{config.step2Subtitle}</p>
              </div>

              <div className="nlh-bookm-tip-banner">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
                <span>
                  <strong>Tip:</strong> Have a lockbox code, gate or door code,
                  parking or directions, or a promotion/coupon code? Enter it in
                  the <strong>Additional details</strong> box below.
                </span>
              </div>

              <div className="nlh-bookm-textarea-box">
                <textarea
                  rows={6}
                  maxLength={2000}
                  value={additionalDetails}
                  onChange={(e) => setAdditionalDetails(e.target.value)}
                  placeholder="Include lockbox/gate/door codes, parking or directions, any promotion or coupon codes, and specific project details for your appointment."
                  aria-label="Additional details"
                />
                <div className="nlh-bookm-char-count">
                  {additionalDetails.length}/2000
                </div>
              </div>

              {config.allowPhotoUpload && (
                <div className="nlh-bookm-photo-section">
                  <p className="nlh-bookm-photo-helper">
                    Add pictures to make your description more detailed.
                  </p>

                  <label className="nlh-bookm-upload-zone">
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    <span>Upload Photos</span>
                    <small>
                      PNG, JPG, WEBP, HEIC · Up to {maxPhotos} photos (10 MB max
                      each)
                    </small>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/heif,image/heic,image/webp"
                      multiple
                      className="nlh-bookm-file-hidden"
                      onChange={(e) => handlePhotoAdd(e.target.files)}
                    />
                  </label>

                  {photoErr && (
                    <div className="nlh-bookm-inline-err">{photoErr}</div>
                  )}

                  {photoPreviews.length > 0 && (
                    <div className="nlh-bookm-thumb-grid">
                      {photoPreviews.map((src, idx) => (
                        <div key={src} className="nlh-bookm-thumb-item">
                          <img
                            src={src}
                            alt={photoFiles[idx]?.name || `Photo ${idx + 1}`}
                          />
                          <button
                            type="button"
                            onClick={() => removePhoto(idx)}
                            aria-label="Remove photo"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="nlh-bookm-footer-cta">
                <button
                  type="button"
                  className="nlh-bookm-btn-primary"
                  onClick={() => setScreen("contact")}
                >
                  Book a service →
                </button>
              </div>
            </div>
          )}

          {/* ================= STEP 3: CONTACT & ADDRESS DETAILS ================= */}
          {screen === "contact" && (
            <form
              className="nlh-bookm-stage"
              onSubmit={validateContactAndNext}
              noValidate
            >
              <div className="nlh-bookm-heading-block">
                <h2>{config.step3Heading}</h2>
                <p>{config.step3Subtitle}</p>
              </div>

              <div className="nlh-bookm-form-grid">
                <label className="nlh-bookm-field">
                  <span>
                    First name <em>*</em>
                  </span>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={firstName}
                    onChange={(e) => {
                      setFirstName(e.target.value);
                      if (fieldErrors.firstName)
                        setFieldErrors((p) => ({ ...p, firstName: "" }));
                    }}
                    placeholder="First name"
                    autoComplete="given-name"
                    className={fieldErrors.firstName ? "is-err" : ""}
                  />
                  {fieldErrors.firstName && (
                    <small className="nlh-bookm-field-err">
                      {fieldErrors.firstName}
                    </small>
                  )}
                </label>

                <label className="nlh-bookm-field">
                  <span>
                    Last name <em>*</em>
                  </span>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={lastName}
                    onChange={(e) => {
                      setLastName(e.target.value);
                      if (fieldErrors.lastName)
                        setFieldErrors((p) => ({ ...p, lastName: "" }));
                    }}
                    placeholder="Last name"
                    autoComplete="family-name"
                    className={fieldErrors.lastName ? "is-err" : ""}
                  />
                  {fieldErrors.lastName && (
                    <small className="nlh-bookm-field-err">
                      {fieldErrors.lastName}
                    </small>
                  )}
                </label>

                <label className="nlh-bookm-field">
                  <span>
                    Phone number <em>*</em>
                  </span>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => {
                      setPhone(formatUsPhone(e.target.value));
                      if (fieldErrors.phone)
                        setFieldErrors((p) => ({ ...p, phone: "" }));
                    }}
                    placeholder="(815) 555-0199"
                    autoComplete="tel"
                    className={fieldErrors.phone ? "is-err" : ""}
                  />
                  {fieldErrors.phone && (
                    <small className="nlh-bookm-field-err">
                      {fieldErrors.phone}
                    </small>
                  )}
                </label>

                <label className="nlh-bookm-field">
                  <span>
                    E-mail address <em>*</em>
                  </span>
                  <input
                    type="email"
                    required
                    maxLength={100}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email)
                        setFieldErrors((p) => ({ ...p, email: "" }));
                    }}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className={fieldErrors.email ? "is-err" : ""}
                  />
                  {fieldErrors.email && (
                    <small className="nlh-bookm-field-err">
                      {fieldErrors.email}
                    </small>
                  )}
                </label>
              </div>

              <div className="nlh-bookm-addr-divider">
                {config.addressHelperText}
              </div>

              <div className="nlh-bookm-form-grid">
                <label className="nlh-bookm-field is-span-2">
                  <span>
                    Street address <em>*</em>
                  </span>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={streetAddress}
                    onChange={(e) => {
                      setStreetAddress(e.target.value);
                      if (fieldErrors.streetAddress)
                        setFieldErrors((p) => ({ ...p, streetAddress: "" }));
                    }}
                    placeholder="349 S Fulton Ave"
                    autoComplete="street-address"
                    className={fieldErrors.streetAddress ? "is-err" : ""}
                  />
                  {fieldErrors.streetAddress && (
                    <small className="nlh-bookm-field-err">
                      {fieldErrors.streetAddress}
                    </small>
                  )}
                </label>

                <label className="nlh-bookm-field is-span-2">
                  <span>Unit / apartment / suite</span>
                  <input
                    type="text"
                    maxLength={50}
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="Apt, Suite, Unit (optional)"
                  />
                </label>

                <label className="nlh-bookm-field">
                  <span>
                    City <em>*</em>
                  </span>
                  <input
                    type="text"
                    required
                    maxLength={50}
                    value={city}
                    onChange={(e) => {
                      setCity(e.target.value);
                      if (fieldErrors.city)
                        setFieldErrors((p) => ({ ...p, city: "" }));
                    }}
                    placeholder="Bradley"
                    autoComplete="address-level2"
                    className={fieldErrors.city ? "is-err" : ""}
                  />
                  {fieldErrors.city && (
                    <small className="nlh-bookm-field-err">
                      {fieldErrors.city}
                    </small>
                  )}
                </label>

                <div className="nlh-bookm-zip-state">
                  <label className="nlh-bookm-field">
                    <span>
                      Zip code <em>*</em>
                    </span>
                    <input
                      type="text"
                      required
                      maxLength={10}
                      value={zipCode}
                      onChange={(e) => {
                        setZipCode(e.target.value);
                        if (fieldErrors.zipCode)
                          setFieldErrors((p) => ({ ...p, zipCode: "" }));
                      }}
                      placeholder="60915"
                      autoComplete="postal-code"
                      className={fieldErrors.zipCode ? "is-err" : ""}
                    />
                    {fieldErrors.zipCode && (
                      <small className="nlh-bookm-field-err">
                        {fieldErrors.zipCode}
                      </small>
                    )}
                  </label>

                  <label className="nlh-bookm-field">
                    <span>
                      State <em>*</em>
                    </span>
                    <select
                      required
                      value={stateCode}
                      onChange={(e) => setStateCode(e.target.value)}
                      autoComplete="address-level1"
                    >
                      {US_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>

              <label className="nlh-bookm-consent">
                <input
                  type="checkbox"
                  checked={smsConsent}
                  onChange={(e) => setSmsConsent(e.target.checked)}
                />
                <span>
                  {config.smsConsentText} I consent to the{" "}
                  <a
                    href={config.termsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Terms of Service
                  </a>{" "}
                  and{" "}
                  <a
                    href={config.privacyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Privacy Policy
                  </a>
                  .
                </span>
              </label>

              <div className="nlh-bookm-footer-cta">
                <button type="submit" className="nlh-bookm-btn-primary">
                  Next →
                </button>
              </div>
            </form>
          )}

          {/* ================= STEP 4: PICK AN ARRIVAL WINDOW ================= */}
          {screen === "schedule" && (
            <div className="nlh-bookm-stage">
              <div className="nlh-bookm-heading-block">
                <h2>{config.step4Heading}</h2>
                <p>{config.scheduleNote}</p>
              </div>

              <div className="nlh-bookm-sched-label">Select Date</div>
              <div className="nlh-bookm-date-grid">
                {businessDays.map((d) => (
                  <button
                    key={d.iso}
                    type="button"
                    className={`nlh-bookm-date-btn${
                      preferredDate === d.iso ? " is-active" : ""
                    }`}
                    onClick={() => setPreferredDate(d.iso)}
                  >
                    <small>{d.dayLabel}</small>
                    <strong>{d.dateLabel}</strong>
                  </button>
                ))}
              </div>

              <div className="nlh-bookm-custom-date">
                <label>
                  <span>Or choose another weekday:</span>
                  <input
                    type="date"
                    min={businessDays[0]?.iso}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                  />
                </label>
              </div>

              <div className="nlh-bookm-sched-label">
                Select Arrival Window (CST)
              </div>
              <div className="nlh-bookm-slot-grid">
                {arrivalWindows.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={`nlh-bookm-slot-btn${
                      arrivalWindow === slot ? " is-active" : ""
                    }`}
                    onClick={() => setArrivalWindow(slot)}
                  >
                    {slot}
                  </button>
                ))}
              </div>

              <div className="nlh-bookm-footer-cta">
                <button
                  type="button"
                  className="nlh-bookm-btn-primary"
                  disabled={!preferredDate || !arrivalWindow}
                  onClick={() => setScreen("confirm")}
                >
                  Next →
                </button>
              </div>
            </div>
          )}

          {/* ================= STEP 5: BOOKING CONFIRMATION ================= */}
          {screen === "confirm" && selectedService && (
            <div className="nlh-bookm-stage">
              <div className="nlh-bookm-heading-block">
                <h2>{config.step5Heading}</h2>
                <p>Review your appointment details below before submitting.</p>
              </div>

              <div className="nlh-bookm-confirm-grid">
                <div className="nlh-bookm-confirm-card is-highlight">
                  <span className="nlh-bookm-confirm-label">
                    Selected service
                  </span>
                  <div className="nlh-bookm-confirm-svc-row">
                    <strong>{selectedService.name}</strong>
                    <span>{formatPrice(selectedService.priceCents)}</span>
                  </div>
                  <div className="nlh-bookm-confirm-totals">
                    <div>
                      <span>Subtotal</span>
                      <span>{formatPrice(selectedService.priceCents)}</span>
                    </div>
                    <div>
                      <span>Tax, N/A (0%)</span>
                      <span>$0.00</span>
                    </div>
                    <div className="is-total">
                      <strong>Total</strong>
                      <strong>{formatPrice(selectedService.priceCents)}</strong>
                    </div>
                  </div>
                </div>

                <div className="nlh-bookm-confirm-card">
                  <span className="nlh-bookm-confirm-label">Arrival time</span>
                  <strong>Arriving on {formattedArrivalDay}</strong>
                  <p>Between {arrivalWindow} CST</p>
                </div>

                <div className="nlh-bookm-confirm-card">
                  <span className="nlh-bookm-confirm-label">Location</span>
                  <strong>
                    {unit ? `${streetAddress}, ${unit}` : streetAddress}
                  </strong>
                  <p>
                    {city}, {stateCode} {zipCode}
                  </p>
                </div>

                <div className="nlh-bookm-confirm-card">
                  <span className="nlh-bookm-confirm-label">
                    Your contact details
                  </span>
                  <strong>
                    {firstName} {lastName}
                  </strong>
                  <p>
                    {phone} · {email}
                  </p>
                </div>

                {(additionalDetails.trim() || photoFiles.length > 0) && (
                  <div className="nlh-bookm-confirm-card is-span-2">
                    <span className="nlh-bookm-confirm-label">
                      Additional details &amp; photos
                    </span>
                    {additionalDetails.trim() && <p>{additionalDetails}</p>}
                    {photoFiles.length > 0 && (
                      <small className="nlh-bookm-confirm-photos-note">
                        ✓ {photoFiles.length} photo
                        {photoFiles.length === 1 ? "" : "s"} attached for our team
                      </small>
                    )}
                  </div>
                )}
              </div>

              {submitError && (
                <div className="nlh-bookm-inline-err" role="alert">
                  {submitError}
                </div>
              )}

              <div className="nlh-bookm-footer-cta">
                <button
                  type="button"
                  className="nlh-bookm-btn-primary"
                  disabled={submitting}
                  onClick={handleConfirmBooking}
                >
                  {submitting
                    ? "Confirming Appointment..."
                    : config.submitButtonLabel}
                </button>
                <p className="nlh-bookm-pay-note">{config.payNote}</p>
              </div>
            </div>
          )}

          {/* ================= SUCCESS CONFIRMATION ================= */}
          {screen === "success" && selectedService && (
            <div className="nlh-bookm-success">
              <div className="nlh-bookm-success-icon" aria-hidden="true">
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <h2>Appointment Request Confirmed!</h2>
              <p>
                Thank you, <strong>{firstName}</strong>! Your booking for{" "}
                <strong>
                  {selectedService.name} (
                  {formatPrice(selectedService.priceCents)})
                </strong>{" "}
                on <strong>{formattedArrivalDay}</strong> ({arrivalWindow} CST)
                has been sent directly to The Next Level Handyman LLC.
              </p>
              <div className="nlh-bookm-success-box">
                <span>Questions or need to adjust your slot?</span>
                <a href={phoneHref}>
                  Call us at {config.phoneDisplay}
                </a>
              </div>
              <button
                type="button"
                className="nlh-bookm-btn-primary"
                onClick={onClose}
              >
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
