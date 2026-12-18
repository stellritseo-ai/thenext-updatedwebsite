"use client";

import React, { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useSiteContact } from "@/components/SiteContactProvider";
import BookOnlineTrigger from "@/components/BookOnlineTrigger";

interface QuoteCartItem {
  id: string;
  name: string;
  optionLabel: string;
  unitPrice: number;
  unitHours: number;
  qty: number;
}

interface QuoteBookPayload {
  items: QuoteCartItem[];
  subtotal: number;
  totalHours: number;
  finalTotal: number;
  minVisitCharge: number;
  bookingUrl: string;
}

export default function QuoteFrame() {
  const searchParams = useSearchParams();
  const { phoneDisplay } = useSiteContact();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(1180);
  const serviceParam = searchParams.get("service");
  const iframeSrc = serviceParam
    ? `/api/quote-html/?service=${encodeURIComponent(serviceParam)}`
    : "/api/quote-html/";

  const [bookingQuote, setBookingQuote] = useState<QuoteBookPayload | null>(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("Morning (9 AM – 12 PM)");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (!event.data || typeof event.data !== "object") return;

      if (
        event.data.type === "nlh-quote-height" &&
        typeof event.data.height === "number"
      ) {
        const nextHeight = Math.max(760, Math.min(12000, Math.ceil(event.data.height)));
        setHeight((prev) => (Math.abs(nextHeight - prev) > 2 ? nextHeight : prev));
      } else if (
        event.data.type === "nlh-quote-book" &&
        event.data.payload &&
        typeof event.data.payload === "object"
      ) {
        const p = event.data.payload as QuoteBookPayload;
        setBookingQuote({
          items: Array.isArray(p.items) ? p.items : [],
          subtotal: Number(p.subtotal) || 0,
          totalHours: Number(p.totalHours) || 0,
          finalTotal: Number(p.finalTotal) || 0,
          minVisitCharge: Number(p.minVisitCharge) || 125,
          bookingUrl: p.bookingUrl || "#book-online",
        });
        setErrorMsg("");
        setSubmitted(false);
      }
    };
    window.addEventListener("message", onMessage);
    // Ping iframe immediately on mount in case it loaded before React hydration
    iframeRef.current?.contentWindow?.postMessage(
      { type: "nlh-quote-request-height" },
      "*"
    );
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    if (!bookingQuote) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBookingQuote(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [bookingQuote]);

  const closeModal = () => {
    setBookingQuote(null);
    setErrorMsg("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingQuote || submitting) return;

    if (!fullName.trim() || !phone.trim() || !email.trim()) {
      setErrorMsg("Please enter your full name, phone number, and email address.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    const selectedSummary =
      bookingQuote.items.length > 0
        ? bookingQuote.items
            .map((it) => `${it.name} (x${it.qty})`)
            .join(", ")
        : "Custom Handyman Booking Request";

    const quoteBreakdownLines =
      bookingQuote.items.length > 0
        ? [
            ...bookingQuote.items.map(
              (it) =>
                `• ${it.name} × ${it.qty} — ${it.optionLabel} ($${it.unitPrice * it.qty})`
            ),
            `Subtotal: $${bookingQuote.subtotal}`,
            `Estimated Total ($${bookingQuote.minVisitCharge} min visit): $${bookingQuote.finalTotal}`,
            `Estimated Booking Time: ${bookingQuote.totalHours} hrs`,
          ].join("\n")
        : "Visitor did not pre-select items; custom quote requested.";

    const labeledFields = [
      { label: "Full Name", value: fullName.trim() },
      { label: "Phone Number", value: phone.trim() },
      { label: "Email Address", value: email.trim() },
      ...(address.trim()
        ? [{ label: "Home Address / City", value: address.trim() }]
        : []),
      ...(preferredDate
        ? [{ label: "Preferred Date", value: preferredDate }]
        : []),
      { label: "Preferred Time Window", value: preferredTime },
      { label: "Selected Services", value: selectedSummary },
      {
        label: "Estimated Total",
        value:
          bookingQuote.items.length > 0
            ? `$${bookingQuote.finalTotal} (~${bookingQuote.totalHours} hrs)`
            : "Custom Estimate",
      },
      { label: "Quote Breakdown", value: quoteBreakdownLines },
      ...(notes.trim() ? [{ label: "Project Notes", value: notes.trim() }] : []),
    ];

    try {
      const res = await fetch("/api/contact/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formName: "Instant Quote Booking Request",
          pageUrl: typeof window !== "undefined" ? window.location.href : "/quote/",
          replyTo: email.trim(),
          labeledFields,
          values: {
            fullName: fullName.trim(),
            phone: phone.trim(),
            email: email.trim(),
            address: address.trim(),
            preferredDate,
            preferredTime,
            selectedServices: selectedSummary,
            estimatedTotal:
              bookingQuote.items.length > 0
                ? `$${bookingQuote.finalTotal}`
                : "Custom Estimate",
            estimatedHours: `${bookingQuote.totalHours} hrs`,
            quoteBreakdown: quoteBreakdownLines,
            notes: notes.trim(),
          },
        }),
      });

      const data = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !data.ok) {
        setErrorMsg(
          data.message ||
            `Could not submit your booking request. Please call ${phoneDisplay}.`
        );
        return;
      }

      setSubmitted(true);
    } catch {
      setErrorMsg(
        `Network error while submitting your request. Please try again or call ${phoneDisplay}.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  const todayIso = new Date().toISOString().split("T")[0];

  return (
    <>
      <div className="nlh-quote-frame-shell">
        <iframe
          ref={iframeRef}
          src={iframeSrc}
          title="The Next Level Handyman Instant Price Calculator"
          className="nlh-quote-iframe"
          style={{ height: `${height}px` }}
          onLoad={() => {
            iframeRef.current?.contentWindow?.postMessage(
              { type: "nlh-quote-request-height" },
              "*"
            );
          }}
        />
      </div>

      {bookingQuote && (
        <div
          className="nlh-qmodal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="nlh-qmodal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="nlh-qmodal-dialog">
            {/* Midnight Navy Header */}
            <div className="nlh-qmodal-header">
              <div>
                <span className="nlh-qmodal-eyebrow">
                  <span className="nlh-qmodal-dot" aria-hidden="true" />
                  Instant Flat-Rate Booking Request
                </span>
                <h2 id="nlh-qmodal-title" className="nlh-qmodal-title">
                  {submitted
                    ? "Booking Request Received!"
                    : "Complete Your Booking Details"}
                </h2>
              </div>

              <button
                type="button"
                className="nlh-qmodal-close"
                onClick={closeModal}
                aria-label="Close booking form"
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

            <div className="nlh-qmodal-body">
              {/* Left / Top Selected Quote Summary */}
              <div className="nlh-qmodal-summary">
                <div className="nlh-qmodal-summary-head">
                  <strong>Your Selected Quote</strong>
                  <span className="nlh-qmodal-count-pill">
                    {bookingQuote.items.length}{" "}
                    {bookingQuote.items.length === 1 ? "Service" : "Services"}
                  </span>
                </div>

                {bookingQuote.items.length > 0 ? (
                  <>
                    <ul className="nlh-qmodal-items">
                      {bookingQuote.items.map((item, idx) => (
                        <li key={`${item.id}-${idx}`} className="nlh-qmodal-item">
                          <div className="nlh-qmodal-item-info">
                            <span className="nlh-qmodal-item-name">
                              {item.name} × {item.qty}
                            </span>
                            <span className="nlh-qmodal-item-opt">
                              {item.optionLabel}
                            </span>
                          </div>
                          <span className="nlh-qmodal-item-price">
                            ${item.unitPrice * item.qty}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="nlh-qmodal-totals">
                      <div className="nlh-qmodal-total-row">
                        <span>Estimated Time</span>
                        <strong>~{bookingQuote.totalHours} hrs</strong>
                      </div>
                      <div className="nlh-qmodal-total-row is-grand">
                        <span>Estimated Total</span>
                        <strong>${bookingQuote.finalTotal}</strong>
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="nlh-qmodal-empty-note">
                    No specific tasks selected yet — tell us about your project
                    below and our team will follow up with an upfront flat-rate quote.
                  </p>
                )}

                <p className="nlh-qmodal-policy">
                  $0 material markups · ${bookingQuote.minVisitCharge} 1-hr
                  minimum visit · Pay only when work is complete.
                </p>
              </div>

              {/* Right / Bottom Form or Confirmation */}
              {submitted ? (
                <div className="nlh-qmodal-success">
                  <div className="nlh-qmodal-success-icon" aria-hidden="true">
                    <svg
                      width="28"
                      height="28"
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
                  <h3>Thank You, {fullName.split(/\s+/)[0]}!</h3>
                  <p>
                    Your instant quote and booking details have been sent to{" "}
                    <strong>The Next Level Handyman LLC</strong>. We will
                    confirm your appointment shortly during business hours
                    (Mon–Fri, 9 AM–5 PM).
                  </p>
                  <div className="nlh-qmodal-success-actions">
                    <BookOnlineTrigger
                      className="nlh-qmodal-btn-submit"
                      onClickBefore={closeModal}
                    >
                      Book Another Service Online →
                    </BookOnlineTrigger>
                    <button
                      type="button"
                      className="nlh-qmodal-btn-secondary"
                      onClick={closeModal}
                    >
                      Back to Calculator
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="nlh-qmodal-form" noValidate>
                  <div className="nlh-qmodal-field-row">
                    <label className="nlh-qmodal-field">
                      <span>
                        Full Name <em>*</em>
                      </span>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="John Smith"
                        autoComplete="name"
                      />
                    </label>

                    <label className="nlh-qmodal-field">
                      <span>
                        Phone Number <em>*</em>
                      </span>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="(815) 555-0199"
                        autoComplete="tel"
                      />
                    </label>
                  </div>

                  <div className="nlh-qmodal-field-row">
                    <label className="nlh-qmodal-field">
                      <span>
                        Email Address <em>*</em>
                      </span>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        autoComplete="email"
                      />
                    </label>

                    <label className="nlh-qmodal-field">
                      <span>Service Address / City</span>
                      <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="e.g. Bradley, IL"
                        autoComplete="street-address"
                      />
                    </label>
                  </div>

                  <div className="nlh-qmodal-field-row">
                    <label className="nlh-qmodal-field">
                      <span>Preferred Date</span>
                      <input
                        type="date"
                        min={todayIso}
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                      />
                    </label>

                    <label className="nlh-qmodal-field">
                      <span>Preferred Time</span>
                      <select
                        value={preferredTime}
                        onChange={(e) => setPreferredTime(e.target.value)}
                      >
                        <option value="Morning (9 AM – 12 PM)">
                          Morning (9 AM – 12 PM)
                        </option>
                        <option value="Afternoon (12 PM – 5 PM)">
                          Afternoon (12 PM – 5 PM)
                        </option>
                        <option value="First Available (Mon–Fri)">
                          First Available (Mon–Fri)
                        </option>
                      </select>
                    </label>
                  </div>

                  <label className="nlh-qmodal-field">
                    <span>
                      Additional details (lockbox/gate code, directions, promo
                      or coupon code)
                    </span>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Have a lockbox code, gate or door code, parking/directions, or a promotion or coupon code? Add it here along with any project notes..."
                    />
                  </label>

                  {errorMsg && (
                    <div className="nlh-qmodal-error" role="alert">
                      {errorMsg}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="nlh-qmodal-btn-submit"
                    disabled={submitting}
                  >
                    {submitting
                      ? "Submitting Booking Request…"
                      : "Submit Booking Request →"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
