"use client";

import React, { useState, useEffect } from "react";

export interface FormSubmissionItem {
  _id: string;
  formName?: string;
  leadSource?: string;
  chatSessionId?: string;
  pageUrl?: string;
  visitorName?: string;
  visitorPhone?: string;
  visitorEmail?: string;
  service?: string;
  estimatedPrice?: string;
  address?: string;
  preferredDate?: string;
  preferredTime?: string;
  additionalDetails?: string;
  transcriptSnippet?: string;
  message?: string;
  replyTo?: string;
  fields?: { label: string; value: string }[];
  photos?: { url: string; fileName?: string }[];
  deliveredTo?: string;
  emailDelivered?: boolean;
  customerEmailDelivered?: boolean;
  status?: "new" | "contacted" | "booked" | "archived" | string;
  isRead?: boolean;
  notes?: string;
  createdAt?: string;
}

export function isAiChatLead(item: FormSubmissionItem): boolean {
  if (item.leadSource === "ai_chat") return true;
  if (/ai chat|ai lead/i.test(item.formName || "")) return true;
  return false;
}

export function isQuoteBookingLead(item: FormSubmissionItem): boolean {
  if (isAiChatLead(item)) return false;
  if (/quote|booking/i.test(item.formName || "")) return true;
  if (
    (item.fields || []).some((f) =>
      /quote breakdown|estimated total/i.test(f.label)
    )
  ) {
    return true;
  }
  return false;
}

function getFieldValue(
  item: FormSubmissionItem,
  pattern: RegExp
): string {
  const hit = (item.fields || []).find((f) => pattern.test(f.label));
  return hit?.value || "";
}

function getInitials(name?: string): string {
  const parts = (name || "V").trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
}

