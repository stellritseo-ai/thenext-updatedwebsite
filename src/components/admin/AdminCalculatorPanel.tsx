"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  DEFAULT_CALCULATOR_CONFIG,
  type CalculatorConfig,
  type CalculatorOption,
  type CalculatorServiceItem,
} from "@/lib/calculator-defaults";

export default function AdminCalculatorPanel({
  onFlash,
}: {
  onFlash: (type: "ok" | "err", text: string) => void;
}) {
  const [modeTab, setModeTab] = useState<"visual" | "html">("visual");
  const [config, setConfig] = useState<CalculatorConfig>(
    DEFAULT_CALCULATOR_CONFIG
  );
  const [htmlMeta, setHtmlMeta] = useState<{
    hasCustomHtml: boolean;
    fileName: string;
    updatedAt: string | null;
    sizeBytes: number;
  }>({
    hasCustomHtml: false,
    fileName: "MongoDB Visual Price Editor (Active)",
    updatedAt: null,
    sizeBytes: 0,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [expandedId, setExpandedId] = useState<string>("");

  // Raw HTML upload state
  const [htmlDraft, setHtmlDraft] = useState("");
  const [uploadingHtml, setUploadingHtml] = useState(false);

  const loadCalculator = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/calculator/", { cache: "no-store" });
      if (!res.ok) return;
      const json = await res.json();
      if (json.ok) {
        if (json.config) setConfig(json.config);
        setHtmlMeta({
          hasCustomHtml: Boolean(json.hasCustomHtml),
          fileName: json.fileName || "MongoDB Visual Price Editor (Active)",
          updatedAt: json.updatedAt || null,
          sizeBytes: json.sizeBytes || 0,
        });
      }
    } catch {
      // ignore transient error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCalculator();
  }, [loadCalculator]);

  const categories = [
    "All",
    ...Array.from(new Set(config.services.map((s) => s.category))),
  ];

  const visibleServices = config.services
    .map((svc, originalIndex) => ({ svc, originalIndex }))
    .filter(({ svc }) => {
      if (catFilter !== "All" && svc.category !== catFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${svc.name} ${svc.category} ${svc.included} ${svc.options
          .map((o) => o.label)
          .join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

  const handleSaveVisual = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/calculator/", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        if (json.config) setConfig(json.config);
        setHtmlMeta({
          hasCustomHtml: false,
          fileName: "MongoDB Visual Price Editor (Active)",
          updatedAt: json.updatedAt || new Date().toISOString(),
          sizeBytes: 0,
        });
        onFlash("ok", "Calculator prices & services saved live to /quote/!");
      } else {
        onFlash("err", json.message || "Could not save calculator.");
      }
    } catch {
      onFlash("err", "Network error while saving calculator.");
    } finally {
      setSaving(false);
    }
  };

  const addService = () => {
    const newId = `custom-service-${Date.now()}`;
    const nextItem: CalculatorServiceItem = {
      id: newId,
      name: "New Handyman Service",
      category:
        catFilter !== "All" ? catFilter : "Home Projects",
      included: "Standard installation or repair included.",
      excluded: "Materials supplied by customer or billed at exact receipt cost.",
      options: [
        { label: "Standard Service — $150", price: 150, hours: 1.5 },
      ],
    };
    setConfig((prev) => ({
      ...prev,
      services: [nextItem, ...prev.services],
    }));
    setExpandedId(newId);
    setSearch("");
  };

  const updateService = (
    idx: number,
    patch: Partial<CalculatorServiceItem>
  ) => {
    setConfig((prev) => {
      const next = [...prev.services];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, services: next };
    });
  };

  const removeService = (idx: number) => {
    setConfig((prev) => ({
      ...prev,
      services: prev.services.filter((_, i) => i !== idx),
    }));
  };

  const duplicateService = (idx: number) => {
    const src = config.services[idx];
    if (!src) return;
    const copyId = `${src.id}-copy-${Date.now().toString().slice(-4)}`;
    const copy: CalculatorServiceItem = {
      ...src,
      id: copyId,
      name: `${src.name} (Copy)`,
      options: src.options.map((o) => ({ ...o })),
    };
    setConfig((prev) => {
      const next = [...prev.services];
      next.splice(idx + 1, 0, copy);
      return { ...prev, services: next };
    });
    setExpandedId(copyId);
  };

  const moveService = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= config.services.length) return;
    setConfig((prev) => {
      const next = [...prev.services];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, services: next };
    });
  };

  const updateOption = (
    svcIdx: number,
    optIdx: number,
    patch: Partial<CalculatorOption>
  ) => {
    setConfig((prev) => {
      const next = [...prev.services];
      const opts = [...next[svcIdx].options];
      const current = opts[optIdx];
      const updated = { ...current, ...patch };
      // If price changed and label ends with "— $NNN", keep label price synced cleanly
      if (
        patch.price !== undefined &&
        patch.label === undefined &&
        /—\s*\$\d+(\.\d+)?\s*$/.test(current.label)
      ) {
        updated.label = current.label.replace(
          /—\s*\$\d+(\.\d+)?\s*$/,
          `— $${patch.price}`
        );
      }
      opts[optIdx] = updated;
      next[svcIdx] = { ...next[svcIdx], options: opts };
      return { ...prev, services: next };
    });
  };

  const addOption = (svcIdx: number) => {
    setConfig((prev) => {
      const next = [...prev.services];
      const opts = [
        ...next[svcIdx].options,
        { label: "Additional Tier / Size — $200", price: 200, hours: 1.5 },
      ];
      next[svcIdx] = { ...next[svcIdx], options: opts };
      return { ...prev, services: next };
    });
  };

  const removeOption = (svcIdx: number, optIdx: number) => {
    setConfig((prev) => {
      const next = [...prev.services];
      if (next[svcIdx].options.length <= 1) return prev;
      next[svcIdx] = {
        ...next[svcIdx],
        options: next[svcIdx].options.filter((_, i) => i !== optIdx),
      };
      return { ...prev, services: next };
    });
  };

  const handleUploadHtmlFile = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingHtml(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/calculator/", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        await loadCalculator();
        onFlash("ok", json.message || "Custom HTML calculator uploaded!");
      } else {
        onFlash("err", json.message || "HTML upload failed.");
      }
    } catch {
      onFlash("err", "Upload failed.");
    } finally {
      setUploadingHtml(false);
      e.target.value = "";
    }
  };

  const handleSavePastedHtml = async () => {
    if (htmlDraft.trim().length < 50) {
      onFlash("err", "Please paste the full standalone calculator HTML.");
      return;
    }
    setUploadingHtml(true);
    try {
      const res = await fetch("/api/admin/calculator/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          html: htmlDraft,
          fileName: "pasted-calculator.html",
        }),
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        setHtmlDraft("");
        await loadCalculator();
        onFlash("ok", "Custom HTML calculator saved!");
      } else {
        onFlash("err", json.message || "Failed to save HTML.");
      }
    } finally {
      setUploadingHtml(false);
    }
  };

  const handleRevertToVisual = async () => {
    const res = await fetch("/api/admin/calculator/", { method: "DELETE" });
    if (res.ok) {
      await loadCalculator();
      onFlash("ok", "Switched back to live MongoDB Visual Price Editor.");
    }
  };

  if (loading) {
    return (
      <div className="nlh-adm-card">
        <p className="nlh-adm-subcell">Loading Quote Calculator from MongoDB...</p>
      </div>
    );
  }

  return (
    <div className="nlh-adm-calc-wrap">
      {/* Top Toolbar: Visual Editor vs Advanced HTML Upload */}
      <div className="nlh-adm-chat-toolbar">
        <div className="nlh-adm-chat-subtabs">
          <button
            type="button"
            className={`nlh-adm-chat-subtab${modeTab === "visual" ? " is-active" : ""}`}
            onClick={() => setModeTab("visual")}
          >
            Visual Price &amp; Service Editor ({config.services.length})
          </button>
          <button
            type="button"
            className={`nlh-adm-chat-subtab${modeTab === "html" ? " is-active" : ""}`}
            onClick={() => setModeTab("html")}
          >
            Standalone HTML Override
          </button>
        </div>

        <div className="nlh-adm-popup-head-btns">
          <Link
            href="/quote/"
            target="_blank"
            className="nlh-adm-btn-secondary"
          >
            Open Live /quote ↗
          </Link>
          {modeTab === "visual" && (
            <button
              type="button"
              onClick={handleSaveVisual}
              disabled={saving}
              className="nlh-adm-btn-primary"
            >
              {saving ? "Saving..." : "Save Calculator to Live Site"}
            </button>
          )}
        </div>
      </div>

      {htmlMeta.hasCustomHtml && modeTab === "visual" && (
        <div className="nlh-adm-calc-banner">
          <div>
            <strong>Notice: Custom HTML Override is currently active</strong>
            <span>
              ({htmlMeta.fileName}). Clicking{" "}
              <strong>Save Calculator to Live Site</strong> below will switch
              /quote/ back to your Visual Editor prices.
            </span>
          </div>
          <button
            type="button"
            onClick={handleRevertToVisual}
            className="nlh-adm-btn-mini"
          >
            Use Visual Editor Now
          </button>
        </div>
      )}

      {modeTab === "visual" ? (
        <>
          {/* Global Calculator Settings Card */}
          <div className="nlh-adm-card">
            <div className="nlh-adm-row-between">
              <div>
                <h2>Global Pricing &amp; Booking Settings</h2>
                <p className="nlh-adm-muted">
                  Adjust the minimum visit charge, Housecall Pro booking link,
                  and quote summary notes. Changes apply live on /quote/.
                </p>
              </div>
              <span className="nlh-adm-calc-pill">
                Min Visit: ${config.minVisitCharge}
              </span>
            </div>

            <div className="nlh-adm-grid-3">
              <label className="nlh-adm-field">
                <span>Minimum Visit Charge ($)</span>
                <input
                  type="number"
                  min={0}
                  step={5}
                  value={config.minVisitCharge}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      minVisitCharge: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                />
              </label>

              <label className="nlh-adm-field">
                <span>Phone Display</span>
                <input
                  value={config.phoneDisplay}
                  onChange={(e) =>
                    setConfig({ ...config, phoneDisplay: e.target.value })
                  }
                />
              </label>

              <label className="nlh-adm-field">
                <span>Quote Box Heading</span>
                <input
                  value={config.summaryTitle}
                  onChange={(e) =>
                    setConfig({ ...config, summaryTitle: e.target.value })
                  }
                />
              </label>

              <label className="nlh-adm-field nlh-adm-span-2">
                <span>Housecall Pro Booking URL</span>
                <input
                  value={config.bookingUrl}
                  onChange={(e) =>
                    setConfig({ ...config, bookingUrl: e.target.value })
                  }
                />
              </label>

              <label className="nlh-adm-field">
                <span>Quote Box Eyebrow</span>
                <input
                  value={config.summaryEyebrow}
                  onChange={(e) =>
                    setConfig({ ...config, summaryEyebrow: e.target.value })
                  }
                />
              </label>

              <label className="nlh-adm-field nlh-adm-span-3">
                <span>Quote Box Subtitle</span>
                <input
                  value={config.summarySubtitle}
                  onChange={(e) =>
                    setConfig({ ...config, summarySubtitle: e.target.value })
                  }
                />
              </label>

              <label className="nlh-adm-field nlh-adm-span-3">
                <span>Minimum Charge &amp; Materials Note</span>
                <textarea
                  rows={2}
                  value={config.materialsNote}
                  onChange={(e) =>
                    setConfig({ ...config, materialsNote: e.target.value })
                  }
                />
              </label>
            </div>
          </div>

          {/* Services & Tier Pricing List */}
          <div className="nlh-adm-card">
            <div className="nlh-adm-row-between">
              <div>
                <h2>Calculator Services &amp; Tier Pricing</h2>
                <p className="nlh-adm-muted">
                  Add new services, edit flat prices, add size/tier options,
                  adjust estimated hours, or update what&apos;s included.
                </p>
              </div>
              <button
                type="button"
                onClick={addService}
                className="nlh-adm-btn-primary"
              >
                + Add New Service
              </button>
            </div>

            {/* Search & Category Filter Bar */}
            <div className="nlh-adm-calc-filterbar">
              <input
                type="search"
                className="nlh-adm-chat-search"
                placeholder="Search services, tiers, or categories..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <div className="nlh-adm-calc-cats">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCatFilter(cat)}
                    className={`nlh-adm-calc-cat-btn${
                      catFilter === cat ? " is-active" : ""
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="nlh-adm-list-stack">
              {visibleServices.map(({ svc, originalIndex }) => {
                const isExpanded = expandedId === svc.id;
                const minPrice = Math.min(
                  ...svc.options.map((o) => Number(o.price) || 0)
                );

                return (
                  <div
                    key={svc.id}
                    className={`nlh-adm-calc-svc-card${
                      isExpanded ? " is-expanded" : ""
                    }`}
                  >
                    {/* Compact Summary Header */}
                    <div className="nlh-adm-calc-svc-head">
                      <button
                        type="button"
                        className="nlh-adm-calc-svc-toggle"
                        onClick={() =>
                          setExpandedId(isExpanded ? "" : svc.id)
                        }
                      >
                        <span className="nlh-adm-calc-svc-cat">
                          {svc.category}
                        </span>
                        <strong>{svc.name}</strong>
                        <span className="nlh-adm-calc-svc-meta">
                          From <b>${minPrice}</b> • {svc.options.length}{" "}
                          {svc.options.length === 1 ? "tier" : "tiers"}
                        </span>
                      </button>

                      <div className="nlh-adm-calc-svc-controls">
                        <button
                          type="button"
                          onClick={() => moveService(originalIndex, -1)}
                          className="nlh-adm-btn-mini"
                          title="Move Up"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => moveService(originalIndex, 1)}
                          className="nlh-adm-btn-mini"
                          title="Move Down"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          onClick={() => duplicateService(originalIndex)}
                          className="nlh-adm-btn-mini"
                        >
                          Duplicate
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedId(isExpanded ? "" : svc.id)
                          }
                          className="nlh-adm-btn-mini"
                        >
                          {isExpanded ? "Collapse" : "Edit"}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeService(originalIndex)}
                          className="nlh-adm-btn-danger"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    {/* Expanded Full Editor */}
                    {isExpanded && (
                      <div className="nlh-adm-calc-svc-body">
                        <div className="nlh-adm-grid-3">
                          <label className="nlh-adm-field">
                            <span>Service Name</span>
                            <input
                              value={svc.name}
                              onChange={(e) =>
                                updateService(originalIndex, {
                                  name: e.target.value,
                                })
                              }
                            />
                          </label>
                          <label className="nlh-adm-field">
                            <span>Category</span>
                            <input
                              list="nlh-calc-categories"
                              value={svc.category}
                              onChange={(e) =>
                                updateService(originalIndex, {
                                  category: e.target.value,
                                })
                              }
                            />
                          </label>
                          <label className="nlh-adm-field">
                            <span>URL Deep-Link ID</span>
                            <input
                              value={svc.id}
                              onChange={(e) =>
                                updateService(originalIndex, {
                                  id: e.target.value,
                                })
                              }
                            />
                          </label>
                          <label className="nlh-adm-field nlh-adm-span-3">
                            <span>What&apos;s Included</span>
                            <textarea
                              rows={2}
                              value={svc.included}
                              onChange={(e) =>
                                updateService(originalIndex, {
                                  included: e.target.value,
                                })
                              }
                            />
                          </label>
                          <label className="nlh-adm-field nlh-adm-span-3">
                            <span>Not Included / Scope Notes</span>
                            <textarea
                              rows={2}
                              value={svc.excluded}
                              onChange={(e) =>
                                updateService(originalIndex, {
                                  excluded: e.target.value,
                                })
                              }
                            />
                          </label>
                        </div>

                        {/* Pricing Options / Size Tiers */}
                        <div className="nlh-adm-calc-opts-box">
                          <div className="nlh-adm-row-between">
                            <strong>Pricing Options / Size Tiers</strong>
                            <button
                              type="button"
                              onClick={() => addOption(originalIndex)}
                              className="nlh-adm-btn-mini"
                            >
                              + Add Size / Tier Option
                            </button>
                          </div>

                          <div className="nlh-adm-calc-opts-list">
                            {svc.options.map((opt, optIdx) => (
                              <div
                                key={optIdx}
                                className="nlh-adm-calc-opt-row"
                              >
                                <label className="nlh-adm-field">
                                  <span>Option / Tier Label</span>
                                  <input
                                    value={opt.label}
                                    onChange={(e) =>
                                      updateOption(originalIndex, optIdx, {
                                        label: e.target.value,
                                      })
                                    }
                                  />
                                </label>
                                <label className="nlh-adm-field">
                                  <span>Flat Price ($)</span>
                                  <input
                                    type="number"
                                    min={0}
                                    step={5}
                                    value={opt.price}
                                    onChange={(e) =>
                                      updateOption(originalIndex, optIdx, {
                                        price: Math.max(
                                          0,
                                          Number(e.target.value) || 0
                                        ),
                                      })
                                    }
                                  />
                                </label>
                                <label className="nlh-adm-field">
                                  <span>Est. Hours</span>
                                  <input
                                    type="number"
                                    min={0.25}
                                    step={0.25}
                                    value={opt.hours}
                                    onChange={(e) =>
                                      updateOption(originalIndex, optIdx, {
                                        hours: Math.max(
                                          0.25,
                                          Number(e.target.value) || 0.5
                                        ),
                                      })
                                    }
                                  />
                                </label>
                                <button
                                  type="button"
                                  onClick={() =>
                                    removeOption(originalIndex, optIdx)
                                  }
                                  disabled={svc.options.length <= 1}
                                  className="nlh-adm-btn-danger"
                                  title="Remove tier"
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              <datalist id="nlh-calc-categories">
                {categories
                  .filter((c) => c !== "All")
                  .map((c) => (
                    <option key={c} value={c} />
                  ))}
              </datalist>
            </div>

            <div className="nlh-adm-calc-save-bar">
              <span>
                {config.services.length} services configured • Click Save to
                publish changes immediately to /quote/
              </span>
              <button
                type="button"
                onClick={handleSaveVisual}
                disabled={saving}
                className="nlh-adm-btn-primary"
              >
                {saving ? "Saving..." : "Save All Calculator Changes"}
              </button>
            </div>
          </div>
        </>
      ) : (
        /* Advanced Standalone HTML Override Tab */
        <div className="nlh-adm-card">
          <h2>Standalone HTML File Override (Optional)</h2>
          <p className="nlh-adm-muted">
            Prefer to upload a completely custom standalone HTML price sheet
            instead of using the Visual Editor? Upload or paste it below. You
            can switch back to the Visual Editor at any time.
          </p>

          <div className="nlh-adm-calc-status">
            <div>
              <strong>Active Source:</strong> {htmlMeta.fileName}
              {htmlMeta.updatedAt && (
                <span className="nlh-adm-subcell">
                  {" "}
                  • Updated {new Date(htmlMeta.updatedAt).toLocaleString()}
                </span>
              )}
            </div>
            <div className="nlh-adm-popup-head-btns">
              <a
                href="/api/quote-html/"
                download="quote-calculator.html"
                className="nlh-adm-btn-mini"
              >
                Download Live HTML
              </a>
              {htmlMeta.hasCustomHtml && (
                <button
                  type="button"
                  onClick={handleRevertToVisual}
                  className="nlh-adm-btn-danger"
                >
                  Revert to Visual Editor
                </button>
              )}
            </div>
          </div>

          <div className="nlh-adm-grid-2" style={{ marginTop: 18 }}>
            <label className="nlh-adm-field">
              <span>Upload Standalone .html File</span>
              <input
                type="file"
                accept=".html,.htm,text/html"
                onChange={handleUploadHtmlFile}
                disabled={uploadingHtml}
              />
            </label>
          </div>

          <label className="nlh-adm-field" style={{ marginTop: 14 }}>
            <span>Or Paste Full Standalone HTML Code</span>
            <textarea
              rows={8}
              value={htmlDraft}
              onChange={(e) => setHtmlDraft(e.target.value)}
              placeholder="<!doctype html>..."
            />
          </label>
          <div style={{ marginTop: 12 }}>
            <button
              type="button"
              onClick={handleSavePastedHtml}
              disabled={uploadingHtml}
              className="nlh-adm-btn-primary"
            >
              {uploadingHtml ? "Saving..." : "Activate Custom HTML Override"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
