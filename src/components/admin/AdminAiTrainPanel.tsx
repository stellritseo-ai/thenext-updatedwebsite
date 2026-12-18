"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  AI_PROVIDER_MODELS,
  DEFAULT_AI_CHAT_SETTINGS,
  type AiChatSettings,
  type AiProviderType,
  type AiTrainingDocItem,
} from "@/lib/ai-chat-defaults";

interface TestChatMsg {
  id: string;
  sender: "visitor" | "admin";
  text: string;
  meta?: string;
}

function formatBytes(bytes: number): string {
  if (!bytes) return "0 KB";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function AdminAiTrainPanel({
  onFlash,
  onDocCountChange,
}: {
  onFlash: (type: "ok" | "err", text: string) => void;
  onDocCountChange?: (count: number) => void;
}) {
  const [settings, setSettings] = useState<AiChatSettings>(
    DEFAULT_AI_CHAT_SETTINGS
  );
  const [docs, setDocs] = useState<AiTrainingDocItem[]>([]);
  const [websiteStats, setWebsiteStats] = useState({
    servicesCount: 136,
    categoriesCount: 13,
    faqsCount: 6,
  });
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);

  // API key draft (only sent when admin types a new key)
  const [apiKeyDraft, setApiKeyDraft] = useState("");
  const [showKey, setShowKey] = useState(false);

  // File upload state
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadingFile, setUploadingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Quick note state
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  // Expanded preview doc id
  const [expandedDocId, setExpandedDocId] = useState<string | null>(null);

  // Live AI Test Playground
  const [testMessages, setTestMessages] = useState<TestChatMsg[]>([
    {
      id: "welcome",
      sender: "admin",
      text: "Hi! Ask me anything like a website visitor — e.g., \"How much to mount a TV?\", \"What are your hours?\", or any question from your uploaded PDF/DOCX files.",
    },
  ]);
  const [testInput, setTestInput] = useState("");
  const [testing, setTesting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/ai-train/", { cache: "no-store" });
      if (!res.ok) return;
      const j = await res.json();
      if (j?.ok) {
        if (j.settings) setSettings(j.settings);
        if (Array.isArray(j.docs)) {
          setDocs(j.docs);
          onDocCountChange?.(j.docs.length);
        }
        if (j.websiteStats) setWebsiteStats(j.websiteStats);
      }
    } catch {
      // ignore transient error
    } finally {
      setLoading(false);
    }
  }, [onDocCountChange]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activeEngineLabel = (() => {
    if (settings.provider === "builtin") return "Built-In Free AI";
    if (settings.provider === "gemini" && (settings.hasApiKey || settings.envProviderDetected === "gemini"))
      return `Gemini (${settings.model})`;
    if (settings.provider === "groq" && (settings.hasApiKey || settings.envProviderDetected === "groq"))
      return `Groq (${settings.model})`;
    if (settings.provider === "openai" && (settings.hasApiKey || settings.envProviderDetected === "openai"))
      return `OpenAI (${settings.model})`;
    if (settings.hasApiKey) return `Custom API (${settings.model})`;
    if (settings.envProviderDetected) return `${settings.envProviderDetected.toUpperCase()} (Env Key)`;
    return "Built-In Free AI";
  })();

  const totalChars = docs
    .filter((d) => d.enabled)
    .reduce((sum, d) => sum + (d.charCount || 0), 0);

  const handleUploadFile = async (file: File | null) => {
    if (!file) return;
    setUploadingFile(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      if (uploadTitle.trim()) fd.append("title", uploadTitle.trim());
      const res = await fetch("/api/admin/ai-train/", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (res.ok && json.ok && json.item) {
        setDocs((prev) => {
          const next = [json.item, ...prev];
          onDocCountChange?.(next.length);
          return next;
        });
        setUploadTitle("");
        if (fileInputRef.current) fileInputRef.current.value = "";
        onFlash("ok", json.message || "Training file uploaded & indexed!");
      } else {
        onFlash("err", json.message || "Could not process training file.");
      }
    } catch {
      onFlash("err", "Network error while uploading training file.");
    } finally {
      setUploadingFile(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || noteContent.trim().length < 10) {
      onFlash("err", "Enter a title and at least 10 characters of knowledge.");
      return;
    }
    setSavingNote(true);
    try {
      const res = await fetch("/api/admin/ai-train/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "note",
          title: noteTitle.trim(),
          content: noteContent.trim(),
        }),
      });
      const json = await res.json();
      if (res.ok && json.ok && json.item) {
        setDocs((prev) => {
          const next = [json.item, ...prev];
          onDocCountChange?.(next.length);
          return next;
        });
        setNoteTitle("");
        setNoteContent("");
        onFlash("ok", json.message || "Knowledge note added!");
      } else {
        onFlash("err", json.message || "Could not save knowledge note.");
      }
    } finally {
      setSavingNote(false);
    }
  };

  const handleToggleDoc = async (doc: AiTrainingDocItem) => {
    const nextEnabled = !doc.enabled;
    const res = await fetch("/api/admin/ai-train/", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: doc._id, enabled: nextEnabled }),
    });
    if (res.ok) {
      setDocs((prev) =>
        prev.map((d) => (d._id === doc._id ? { ...d, enabled: nextEnabled } : d))
      );
      onFlash("ok", nextEnabled ? `"${doc.title}" enabled for AI.` : `"${doc.title}" paused.`);
    }
  };

  const handleDeleteDoc = async (doc: AiTrainingDocItem) => {
    if (!window.confirm(`Remove "${doc.title}" from AI training knowledge?`)) return;
    const res = await fetch(`/api/admin/ai-train/?id=${encodeURIComponent(doc._id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setDocs((prev) => {
        const next = prev.filter((d) => d._id !== doc._id);
        onDocCountChange?.(next.length);
        return next;
      });
      onFlash("ok", `Removed "${doc.title}" from AI training.`);
    }
  };

  const handleSaveSettings = async (
    override?: Partial<AiChatSettings> & { clearApiKey?: boolean }
  ) => {
    setSavingSettings(true);
    try {
      const payload = {
        action: "settings",
        enabled: override?.enabled ?? settings.enabled,
        pauseWhenAdminReplies:
          override?.pauseWhenAdminReplies ?? settings.pauseWhenAdminReplies,
        assistantName: override?.assistantName ?? settings.assistantName,
        provider: override?.provider ?? settings.provider,
        model: override?.model ?? settings.model,
        includeWebsiteData:
          override?.includeWebsiteData ?? settings.includeWebsiteData,
        toneInstructions: override?.toneInstructions ?? settings.toneInstructions,
        customInstructions:
          override?.customInstructions ?? settings.customInstructions,
        ...(apiKeyDraft.trim() ? { apiKey: apiKeyDraft.trim() } : {}),
        ...(override?.clearApiKey ? { clearApiKey: true } : {}),
      };

      const res = await fetch("/api/admin/ai-train/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (res.ok && json.ok && json.settings) {
        setSettings(json.settings);
        setApiKeyDraft("");
        onFlash("ok", json.message || "AI Live Chat settings saved!");
      } else {
        onFlash("err", json.message || "Failed to save AI settings.");
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSendTest = async (e: React.FormEvent, preset?: string) => {
    e.preventDefault();
    const q = (preset ?? testInput).trim();
    if (!q || testing) return;

    const userMsg: TestChatMsg = {
      id: `u_${Date.now()}`,
      sender: "visitor",
      text: q,
    };
    const nextHistory = [...testMessages, userMsg];
    setTestMessages(nextHistory);
    setTestInput("");
    setTesting(true);

    try {
      const res = await fetch("/api/admin/ai-train/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "test",
          message: q,
          history: nextHistory
            .filter((m) => m.id !== "welcome")
            .slice(-6)
            .map((m) => ({ sender: m.sender, text: m.text })),
        }),
      });
      const json = await res.json();
      if (res.ok && json.ok && json.reply) {
        const providerTag =
          json.providerUsed === "builtin"
            ? "Built-In Free AI"
            : `${String(json.providerUsed).toUpperCase()} · ${json.modelUsed}`;
        const srcTag =
          Array.isArray(json.sourcesUsed) && json.sourcesUsed.length > 0
            ? ` • Sources: ${json.sourcesUsed.join(", ")}`
            : "";
        setTestMessages((prev) => [
          ...prev,
          {
            id: `a_${Date.now()}`,
            sender: "admin",
            text: json.reply,
            meta: `${providerTag}${srcTag}`,
          },
        ]);
      } else {
        onFlash("err", json.message || "AI test failed.");
      }
    } catch {
      onFlash("err", "Network error testing AI.");
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return (
      <div className="nlh-adm-card">
        <p className="nlh-adm-muted">Loading AI Training Studio from MongoDB…</p>
      </div>
    );
  }

  return (
    <div className="nlh-adm-ai-wrap">
      {/* Executive AI Status & Master Toggle Strip */}
      <section className="nlh-adm-ai-hero">
        <div className="nlh-adm-ai-hero-left">
          <div className="nlh-adm-ai-badge">
            <span className="nlh-adm-ai-pulse" aria-hidden="true" />
            <span>AI Live Chat Brain · Connected to MongoDB</span>
          </div>
          <h2>Train Your Website AI Assistant</h2>
          <p>
            Upload <strong>PDF</strong>, <strong>Word (.docx / .doc)</strong>, or{" "}
            <strong>Text</strong> files — your AI reads them together with all{" "}
            <strong>{websiteStats.servicesCount} live flat-rate services</strong>{" "}
            and answers visitors like a friendly human team member 24/7.
          </p>
        </div>

        <div className="nlh-adm-ai-hero-right">
          <button
            type="button"
            className={`nlh-adm-ai-master-btn${settings.enabled ? " is-on" : " is-off"}`}
            disabled={savingSettings}
            onClick={() => handleSaveSettings({ enabled: !settings.enabled })}
          >
            <span className="nlh-adm-ai-master-dot" aria-hidden="true" />
            <span>{settings.enabled ? "AI Auto-Reply: ON" : "AI Auto-Reply: PAUSED"}</span>
          </button>
        </div>
      </section>

      {/* 4 KPI Cards */}
      <div className="nlh-adm-ai-kpis">
        <div className="nlh-adm-ai-kpi is-highlight">
          <span>Active AI Engine</span>
          <strong>{activeEngineLabel}</strong>
          <small>
            {settings.hasApiKey || settings.envProviderDetected
              ? "External LLM + Built-in fallback"
              : "100% Free — Add Gemini/Groq key anytime"}
          </small>
        </div>
        <div className="nlh-adm-ai-kpi">
          <span>Uploaded Training Files</span>
          <strong>{docs.length}</strong>
          <small>{docs.filter((d) => d.enabled).length} active in live chat</small>
        </div>
        <div className="nlh-adm-ai-kpi">
          <span>Indexed File Knowledge</span>
          <strong>{totalChars.toLocaleString()} chars</strong>
          <small>Stored persistently in MongoDB</small>
        </div>
        <div className="nlh-adm-ai-kpi">
          <span>Live Website Sync</span>
          <strong>{websiteStats.servicesCount} Services</strong>
          <small>
            {settings.includeWebsiteData
              ? `Auto-reading ${websiteStats.categoriesCount} categories & ${websiteStats.faqsCount} FAQs`
              : "Website catalog sync paused"}
          </small>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="nlh-adm-ai-grid">
        {/* LEFT COLUMN: Upload PDF/DOCX + Knowledge Library + Quick Note */}
        <div className="nlh-adm-ai-col">
          {/* Card 1: PDF / DOCX / DOC / TXT Upload */}
          <div className="nlh-adm-card nlh-adm-ai-card">
            <div className="nlh-adm-ai-card-head">
              <div>
                <h3>Upload PDF, Word (DOCX/DOC) or Text File</h3>
                <p className="nlh-adm-muted" style={{ margin: 0 }}>
                  Price sheets, service guides, scripts, or policies — text is
                  extracted instantly and archived on Cloudinary.
                </p>
              </div>
              <span className="nlh-adm-ai-fmt-pill">PDF · DOCX · DOC · TXT</span>
            </div>

            <div className="nlh-adm-ai-upload-stack">
              <label className="nlh-adm-field">
                <span>Document Title (Optional — auto-uses filename if blank)</span>
                <input
                  type="text"
                  placeholder="e.g. 2026 Price Book & Policies Guide"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                />
              </label>

              <label className={`nlh-adm-ai-dropzone${uploadingFile ? " is-busy" : ""}`}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.doc,.txt,.md,.csv,.json,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword,text/plain"
                  disabled={uploadingFile}
                  onChange={(e) => handleUploadFile(e.target.files?.[0] || null)}
                />
                <span className="nlh-adm-ai-drop-ico" aria-hidden="true">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                </span>
                <strong>
                  {uploadingFile
                    ? "Extracting text & training AI in MongoDB..."
                    : "Click to Choose PDF, DOCX, DOC, or TXT File"}
                </strong>
                <span>Max 15 MB · Selectable-text PDFs & Word docs work best</span>
              </label>
            </div>
          </div>

          {/* Card 2: Trained Documents Library */}
          <div className="nlh-adm-card nlh-adm-ai-card">
            <div className="nlh-adm-ai-card-head">
              <div>
                <h3>Trained Knowledge Files ({docs.length})</h3>
                <p className="nlh-adm-muted" style={{ margin: 0 }}>
                  Everything enabled below is actively read by your Live Chat AI.
                </p>
              </div>
            </div>

            {docs.length === 0 ? (
              <div className="nlh-adm-ai-empty">
                <strong>No files uploaded yet</strong>
                <p>
                  Your AI already knows all {websiteStats.servicesCount} website
                  services, prices, FAQs, hours, and your 30-mile Bradley area.
                  Upload a PDF or Word doc above to teach it custom scripts,
                  promos, or extra policies!
                </p>
              </div>
            ) : (
              <div className="nlh-adm-ai-doc-list">
                {docs.map((doc) => {
                  const isOpen = expandedDocId === doc._id;
                  return (
                    <div
                      key={doc._id}
                      className={`nlh-adm-ai-doc-row${doc.enabled ? "" : " is-paused"}`}
                    >
                      <div className="nlh-adm-ai-doc-top">
                        <span className={`nlh-adm-ai-type-badge is-${doc.sourceType}`}>
                          {doc.sourceType.toUpperCase()}
                        </span>
                        <div className="nlh-adm-ai-doc-info">
                          <strong>{doc.title}</strong>
                          <span>
                            {doc.charCount.toLocaleString()} chars · {doc.chunkCount} chunks ·{" "}
                            {formatBytes(doc.sizeBytes)}
                          </span>
                        </div>
                        <div className="nlh-adm-ai-doc-actions">
                          <button
                            type="button"
                            className="nlh-adm-btn-mini"
                            onClick={() =>
                              setExpandedDocId(isOpen ? null : doc._id)
                            }
                          >
                            {isOpen ? "Hide" : "Preview"}
                          </button>
                          <button
                            type="button"
                            className="nlh-adm-btn-mini"
                            onClick={() => handleToggleDoc(doc)}
                          >
                            {doc.enabled ? "Pause" : "Enable"}
                          </button>
                          {doc.cloudinaryUrl && (
                            <a
                              href={doc.cloudinaryUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="nlh-adm-btn-mini"
                            >
                              File ↗
                            </a>
                          )}
                          <button
                            type="button"
                            className="nlh-adm-btn-danger"
                            onClick={() => handleDeleteDoc(doc)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      {isOpen && (
                        <pre className="nlh-adm-ai-doc-preview">
                          {doc.previewText}
                          {doc.charCount > doc.previewText.length ? "\n…" : ""}
                        </pre>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Card 3: Quick Manual Knowledge Note */}
          <form onSubmit={handleAddNote} className="nlh-adm-card nlh-adm-ai-card">
            <h3>Add Quick Training Note / Special Promo</h3>
            <p className="nlh-adm-muted" style={{ marginTop: -4, marginBottom: 12 }}>
              Paste seasonal coupon codes, warranty rules, or custom Q&amp;As
              without creating a file.
            </p>
            <div className="nlh-adm-ai-upload-stack">
              <label className="nlh-adm-field">
                <span>Topic / Title</span>
                <input
                  type="text"
                  placeholder="e.g. Spring 10% Senior & Veteran Promo"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                />
              </label>
              <label className="nlh-adm-field">
                <span>Knowledge Content</span>
                <textarea
                  rows={3}
                  placeholder="Enter exact details the AI should tell customers..."
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                />
              </label>
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button
                  type="submit"
                  className="nlh-adm-btn-secondary"
                  disabled={savingNote}
                >
                  {savingNote ? "Saving..." : "+ Add to AI Memory"}
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* RIGHT COLUMN: Live Test Simulator + AI Engine / Free API Settings */}
        <div className="nlh-adm-ai-col">
          {/* Card 4: Live Test Your AI Chat Simulator */}
          <div className="nlh-adm-card nlh-adm-ai-card nlh-adm-ai-test-card">
            <div className="nlh-adm-ai-card-head">
              <div>
                <h3>Test Your AI Live</h3>
                <p className="nlh-adm-muted" style={{ margin: 0 }}>
                  Chat like a customer to verify answers from your website &amp;
                  uploaded files.
                </p>
              </div>
              <button
                type="button"
                className="nlh-adm-btn-mini"
                onClick={() =>
                  setTestMessages([
                    {
                      id: "welcome",
                      sender: "admin",
                      text: "Chat reset! Ask any service, pricing, or uploaded document question.",
                    },
                  ])
                }
              >
                Clear
              </button>
            </div>

            <div className="nlh-adm-ai-test-chips">
              {[
                "How much to mount a TV?",
                "What are your hours & service area?",
                "Where do I put a lockbox or coupon code?",
              ].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  className="nlh-adm-ai-chip"
                  disabled={testing}
                  onClick={(e) => handleSendTest(e, sample)}
                >
                  {sample}
                </button>
              ))}
            </div>

            <div className="nlh-adm-ai-test-feed">
              {testMessages.map((m) => (
                <div
                  key={m.id}
                  className={`nlh-adm-ai-bubble is-${m.sender}`}
                >
                  <div className="nlh-adm-ai-bubble-text">{m.text}</div>
                  {m.meta && <span className="nlh-adm-ai-bubble-meta">{m.meta}</span>}
                </div>
              ))}
              {testing && (
                <div className="nlh-adm-ai-bubble is-admin">
                  <div className="nlh-adm-ai-bubble-text">Thinking…</div>
                </div>
              )}
            </div>

            <form onSubmit={handleSendTest} className="nlh-adm-ai-test-form">
              <input
                type="text"
                placeholder="Ask a test question (e.g. ceiling fan price)..."
                value={testInput}
                onChange={(e) => setTestInput(e.target.value)}
                disabled={testing}
              />
              <button
                type="submit"
                className="nlh-adm-btn-primary"
                disabled={testing || !testInput.trim()}
              >
                Send
              </button>
            </form>
          </div>

          {/* Card 5: AI Engine, Free API Key & Behavior Controls */}
          <div className="nlh-adm-card nlh-adm-ai-card">
            <h3>AI Engine &amp; Free API Settings</h3>
            <div className="nlh-adm-ai-free-banner">
              <strong>Free AI Options:</strong>
              <ul>
                <li>
                  <strong>Built-In Smart AI (Active Now — $0):</strong> Works
                  immediately with zero API key using your uploaded PDFs/DOCX +
                  live catalog.
                </li>
                <li>
                  <strong>Google Gemini Free Tier (Recommended for most human chat):</strong>{" "}
                  Get a free key at{" "}
                  <a
                    href="https://aistudio.google.com/apikey"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    aistudio.google.com/apikey ↗
                  </a>
                </li>
                <li>
                  <strong>Groq Llama 3.3 Free Tier (Ultra-fast):</strong> Get a
                  free key at{" "}
                  <a
                    href="https://console.groq.com/keys"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    console.groq.com/keys ↗
                  </a>
                </li>
              </ul>
            </div>

            <div className="nlh-adm-ai-form-grid">
              <label className="nlh-adm-field">
                <span>AI Assistant Display Name</span>
                <input
                  type="text"
                  value={settings.assistantName}
                  onChange={(e) =>
                    setSettings({ ...settings, assistantName: e.target.value })
                  }
                />
              </label>

              <label className="nlh-adm-field">
                <span>AI Provider</span>
                <select
                  value={settings.provider}
                  onChange={(e) => {
                    const nextProv = e.target.value as AiProviderType;
                    const nextModel =
                      nextProv === "gemini" ||
                      nextProv === "groq" ||
                      nextProv === "openai"
                        ? AI_PROVIDER_MODELS[nextProv].defaultModel
                        : settings.model;
                    setSettings({
                      ...settings,
                      provider: nextProv,
                      model: nextModel,
                    });
                  }}
                >
                  <option value="auto">Auto (Use API Key if set, else Free Built-In)</option>
                  <option value="gemini">Google Gemini (Free Tier)</option>
                  <option value="groq">Groq Llama 3.3 (Free Tier)</option>
                  <option value="openai">OpenAI GPT</option>
                  <option value="builtin">Built-In Local Smart AI Only ($0)</option>
                </select>
              </label>

              {(settings.provider === "gemini" ||
                settings.provider === "groq" ||
                settings.provider === "openai" ||
                settings.provider === "auto") && (
                <>
                  <label className="nlh-adm-field">
                    <span>Model</span>
                    <input
                      type="text"
                      value={settings.model}
                      onChange={(e) =>
                        setSettings({ ...settings, model: e.target.value })
                      }
                      placeholder="gemini-3.5-flash-lite or llama-3.3-70b-versatile"
                    />
                  </label>

                  <label className="nlh-adm-field">
                    <span>
                      API Key{" "}
                      {settings.hasApiKey
                        ? `(Saved: ${settings.apiKeyMasked})`
                        : "(Optional — paste Gemini or Groq key)"}
                    </span>
                    <div className="nlh-adm-ai-key-row">
                      <input
                        type={showKey ? "text" : "password"}
                        value={apiKeyDraft}
                        onChange={(e) => setApiKeyDraft(e.target.value)}
                        placeholder={
                          settings.hasApiKey
                            ? "Enter new key to replace saved key"
                            : "Paste free Gemini or Groq API key..."
                        }
                        autoComplete="off"
                      />
                      <button
                        type="button"
                        className="nlh-adm-btn-mini"
                        onClick={() => setShowKey((v) => !v)}
                      >
                        {showKey ? "Hide" : "Show"}
                      </button>
                    </div>
                  </label>
                </>
              )}
            </div>

            <div className="nlh-adm-ai-toggles">
              <label className="nlh-adm-be-toggle-row">
                <input
                  type="checkbox"
                  checked={settings.includeWebsiteData}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      includeWebsiteData: e.target.checked,
                    })
                  }
                />
                <span>
                  Auto-Sync Live Website Data (all {websiteStats.servicesCount}{" "}
                  services, prices, FAQs, hours &amp; 30-mile area)
                </span>
              </label>

              <label className="nlh-adm-be-toggle-row">
                <input
                  type="checkbox"
                  checked={settings.pauseWhenAdminReplies}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      pauseWhenAdminReplies: e.target.checked,
                    })
                  }
                />
                <span>
                  Human Handover: Pause AI in a chat once a live team member
                  replies
                </span>
              </label>
            </div>

            <div className="nlh-adm-ai-upload-stack" style={{ marginTop: 14 }}>
              <label className="nlh-adm-field">
                <span>AI Personality &amp; Human Conversation Style</span>
                <textarea
                  rows={3}
                  value={settings.toneInstructions}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      toneInstructions: e.target.value,
                    })
                  }
                />
              </label>

              <label className="nlh-adm-field">
                <span>Extra Custom Rules / Instructions (Optional)</span>
                <textarea
                  rows={2}
                  placeholder="e.g. Always mention our 10% multi-task discount or specific seasonal specials..."
                  value={settings.customInstructions}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      customInstructions: e.target.value,
                    })
                  }
                />
              </label>
            </div>

            <div className="nlh-adm-ai-save-foot">
              {settings.hasApiKey && (
                <button
                  type="button"
                  className="nlh-adm-btn-danger"
                  disabled={savingSettings}
                  onClick={() => handleSaveSettings({ clearApiKey: true })}
                >
                  Remove Saved API Key
                </button>
              )}
              <button
                type="button"
                className="nlh-adm-btn-primary"
                disabled={savingSettings}
                onClick={() => handleSaveSettings()}
              >
                {savingSettings ? "Saving..." : "Save AI Settings"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