function formatDateTime(iso?: string): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export default function AdminFormSubmissionsPanel({
  items,
  mode = "all",
  onRefresh,
  onFlash,
}: {
  items: FormSubmissionItem[];
  mode?: "all" | "quotes" | "ai_leads";
  onRefresh: () => Promise<void>;
  onFlash: (type: "ok" | "err", text: string) => void;
}) {
  const [selectedId, setSelectedId] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [notesDraft, setNotesDraft] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);

  const isQuoteMode = mode === "quotes";
  const isAiMode = mode === "ai_leads";

  const filtered = items.filter((item) => {
    const st = item.status || "new";
    if (statusFilter === "quotes") {
      if (!isQuoteBookingLead(item)) return false;
    } else if (statusFilter === "ai_leads") {
      if (!isAiChatLead(item)) return false;
    } else if (statusFilter !== "all" && st !== statusFilter) {
      return false;
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      const hay = `${item.visitorName || ""} ${item.visitorEmail || ""} ${
        item.visitorPhone || ""
      } ${item.service || ""} ${item.address || ""} ${item.formName || ""} ${
        item.message || ""
      } ${(item.fields || [])
        .map((f) => `${f.label} ${f.value}`)
        .join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  useEffect(() => {
    if (items.length === 0) {
      setSelectedId("");
      return;
    }
    if (!selectedId || !items.some((i) => i._id === selectedId)) {
      setSelectedId(items[0]._id);
    }
  }, [items, selectedId]);

  const active = items.find((i) => i._id === selectedId) || null;

  useEffect(() => {
    setNotesDraft(active?.notes || "");
    if (active && !active.isRead) {
      fetch("/api/admin/leads/", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: active._id, isRead: true }),
      })
        .then(() => onRefresh())
        .catch(() => {});
    }
  }, [active?._id, active?.isRead, active?.notes, onRefresh]);

  const handleStatusChange = async (id: string, status: string) => {
    const res = await fetch("/api/admin/leads/", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status, isRead: true }),
    });
    if (res.ok) {
      await onRefresh();
      onFlash("ok", `Submission marked as "${status}".`);
    } else {
      onFlash("err", "Could not update submission status.");
    }
  };

  const handleSaveNotes = async () => {
    if (!active) return;
    setSavingNotes(true);
    try {
      const res = await fetch("/api/admin/leads/", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: active._id, notes: notesDraft }),
      });
      if (res.ok) {
        await onRefresh();
        onFlash("ok", "Lead notes saved to MongoDB!");
      } else {
        onFlash("err", "Could not save notes.");
      }
    } finally {
      setSavingNotes(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(
      `/api/admin/leads/?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      if (selectedId === id) setSelectedId("");
      await onRefresh();
      onFlash("ok", "Submission deleted.");
    }
  };

  const newCount = items.filter((i) => (i.status || "new") === "new").length;
  const contactedCount = items.filter((i) => i.status === "contacted").length;
  const bookedCount = items.filter((i) => i.status === "booked").length;

  const filterButtons =
    isQuoteMode || isAiMode
      ? ["all", "new", "contacted", "booked", "archived"]
      : ["all", "ai_leads", "quotes", "new", "contacted", "booked", "archived"];

  const activeIsAi = active ? isAiChatLead(active) : false;
  const activeIsQuote = active ? isQuoteBookingLead(active) : false;
  const activeEstimatedTotal = active
    ? active.estimatedPrice || getFieldValue(active, /estimated total|estimated price/i)
    : "";
  const activeQuoteBreakdown = active
    ? getFieldValue(active, /quote breakdown/i)
    : "";
  const activePrefDate = active
    ? active.preferredDate || getFieldValue(active, /preferred date/i)
    : "";
  const activePrefTime = active
    ? active.preferredTime || getFieldValue(active, /preferred time/i)
    : "";
  const activeAddress = active
    ? active.address || getFieldValue(active, /service address|address/i)
    : "";
  const activeAdditional = active
    ? active.additionalDetails || getFieldValue(active, /additional details/i)
    : "";

  return (
    <div className="nlh-adm-forms-wrap">
      {/* Mini Status Strip */}
      <div className="nlh-adm-forms-kpis">
        <div className="nlh-adm-forms-kpi">
          <span>
            {isAiMode
              ? "Total AI Chat Leads"
              : isQuoteMode
                ? "Total Quote Bookings"
                : "Total Submissions"}
          </span>
          <strong>{items.length}</strong>
        </div>
        <div className="nlh-adm-forms-kpi is-orange">
          <span>
            {isAiMode || isQuoteMode
              ? "New / Needs Confirmation"
              : "New / Needs Follow-up"}
          </span>
          <strong>{newCount}</strong>
        </div>
        <div className="nlh-adm-forms-kpi is-blue">
          <span>Contacted</span>
          <strong>{contactedCount}</strong>
        </div>
        <div className="nlh-adm-forms-kpi is-green">
          <span>Booked Jobs</span>
          <strong>{bookedCount}</strong>
        </div>
      </div>

      {/* 2-Pane Modern CRM Submissions Inbox */}
      <div className="nlh-adm-chat-shell nlh-adm-forms-shell">
        <aside className="nlh-adm-chat-list-pane">
          <div className="nlh-adm-chat-list-head">
            <div className="nlh-adm-chat-live-pill">
              <span className="nlh-adm-chat-live-dot" aria-hidden="true" />
              <span>
                {isAiMode
                  ? "AI Chat Appointments Synced Live"
                  : isQuoteMode
                    ? "Instant Quote Bookings Live"
                    : "Website Forms Synced Live"}
              </span>
            </div>
            <input
              type="search"
              className="nlh-adm-chat-search"
              placeholder={
                isAiMode
                  ? "Search customer, phone, service, address..."
                  : isQuoteMode
                    ? "Search customer, phone, service, total..."
                    : "Search name, phone, email, service..."
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="nlh-adm-forms-filters">
              {filterButtons.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`nlh-adm-chat-filter-btn${
                    statusFilter === st ? " is-active" : ""
                  }`}
                >
                  {st === "quotes"
                    ? "Quotes"
                    : st === "ai_leads"
                      ? "AI Leads"
                      : st.charAt(0).toUpperCase() + st.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="nlh-adm-chat-items">
            {filtered.length === 0 ? (
              <div className="nlh-adm-chat-empty-list">
                <strong>
                  {isAiMode
                    ? "No AI chat leads yet"
                    : isQuoteMode
                      ? "No quote bookings yet"
                      : "No form submissions found"}
                </strong>
                <p>
                  {isAiMode
                    ? "When a visitor asks the Live Chat AI to book an appointment or request a callback, their full booking details, email alert & chat transcript appear right here."
                    : isQuoteMode
                      ? "When a visitor adds services on /quote and submits the Book Online Now form, their full quote and contact details appear right here."
                      : "Whenever a visitor submits any Contact, Estimate, AI Chat Appointment, or Quote Booking form on your website, it appears right here immediately."}
                </p>
              </div>
            ) : (
              filtered.map((item) => {
                const isSelected = item._id === active?._id;
                const st = item.status || "new";
                const isUnread = !item.isRead || st === "new";
                const itemIsAi = isAiChatLead(item);
                const itemIsQuote = isQuoteBookingLead(item);
                const estTotal = itemIsAi
                  ? item.estimatedPrice ||
                    getFieldValue(item, /estimated price/i)
                  : itemIsQuote
                    ? getFieldValue(item, /estimated total/i)
                    : "";
                const selectedSvcs = itemIsQuote
                  ? getFieldValue(item, /selected services/i)
                  : "";

                return (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => setSelectedId(item._id)}
                    className={`nlh-adm-chat-item${
                      isSelected ? " is-active" : ""
                    }${isUnread ? " has-unread" : ""}`}
                  >
                    <div className="nlh-adm-chat-avatar">
                      {getInitials(item.visitorName)}
                    </div>
                    <div className="nlh-adm-chat-item-body">
                      <div className="nlh-adm-chat-item-top">
                        <strong>{item.visitorName || "Website Visitor"}</strong>
                        <time>{formatDateTime(item.createdAt)}</time>
                      </div>
                      <p className="nlh-adm-chat-preview">
                        {selectedSvcs ||
                          item.service ||
                          item.message ||
                          item.formName ||
                          "Estimate Inquiry"}
                      </p>
                      <div className="nlh-adm-chat-item-meta">
                        <span className={`nlh-adm-lead-status is-${st}`}>
                          {st}
                        </span>
                        {estTotal ? (
                          <span className="nlh-adm-quote-price-tag">
                            {estTotal.split(" ")[0]}
                          </span>
                        ) : null}
                        <span
                          className={
                            itemIsAi ? "nlh-adm-ai-lead-tag" : "nlh-adm-form-tag"
                          }
                        >
                          {itemIsAi
                            ? "AI Chat Lead"
                            : itemIsQuote
                              ? "Quote Booking"
                              : item.formName || "Website Form"}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        <section className="nlh-adm-chat-thread-pane">
          {!active ? (
            <div className="nlh-adm-chat-placeholder">
              <div className="nlh-adm-chat-placeholder-icon" aria-hidden="true">
                {isAiMode ? "✨" : isQuoteMode ? "📋" : "📥"}
              </div>
              <h3>
                {isAiMode
                  ? "AI Chat Leads & Appointments Inbox"
                  : isQuoteMode
                    ? "Instant Quote Bookings Inbox"
                    : "Website Form Submissions Inbox"}
              </h3>
              <p>
                {isAiMode
                  ? "Select any AI-booked appointment on the left to inspect the requested service, preferred schedule, service address, lockbox/coupon notes, and full chat transcript."
                  : isQuoteMode
                    ? "Select any quote booking on the left to review the selected handyman tasks, flat-rate total, preferred schedule, and homeowner contact info."
                    : "Select any lead from the left to inspect all submitted details, call or email the homeowner, update booking status, and add notes."}
              </p>
            </div>
          ) : (
            <div className="nlh-adm-form-detail">
              <header className="nlh-adm-chat-thread-head">
                <div className="nlh-adm-chat-visitor-info">
                  <div className="nlh-adm-chat-avatar is-lg">
                    {getInitials(active.visitorName)}
                  </div>
                  <div>
                    <div className="nlh-adm-chat-visitor-name-row">
                      <h3>{active.visitorName || "Website Visitor"}</h3>
                      <span
                        className={`nlh-adm-lead-status is-${
                          active.status || "new"
                        }`}
                      >
                        {active.status || "new"}
                      </span>
                    </div>
                    <div className="nlh-adm-chat-visitor-meta">
                      {active.visitorPhone && (
                        <a href={`tel:${active.visitorPhone}`}>
                          📞 {active.visitorPhone}
                        </a>
                      )}
                      {active.visitorEmail && (
                        <a href={`mailto:${active.visitorEmail}`}>
                          ✉ {active.visitorEmail}
                        </a>
                      )}
                      <span>{formatDateTime(active.createdAt)}</span>
                    </div>
                  </div>
                </div>

                <div className="nlh-adm-chat-thread-actions">
                  <select
                    className="nlh-adm-select-sm"
                    value={active.status || "new"}
                    onChange={(e) =>
                      handleStatusChange(active._id, e.target.value)
                    }
                    aria-label="Update submission status"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="booked">Booked</option>
                    <option value="archived">Archived</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => handleDelete(active._id)}
                    className="nlh-adm-btn-danger"
                  >
                    Delete
                  </button>
                </div>
              </header>

              <div className="nlh-adm-form-detail-body">
                {/* Metadata Strip */}
                <div className="nlh-adm-form-meta-bar">
                  <span>
                    <strong>Form:</strong> {active.formName || "Website Form"}
                  </span>
                  {active.pageUrl && (
                    <span>
                      <strong>Page:</strong> {active.pageUrl}
                    </span>
                  )}
                  <span>
                    <strong>Email Alert:</strong>{" "}
                    {active.emailDelivered
                      ? `Delivered to ${active.deliveredTo || "email"}`
                      : "Saved in Dashboard"}
                  </span>
                  {active.customerEmailDelivered && (
                    <span>
                      <strong>Customer Confirmation:</strong> Sent
                    </span>
                  )}
                </div>

                {/* Highlighted AI Chat Appointment Summary Card */}
                {activeIsAi && (
                  <div className="nlh-adm-quote-summary-card">
                    <div className="nlh-adm-quote-summary-head">
                      <div>
                        <span className="nlh-adm-quote-summary-eyebrow">
                          AI Live Chat Appointment Lead
                        </span>
                        <h4>{active.service || "Handyman Appointment Request"}</h4>
                      </div>
                      {activeEstimatedTotal && (
                        <div className="nlh-adm-quote-summary-total">
                          <span>Estimated Price</span>
                          <strong>{activeEstimatedTotal}</strong>
                        </div>
                      )}
                    </div>

                    {(activePrefDate || activePrefTime || activeAddress) && (
                      <div className="nlh-adm-quote-schedule-bar">
                        {activePrefDate && (
                          <span>
                            <strong>Preferred Date:</strong> {activePrefDate}
                          </span>
                        )}
                        {activePrefTime && (
                          <span>
                            <strong>Preferred Time:</strong> {activePrefTime}
                          </span>
                        )}
                        {activeAddress && (
                          <span>
                            <strong>Address:</strong> {activeAddress}
                          </span>
                        )}
                      </div>
                    )}

                    {activeAdditional && (
                      <div className="nlh-adm-ai-lead-notes-strip">
                        <strong>Additional Details / Codes:</strong>{" "}
                        {activeAdditional}
                      </div>
                    )}

                    {active.transcriptSnippet && (
                      <details className="nlh-adm-ai-transcript">
                        <summary>View AI Chat Conversation Transcript</summary>
                        <pre className="nlh-adm-quote-breakdown-pre">
                          {active.transcriptSnippet}
                        </pre>
                      </details>
                    )}
                  </div>
                )}

                {/* Highlighted Instant Quote Breakdown Card (for Quote Bookings) */}
                {activeIsQuote && (activeEstimatedTotal || activeQuoteBreakdown) && (
                  <div className="nlh-adm-quote-summary-card">
                    <div className="nlh-adm-quote-summary-head">
                      <div>
                        <span className="nlh-adm-quote-summary-eyebrow">
                          Instant Price Calculator Booking
                        </span>
                        <h4>Itemized Services &amp; Estimate</h4>
                      </div>
                      {activeEstimatedTotal && (
                        <div className="nlh-adm-quote-summary-total">
                          <span>Estimated Total</span>
                          <strong>{activeEstimatedTotal}</strong>
                        </div>
                      )}
                    </div>

                    {(activePrefDate || activePrefTime) && (
                      <div className="nlh-adm-quote-schedule-bar">
                        {activePrefDate && (
                          <span>
                            <strong>Preferred Date:</strong> {activePrefDate}
                          </span>
                        )}
                        {activePrefTime && (
                          <span>
                            <strong>Time Window:</strong> {activePrefTime}
                          </span>
                        )}
                      </div>
                    )}

                    {activeQuoteBreakdown && (
                      <pre className="nlh-adm-quote-breakdown-pre">
                        {activeQuoteBreakdown}
                      </pre>
                    )}

                    {Array.isArray(active.photos) && active.photos.length > 0 && (
                      <div className="nlh-adm-booking-photos">
                        <span>Uploaded Customer Photos ({active.photos.length})</span>
                        <div className="nlh-adm-booking-photo-grid">
                          {active.photos.map((p, idx) => (
                            <a
                              key={idx}
                              href={p.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="nlh-adm-booking-photo-link"
                            >
                              <img
                                src={p.url}
                                alt={p.fileName || `Uploaded photo ${idx + 1}`}
                                loading="lazy"
                              />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* All Submitted Form Fields */}
                <div className="nlh-adm-form-fields-grid">
                  {(active.fields || [])
                    .filter((f) =>
                      activeIsQuote
                        ? !/quote breakdown/i.test(f.label)
                        : true
                    )
                    .map((f, idx) => (
                      <div key={idx} className="nlh-adm-form-field-box">
                        <span>{f.label}</span>
                        <p>{f.value}</p>
                      </div>
                    ))}
                </div>

                {/* Internal Admin Notes */}
                <div className="nlh-adm-form-notes-box">
                  <label className="nlh-adm-field">
                    <span>Internal Follow-Up Notes (Saved in MongoDB)</span>
                    <textarea
                      rows={3}
                      value={notesDraft}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      placeholder="Add call notes, confirmed date, or final job price..."
                    />
                  </label>
                  <div className="nlh-adm-form-notes-actions">
                    {active.visitorPhone && (
                      <a
                        href={`tel:${active.visitorPhone}`}
                        className="nlh-adm-btn-secondary"
                      >
                        Call {active.visitorPhone}
                      </a>
                    )}
                    {active.visitorEmail && (
                      <a
                        href={`mailto:${active.visitorEmail}`}
                        className="nlh-adm-btn-mini"
                      >
                        Reply by Email
                      </a>
                    )}
                    <button
                      type="button"
                      disabled={savingNotes}
                      onClick={handleSaveNotes}
                      className="nlh-adm-btn-primary"
                    >
                      {savingNotes ? "Saving..." : "Save Notes"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
