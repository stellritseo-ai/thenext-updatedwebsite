"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSiteContact } from "@/components/SiteContactProvider";

const LOGO_URL =
  "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376646/nextlevelhandy/images/cropped-logo-4__png.png";

const HIGHLIGHTS = [
  {
    title: "Live Visitor Chat & Form Leads",
    desc: "Respond to website visitors & manage incoming estimate requests in real time.",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
  {
    title: "Visual Quote Calculator Editor",
    desc: "Add services, adjust flat-rate prices, size tiers & booking hours live on /quote.",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="2" width="16" height="20" rx="2" />
        <line x1="8" y1="6" x2="16" y2="6" />
        <line x1="8" y1="12" x2="10" y2="12" />
        <line x1="14" y1="12" x2="16" y2="12" />
        <line x1="8" y1="16" x2="10" y2="16" />
        <line x1="14" y1="16" x2="16" y2="16" />
      </svg>
    ),
  },
  {
    title: "Entry Popup & Cloud Media Sync",
    desc: "Upload Gift Card banners & project photos straight to Cloudinary CDN.",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <polyline points="21 15 16 10 5 21" />
      </svg>
    ),
  },
  {
    title: "Careers & 1–5 Skill Matrix",
    desc: "Review handyman resumes, work photos & compare applicant skill ratings.",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2" />
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      </svg>
    ),
  },
];

export default function AdminLoginPage() {
  const router = useRouter();
  const { phoneDisplay, phoneHref } = useSiteContact();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const json = (await res.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
      } | null;

      if (res.ok && json?.ok) {
        router.push("/admin/");
        router.refresh();
      } else {
        setError(json?.message || "Invalid username or password.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="nlh-login-page">
      <div className="nlh-login-grid-bg" aria-hidden="true" />
      <div className="nlh-login-glow-1" aria-hidden="true" />
      <div className="nlh-login-glow-2" aria-hidden="true" />

      <div className="nlh-login-shell">
        {/* Left Executive Brand Showcase */}
        <section className="nlh-login-showcase" aria-label="Dashboard Features">
          <div className="nlh-login-showcase-top">
            <Link href="/" className="nlh-login-brand-pill">
              <span className="nlh-login-logo-box">
                <img
                  src={LOGO_URL}
                  alt="The Next Level Handyman LLC"
                  className="nlh-login-logo"
                />
              </span>
              <span className="nlh-login-brand-copy">
                <strong>The Next Level Handyman</strong>
                <small>Bradley, IL • Admin Console</small>
              </span>
            </Link>

            <span className="nlh-login-live-chip">
              <span className="nlh-login-live-dot" aria-hidden="true" />
              Cloud Synced
            </span>
          </div>

          <div className="nlh-login-showcase-hero">
            <span className="nlh-login-tag">Executive Operations Portal</span>
            <h2>
              Manage your website, leads &amp; flat-rate prices in one place.
            </h2>
            <p>
              Built exclusively for The Next Level Handyman LLC — update live
              pricing, reply to visitors, publish promos, and track every lead
              instantly.
            </p>
          </div>

          <div className="nlh-login-features">
            {HIGHLIGHTS.map((item) => (
              <div key={item.title} className="nlh-login-feature-row">
                <span className="nlh-login-feature-ico" aria-hidden="true">
                  {item.icon}
                </span>
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="nlh-login-showcase-foot">
            <span className="nlh-login-sec-badge">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              Encrypted HTTP-Only Session
            </span>
            <span>MongoDB Atlas • Cloudinary CDN</span>
          </div>
        </section>

        {/* Right Crisp Sign-In Card */}
        <section className="nlh-login-form-pane">
          <div className="nlh-login-mobile-brand">
            <img
              src={LOGO_URL}
              alt="The Next Level Handyman LLC"
              className="nlh-login-mobile-logo"
            />
          </div>

          <div className="nlh-login-form-head">
            <span className="nlh-login-eyebrow">Admin Sign In</span>
            <h1>Welcome Back</h1>
            <p>
              Enter your administrator credentials to open your live business
              dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="nlh-login-form">
            <div className="nlh-login-field">
              <label htmlFor="nlh-login-username">Username</label>
              <div className="nlh-login-input-wrap">
                <span className="nlh-login-input-ico" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </span>
                <input
                  id="nlh-login-username"
                  type="text"
                  required
                  autoComplete="username"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>

            <div className="nlh-login-field">
              <label htmlFor="nlh-login-password">Password</label>
              <div className="nlh-login-input-wrap">
                <span className="nlh-login-input-ico" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <input
                  id="nlh-login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="nlh-login-eye-btn"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="nlh-login-error" role="alert">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="nlh-login-submit"
            >
              <span>{loading ? "Authenticating..." : "Sign In to Dashboard"}</span>
              {!loading && (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              )}
            </button>
          </form>

          <div className="nlh-login-divider" aria-hidden="true">
            <span>Protected Portal</span>
          </div>

          <div className="nlh-login-links">
            <Link href="/" className="nlh-login-back-link">
              ← Return to Live Website
            </Link>
            <a href={phoneHref} className="nlh-login-support-link">
              {phoneDisplay}
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
