"use client";

import React, { useState, useEffect } from "react";
import {
  DEFAULT_SITE_POPUP,
  type PopupFrequency,
  type SitePopupConfig,
} from "@/lib/popup-defaults";

interface MediaSummary {
  _id: string;
  fileName: string;
  alt?: string;
  url: string;
  publicId: string;
}

export default function AdminPopupPanel({
  mediaItems,
  onMediaUploaded,
  onFlash,
}: {
  mediaItems: MediaSummary[];
  onMediaUploaded: () => Promise<void>;
  onFlash: (type: "ok" | "err", text: string) => void;
}) {
  const [popup, setPopup] = useState<SitePopupConfig>(DEFAULT_SITE_POPUP);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetch("/api/admin/popup/", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (j?.ok && j.popup) {
          setPopup(j.popup);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("alt", popup.imageAlt || popup.headline || "Website Popup Banner");

      const res = await fetch("/api/admin/media/", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (res.ok && json.ok && json.item?.url) {
        const next = {
          ...popup,
          imageUrl: json.item.url,
          imagePublicId: json.item.publicId || "",
        };
        setPopup(next);
        // Auto-save the newly uploaded Cloudinary URL into MongoDB site_popup immediately
        await fetch("/api/admin/popup/", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageUrl: next.imageUrl,
            imagePublicId: next.imagePublicId,
          }),
        });
        await onMediaUploaded();
        onFlash(
          "ok",
          "Popup image uploaded to Cloudinary & synced to MongoDB!"
        );
      } else {
        onFlash("err", json.message || "Cloudinary upload failed.");
      }
    } catch {
      onFlash("err", "Network error while uploading image to Cloudinary.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSave = async (bumpVersion = false) => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/popup/", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...popup, bumpVersion }),
      });
      const json = await res.json();
      if (res.ok && json.ok && json.popup) {
        setPopup(json.popup);
        onFlash(
          "ok",
          bumpVersion
            ? `Saved as Campaign v${json.popup.campaignVersion}! Returning visitors will see this popup once.`
            : "Popup settings saved to MongoDB & live on website!"
        );
      } else {
        onFlash("err", json.message || "Could not save popup settings.");
      }
    } catch {
      onFlash("err", "Network error while saving popup settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="nlh-adm-card">
        <p className="nlh-adm-subcell">Loading popup settings from MongoDB...</p>
      </div>
    );
  }

  return (
    <div className="nlh-adm-popup-layout">
      {/* Left Column: Full Dynamic Editor */}
      <div className="nlh-adm-card nlh-adm-popup-editor">
        <div className="nlh-adm-chat-settings-head">
          <div>
            <h2>Website Entry Popup Manager</h2>
            <p className="nlh-adm-subcell">
              Campaign v{popup.campaignVersion} • Synced with MongoDB Atlas &amp; Cloudinary CDN
            </p>
          </div>
          <div className="nlh-adm-popup-head-btns">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(false)}
              className="nlh-adm-btn-primary"
            >
              {saving ? "Saving..." : "Save Popup"}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(true)}
              className="nlh-adm-btn-secondary"
              title="Bumps campaign version so visitors who already closed the previous popup will see this updated one once"
            >
              Save &amp; Re-show Once
            </button>
          </div>
        </div>

        {/* Status & Visibility Toggles */}
        <div className="nlh-adm-chat-toggles">
          <label className="nlh-adm-chat-check">
            <input
              type="checkbox"
              checked={popup.enabled}
              onChange={(e) => setPopup({ ...popup, enabled: e.target.checked })}
            />
            <span>Enable Website Popup</span>
          </label>
          <label className="nlh-adm-chat-check">
            <input
              type="checkbox"
              checked={popup.showTextOverlayBelow}
              onChange={(e) =>
                setPopup({ ...popup, showTextOverlayBelow: e.target.checked })
              }
            />
            <span>Show Headline &amp; Description Below Image</span>
          </label>
          <label className="nlh-adm-chat-check">
            <input
              type="checkbox"
              checked={popup.ctaOpenNewTab}
              onChange={(e) =>
                setPopup({ ...popup, ctaOpenNewTab: e.target.checked })
              }
            />
            <span>Open CTA Link in New Tab</span>
          </label>
        </div>

        {/* Cloud Image Upload Box */}
        <div className="nlh-adm-popup-upload-box">
          <div className="nlh-adm-popup-upload-top">
            <div>
              <strong>Popup Graphic (Cloudinary Cloud Sync)</strong>
              <p className="nlh-adm-subcell">
                Upload a JPG, PNG, or WebP banner — automatically optimized &amp; synced to Cloudinary.
              </p>
            </div>
            <label className="nlh-adm-btn-primary nlh-adm-upload-label">
              <span>{uploading ? "Uploading..." : "Upload Image to Cloud"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadImage}
                disabled={uploading}
                className="nlh-adm-hidden-file"
              />
            </label>
          </div>

          <div className="nlh-adm-grid-2">
            <label className="nlh-adm-field">
              <span>Cloudinary Image URL</span>
              <input
                value={popup.imageUrl}
                onChange={(e) =>
                  setPopup({ ...popup, imageUrl: e.target.value })
                }
              />
            </label>
            <label className="nlh-adm-field">
              <span>Image Alt Text (SEO)</span>
              <input
                value={popup.imageAlt}
                onChange={(e) =>
                  setPopup({ ...popup, imageAlt: e.target.value })
                }
              />
            </label>
          </div>

          {mediaItems.length > 0 && (
            <label className="nlh-adm-field">
              <span>Or Pick Existing Cloudinary Image</span>
              <select
                value={
                  mediaItems.some((m) => m.url === popup.imageUrl)
                    ? popup.imageUrl
                    : ""
                }
                onChange={(e) => {
                  const chosen = mediaItems.find((m) => m.url === e.target.value);
                  if (chosen) {
                    setPopup({
                      ...popup,
                      imageUrl: chosen.url,
                      imagePublicId: chosen.publicId,
                      imageAlt: chosen.alt || popup.imageAlt,
                    });
                  }
                }}
              >
                <option value="">— Select from Cloud Media Library —</option>
                {mediaItems.slice(0, 60).map((m) => (
                  <option key={m._id} value={m.url}>
                    {m.fileName}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        {/* Popup Content & Buttons */}
        <div className="nlh-adm-grid-2">
          <label className="nlh-adm-field">
            <span>Display Frequency</span>
            <select
              value={popup.frequency}
              onChange={(e) =>
                setPopup({
                  ...popup,
                  frequency: e.target.value as PopupFrequency,
                })
              }
            >
              <option value="once_ever">
                One Time Per Visitor (Recommended)
              </option>
              <option value="once_session">Once Per Browser Session</option>
              <option value="always">Every Page Load (Preview Mode)</option>
            </select>
          </label>

          <label className="nlh-adm-field">
            <span>Popup Delay (milliseconds)</span>
            <input
              type="number"
              min={0}
              max={30000}
              step={200}
              value={popup.delayMs}
              onChange={(e) =>
                setPopup({
                  ...popup,
                  delayMs: Math.max(0, Number(e.target.value) || 0),
                })
              }
            />
          </label>

          <label className="nlh-adm-field">
            <span>Top Badge Pill Text</span>
            <input
              value={popup.badgeText}
              onChange={(e) =>
                setPopup({ ...popup, badgeText: e.target.value })
              }
              placeholder="Official Digital Gift Cards • No Expiration Date"
            />
          </label>

          <label className="nlh-adm-field">
            <span>Headline</span>
            <input
              value={popup.headline}
              onChange={(e) => setPopup({ ...popup, headline: e.target.value })}
              placeholder="Give the Gift of a Finished To-Do List"
            />
          </label>

          <label className="nlh-adm-field nlh-adm-span-2">
            <span>Description Text</span>
            <textarea
              rows={2}
              value={popup.description}
              onChange={(e) =>
                setPopup({ ...popup, description: e.target.value })
              }
            />
          </label>

          <label className="nlh-adm-field">
            <span>Primary Button Label</span>
            <input
              value={popup.ctaText}
              onChange={(e) => setPopup({ ...popup, ctaText: e.target.value })}
            />
          </label>

          <label className="nlh-adm-field">
            <span>Primary Button URL</span>
            <input
              value={popup.ctaUrl}
              onChange={(e) => setPopup({ ...popup, ctaUrl: e.target.value })}
            />
          </label>

          <label className="nlh-adm-field">
            <span>Secondary Button Label (optional)</span>
            <input
              value={popup.secondaryText}
              onChange={(e) =>
                setPopup({ ...popup, secondaryText: e.target.value })
              }
              placeholder="See Instant Prices"
            />
          </label>

          <label className="nlh-adm-field">
            <span>Secondary Button URL (optional)</span>
            <input
              value={popup.secondaryUrl}
              onChange={(e) =>
                setPopup({ ...popup, secondaryUrl: e.target.value })
              }
              placeholder="/quote/"
            />
          </label>

          <label className="nlh-adm-field nlh-adm-span-2">
            <span>Dismiss Link Label</span>
            <input
              value={popup.dismissText}
              onChange={(e) =>
                setPopup({ ...popup, dismissText: e.target.value })
              }
            />
          </label>
        </div>
      </div>

      {/* Right Column: Live Pixel-Perfect Preview */}
      <div className="nlh-adm-popup-preview-col">
        <div className="nlh-adm-popup-preview-bar">
          <strong>Live Visitor Preview</strong>
          <span
            className={`nlh-adm-chat-status-tag ${
              popup.enabled ? "is-open" : "is-resolved"
            }`}
          >
            {popup.enabled ? "Active on Site" : "Disabled"}
          </span>
        </div>

        <div className="nlh-adm-popup-stage">
          <div className="nlh-popup-card is-preview">
            <span className="nlh-popup-close" aria-hidden="true">
              ×
            </span>
            {popup.imageUrl && (
              <div className="nlh-popup-media">
                <img
                  src={popup.imageUrl}
                  alt={popup.imageAlt || "Popup Preview"}
                  className="nlh-popup-img"
                />
              </div>
            )}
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
                    <h3 className="nlh-popup-title">{popup.headline}</h3>
                  )}
                  {popup.description && (
                    <p className="nlh-popup-desc">{popup.description}</p>
                  )}
                </>
              )}
              <div className="nlh-popup-actions">
                <span className="nlh-popup-cta-primary">
                  <span>{popup.ctaText || "Learn More"}</span> →
                </span>
                {popup.secondaryText && popup.secondaryUrl && (
                  <span className="nlh-popup-cta-secondary">
                    {popup.secondaryText}
                  </span>
                )}
              </div>
              {popup.dismissText && (
                <span className="nlh-popup-dismiss">{popup.dismissText}</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
