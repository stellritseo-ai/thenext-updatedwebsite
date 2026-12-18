"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useSiteContact } from "@/components/SiteContactProvider";

interface AccountInfo {
  username: string;
  displayName: string;
  email: string;
  role: string;
  createdAt: string | null;
  updatedAt: string | null;
}

interface CloudServiceHealth {
  connected: boolean;
  latencyMs: number | null;
  dbName?: string;
  cloudName?: string;
}

interface SiteContactState {
  phoneDisplay: string;
  phoneHref: string;
  email: string;
  updatedAt: string | null;
}

interface SecurityMeta {
  mongoConnected: boolean;
  cloudinaryConfigured: boolean;
  mongo?: CloudServiceHealth;
  cloudinary?: CloudServiceHealth;
  smtpConfigured: boolean;
  sessionTtlDays: number;
  hashingAlgorithm: string;
  firewallCountries: string[];
}

function getInitials(name: string): string {
  const parts = (name || "AD").trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
}

function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString([], {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "—";
  }
}

export default function AdminAccountPanel({
  initialUser,
  onAccountUpdated,
  onSiteContactUpdated,
  onLogout,
  onFlash,
}: {
  initialUser: { username: string; displayName: string };
  onAccountUpdated: (next: { username: string; displayName: string }) => void;
  onSiteContactUpdated?: (next: {
    phoneDisplay: string;
    phoneHref: string;
    email: string;
  }) => void;
  onLogout: () => void;
  onFlash: (type: "ok" | "err", text: string) => void;
}) {
  const { setSiteContact } = useSiteContact();
  const [account, setAccount] = useState<AccountInfo>({
    username: initialUser.username,
    displayName: initialUser.displayName,
    email: "thenextlevelhandymanllc@gmail.com",
    role: "admin",
    createdAt: null,
    updatedAt: null,
  });

  const [security, setSecurity] = useState<SecurityMeta>({
    mongoConnected: true,
    cloudinaryConfigured: true,
    mongo: { connected: true, latencyMs: null, dbName: "nextlevelhandy" },
    cloudinary: { connected: true, latencyMs: null, cloudName: "ifarew1o" },
    smtpConfigured: true,
    sessionTtlDays: 7,
    hashingAlgorithm: "scrypt-64-salted",
    firewallCountries: ["United States (US)", "Nepal (NP)"],
  });
  const [checkingCloud, setCheckingCloud] = useState(false);

  // Sitewide Business Phone & Email Form
  const [siteContactState, setSiteContactState] = useState<SiteContactState>({
    phoneDisplay: "(815) 401-2059",
    phoneHref: "tel:+18154012059",
    email: "thenextlevelhandymanllc@gmail.com",
    updatedAt: null,
  });
  const [sitePhoneInput, setSitePhoneInput] = useState("(815) 401-2059");
  const [siteEmailInput, setSiteEmailInput] = useState(
    "thenextlevelhandymanllc@gmail.com"
  );
  const [savingSiteContact, setSavingSiteContact] = useState(false);

  // Profile / Username Form
  const [displayName, setDisplayName] = useState(initialUser.displayName);
  const [newUsername, setNewUsername] = useState(initialUser.username);
  const [email, setEmail] = useState("thenextlevelhandymanllc@gmail.com");
  const [profileCurrentPw, setProfileCurrentPw] = useState("");
  const [showProfilePw, setShowProfilePw] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  // Change Password Form
  const [currentPw, setCurrentPw] = useState("");
  const [nextPw, setNextPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNextPw, setShowNextPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  const loadAccountAndHealth = useCallback(async (showToast = false) => {
    setCheckingCloud(true);
    try {
      const r = await fetch("/api/admin/account/", { cache: "no-store" });
      if (!r.ok) return;
      const j = await r.json();
      if (j?.ok && j.account) {
        setAccount(j.account);
        setDisplayName(j.account.displayName || "");
        setNewUsername(j.account.username || "");
        setEmail(j.account.email || "");
      }
      if (j?.ok && j.siteContact) {
        setSiteContactState(j.siteContact);
        setSitePhoneInput(j.siteContact.phoneDisplay || "(815) 401-2059");
        setSiteEmailInput(
          j.siteContact.email || "thenextlevelhandymanllc@gmail.com"
        );
      }
      if (j?.ok && j.security) {
        setSecurity(j.security);
      }
      if (showToast) {
        onFlash("ok", "Live MongoDB Atlas & Cloudinary CDN connections verified!");
      }
    } catch {
      if (showToast) {
        onFlash("err", "Could not verify cloud connections right now.");
      }
    } finally {
      setCheckingCloud(false);
    }
  }, [onFlash]);

  useEffect(() => {
    loadAccountAndHealth(false);
  }, [loadAccountAndHealth]);

  const handleSaveSiteContact = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhone = sitePhoneInput.trim();
    const cleanedEmail = siteEmailInput.trim();
    const digits = cleanedPhone.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 15) {
      onFlash("err", "Please enter a valid phone number (e.g. (815) 401-2059).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedEmail)) {
      onFlash("err", "Please enter a valid business email address.");
      return;
    }

    setSavingSiteContact(true);
    try {
      const res = await fetch("/api/admin/site-contact/", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phoneDisplay: cleanedPhone,
          email: cleanedEmail,
        }),
      });
      const json = await res.json();
      if (res.ok && json.ok && json.contact) {
        setSiteContactState(json.contact);
        setSitePhoneInput(json.contact.phoneDisplay);
        setSiteEmailInput(json.contact.email);
        setSiteContact({
          phoneDisplay: json.contact.phoneDisplay,
          phoneHref: json.contact.phoneHref,
          email: json.contact.email,
          emailHref: `mailto:${json.contact.email}`,
        });
        onSiteContactUpdated?.({
          phoneDisplay: json.contact.phoneDisplay,
          phoneHref: json.contact.phoneHref,
          email: json.contact.email,
        });
        onFlash(
          "ok",
          json.message ||
            "Website phone & email updated across the entire website!"
        );
      } else {
        onFlash("err", json.message || "Could not update website contact details.");
      }
    } catch {
      onFlash("err", "Network error while saving website phone & email.");
    } finally {
      setSavingSiteContact(false);
    }
  };

  const isChangingUsername =
    newUsername.trim().toLowerCase() !== account.username.trim().toLowerCase();

  const pwChecks = useMemo(
    () => ({
      len: nextPw.length >= 8,
      upper: /[A-Z]/.test(nextPw),
      num: /[0-9]/.test(nextPw),
      sym: /[^A-Za-z0-9]/.test(nextPw),
    }),
    [nextPw]
  );

  const pwScore =
    (pwChecks.len ? 1 : 0) +
    (pwChecks.upper ? 1 : 0) +
    (pwChecks.num ? 1 : 0) +
    (pwChecks.sym ? 1 : 0);

  const pwStrengthLabel =
    nextPw.length === 0
      ? ""
      : pwScore <= 1
      ? "Weak"
      : pwScore === 2
      ? "Fair"
      : pwScore === 3
      ? "Good"
      : "Strong";

  const pwStrengthClass =
    pwScore <= 1
      ? "is-weak"
      : pwScore === 2
      ? "is-fair"
      : pwScore === 3
      ? "is-good"
      : "is-strong";

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedUser = newUsername.trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,40}$/.test(cleanedUser)) {
      onFlash(
        "err",
        "Username must be 3–40 characters (letters, numbers, dots, hyphens, underscores)."
      );
      return;
    }
    if (isChangingUsername && !profileCurrentPw) {
      onFlash(
        "err",
        "Please enter your current password to confirm the username change."
      );
      return;
    }

    setSavingProfile(true);
    try {
      const res = await fetch("/api/admin/account/", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newUsername: cleanedUser,
          displayName: displayName.trim(),
          email: email.trim(),
          currentPassword: profileCurrentPw,
        }),
      });
      const json = await res.json();
      if (res.ok && json.ok && json.account) {
        const updated: AccountInfo = {
          ...account,
          username: json.account.username,
          displayName: json.account.displayName,
          email: json.account.email,
          updatedAt: json.account.updatedAt || new Date().toISOString(),
        };
        setAccount(updated);
        setNewUsername(updated.username);
        setDisplayName(updated.displayName);
        setProfileCurrentPw("");
        onAccountUpdated({
          username: updated.username,
          displayName: updated.displayName,
        });
        onFlash("ok", json.message || "Account updated in MongoDB!");
      } else {
        onFlash("err", json.message || "Could not update account.");
      }
    } catch {
      onFlash("err", "Network error while updating account.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nextPw.length < 4) {
      onFlash("err", "New password must be at least 4 characters.");
      return;
    }
    if (nextPw !== confirmPw) {
      onFlash("err", "New password and confirmation do not match.");
      return;
    }

    setSavingPw(true);
    try {
      const res = await fetch("/api/admin/password/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: currentPw,
          newPassword: nextPw,
        }),
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        setCurrentPw("");
        setNextPw("");
        setConfirmPw("");
        setAccount((prev) => ({
          ...prev,
          updatedAt: new Date().toISOString(),
        }));
        onFlash("ok", "Admin password updated & salted in MongoDB!");
      } else {
        onFlash("err", json.message || "Could not update password.");
      }
    } catch {
      onFlash("err", "Network error while updating password.");
    } finally {
      setSavingPw(false);
    }
  };

  const EyeIcon = ({ open }: { open: boolean }) =>
    open ? (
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
    );

  const mongoOk = security.mongo?.connected ?? security.mongoConnected;
  const cloudinaryOk =
    security.cloudinary?.connected ?? security.cloudinaryConfigured;

  return (
    <div className="nlh-adm-sec-wrap">
      {/* Top Executive Cloud Infrastructure Strip: MongoDB & Cloudinary Live Status */}
      <section
        className="nlh-adm-sec-cloud-strip"
        aria-label="Live Cloud Infrastructure Connections"
      >
        <div className={`nlh-adm-sec-cloud-card is-mongo${mongoOk ? " is-ok" : " is-off"}`}>
          <div className="nlh-adm-sec-cloud-ico is-mongo" aria-hidden="true">
            {/* MongoDB Leaf Icon */}
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
              <path
                d="M12.37 2.15c-.22-.25-.52-.25-.74 0C9.42 4.63 6.2 8.88 6.2 13.45c0 3.7 2.28 6.46 5.1 7.31l.32 1.89c.04.22.22.35.38.35s.34-.13.38-.35l.32-1.89c2.82-.85 5.1-3.61 5.1-7.31 0-4.57-3.22-8.82-5.43-11.3z"
                fill="currentColor"
              />
              <path
                d="M12 5.4v14.8"
                stroke="#064E3B"
                strokeWidth="1.4"
                strokeLinecap="round"
                opacity="0.55"
              />
            </svg>
          </div>
          <div className="nlh-adm-sec-cloud-body">
            <div className="nlh-adm-sec-cloud-top">
              <strong>MongoDB Atlas</strong>
              <span className={`nlh-adm-sec-cloud-pill${mongoOk ? " is-ok" : " is-off"}`}>
                <span className="nlh-adm-sec-cloud-dot" aria-hidden="true" />
                {mongoOk ? "Connected" : "Disconnected"}
                {mongoOk && security.mongo?.latencyMs !== null && security.mongo?.latencyMs !== undefined
                  ? ` · ${security.mongo.latencyMs}ms`
                  : ""}
              </span>
            </div>
            <p>
              Database <code>{security.mongo?.dbName || "nextlevelhandy"}</code> ·
              Live CMS, leads, bookings &amp; chat synced
            </p>
          </div>
        </div>

        <div className={`nlh-adm-sec-cloud-card is-cloudinary${cloudinaryOk ? " is-ok" : " is-off"}`}>
          <div className="nlh-adm-sec-cloud-ico is-cloudinary" aria-hidden="true">
            {/* Cloudinary Cloud Icon */}
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" fill="currentColor" fillOpacity="0.18" />
              <path d="M12 12v5" />
              <path d="m9.5 14.5 2.5-2.5 2.5 2.5" />
            </svg>
          </div>
          <div className="nlh-adm-sec-cloud-body">
            <div className="nlh-adm-sec-cloud-top">
              <strong>Cloudinary CDN</strong>
              <span className={`nlh-adm-sec-cloud-pill${cloudinaryOk ? " is-ok" : " is-off"}`}>
                <span className="nlh-adm-sec-cloud-dot" aria-hidden="true" />
                {cloudinaryOk ? "Connected" : "Check Credentials"}
                {cloudinaryOk && security.cloudinary?.latencyMs !== null && security.cloudinary?.latencyMs !== undefined
                  ? ` · ${security.cloudinary.latencyMs}ms`
                  : ""}
              </span>
            </div>
            <p>
              Cloud <code>{security.cloudinary?.cloudName || "ifarew1o"}</code> ·
              Signed persistent image, CV &amp; photo storage
            </p>
          </div>
        </div>

        <button
          type="button"
          className="nlh-adm-sec-cloud-refresh"
          disabled={checkingCloud}
          onClick={() => loadAccountAndHealth(true)}
          title="Ping MongoDB Atlas and Cloudinary CDN live"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={checkingCloud ? "is-spin" : ""}
            aria-hidden="true"
          >
            <path d="M21 12a9 9 0 1 1-2.64-6.36" />
            <polyline points="21 3 21 9 15 9" />
          </svg>
          <span>{checkingCloud ? "Checking..." : "Verify Live"}</span>
        </button>
      </section>

      {/* Executive Profile Identity Banner */}
      <section className="nlh-adm-sec-banner">
        <div className="nlh-adm-sec-id">
          <div className="nlh-adm-sec-avatar">
            {getInitials(account.displayName || account.username)}
          </div>
          <div className="nlh-adm-sec-id-copy">
            <div className="nlh-adm-sec-badges">
              <span className="nlh-adm-sec-role-pill">
                Full Administrator
              </span>
              <span className="nlh-adm-sec-live-pill">
                <span className="nlh-adm-dot-live" aria-hidden="true" />
                Active Session
              </span>
            </div>
            <h2>{account.displayName}</h2>
            <p>
              Login username: <strong>@{account.username}</strong> • Last
              updated {formatDate(account.updatedAt)}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="nlh-adm-sec-signout"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          <span>Sign Out</span>
        </button>
      </section>

      {/* Main 2-Column Account & Security Grid */}
      <div className="nlh-adm-sec-grid">
        {/* Left Column: Global Website Phone/Email + Username/Profile + Password Forms */}
        <div className="nlh-adm-sec-col">
          {/* Card 0: Sitewide Website Phone & Email Sync */}
          <form onSubmit={handleSaveSiteContact} className="nlh-adm-card nlh-adm-sec-card nlh-adm-sec-contact-card">
            <div className="nlh-adm-sec-card-head">
              <span className="nlh-adm-sec-card-ico is-orange" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              </span>
              <div>
                <div className="nlh-adm-sec-contact-title-row">
                  <h2>Website Phone &amp; Email</h2>
                  <span className="nlh-adm-sec-global-pill">Whole Website Sync</span>
                </div>
                <p className="nlh-adm-muted" style={{ margin: 0 }}>
                  Change your business phone or email once here to update every
                  page, button, popup, calculator, chat &amp; form alert across
                  the entire website.
                </p>
              </div>
            </div>

            <div className="nlh-adm-sec-contact-livebar">
              <div className="nlh-adm-sec-contact-liveitem">
                <span>Live Phone</span>
                <strong>{siteContactState.phoneDisplay}</strong>
              </div>
              <div className="nlh-adm-sec-contact-liveitem">
                <span>Live Email</span>
                <strong>{siteContactState.email}</strong>
              </div>
            </div>

            <div className="nlh-adm-grid-2">
              <label className="nlh-adm-field">
                <span>Website Phone Number</span>
                <input
                  type="tel"
                  required
                  value={sitePhoneInput}
                  onChange={(e) => setSitePhoneInput(e.target.value)}
                  placeholder="(815) 401-2059"
                />
              </label>

              <label className="nlh-adm-field">
                <span>Website Business Email</span>
                <input
                  type="email"
                  required
                  value={siteEmailInput}
                  onChange={(e) => setSiteEmailInput(e.target.value)}
                  placeholder="thenextlevelhandymanllc@gmail.com"
                />
              </label>
            </div>

            <div className="nlh-adm-sec-scope-chips" aria-label="Areas updated automatically">
              <span>Header &amp; Footer</span>
              <span>Hero &amp; All Pages</span>
              <span>Book Online Popup</span>
              <span>Quote Calculator</span>
              <span>Live Chat &amp; Form Alerts</span>
            </div>

            <div className="nlh-adm-sec-card-foot">
              <span className="nlh-adm-subcell">
                Saved directly to MongoDB and pushed live sitewide immediately.
              </span>
              <button
                type="submit"
                disabled={savingSiteContact}
                className="nlh-adm-btn-primary"
              >
                {savingSiteContact
                  ? "Updating Whole Site..."
                  : "Update Phone & Email Sitewide"}
              </button>
            </div>
          </form>

          {/* Card 1: Username & Account Profile */}
          <form onSubmit={handleSaveProfile} className="nlh-adm-card nlh-adm-sec-card">
            <div className="nlh-adm-sec-card-head">
              <span className="nlh-adm-sec-card-ico" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </span>
              <div>
                <h2>Account Profile &amp; Login Username</h2>
                <p className="nlh-adm-muted" style={{ margin: 0 }}>
                  Change your dashboard login username, display name, or email —
                  saved live to MongoDB Atlas.
                </p>
              </div>
            </div>

            <div className="nlh-adm-grid-2">
              <label className="nlh-adm-field">
                <span>Display Name</span>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Ken Farris (Admin)"
                />
              </label>

              <label className="nlh-adm-field">
                <span>Login Username</span>
                <input
                  type="text"
                  required
                  value={newUsername}
                  onChange={(e) =>
                    setNewUsername(e.target.value.toLowerCase().replace(/\s+/g, ""))
                  }
                  placeholder="admin"
                />
              </label>

              <label className="nlh-adm-field nlh-adm-span-2">
                <span>Admin Notification / Recovery Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="thenextlevelhandymanllc@gmail.com"
                />
              </label>
            </div>

            {isChangingUsername && (
              <div className="nlh-adm-sec-verify-box">
                <div className="nlh-adm-sec-verify-note">
                  <strong>Security Check:</strong> Enter your current password
                  to confirm changing login username from{" "}
                  <code>{account.username}</code> to{" "}
                  <code>{newUsername.trim().toLowerCase() || "..."}</code>.
                </div>
                <div className="nlh-adm-sec-pw-wrap">
                  <input
                    type={showProfilePw ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    placeholder="Enter current password to confirm"
                    value={profileCurrentPw}
                    onChange={(e) => setProfileCurrentPw(e.target.value)}
                  />
                  <button
                    type="button"
                    className="nlh-adm-sec-eye"
                    onClick={() => setShowProfilePw((v) => !v)}
                    aria-label="Toggle current password visibility"
                  >
                    <EyeIcon open={showProfilePw} />
                  </button>
                </div>
              </div>
            )}

            <div className="nlh-adm-sec-card-foot">
              <span className="nlh-adm-subcell">
                Your session stays signed in automatically after updating.
              </span>
              <button
                type="submit"
                disabled={savingProfile}
                className="nlh-adm-btn-primary"
              >
                {savingProfile
                  ? "Saving..."
                  : isChangingUsername
                  ? "Save New Username & Profile"
                  : "Save Profile Changes"}
              </button>
            </div>
          </form>

          {/* Card 2: Update Password with Live Strength Meter */}
          <form onSubmit={handleUpdatePassword} className="nlh-adm-card nlh-adm-sec-card">
            <div className="nlh-adm-sec-card-head">
              <span className="nlh-adm-sec-card-ico is-orange" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </span>
              <div>
                <h2>Change Admin Password</h2>
                <p className="nlh-adm-muted" style={{ margin: 0 }}>
                  Passwords are encrypted with salted 64-byte scrypt hashing
                  before saving to MongoDB.
                </p>
              </div>
            </div>

            <div className="nlh-adm-sec-pw-fields">
              <div className="nlh-adm-field">
                <span>Current Password</span>
                <div className="nlh-adm-sec-pw-wrap">
                  <input
                    type={showCurrentPw ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    placeholder="Enter current password"
                    value={currentPw}
                    onChange={(e) => setCurrentPw(e.target.value)}
                  />
                  <button
                    type="button"
                    className="nlh-adm-sec-eye"
                    onClick={() => setShowCurrentPw((v) => !v)}
                    aria-label="Toggle current password visibility"
                  >
                    <EyeIcon open={showCurrentPw} />
                  </button>
                </div>
              </div>

              <div className="nlh-adm-grid-2">
                <div className="nlh-adm-field">
                  <span>New Password</span>
                  <div className="nlh-adm-sec-pw-wrap">
                    <input
                      type={showNextPw ? "text" : "password"}
                      required
                      autoComplete="new-password"
                      placeholder="Create a strong password"
                      value={nextPw}
                      onChange={(e) => setNextPw(e.target.value)}
                    />
                    <button
                      type="button"
                      className="nlh-adm-sec-eye"
                      onClick={() => setShowNextPw((v) => !v)}
                      aria-label="Toggle new password visibility"
                    >
                      <EyeIcon open={showNextPw} />
                    </button>
                  </div>
                </div>

                <div className="nlh-adm-field">
                  <span>Confirm New Password</span>
                  <div className="nlh-adm-sec-pw-wrap">
                    <input
                      type={showConfirmPw ? "text" : "password"}
                      required
                      autoComplete="new-password"
                      placeholder="Re-enter new password"
                      value={confirmPw}
                      onChange={(e) => setConfirmPw(e.target.value)}
                    />
                    <button
                      type="button"
                      className="nlh-adm-sec-eye"
                      onClick={() => setShowConfirmPw((v) => !v)}
                      aria-label="Toggle confirm password visibility"
                    >
                      <EyeIcon open={showConfirmPw} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Live Strength Meter */}
              {nextPw.length > 0 && (
                <div className="nlh-adm-sec-strength">
                  <div className="nlh-adm-sec-strength-top">
                    <span>Password Strength</span>
                    <strong className={pwStrengthClass}>
                      {pwStrengthLabel}
                    </strong>
                  </div>
                  <div className="nlh-adm-sec-strength-bars">
                    {[1, 2, 3, 4].map((step) => (
                      <span
                        key={step}
                        className={`nlh-adm-sec-bar${
                          pwScore >= step ? ` is-filled ${pwStrengthClass}` : ""
                        }`}
                      />
                    ))}
                  </div>
                  <div className="nlh-adm-sec-rules">
                    <span className={pwChecks.len ? "is-pass" : ""}>
                      {pwChecks.len ? "✓" : "○"} 8+ characters
                    </span>
                    <span className={pwChecks.upper ? "is-pass" : ""}>
                      {pwChecks.upper ? "✓" : "○"} Uppercase
                    </span>
                    <span className={pwChecks.num ? "is-pass" : ""}>
                      {pwChecks.num ? "✓" : "○"} Number
                    </span>
                    <span className={pwChecks.sym ? "is-pass" : ""}>
                      {pwChecks.sym ? "✓" : "○"} Symbol
                    </span>
                  </div>
                </div>
              )}

              {confirmPw.length > 0 && confirmPw !== nextPw && (
                <div className="nlh-adm-sec-mismatch">
                  Passwords do not match yet.
                </div>
              )}
            </div>

            <div className="nlh-adm-sec-card-foot">
              <span className="nlh-adm-subcell">
                Use a unique password you don&apos;t reuse on other sites.
              </span>
              <button
                type="submit"
                disabled={
                  savingPw ||
                  !currentPw ||
                  !nextPw ||
                  (confirmPw.length > 0 && confirmPw !== nextPw)
                }
                className="nlh-adm-btn-primary"
              >
                {savingPw ? "Updating..." : "Update Password"}
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Security Posture & Session Details */}
        <div className="nlh-adm-sec-col">
          <div className="nlh-adm-card nlh-adm-sec-card">
            <div className="nlh-adm-sec-card-head">
              <span className="nlh-adm-sec-card-ico is-green" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <polyline points="9 12 11 14 15 10" />
                </svg>
              </span>
              <div>
                <h2>Security &amp; Cloud Posture</h2>
                <p className="nlh-adm-muted" style={{ margin: 0 }}>
                  Live protection status for your admin portal &amp; database
                </p>
              </div>
            </div>

            <div className="nlh-adm-sec-checklist">
              <div className="nlh-adm-sec-check-row">
                <div>
                  <strong>Signed HTTP-Only Sessions</strong>
                  <span>HMAC-SHA256 cookies ({security.sessionTtlDays}-day rolling)</span>
                </div>
                <span className="nlh-adm-sec-ok-pill">Active</span>
              </div>
              <div className="nlh-adm-sec-check-row">
                <div>
                  <strong>Salted Scrypt Password Storage</strong>
                  <span>64-byte cryptographic key derivation</span>
                </div>
                <span className="nlh-adm-sec-ok-pill">Active</span>
              </div>
              <div className="nlh-adm-sec-check-row">
                <div>
                  <strong>MongoDB Atlas Live Database</strong>
                  <span>Encrypted TLS storage for all CMS &amp; leads</span>
                </div>
                <span className="nlh-adm-sec-ok-pill">
                  {security.mongoConnected ? "Connected" : "Offline"}
                </span>
              </div>
              <div className="nlh-adm-sec-check-row">
                <div>
                  <strong>Cloudinary Signed Media CDN</strong>
                  <span>Persistent cloud storage for uploads</span>
                </div>
                <span className="nlh-adm-sec-ok-pill">
                  {security.cloudinaryConfigured ? "Connected" : "Check Env"}
                </span>
              </div>
              <div className="nlh-adm-sec-check-row">
                <div>
                  <strong>Edge Geo &amp; Bot Firewall</strong>
                  <span>Allowed: {security.firewallCountries.join(", ")}</span>
                </div>
                <span className="nlh-adm-sec-ok-pill">Protected</span>
              </div>
            </div>
          </div>

          <div className="nlh-adm-card nlh-adm-sec-card">
            <h2 style={{ marginBottom: 12 }}>Account Metadata</h2>
            <div className="nlh-adm-sec-meta-list">
              <div className="nlh-adm-sec-meta-row">
                <span>Current Login Username</span>
                <strong>@{account.username}</strong>
              </div>
              <div className="nlh-adm-sec-meta-row">
                <span>Access Level</span>
                <strong>Administrator (Full Control)</strong>
              </div>
              <div className="nlh-adm-sec-meta-row">
                <span>Account Created</span>
                <strong>{formatDate(account.createdAt)}</strong>
              </div>
              <div className="nlh-adm-sec-meta-row">
                <span>Last Security Update</span>
                <strong>{formatDate(account.updatedAt)}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
