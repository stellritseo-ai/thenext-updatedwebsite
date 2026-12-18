"use client";

import React, { useState, useEffect, useMemo } from "react";

export interface CareerApplicationItem {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
  address?: string;
  cityStateZip?: string;
  yearsExperience?: string;
  earliestStart?: string;
  driversLicense?: string;
  reliableVehicle?: string;
  ownTools?: string;
  workAuthorized?: string;
  backgroundCheck?: string;
  experienceSummary?: string;
  references?: string;
  whyJoin?: string;
  skillRatings?: Record<string, number>;
  averageSkillScore?: number;
  resume?: { url: string; fileName: string } | null;
  photos?: { url: string; fileName: string }[];
  status: string;
  notes?: string;
  createdAt?: string;
}

const RATING_LABELS: Record<number, string> = {
  1: "Beginner",
  2: "Basic",
  3: "Competent",
  4: "Proficient",
  5: "Expert",
};

function getInitials(name?: string): string {
  const parts = (name || "A").trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
}

function formatDate(iso?: string): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString([], {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

function getFileExt(name?: string, url?: string): string {
  const src = (name || url || "").split("?")[0];
  const m = src.match(/\.([a-z0-9]+)$/i);
  return m ? m[1].toUpperCase() : "FILE";
}

function getResumePreviewUrl(url: string, fileName?: string): {
  canEmbed: boolean;
  embedUrl: string;
  isPdf: boolean;
} {
  const ext = getFileExt(fileName, url).toLowerCase();
  if (ext === "pdf") {
    return {
      canEmbed: true,
      embedUrl: `${url}#toolbar=1&navpanes=0&view=FitH`,
      isPdf: true,
    };
  }
  if (ext === "doc" || ext === "docx" || ext === "rtf") {
    return {
      canEmbed: true,
      embedUrl: `https://docs.google.com/gview?url=${encodeURIComponent(url)}&embedded=true`,
      isPdf: false,
    };
  }
  if (["png", "jpg", "jpeg", "webp"].includes(ext)) {
    return { canEmbed: true, embedUrl: url, isPdf: false };
  }
  return { canEmbed: false, embedUrl: url, isPdf: false };
}

function readinessTone(val?: string): "ok" | "warn" | "no" {
  const v = (val || "").toLowerCase();
  if (v === "yes") return "ok";
  if (v === "partial" || v.includes("some")) return "warn";
  return "no";
}

export default function AdminCareersPanel({
  items,
  onRefresh,
  onFlash,
}: {
  items: CareerApplicationItem[];
  onRefresh: () => Promise<void>;
  onFlash: (type: "ok" | "err", text: string) => void;
}) {
  const [selectedId, setSelectedId] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCvPreview, setShowCvPreview] = useState(true);
  const [notesDraft, setNotesDraft] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return items.filter((app) => {
      const st = app.status || "new";
      if (statusFilter !== "all" && st !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${app.fullName || ""} ${app.email || ""} ${app.phone || ""} ${
          app.cityStateZip || ""
        } ${app.yearsExperience || ""} ${app.experienceSummary || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, statusFilter, search]);

  useEffect(() => {
    if (items.length === 0) {
      setSelectedId("");
      return;
    }
    if (!selectedId || !items.some((a) => a._id === selectedId)) {
      setSelectedId(items[0]._id);
    }
  }, [items, selectedId]);

  const active = items.find((a) => a._id === selectedId) || null;

  useEffect(() => {
    setNotesDraft(active?.notes || "");
    setShowCvPreview(true);
  }, [active?._id, active?.notes]);

  useEffect(() => {
    if (!lightboxUrl) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxUrl(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxUrl]);

  const handleStatusChange = async (id: string, status: string) => {
    const res = await fetch("/api/admin/applications/", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      await onRefresh();
      onFlash("ok", `Applicant marked as "${status}".`);
    } else {
      onFlash("err", "Could not update applicant status.");
    }
  };

  const handleSaveNotes = async () => {
    if (!active) return;
    setSavingNotes(true);
    try {
      const res = await fetch("/api/admin/applications/", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: active._id, notes: notesDraft }),
      });
      if (res.ok) {
        await onRefresh();
        onFlash("ok", "Hiring notes saved to MongoDB!");
      } else {
        onFlash("err", "Could not save hiring notes.");
      }
    } finally {
      setSavingNotes(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this job application permanently?")) return;
    const res = await fetch(
      `/api/admin/applications/?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      if (selectedId === id) setSelectedId("");
      setCompareIds((prev) => prev.filter((x) => x !== id));
      await onRefresh();
      onFlash("ok", "Application deleted.");
    } else {
      onFlash("err", "Could not delete application.");
    }
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, 4)
    );
  };

  const comparedApps = items.filter((a) => compareIds.includes(a._id));
  const allSkillKeys = useMemo(() => {
    return Array.from(
      new Set(
        comparedApps.flatMap((a) => Object.keys(a.skillRatings || {}))
      )
    );
  }, [comparedApps]);

  const newCount = items.filter((a) => (a.status || "new") === "new").length;
  const interviewCount = items.filter((a) => a.status === "interview").length;
  const hiredCount = items.filter((a) => a.status === "hired").length;

  const activeSkills = active?.skillRatings
    ? Object.entries(active.skillRatings)
    : [];
  const activeResumePreview = active?.resume?.url
    ? getResumePreviewUrl(active.resume.url, active.resume.fileName)
    : null;
  const activeResumeExt = active?.resume
    ? getFileExt(active.resume.fileName, active.resume.url)
    : "";

  return (
    <div className="nlh-adm-ats-wrap">
      {/* Executive Hiring KPI Strip */}
      <div className="nlh-adm-forms-kpis">
        <div className="nlh-adm-forms-kpi">
          <span>Total Applicants</span>
          <strong>{items.length}</strong>
        </div>
        <div className="nlh-adm-forms-kpi is-orange">
          <span>New / To Review</span>
          <strong>{newCount}</strong>
        </div>
        <div className="nlh-adm-forms-kpi is-blue">
          <span>Interview Stage</span>
          <strong>{interviewCount}</strong>
        </div>
        <div className="nlh-adm-forms-kpi is-green">
          <span>Hired</span>
          <strong>{hiredCount}</strong>
        </div>
      </div>

      {/* Side-by-Side Candidate Comparison Drawer (when 2+ selected) */}
      {comparedApps.length >= 2 && (
        <div className="nlh-adm-ats-compare-card">
          <div className="nlh-adm-ats-compare-head">
            <div>
              <span className="nlh-adm-ats-eyebrow">Side-by-Side Comparison</span>
              <h3>Skill Rating Matrix ({comparedApps.length} Candidates)</h3>
            </div>
            <button
              type="button"
              className="nlh-adm-btn-mini"
              onClick={() => setCompareIds([])}
            >
              Clear Comparison
            </button>
          </div>
          <div className="nlh-adm-table-wrap">
            <table className="nlh-adm-table">
              <thead>
                <tr>
                  <th>Handyman Task</th>
                  {comparedApps.map((a) => (
                    <th key={a._id}>
                      {a.fullName} ·{" "}
                      <span className="nlh-adm-ats-score-txt">
                        {Number(a.averageSkillScore || 0).toFixed(1)}/5
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {allSkillKeys.map((task) => {
                  const maxScore = Math.max(
                    ...comparedApps.map((a) => Number(a.skillRatings?.[task] || 0))
                  );
                  return (
                    <tr key={task}>
                      <td>{task}</td>
                      {comparedApps.map((a) => {
                        const val = Number(a.skillRatings?.[task] || 0);
                        const isBest = val > 0 && val === maxScore;
                        return (
                          <td key={a._id}>
                            <span
                              className={`nlh-adm-ats-cmp-pill${
                                isBest ? " is-best" : ""
                              }`}
                            >
                              {val || "—"} / 5
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2-Pane Executive ATS Workbench */}
      <div className="nlh-adm-chat-shell nlh-adm-forms-shell nlh-adm-ats-shell">
        {/* Left Pane: Applicant List */}
        <aside className="nlh-adm-chat-list-pane">
          <div className="nlh-adm-chat-list-head">
            <div className="nlh-adm-chat-live-pill">
              <span className="nlh-adm-chat-live-dot" aria-hidden="true" />
              <span>Hiring Pipeline · /careers</span>
            </div>
            <input
              type="search"
              className="nlh-adm-chat-search"
              placeholder="Search name, phone, city, experience..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="nlh-adm-forms-filters">
              {["all", "new", "reviewed", "interview", "hired", "archived"].map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`nlh-adm-chat-filter-btn${
                      statusFilter === st ? " is-active" : ""
                    }`}
                  >
                    {st.charAt(0).toUpperCase() + st.slice(1)}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="nlh-adm-chat-items">
            {filtered.length === 0 ? (
              <div className="nlh-adm-chat-empty-list">
                <strong>No applications found</strong>
                <p>
                  Share <strong>/careers</strong> to receive Handyman
                  applications with CVs, work photos, and 1–5 skill ratings.
                </p>
              </div>
            ) : (
              filtered.map((app) => {
                const isSelected = app._id === active?._id;
                const st = app.status || "new";
                const isCompared = compareIds.includes(app._id);
                const avg = Number(app.averageSkillScore || 0).toFixed(1);

                return (
                  <div
                    key={app._id}
                    className={`nlh-adm-ats-item-wrap${
                      isSelected ? " is-active" : ""
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedId(app._id)}
                      className={`nlh-adm-chat-item${
                        isSelected ? " is-active" : ""
                      }${st === "new" ? " has-unread" : ""}`}
                    >
                      <div className="nlh-adm-chat-avatar">
                        {getInitials(app.fullName)}
                      </div>
                      <div className="nlh-adm-chat-item-body">
                        <div className="nlh-adm-chat-item-top">
                          <strong>{app.fullName}</strong>
                          <time>{formatDate(app.createdAt)}</time>
                        </div>
                        <p className="nlh-adm-chat-preview">
                          {app.yearsExperience
                            ? `${app.yearsExperience} exp`
                            : "Handyman Applicant"}
                          {app.cityStateZip ? ` · ${app.cityStateZip}` : ""}
                        </p>
                        <div className="nlh-adm-chat-item-meta">
                          <span className={`nlh-adm-ats-status is-${st}`}>
                            {st}
                          </span>
                          <span className="nlh-adm-ats-score-pill">
                            ★ {avg}/5
                          </span>
                          {app.resume?.url && (
                            <span className="nlh-adm-ats-cv-badge">CV</span>
                          )}
                          {app.photos && app.photos.length > 0 && (
                            <span className="nlh-adm-form-tag">
                              📷 {app.photos.length}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>

                    <label
                      className="nlh-adm-ats-cmp-toggle"
                      title="Select 2+ candidates to compare skills side-by-side"
                    >
                      <input
                        type="checkbox"
                        checked={isCompared}
                        onChange={() => toggleCompare(app._id)}
                      />
                      <span>Compare</span>
                    </label>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Pane: Candidate Profile + Inline CV Viewer + Skill Matrix */}
        <section className="nlh-adm-chat-thread-pane">
          {!active ? (
            <div className="nlh-adm-chat-placeholder">
              <div className="nlh-adm-chat-placeholder-icon" aria-hidden="true">
                🧑‍🔧
              </div>
              <h3>Handyman Applicant Review &amp; CV Viewer</h3>
              <p>
                Select any candidate from the left to preview their CV/resume
                inline, inspect uploaded work photos, evaluate 1–5 skill
                ratings, and track hiring status.
              </p>
            </div>
          ) : (
            <div className="nlh-adm-form-detail">
              {/* Candidate Header */}
              <header className="nlh-adm-chat-thread-head">
                <div className="nlh-adm-chat-visitor-info">
                  <div className="nlh-adm-chat-avatar is-lg">
                    {getInitials(active.fullName)}
                  </div>
                  <div>
                    <div className="nlh-adm-chat-visitor-name-row">
                      <h3>{active.fullName}</h3>
                      <span
                        className={`nlh-adm-ats-status is-${
                          active.status || "new"
                        }`}
                      >
                        {active.status || "new"}
                      </span>
                    </div>
                    <div className="nlh-adm-chat-visitor-meta">
                      {active.phone && (
                        <a href={`tel:${active.phone}`}>📞 {active.phone}</a>
                      )}
                      {active.email && (
                        <a href={`mailto:${active.email}`}>✉ {active.email}</a>
                      )}
                      {active.createdAt && (
                        <span>Applied {formatDate(active.createdAt)}</span>
                      )}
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
                    aria-label="Update applicant status"
                  >
                    <option value="new">New</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="interview">Interview</option>
                    <option value="hired">Hired</option>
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
                {/* Midnight-Navy Candidate Overview & Readiness Banner */}
                <div className="nlh-adm-ats-hero">
                  <div className="nlh-adm-ats-hero-top">
                    <div>
                      <span className="nlh-adm-quote-summary-eyebrow">
                        Handyman Technician Candidate
                      </span>
                      <h4>
                        {active.yearsExperience
                          ? `${active.yearsExperience} Experience`
                          : "Candidate Profile"}
                      </h4>
                      <p className="nlh-adm-ats-loc">
                        {[active.address, active.cityStateZip]
                          .filter(Boolean)
                          .join(", ") || "Bradley / Kankakee County Area"}
                        {active.earliestStart
                          ? ` · Available: ${active.earliestStart}`
                          : ""}
                      </p>
                    </div>

                    <div className="nlh-adm-ats-score-box">
                      <span>Avg. Skill Score</span>
                      <strong>
                        {Number(active.averageSkillScore || 0).toFixed(1)}
                        <small> / 5.0</small>
                      </strong>
                    </div>
                  </div>

                  <div className="nlh-adm-ats-readiness">
                    {[
                      { label: "IL License", val: active.driversLicense },
                      { label: "Vehicle", val: active.reliableVehicle },
                      { label: "Own Tools", val: active.ownTools },
                      { label: "U.S. Auth", val: active.workAuthorized },
                      { label: "Background Check", val: active.backgroundCheck },
                    ].map((r) => (
                      <span
                        key={r.label}
                        className={`nlh-adm-ats-check is-${readinessTone(r.val)}`}
                      >
                        {r.label}: <strong>{r.val || "—"}</strong>
                      </span>
                    ))}
                  </div>
                </div>

                {/* EXECUTIVE CV / RESUME VIEWER CARD */}
                <div className="nlh-adm-ats-cv-card">
                  <div className="nlh-adm-ats-cv-head">
                    <div className="nlh-adm-ats-cv-meta">
                      <span className="nlh-adm-ats-cv-ico" aria-hidden="true">
                        {activeResumeExt || "CV"}
                      </span>
                      <div>
                        <h4>Curriculum Vitae / Resume</h4>
                        <span>
                          {active.resume?.fileName ||
                            "No resume file attached by applicant"}
                        </span>
                      </div>
                    </div>

                    {active.resume?.url && (
                      <div className="nlh-adm-ats-cv-actions">
                        {activeResumePreview?.canEmbed && (
                          <button
                            type="button"
                            className="nlh-adm-btn-mini"
                            onClick={() => setShowCvPreview((p) => !p)}
                          >
                            {showCvPreview ? "Hide Preview" : "Show CV Preview"}
                          </button>
                        )}
                        <a
                          href={active.resume.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="nlh-adm-btn-secondary"
                        >
                          Open Fullscreen ↗
                        </a>
                        <a
                          href={active.resume.url}
                          download={active.resume.fileName || "resume"}
                          className="nlh-adm-btn-primary"
                        >
                          Download CV ↓
                        </a>
                      </div>
                    )}
                  </div>

                  {active.resume?.url &&
                    showCvPreview &&
                    activeResumePreview?.canEmbed && (
                      <div className="nlh-adm-ats-cv-viewer">
                        {["PNG", "JPG", "JPEG", "WEBP"].includes(
                          activeResumeExt
                        ) ? (
                          <img
                            src={active.resume.url}
                            alt={active.resume.fileName}
                            className="nlh-adm-ats-cv-img"
                          />
                        ) : (
                          <iframe
                            src={activeResumePreview.embedUrl}
                            title={`CV Preview — ${active.fullName}`}
                            className="nlh-adm-ats-cv-iframe"
                          />
                        )}
                      </div>
                    )}
                </div>

                {/* Experience, Motivation & References Cards */}
                <div className="nlh-adm-ats-narratives">
                  <div className="nlh-adm-ats-text-card">
                    <span>Work Experience &amp; Past Employers</span>
                    <p>{active.experienceSummary || "Not provided."}</p>
                  </div>
                  <div className="nlh-adm-ats-text-card">
                    <span>Why Join The Next Level Handyman LLC</span>
                    <p>{active.whyJoin || "Not provided."}</p>
                  </div>
                  <div className="nlh-adm-ats-text-card is-full">
                    <span>Professional References</span>
                    <p>{active.references || "Not provided."}</p>
                  </div>
                </div>

                {/* Visual 1–5 Handyman Skill Rating Matrix */}
                {activeSkills.length > 0 && (
                  <div className="nlh-adm-ats-skills-card">
                    <div className="nlh-adm-ats-section-head">
                      <h4>Handyman Task Skill Ratings (1–5)</h4>
                      <span>{activeSkills.length} Core Tasks</span>
                    </div>
                    <div className="nlh-adm-ats-skills-grid">
                      {activeSkills.map(([task, score]) => {
                        const num = Number(score) || 0;
                        const tone =
                          num >= 5
                            ? "is-expert"
                            : num >= 4
                              ? "is-high"
                              : num >= 3
                                ? "is-mid"
                                : "is-low";
                        return (
                          <div key={task} className="nlh-adm-ats-skill-item">
                            <div className="nlh-adm-ats-skill-top">
                              <span>{task}</span>
                              <strong className={`nlh-adm-ats-rate ${tone}`}>
                                {num}/5 · {RATING_LABELS[num] || ""}
                              </strong>
                            </div>
                            <div className="nlh-adm-ats-skill-track">
                              <div
                                className={`nlh-adm-ats-skill-fill ${tone}`}
                                style={{ width: `${(num / 5) * 100}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Uploaded Work Photos Gallery */}
                {Array.isArray(active.photos) && active.photos.length > 0 && (
                  <div className="nlh-adm-ats-photos-card">
                    <div className="nlh-adm-ats-section-head">
                      <h4>Submitted Work Photos</h4>
                      <span>{active.photos.length} Photos · Click to Zoom</span>
                    </div>
                    <div className="nlh-adm-ats-photo-grid">
                      {active.photos.map((p, i) => (
                        <button
                          key={i}
                          type="button"
                          className="nlh-adm-ats-photo-thumb"
                          onClick={() => setLightboxUrl(p.url)}
                        >
                          <img
                            src={p.url}
                            alt={p.fileName || `Work photo ${i + 1}`}
                            loading="lazy"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Internal Hiring Notes */}
                <div className="nlh-adm-form-notes-box">
                  <label className="nlh-adm-field">
                    <span>Internal Hiring &amp; Interview Notes (MongoDB)</span>
                    <textarea
                      rows={3}
                      value={notesDraft}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      placeholder="Add phone screen takeaways, interview time, or reference check notes..."
                    />
                  </label>
                  <div className="nlh-adm-form-notes-actions">
                    {active.phone && (
                      <a
                        href={`tel:${active.phone}`}
                        className="nlh-adm-btn-secondary"
                      >
                        Call {active.phone}
                      </a>
                    )}
                    {active.email && (
                      <a
                        href={`mailto:${active.email}`}
                        className="nlh-adm-btn-mini"
                      >
                        Email Applicant
                      </a>
                    )}
                    <button
                      type="button"
                      disabled={savingNotes}
                      onClick={handleSaveNotes}
                      className="nlh-adm-btn-primary"
                    >
                      {savingNotes ? "Saving..." : "Save Hiring Notes"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Work Photo Lightbox Modal */}
      {lightboxUrl && (
        <div
          className="nlh-adm-ats-lightbox"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxUrl(null)}
        >
          <div
            className="nlh-adm-ats-lightbox-inner"
            onClick={(e) => e.stopPropagation()}
          >
            <img src={lightboxUrl} alt="Applicant work sample" />
            <div className="nlh-adm-ats-lightbox-bar">
              <a
                href={lightboxUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="nlh-adm-btn-secondary"
              >
                Open Full Resolution ↗
              </a>
              <button
                type="button"
                className="nlh-adm-btn-primary"
                onClick={() => setLightboxUrl(null)}
              >
                Close ✕
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
