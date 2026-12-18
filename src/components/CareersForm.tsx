"use client";

import React, { useState } from "react";
import { useSiteContact } from "@/components/SiteContactProvider";

export const HANDYMAN_SKILL_TASKS = [
  "TV Mounting & Wall Anchoring",
  "Light Fixture Replacement",
  "Ceiling Fan Installation",
  "Faucet Replacement",
  "Toilet Installation",
  "Drywall Patch & Finishing",
  "Interior Wall Painting",
  "Ceiling Painting",
  "Furniture Assembly",
  "Gutter Cleaning",
  "Dryer Vent Cleaning",
  "Outlet, Switch & Smoke Detector Replacement",
  "Door Repair, Hinges & Hardware Adjustment",
  "Grab Bar Installation",
  "Blind & Curtain Rod Installation",
];

const RATING_LABELS: Record<number, string> = {
  1: "Beginner",
  2: "Basic",
  3: "Competent",
  4: "Proficient",
  5: "Expert",
};

export default function CareersForm() {
  const { phoneDisplay } = useSiteContact();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    cityStateZip: "",
    yearsExperience: "",
    earliestStart: "",
    driversLicense: "Yes",
    reliableVehicle: "Yes",
    ownTools: "Yes",
    workAuthorized: "Yes",
    backgroundCheck: "Yes",
    experienceSummary: "",
    references: "",
    whyJoin: "",
  });

  const [skills, setSkills] = useState<Record<string, number>>(() =>
    Object.fromEntries(HANDYMAN_SKILL_TASKS.map((t) => [t, 3]))
  );
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const avgSkill =
    HANDYMAN_SKILL_TASKS.reduce((sum, t) => sum + (skills[t] || 3), 0) /
    HANDYMAN_SKILL_TASKS.length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    if (
      !form.firstName.trim() ||
      !form.lastName.trim() ||
      !form.email.trim() ||
      !form.phone.trim()
    ) {
      setStatus({
        type: "error",
        text: "Please complete your first name, last name, email, and phone number.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("firstName", form.firstName);
      fd.append("lastName", form.lastName);
      fd.append("email", form.email);
      fd.append("phone", form.phone);
      fd.append("address", form.address);
      fd.append("cityStateZip", form.cityStateZip);
      fd.append("yearsExperience", form.yearsExperience);
      fd.append("earliestStart", form.earliestStart);
      fd.append("driversLicense", form.driversLicense);
      fd.append("reliableVehicle", form.reliableVehicle);
      fd.append("ownTools", form.ownTools);
      fd.append("workAuthorized", form.workAuthorized);
      fd.append("backgroundCheck", form.backgroundCheck);
      fd.append("experienceSummary", form.experienceSummary);
      fd.append("references", form.references);
      fd.append("whyJoin", form.whyJoin);
      fd.append("skillRatings", JSON.stringify(skills));

      if (resumeFile) {
        fd.append("resume", resumeFile);
      }
      for (const pf of photoFiles.slice(0, 5)) {
        fd.append("photos", pf);
      }

      const res = await fetch("/api/careers/", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
      } | null;

      if (res.ok && json?.ok) {
        setStatus({
          type: "success",
          text:
            json.message ||
            "Thank you for applying! We'll review your application and reach out soon.",
        });
        setForm({
          firstName: "",
          lastName: "",
          email: "",
          phone: "",
          address: "",
          cityStateZip: "",
          yearsExperience: "",
          earliestStart: "",
          driversLicense: "Yes",
          reliableVehicle: "Yes",
          ownTools: "Yes",
          workAuthorized: "Yes",
          backgroundCheck: "Yes",
          experienceSummary: "",
          references: "",
          whyJoin: "",
        });
        setResumeFile(null);
        setPhotoFiles([]);
      } else {
        setStatus({
          type: "error",
          text:
            json?.message ||
            "Something went wrong submitting your application. Please try again.",
        });
      }
    } catch {
      setStatus({
        type: "error",
        text: `Network error while submitting. Please try again or call ${phoneDisplay}.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="nlh-car-form" onSubmit={handleSubmit} noValidate>
      {/* Part 1: Personal & Contact Information */}
      <div className="nlh-car-block">
        <div className="nlh-car-block-head">
          <span className="nlh-car-step">01</span>
          <div>
            <h3>Personal &amp; Contact Information</h3>
            <p>Tell us who you are and how our team can reach you.</p>
          </div>
        </div>

        <div className="nlh-car-grid-2">
          <label className="nlh-car-field">
            <span>
              First Name <em>*</em>
            </span>
            <input
              type="text"
              required
              placeholder="First name"
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
            />
          </label>
          <label className="nlh-car-field">
            <span>
              Last Name <em>*</em>
            </span>
            <input
              type="text"
              required
              placeholder="Last name"
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
            />
          </label>
          <label className="nlh-car-field">
            <span>
              Phone Number <em>*</em>
            </span>
            <input
              type="tel"
              required
              placeholder="(815) 555-0199"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </label>
          <label className="nlh-car-field">
            <span>
              Email Address <em>*</em>
            </span>
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </label>
          <label className="nlh-car-field">
            <span>Street Address</span>
            <input
              type="text"
              placeholder="123 Main St"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </label>
          <label className="nlh-car-field">
            <span>City, State &amp; ZIP</span>
            <input
              type="text"
              placeholder="Bradley, IL 60915"
              value={form.cityStateZip}
              onChange={(e) =>
                setForm({ ...form, cityStateZip: e.target.value })
              }
            />
          </label>
        </div>
      </div>

      {/* Part 2: Experience & Qualifications */}
      <div className="nlh-car-block">
        <div className="nlh-car-block-head">
          <span className="nlh-car-step">02</span>
          <div>
            <h3>Experience &amp; Qualifications</h3>
            <p>
              Help us understand your background and readiness for field work.
            </p>
          </div>
        </div>

        <div className="nlh-car-grid-2">
          <label className="nlh-car-field">
            <span>
              Years of Handyman / Trade Experience <em>*</em>
            </span>
            <input
              type="text"
              required
              placeholder="e.g. 5+ years"
              value={form.yearsExperience}
              onChange={(e) =>
                setForm({ ...form, yearsExperience: e.target.value })
              }
            />
          </label>
          <label className="nlh-car-field">
            <span>Earliest Available Start Date</span>
            <input
              type="date"
              value={form.earliestStart}
              onChange={(e) =>
                setForm({ ...form, earliestStart: e.target.value })
              }
            />
          </label>

          {/* Grouped Readiness Checklist Box */}
          <div className="nlh-car-qual-panel nlh-car-span-2">
            <div className="nlh-car-qual-grid">
              <label className="nlh-car-field">
                <span>Valid Illinois Driver&apos;s License?</span>
                <select
                  value={form.driversLicense}
                  onChange={(e) =>
                    setForm({ ...form, driversLicense: e.target.value })
                  }
                >
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </label>
              <label className="nlh-car-field">
                <span>Reliable Work Vehicle?</span>
                <select
                  value={form.reliableVehicle}
                  onChange={(e) =>
                    setForm({ ...form, reliableVehicle: e.target.value })
                  }
                >
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </label>
              <label className="nlh-car-field">
                <span>Own Basic Handyman Tools?</span>
                <select
                  value={form.ownTools}
                  onChange={(e) =>
                    setForm({ ...form, ownTools: e.target.value })
                  }
                >
                  <option value="Yes">Yes</option>
                  <option value="Partial">Some tools</option>
                  <option value="No">No</option>
                </select>
              </label>
              <label className="nlh-car-field">
                <span>Authorized to Work in the U.S.?</span>
                <select
                  value={form.workAuthorized}
                  onChange={(e) =>
                    setForm({ ...form, workAuthorized: e.target.value })
                  }
                >
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </label>
              <label className="nlh-car-field nlh-car-span-2">
                <span>Willing to Complete a Background Check?</span>
                <select
                  value={form.backgroundCheck}
                  onChange={(e) =>
                    setForm({ ...form, backgroundCheck: e.target.value })
                  }
                >
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </label>
            </div>
          </div>

          <label className="nlh-car-field nlh-car-span-2">
            <span>
              Work Experience &amp; Past Employers <em>*</em>
            </span>
            <textarea
              rows={4}
              required
              placeholder="Summarize your recent handyman, maintenance, carpentry, electrical, plumbing, or painting roles..."
              value={form.experienceSummary}
              onChange={(e) =>
                setForm({ ...form, experienceSummary: e.target.value })
              }
            />
          </label>
          <label className="nlh-car-field nlh-car-span-2">
            <span>Professional References (Name, Phone, Relationship)</span>
            <textarea
              rows={3}
              placeholder="List 2–3 work references..."
              value={form.references}
              onChange={(e) => setForm({ ...form, references: e.target.value })}
            />
          </label>
          <label className="nlh-car-field nlh-car-span-2">
            <span>Why Do You Want to Join The Next Level Handyman LLC?</span>
            <textarea
              rows={3}
              placeholder="Tell us about your work ethic, customer service style, and goals..."
              value={form.whyJoin}
              onChange={(e) => setForm({ ...form, whyJoin: e.target.value })}
            />
          </label>
        </div>
      </div>

      {/* Part 3: 1-5 Handyman Skill Rating Matrix */}
      <div className="nlh-car-block">
        <div className="nlh-car-block-head is-between">
          <div className="nlh-car-block-head-left">
            <span className="nlh-car-step">03</span>
            <div>
              <h3>Handyman Task Skill Self-Ratings (1 to 5)</h3>
              <p>
                Rate your confidence on each core Housecall Pro service task.
              </p>
            </div>
          </div>
          <div className="nlh-car-avg-pill" aria-live="polite">
            <span>Avg. Rating</span>
            <strong>{avgSkill.toFixed(1)} / 5.0</strong>
          </div>
        </div>

        <div className="nlh-car-legend" aria-hidden="true">
          <span>
            <b>1</b> Beginner
          </span>
          <span>
            <b>2</b> Basic
          </span>
          <span>
            <b>3</b> Competent
          </span>
          <span>
            <b>4</b> Proficient
          </span>
          <span>
            <b>5</b> Expert
          </span>
        </div>

        <div className="nlh-car-skills-list">
          {HANDYMAN_SKILL_TASKS.map((task, idx) => {
            const current = skills[task] || 3;
            return (
              <div key={task} className="nlh-car-skill-row">
                <div className="nlh-car-skill-name">
                  <span className="nlh-car-skill-title">
                    <i className="nlh-car-skill-idx">
                      {String(idx + 1).padStart(2, "0")}
                    </i>
                    {task}
                  </span>
                  <div className="nlh-car-skill-meter-row">
                    <span className="nlh-car-skill-bar" aria-hidden="true">
                      <span
                        className="nlh-car-skill-bar-fill"
                        style={{ width: `${(current / 5) * 100}%` }}
                      />
                    </span>
                    <small>{RATING_LABELS[current]}</small>
                  </div>
                </div>
                <div
                  className="nlh-car-rating-group"
                  role="radiogroup"
                  aria-label={`Skill rating for ${task}`}
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={`nlh-car-rate-btn${
                        current === n ? " is-active" : ""
                      }`}
                      onClick={() =>
                        setSkills((prev) => ({ ...prev, [task]: n }))
                      }
                      aria-pressed={current === n}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Part 4: Resume & Work Photo Uploads (Stored Permanently on Cloudinary) */}
      <div className="nlh-car-block">
        <div className="nlh-car-block-head">
          <span className="nlh-car-step">04</span>
          <div>
            <h3>Resume &amp; Work Photos</h3>
            <p>
              Upload your resume and up to 5 photos of completed repairs or
              installs you&apos;re proud of.
            </p>
          </div>
        </div>

        <div className="nlh-car-grid-2">
          <div className="nlh-car-upload-card">
            <label className="nlh-car-upload-box">
              <span className="nlh-car-upload-icon" aria-hidden="true">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="12" y1="18" x2="12" y2="12" />
                  <polyline points="9 15 12 12 15 15" />
                </svg>
              </span>
              <span className="nlh-car-upload-title">
                Upload Resume (Optional)
              </span>
              <span className="nlh-car-upload-sub">
                PDF, DOC, or DOCX — max 10 MB
              </span>
              <span className="nlh-car-upload-pill">
                {resumeFile ? "Change File" : "Choose Resume File"}
              </span>
              <input
                type="file"
                className="nlh-car-file-hidden"
                accept=".pdf,.doc,.docx,.rtf,.txt"
                onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
              />
            </label>
            {resumeFile && (
              <div className="nlh-car-file-chip">
                <span>✓ {resumeFile.name}</span>
                <button
                  type="button"
                  onClick={() => setResumeFile(null)}
                  aria-label="Remove resume file"
                >
                  ×
                </button>
              </div>
            )}
          </div>

          <div className="nlh-car-upload-card">
            <label className="nlh-car-upload-box">
              <span className="nlh-car-upload-icon" aria-hidden="true">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
              </span>
              <span className="nlh-car-upload-title">
                Upload Work Photos (Up to 5)
              </span>
              <span className="nlh-car-upload-sub">
                JPG, PNG, or WEBP — max 10 MB each
              </span>
              <span className="nlh-car-upload-pill">
                {photoFiles.length > 0
                  ? `${photoFiles.length} / 5 Selected`
                  : "Select Work Photos"}
              </span>
              <input
                type="file"
                className="nlh-car-file-hidden"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(e) =>
                  setPhotoFiles(Array.from(e.target.files || []).slice(0, 5))
                }
              />
            </label>
            {photoFiles.length > 0 && (
              <div className="nlh-car-file-chip">
                <span>
                  ✓ {photoFiles.length} photo
                  {photoFiles.length > 1 ? "s" : ""} ready to upload
                </span>
                <button
                  type="button"
                  onClick={() => setPhotoFiles([])}
                  aria-label="Clear work photos"
                >
                  ×
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Submit Bar */}
      <div className="nlh-car-submit-wrap">
        <button
          type="submit"
          disabled={submitting}
          className="nlh-car-submit-btn"
        >
          {submitting
            ? "Uploading & Submitting Application..."
            : "Submit Handyman Application →"}
        </button>
        <p className="nlh-car-submit-note">
          Sent directly to The Next Level Handyman LLC hiring team &amp; stored
          securely for review.
        </p>
      </div>

      {status && (
        <div
          role="status"
          aria-live="polite"
          className={`nlh-car-status is-${status.type}`}
        >
          {status.text}
        </div>
      )}
    </form>
  );
}
