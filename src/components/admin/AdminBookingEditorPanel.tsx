"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  DEFAULT_BOOKING_MODAL_CONFIG,
  countBookingTotals,
  type BookingCategoryItem,
  type BookingModalConfig,
  type BookingServiceItem,
  type BookingSubcategoryItem,
} from "@/lib/booking-catalog-defaults";

function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

export default function AdminBookingEditorPanel({
  onFlash,
  onCountChange,
}: {
  onFlash: (type: "ok" | "err", text: string) => void;
  onCountChange?: (serviceCount: number) => void;
}) {
  const [config, setConfig] = useState<BookingModalConfig>(
    DEFAULT_BOOKING_MODAL_CONFIG
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [subTab, setSubTab] = useState<"catalog" | "settings">("catalog");
  const [selectedCatId, setSelectedCatId] = useState<string>(
    DEFAULT_BOOKING_MODAL_CONFIG.categories[0]?.uuid || ""
  );
  const [catSearch, setCatSearch] = useState("");
  const [svcSearch, setSvcSearch] = useState("");
  const [newWindowDraft, setNewWindowDraft] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/booking-config/", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { ok?: boolean; config?: BookingModalConfig } | null) => {
        if (active && json?.ok && json.config) {
          setConfig(json.config);
          if (json.config.categories[0]?.uuid) {
            setSelectedCatId(json.config.categories[0].uuid);
          }
          onCountChange?.(countBookingTotals(json.config.categories).services);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [onCountChange]);

  const totals = useMemo(
    () => countBookingTotals(config.categories),
    [config.categories]
  );

  const selectedCatIdx = useMemo(() => {
    const idx = config.categories.findIndex((c) => c.uuid === selectedCatId);
    return idx >= 0 ? idx : 0;
  }, [config.categories, selectedCatId]);

  const activeCategory: BookingCategoryItem | null =
    config.categories[selectedCatIdx] || null;

  const filteredCategories = useMemo(() => {
    const q = catSearch.trim().toLowerCase();
    if (!q) return config.categories;
    return config.categories.filter((c) => c.name.toLowerCase().includes(q));
  }, [config.categories, catSearch]);

  const updateCategories = (
    updater: (cats: BookingCategoryItem[]) => BookingCategoryItem[]
  ) => {
    setConfig((prev) => ({ ...prev, categories: updater(prev.categories) }));
  };

  useEffect(() => {
    if (!loading) {
      onCountChange?.(countBookingTotals(config.categories).services);
    }
  }, [config.categories, loading, onCountChange]);

  // Category CRUD
  const addCategory = () => {
    const newId = uid("pbcat");
    const nextCat: BookingCategoryItem = {
      uuid: newId,
      name: "New Category",
      subcategories: [
        {
          uuid: uid("pbsub"),
          name: "General Services",
          services: [
            {
              uuid: uid("olit"),
              name: "New Handyman Service",
              description: "Describe what is included and excluded.",
              priceCents: 15000,
              bookableAs: "job",
            },
          ],
        },
      ],
      directServices: [],
    };
    updateCategories((cats) => [...cats, nextCat]);
    setSelectedCatId(newId);
  };

  const renameCategory = (catUuid: string, name: string) => {
    updateCategories((cats) =>
      cats.map((c) => (c.uuid === catUuid ? { ...c, name } : c))
    );
  };

  const moveCategory = (catUuid: string, dir: -1 | 1) => {
    updateCategories((cats) => {
      const idx = cats.findIndex((c) => c.uuid === catUuid);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= cats.length) return cats;
      const copy = [...cats];
      const [moved] = copy.splice(idx, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const deleteCategory = (catUuid: string) => {
    if (config.categories.length <= 1) {
      onFlash("err", "Keep at least one category in the booking catalog.");
      return;
    }
    if (!window.confirm("Delete this category and all services inside it?")) {
      return;
    }
    updateCategories((cats) => {
      const next = cats.filter((c) => c.uuid !== catUuid);
      if (selectedCatId === catUuid && next[0]) {
        setSelectedCatId(next[0].uuid);
      }
      return next;
    });
  };

  // Subcategory CRUD
  const addSubcategory = (catUuid: string) => {
    const newSub: BookingSubcategoryItem = {
      uuid: uid("pbsub"),
      name: "New Subcategory",
      services: [
        {
          uuid: uid("olit"),
          name: "New Service Option",
          description: "Enter scope details here.",
          priceCents: 12500,
          bookableAs: "job",
        },
      ],
    };
    updateCategories((cats) =>
      cats.map((c) =>
        c.uuid === catUuid
          ? { ...c, subcategories: [...c.subcategories, newSub] }
          : c
      )
    );
  };

  const renameSubcategory = (catUuid: string, subUuid: string, name: string) => {
    updateCategories((cats) =>
      cats.map((c) =>
        c.uuid === catUuid
          ? {
              ...c,
              subcategories: c.subcategories.map((s) =>
                s.uuid === subUuid ? { ...s, name } : s
              ),
            }
          : c
      )
    );
  };

  const deleteSubcategory = (catUuid: string, subUuid: string) => {
    if (!window.confirm("Remove this subcategory and its service options?")) {
      return;
    }
    updateCategories((cats) =>
      cats.map((c) =>
        c.uuid === catUuid
          ? {
              ...c,
              subcategories: c.subcategories.filter((s) => s.uuid !== subUuid),
            }
          : c
      )
    );
  };

  // Service CRUD (works for both subcategory services and direct services)
  const addService = (catUuid: string, subUuid: string | null) => {
    const newSvc: BookingServiceItem = {
      uuid: uid("olit"),
      name: "New Service Option",
      description: "Describe what is included, materials policy, and exclusions.",
      priceCents: 15000,
      bookableAs: "job",
    };
    updateCategories((cats) =>
      cats.map((c) => {
        if (c.uuid !== catUuid) return c;
        if (!subUuid) {
          return { ...c, directServices: [...c.directServices, newSvc] };
        }
        return {
          ...c,
          subcategories: c.subcategories.map((sub) =>
            sub.uuid === subUuid
              ? { ...sub, services: [...sub.services, newSvc] }
              : sub
          ),
        };
      })
    );
  };

  const updateService = (
    catUuid: string,
    subUuid: string | null,
    svcUuid: string,
    patch: Partial<BookingServiceItem>
  ) => {
    updateCategories((cats) =>
      cats.map((c) => {
        if (c.uuid !== catUuid) return c;
        if (!subUuid) {
          return {
            ...c,
            directServices: c.directServices.map((s) =>
              s.uuid === svcUuid ? { ...s, ...patch } : s
            ),
          };
        }
        return {
          ...c,
          subcategories: c.subcategories.map((sub) =>
            sub.uuid === subUuid
              ? {
                  ...sub,
                  services: sub.services.map((s) =>
                    s.uuid === svcUuid ? { ...s, ...patch } : s
                  ),
                }
              : sub
          ),
        };
      })
    );
  };

  const deleteService = (
    catUuid: string,
    subUuid: string | null,
    svcUuid: string
  ) => {
    updateCategories((cats) =>
      cats.map((c) => {
        if (c.uuid !== catUuid) return c;
        if (!subUuid) {
          return {
            ...c,
            directServices: c.directServices.filter((s) => s.uuid !== svcUuid),
          };
        }
        return {
          ...c,
          subcategories: c.subcategories.map((sub) =>
            sub.uuid === subUuid
              ? {
                  ...sub,
                  services: sub.services.filter((s) => s.uuid !== svcUuid),
                }
              : sub
          ),
        };
      })
    );
  };

  // Arrival Windows
  const addWindow = () => {
    const val = newWindowDraft.trim();
    if (!val) return;
    setConfig((prev) => ({
      ...prev,
      arrivalWindows: [...prev.arrivalWindows, val],
    }));
    setNewWindowDraft("");
  };

  const removeWindow = (idx: number) => {
    setConfig((prev) => ({
      ...prev,
      arrivalWindows: prev.arrivalWindows.filter((_, i) => i !== idx),
    }));
  };

  // Save & Reset
  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/booking-config/", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const json = (await res.json().catch(() => null)) as {
        ok?: boolean;
        config?: BookingModalConfig;
        message?: string;
      } | null;
      if (res.ok && json?.ok && json.config) {
        setConfig(json.config);
        onCountChange?.(countBookingTotals(json.config.categories).services);
        onFlash(
          "ok",
          "Saved! Your Hero Book Online Now popup is updated live in MongoDB."
        );
      } else {
        onFlash("err", json?.message || "Failed to save booking popup config.");
      }
    } catch {
      onFlash("err", "Network error while saving booking popup config.");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (
      !window.confirm(
        "Reset the Book Online Now popup back to the original 136-service Housecall Pro catalog?"
      )
    ) {
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/booking-config/", {
        method: "DELETE",
      });
      const json = (await res.json().catch(() => null)) as {
        ok?: boolean;
        config?: BookingModalConfig;
      } | null;
      if (res.ok && json?.ok && json.config) {
        setConfig(json.config);
        setSelectedCatId(json.config.categories[0]?.uuid || "");
        onCountChange?.(countBookingTotals(json.config.categories).services);
        onFlash("ok", "Book Online popup restored to default catalog.");
      } else {
        onFlash("err", "Could not reset booking popup catalog.");
      }
    } finally {
      setSaving(false);
    }
  };

  const renderServiceEditorRow = (
    catUuid: string,
    subUuid: string | null,
    svc: BookingServiceItem
  ) => {
    const q = svcSearch.trim().toLowerCase();
    if (
      q &&
      !svc.name.toLowerCase().includes(q) &&
      !svc.description.toLowerCase().includes(q)
    ) {
      return null;
    }
    const dollarsVal = ((svc.priceCents || 0) / 100).toFixed(2);
    return (
      <div key={svc.uuid} className="nlh-adm-be-svc-card">
        <div className="nlh-adm-be-svc-top">
          <label className="nlh-adm-be-field is-grow">
            <span>Service Title</span>
            <input
              type="text"
              value={svc.name}
              onChange={(e) =>
                updateService(catUuid, subUuid, svc.uuid, {
                  name: e.target.value,
                })
              }
            />
          </label>

          <label className="nlh-adm-be-field is-price">
            <span>Price ($)</span>
            <input
              type="number"
              min={0}
              step="0.01"
              value={dollarsVal}
              onChange={(e) => {
                const parsed = Math.max(0, Number(e.target.value) || 0);
                updateService(catUuid, subUuid, svc.uuid, {
                  priceCents: Math.round(parsed * 100),
                });
              }}
            />
          </label>

          <label className="nlh-adm-be-field is-type">
            <span>Type</span>
            <select
              value={svc.bookableAs || "job"}
              onChange={(e) =>
                updateService(catUuid, subUuid, svc.uuid, {
                  bookableAs: e.target.value,
                })
              }
            >
              <option value="job">Flat-Rate Job</option>
              <option value="estimate">Estimate</option>
            </select>
          </label>

          <button
            type="button"
            className="nlh-adm-be-icon-del"
            onClick={() => deleteService(catUuid, subUuid, svc.uuid)}
            title="Delete service option"
            aria-label={`Delete ${svc.name}`}
          >
            ✕
          </button>
        </div>

        <label className="nlh-adm-be-field">
          <span>Full Scope Description (shown on Service Details screen)</span>
          <textarea
            rows={2}
            value={svc.description}
            onChange={(e) =>
              updateService(catUuid, subUuid, svc.uuid, {
                description: e.target.value,
              })
            }
          />
        </label>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="nlh-adm-card">
        <p className="nlh-adm-muted">Loading Book Online popup catalog from MongoDB…</p>
      </div>
    );
  }

  return (
    <div className="nlh-adm-be-wrap">
      {/* Executive Header Bar */}
      <div className="nlh-adm-be-topbar">
        <div className="nlh-adm-be-stats">
          <div className="nlh-adm-be-stat">
            <span>Categories</span>
            <strong>{totals.categories}</strong>
          </div>
          <div className="nlh-adm-be-stat">
            <span>Subcategories</span>
            <strong>{totals.subcategories}</strong>
          </div>
          <div className="nlh-adm-be-stat is-accent">
            <span>Bookable Services</span>
            <strong>{totals.services}</strong>
          </div>
          <div className="nlh-adm-be-stat">
            <span>Arrival Slots</span>
            <strong>{config.arrivalWindows.length}</strong>
          </div>
        </div>

        <div className="nlh-adm-be-top-actions">
          <div className="nlh-adm-be-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={subTab === "catalog"}
              className={`nlh-adm-be-tab${subTab === "catalog" ? " is-active" : ""}`}
              onClick={() => setSubTab("catalog")}
            >
              Services &amp; Prices ({totals.services})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subTab === "settings"}
              className={`nlh-adm-be-tab${subTab === "settings" ? " is-active" : ""}`}
              onClick={() => setSubTab("settings")}
            >
              Popup Settings &amp; Time Slots
            </button>
          </div>

          <button
            type="button"
            className="nlh-adm-btn-secondary"
            disabled={saving}
            onClick={handleReset}
          >
            Reset Default
          </button>
          <button
            type="button"
            className="nlh-adm-btn-primary"
            disabled={saving}
            onClick={handleSave}
          >
            {saving ? "Saving to MongoDB..." : "Save to Live Popup"}
          </button>
        </div>
      </div>

      {/* TAB A: FULL CATALOG EDITOR (CATEGORIES -> SUBCATEGORIES -> SERVICES) */}
      {subTab === "catalog" && (
        <div className="nlh-adm-be-catalog-grid">
          {/* Left Column: Categories List */}
          <aside className="nlh-adm-be-cat-pane">
            <div className="nlh-adm-be-cat-head">
              <strong>Categories ({config.categories.length})</strong>
              <button
                type="button"
                className="nlh-adm-btn-mini"
                onClick={addCategory}
              >
                + Add Category
              </button>
            </div>
            <input
              type="search"
              className="nlh-adm-chat-search"
              placeholder="Filter categories..."
              value={catSearch}
              onChange={(e) => setCatSearch(e.target.value)}
            />

            <div className="nlh-adm-be-cat-list">
              {filteredCategories.map((cat) => {
                const isSel = cat.uuid === activeCategory?.uuid;
                const svcCount =
                  cat.directServices.length +
                  cat.subcategories.reduce((n, s) => n + s.services.length, 0);
                return (
                  <button
                    key={cat.uuid}
                    type="button"
                    onClick={() => {
                      setSelectedCatId(cat.uuid);
                      setSvcSearch("");
                    }}
                    className={`nlh-adm-be-cat-btn${isSel ? " is-active" : ""}`}
                  >
                    <span className="nlh-adm-be-cat-btn-name">{cat.name}</span>
                    <span className="nlh-adm-be-cat-count">{svcCount}</span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Column: Active Category Subcategories & Services Editor */}
          <section className="nlh-adm-be-editor-pane">
            {activeCategory && (
              <>
                <div className="nlh-adm-be-cat-banner">
                  <label className="nlh-adm-be-field is-grow">
                    <span>Selected Category Name</span>
                    <input
                      type="text"
                      value={activeCategory.name}
                      onChange={(e) =>
                        renameCategory(activeCategory.uuid, e.target.value)
                      }
                    />
                  </label>

                  <div className="nlh-adm-be-cat-controls">
                    <button
                      type="button"
                      className="nlh-adm-btn-mini"
                      onClick={() => moveCategory(activeCategory.uuid, -1)}
                      title="Move category up"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="nlh-adm-btn-mini"
                      onClick={() => moveCategory(activeCategory.uuid, 1)}
                      title="Move category down"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="nlh-adm-btn-secondary"
                      onClick={() => addSubcategory(activeCategory.uuid)}
                    >
                      + Add Subcategory
                    </button>
                    <button
                      type="button"
                      className="nlh-adm-btn-danger"
                      onClick={() => deleteCategory(activeCategory.uuid)}
                    >
                      Delete Category
                    </button>
                  </div>
                </div>

                <div className="nlh-adm-be-svc-search-row">
                  <input
                    type="search"
                    className="nlh-adm-chat-search"
                    placeholder={`Search services inside ${activeCategory.name}...`}
                    value={svcSearch}
                    onChange={(e) => setSvcSearch(e.target.value)}
                  />
                </div>

                {/* Direct Services (e.g. Honey-do lists) */}
                {(activeCategory.directServices.length > 0 ||
                  activeCategory.subcategories.length === 0) && (
                  <div className="nlh-adm-be-sub-block">
                    <div className="nlh-adm-be-sub-head">
                      <div>
                        <span className="nlh-adm-be-sub-tag">
                          Direct Services (Skips Subcategory Step)
                        </span>
                        <h4>
                          {activeCategory.name} Services (
                          {activeCategory.directServices.length})
                        </h4>
                      </div>
                      <button
                        type="button"
                        className="nlh-adm-btn-mini"
                        onClick={() => addService(activeCategory.uuid, null)}
                      >
                        + Add Service
                      </button>
                    </div>
                    <div className="nlh-adm-be-svc-list">
                      {activeCategory.directServices.map((svc) =>
                        renderServiceEditorRow(activeCategory.uuid, null, svc)
                      )}
                    </div>
                  </div>
                )}

                {/* Subcategories & Their Services */}
                {activeCategory.subcategories.map((sub) => (
                  <div key={sub.uuid} className="nlh-adm-be-sub-block">
                    <div className="nlh-adm-be-sub-head">
                      <label className="nlh-adm-be-field is-grow">
                        <span>Subcategory Name ({sub.services.length} options)</span>
                        <input
                          type="text"
                          value={sub.name}
                          onChange={(e) =>
                            renameSubcategory(
                              activeCategory.uuid,
                              sub.uuid,
                              e.target.value
                            )
                          }
                        />
                      </label>
                      <div className="nlh-adm-be-sub-btns">
                        <button
                          type="button"
                          className="nlh-adm-btn-mini"
                          onClick={() =>
                            addService(activeCategory.uuid, sub.uuid)
                          }
                        >
                          + Add Option
                        </button>
                        <button
                          type="button"
                          className="nlh-adm-btn-danger"
                          onClick={() =>
                            deleteSubcategory(activeCategory.uuid, sub.uuid)
                          }
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    <div className="nlh-adm-be-svc-list">
                      {sub.services.map((svc) =>
                        renderServiceEditorRow(
                          activeCategory.uuid,
                          sub.uuid,
                          svc
                        )
                      )}
                    </div>
                  </div>
                ))}
              </>
            )}
          </section>
        </div>
      )}

      {/* TAB B: POPUP SETTINGS, TEXT & ARRIVAL WINDOWS */}
      {subTab === "settings" && (
        <div className="nlh-adm-be-settings-grid">
          {/* Card 1: Modal Branding & Step Headings */}
          <div className="nlh-adm-card">
            <h3>Modal Branding &amp; Step Headings</h3>
            <div className="nlh-adm-be-form-2col">
              <label className="nlh-adm-be-field">
                <span>Header Title</span>
                <input
                  type="text"
                  value={config.headerTitle}
                  onChange={(e) =>
                    setConfig({ ...config, headerTitle: e.target.value })
                  }
                />
              </label>
              <label className="nlh-adm-be-field">
                <span>Header Subtitle</span>
                <input
                  type="text"
                  value={config.headerSubtitle}
                  onChange={(e) =>
                    setConfig({ ...config, headerSubtitle: e.target.value })
                  }
                />
              </label>
              <label className="nlh-adm-be-field">
                <span>Industry Pill Label</span>
                <input
                  type="text"
                  value={config.industryLabel}
                  onChange={(e) =>
                    setConfig({ ...config, industryLabel: e.target.value })
                  }
                />
              </label>
              <label className="nlh-adm-be-field">
                <span>Phone Number Shown</span>
                <input
                  type="text"
                  value={config.phoneDisplay}
                  onChange={(e) =>
                    setConfig({ ...config, phoneDisplay: e.target.value })
                  }
                />
              </label>
              <label className="nlh-adm-be-field">
                <span>Step 1 Heading</span>
                <input
                  type="text"
                  value={config.step1Heading}
                  onChange={(e) =>
                    setConfig({ ...config, step1Heading: e.target.value })
                  }
                />
              </label>
              <label className="nlh-adm-be-field">
                <span>Step 1 Subtitle</span>
                <input
                  type="text"
                  value={config.step1Subtitle}
                  onChange={(e) =>
                    setConfig({ ...config, step1Subtitle: e.target.value })
                  }
                />
              </label>
              <label className="nlh-adm-be-field">
                <span>Step 2 Heading (Details &amp; Photos)</span>
                <input
                  type="text"
                  value={config.step2Heading}
                  onChange={(e) =>
                    setConfig({ ...config, step2Heading: e.target.value })
                  }
                />
              </label>
              <label className="nlh-adm-be-field">
                <span>Step 3 Heading (Contact)</span>
                <input
                  type="text"
                  value={config.step3Heading}
                  onChange={(e) =>
                    setConfig({ ...config, step3Heading: e.target.value })
                  }
                />
              </label>
              <label className="nlh-adm-be-field">
                <span>Step 4 Heading (Arrival Window)</span>
                <input
                  type="text"
                  value={config.step4Heading}
                  onChange={(e) =>
                    setConfig({ ...config, step4Heading: e.target.value })
                  }
                />
              </label>
              <label className="nlh-adm-be-field">
                <span>Step 5 Heading (Confirmation)</span>
                <input
                  type="text"
                  value={config.step5Heading}
                  onChange={(e) =>
                    setConfig({ ...config, step5Heading: e.target.value })
                  }
                />
              </label>
              <label className="nlh-adm-be-field">
                <span>Final Submit Button Text</span>
                <input
                  type="text"
                  value={config.submitButtonLabel}
                  onChange={(e) =>
                    setConfig({ ...config, submitButtonLabel: e.target.value })
                  }
                />
              </label>
              <label className="nlh-adm-be-field">
                <span>Payment Reassurance Note</span>
                <input
                  type="text"
                  value={config.payNote}
                  onChange={(e) =>
                    setConfig({ ...config, payNote: e.target.value })
                  }
                />
              </label>
            </div>
          </div>

          {/* Card 2: Arrival Time Slots & Photo Upload Settings */}
          <div className="nlh-adm-card">
            <h3>Arrival Windows &amp; Photo Uploads</h3>
            <div className="nlh-adm-be-form-2col">
              <label className="nlh-adm-be-field is-full">
                <span>Schedule Hours Note (Step 4)</span>
                <input
                  type="text"
                  value={config.scheduleNote}
                  onChange={(e) =>
                    setConfig({ ...config, scheduleNote: e.target.value })
                  }
                />
              </label>

              <label className="nlh-adm-be-toggle-row">
                <input
                  type="checkbox"
                  checked={config.allowPhotoUpload}
                  onChange={(e) =>
                    setConfig({ ...config, allowPhotoUpload: e.target.checked })
                  }
                />
                <span>Allow Customer Photo Uploads (Cloudinary)</span>
              </label>

              <label className="nlh-adm-be-field">
                <span>Max Photos Per Booking (1–15)</span>
                <input
                  type="number"
                  min={1}
                  max={15}
                  value={config.maxPhotos}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      maxPhotos: Math.max(
                        1,
                        Math.min(15, Number(e.target.value) || 10)
                      ),
                    })
                  }
                />
              </label>
            </div>

            <div className="nlh-adm-be-slots-box">
              <span className="nlh-adm-be-slots-label">
                Available Arrival Time Slots (CST)
              </span>
              <div className="nlh-adm-be-slots-chips">
                {config.arrivalWindows.map((slot, idx) => (
                  <span key={`${slot}-${idx}`} className="nlh-adm-be-slot-chip">
                    <span>{slot}</span>
                    <button
                      type="button"
                      onClick={() => removeWindow(idx)}
                      aria-label={`Remove ${slot}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="nlh-adm-be-slot-add">
                <input
                  type="text"
                  placeholder="e.g. 4:00 PM - 5:00 PM"
                  value={newWindowDraft}
                  onChange={(e) => setNewWindowDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addWindow();
                    }
                  }}
                />
                <button
                  type="button"
                  className="nlh-adm-btn-secondary"
                  onClick={addWindow}
                >
                  + Add Slot
                </button>
              </div>
            </div>

            <div className="nlh-adm-be-form-2col" style={{ marginTop: 18 }}>
              <label className="nlh-adm-be-field is-full">
                <span>Address Section Prompt</span>
                <input
                  type="text"
                  value={config.addressHelperText}
                  onChange={(e) =>
                    setConfig({ ...config, addressHelperText: e.target.value })
                  }
                />
              </label>
              <label className="nlh-adm-be-field is-full">
                <span>SMS Consent Disclosure Text</span>
                <textarea
                  rows={3}
                  value={config.smsConsentText}
                  onChange={(e) =>
                    setConfig({ ...config, smsConsentText: e.target.value })
                  }
                />
              </label>
              <label className="nlh-adm-be-field">
                <span>Terms of Service URL</span>
                <input
                  type="url"
                  value={config.termsUrl}
                  onChange={(e) =>
                    setConfig({ ...config, termsUrl: e.target.value })
                  }
                />
              </label>
              <label className="nlh-adm-be-field">
                <span>Privacy Policy URL</span>
                <input
                  type="url"
                  value={config.privacyUrl}
                  onChange={(e) =>
                    setConfig({ ...config, privacyUrl: e.target.value })
                  }
                />
              </label>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
