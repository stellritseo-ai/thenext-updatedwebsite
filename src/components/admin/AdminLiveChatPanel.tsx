"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  DEFAULT_LIVE_CHAT_SETTINGS,
  type LiveChatSettings,
} from "@/lib/live-chat-defaults";

export interface AdminChatMessage {
  id: string;
  sender: "visitor" | "admin" | "system";
  senderName: string;
  text: string;
  createdAt: string;
}

export interface AdminChatSession {
  sessionId: string;
  visitorName: string;
  visitorPhone?: string;
  visitorEmail?: string;
  pageUrl?: string;
  status: "open" | "resolved";
  unreadByAdmin: number;
  unreadByVisitor: number;
  visitorIsOnline?: boolean;
  visitorIsTyping?: boolean;
  lastMessageText: string;
  lastMessageAt: string;
  lastSender: "visitor" | "admin" | "system";
  messages: AdminChatMessage[];
  createdAt?: string;
  updatedAt?: string;
}

function formatRelTime(iso?: string): string {
  if (!iso) return "";
  try {
    const diffMs = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return new Date(iso).toLocaleDateString([], { month: "short", day: "numeric" });
  } catch {
    return "";
  }
}

function formatMsgTime(iso?: string): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

function getInitials(name: string): string {
  const parts = (name || "V").trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
}

export default function AdminLiveChatPanel({
  sessions,
  onRefresh,
  onFlash,
}: {
  sessions: AdminChatSession[];
  onRefresh: () => Promise<void>;
  onFlash: (type: "ok" | "err", text: string) => void;
}) {
  const [subTab, setSubTab] = useState<"inbox" | "settings">("inbox");
  const [settings, setSettings] = useState<LiveChatSettings>(
    DEFAULT_LIVE_CHAT_SETTINGS
  );
  const [topicsText, setTopicsText] = useState(
    DEFAULT_LIVE_CHAT_SETTINGS.quickTopics.join("\n")
  );
  const [quickRepliesText, setQuickRepliesText] = useState(
    DEFAULT_LIVE_CHAT_SETTINGS.quickReplies.join("\n")
  );
  const [savingSettings, setSavingSettings] = useState(false);

  const [selectedId, setSelectedId] = useState<string>("");
  const [filter, setFilter] = useState<"all" | "open" | "resolved">("all");
  const [search, setSearch] = useState("");
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);

  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const lastCountRef = useRef(0);
  const lastTypingPingRef = useRef(0);

  // Load dynamic live chat settings from MongoDB
  useEffect(() => {
    fetch("/api/admin/chat/config/", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (j?.ok && j.settings) {
          setSettings(j.settings);
          setTopicsText((j.settings.quickTopics || []).join("\n"));
          setQuickRepliesText((j.settings.quickReplies || []).join("\n"));
        }
      })
      .catch(() => {});
  }, []);

  const filtered = sessions.filter((s) => {
    if (filter !== "all" && s.status !== filter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const hay = `${s.visitorName} ${s.visitorEmail || ""} ${
        s.visitorPhone || ""
      } ${s.lastMessageText || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  // Auto-select first session if none selected
  useEffect(() => {
    if (!selectedId && sessions.length > 0) {
      setSelectedId(sessions[0].sessionId);
    }
  }, [sessions, selectedId]);

  const activeSession =
    sessions.find((s) => s.sessionId === selectedId) || null;

  // Mark active session as read when opened or when new visitor messages arrive
  useEffect(() => {
    if (!activeSession || activeSession.unreadByAdmin <= 0) return;
    fetch("/api/admin/chat/", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId: activeSession.sessionId,
        action: "read",
      }),
    })
      .then(() => onRefresh())
      .catch(() => {});
  }, [activeSession?.sessionId, activeSession?.unreadByAdmin, onRefresh]);

  // Smooth auto-scroll on new messages or visitor typing
  useEffect(() => {
    const count = activeSession?.messages?.length || 0;
    if (
      (count !== lastCountRef.current || activeSession?.visitorIsTyping) &&
      threadEndRef.current
    ) {
      threadEndRef.current.scrollIntoView({ behavior: "smooth" });
      lastCountRef.current = count;
    }
  }, [
    activeSession?.sessionId,
    activeSession?.messages?.length,
    activeSession?.visitorIsTyping,
  ]);

  const pingAdminTyping = (isTyping: boolean) => {
    if (!activeSession) return;
    const now = Date.now();
    if (isTyping && now - lastTypingPingRef.current < 2200) return;
    lastTypingPingRef.current = now;
    fetch("/api/admin/chat/", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId: activeSession.sessionId,
        action: "typing",
        typing: isTyping,
      }),
    }).catch(() => {});
  };

  const handleQuickToggleOnline = async () => {
    const nextOnline = !settings.isOnline;
    setSettings((prev) => ({ ...prev, isOnline: nextOnline }));
    const res = await fetch("/api/admin/chat/config/", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isOnline: nextOnline }),
    });
    if (res.ok) {
      onFlash(
        "ok",
        nextOnline
          ? "Live Chat set to Online on the website."
          : "Live Chat set to Away mode on the website."
      );
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const payload: LiveChatSettings = {
        ...settings,
        quickTopics: topicsText
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean),
        quickReplies: quickRepliesText
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean),
      };
      const res = await fetch("/api/admin/chat/config/", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (res.ok && json.ok && json.settings) {
        setSettings(json.settings);
        setTopicsText((json.settings.quickTopics || []).join("\n"));
        setQuickRepliesText((json.settings.quickReplies || []).join("\n"));
        onFlash("ok", "Live Chat settings saved to MongoDB!");
      } else {
        onFlash("err", json.message || "Could not save settings.");
      }
    } catch {
      onFlash("err", "Network error while saving settings.");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSendReply = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activeSession || !replyText.trim() || sending) return;

    const text = replyText.trim();
    setSending(true);
    setReplyText("");
    try {
      const res = await fetch("/api/admin/chat/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: activeSession.sessionId,
          text,
        }),
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        await onRefresh();
      } else {
        setReplyText(text);
        onFlash("err", json.message || "Failed to send reply.");
      }
    } catch {
      setReplyText(text);
      onFlash("err", "Network error while sending reply.");
    } finally {
      setSending(false);
    }
  };

  const handleToggleStatus = async (session: AdminChatSession) => {
    const nextStatus = session.status === "resolved" ? "open" : "resolved";
    const res = await fetch("/api/admin/chat/", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId: session.sessionId,
        action: "status",
        status: nextStatus,
      }),
    });
    if (res.ok) {
      await onRefresh();
      onFlash(
        "ok",
        nextStatus === "resolved"
          ? "Conversation marked resolved."
          : "Conversation reopened."
      );
    }
  };

  const handleDelete = async (session: AdminChatSession) => {
    const res = await fetch(
      `/api/admin/chat/?sessionId=${encodeURIComponent(session.sessionId)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      if (selectedId === session.sessionId) setSelectedId("");
      await onRefresh();
      onFlash("ok", "Chat conversation deleted.");
    }
  };

  return (
    <div className="nlh-adm-chat-wrap">
      {/* Sub-Navigation & Live Online/Away Switch */}
      <div className="nlh-adm-chat-toolbar">
        <div className="nlh-adm-chat-subtabs">
          <button
            type="button"
            className={`nlh-adm-chat-subtab${subTab === "inbox" ? " is-active" : ""}`}
            onClick={() => setSubTab("inbox")}
          >
            Live Conversations ({sessions.length})
          </button>
          <button
            type="button"
            className={`nlh-adm-chat-subtab${subTab === "settings" ? " is-active" : ""}`}
            onClick={() => setSubTab("settings")}
          >
            Chat Widget Settings
          </button>
        </div>

        <button
          type="button"
          onClick={handleQuickToggleOnline}
          className={`nlh-adm-chat-presence-btn${
            settings.isOnline ? " is-online" : " is-away"
          }`}
        >
          <span className="nlh-adm-chat-presence-dot" aria-hidden="true" />
          <span>
            {settings.isOnline ? "Status: Online" : "Status: Away"} — Click to Toggle
          </span>
        </button>
      </div>

      {subTab === "settings" ? (
        <form onSubmit={handleSaveSettings} className="nlh-adm-card nlh-adm-chat-settings-form">
          <div className="nlh-adm-chat-settings-head">
            <div>
              <h2>Live Chat Widget Settings (MongoDB)</h2>
              <p className="nlh-adm-subcell">
                Changes save directly to MongoDB Atlas and update the floating website chat widget automatically.
              </p>
            </div>
            <button
              type="submit"
              disabled={savingSettings}
              className="nlh-adm-btn-primary"
            >
              {savingSettings ? "Saving..." : "Save Chat Settings"}
            </button>
          </div>

          <div className="nlh-adm-chat-toggles">
            <label className="nlh-adm-chat-check">
              <input
                type="checkbox"
                checked={settings.enabled}
                onChange={(e) =>
                  setSettings({ ...settings, enabled: e.target.checked })
                }
              />
              <span>Show Floating Live Chat Widget on Website</span>
            </label>
            <label className="nlh-adm-chat-check">
              <input
                type="checkbox"
                checked={settings.isOnline}
                onChange={(e) =>
                  setSettings({ ...settings, isOnline: e.target.checked })
                }
              />
              <span>Live Support Online (unchecked = Away / Leave a Message mode)</span>
            </label>
          </div>

          <div className="nlh-adm-grid-2">
            <label className="nlh-adm-field">
              <span>Chat Header Title</span>
              <input
                value={settings.headerTitle}
                onChange={(e) =>
                  setSettings({ ...settings, headerTitle: e.target.value })
                }
              />
            </label>
            <label className="nlh-adm-field">
              <span>Floating Launcher Pill Label</span>
              <input
                value={settings.launcherLabel}
                onChange={(e) =>
                  setSettings({ ...settings, launcherLabel: e.target.value })
                }
              />
            </label>
            <label className="nlh-adm-field">
              <span>Agent / Team Reply Name</span>
              <input
                value={settings.agentDisplayName}
                onChange={(e) =>
                  setSettings({ ...settings, agentDisplayName: e.target.value })
                }
              />
            </label>
            <label className="nlh-adm-field">
              <span>Floating Button Logo URL (Cloudinary)</span>
              <input
                value={settings.logoUrl}
                onChange={(e) =>
                  setSettings({ ...settings, logoUrl: e.target.value })
                }
              />
            </label>
            <label className="nlh-adm-field">
              <span>Online Status Subtitle</span>
              <input
                value={settings.onlineStatusText}
                onChange={(e) =>
                  setSettings({ ...settings, onlineStatusText: e.target.value })
                }
              />
            </label>
            <label className="nlh-adm-field">
              <span>Away Status Subtitle</span>
              <input
                value={settings.offlineStatusText}
                onChange={(e) =>
                  setSettings({ ...settings, offlineStatusText: e.target.value })
                }
              />
            </label>
            <label className="nlh-adm-field">
              <span>Welcome Eyebrow Tag</span>
              <input
                value={settings.welcomeTag}
                onChange={(e) =>
                  setSettings({ ...settings, welcomeTag: e.target.value })
                }
              />
            </label>
            <label className="nlh-adm-field">
              <span>Welcome Heading</span>
              <input
                value={settings.welcomeHeading}
                onChange={(e) =>
                  setSettings({ ...settings, welcomeHeading: e.target.value })
                }
              />
            </label>
            <label className="nlh-adm-field nlh-adm-span-2">
              <span>Welcome Description</span>
              <textarea
                rows={2}
                value={settings.welcomeSubtext}
                onChange={(e) =>
                  setSettings({ ...settings, welcomeSubtext: e.target.value })
                }
              />
            </label>
            <label className="nlh-adm-field nlh-adm-span-2">
              <span>Auto-Reply When Online (use {"{name}"} for visitor name)</span>
              <textarea
                rows={2}
                value={settings.autoReplyMessage}
                onChange={(e) =>
                  setSettings({ ...settings, autoReplyMessage: e.target.value })
                }
              />
            </label>
            <label className="nlh-adm-field nlh-adm-span-2">
              <span>Auto-Reply When Away (use {"{name}"} for visitor name)</span>
              <textarea
                rows={2}
                value={settings.offlineAutoReplyMessage}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    offlineAutoReplyMessage: e.target.value,
                  })
                }
              />
            </label>
            <label className="nlh-adm-field">
              <span>Visitor Quick-Start Topics (1 per line)</span>
              <textarea
                rows={4}
                value={topicsText}
                onChange={(e) => setTopicsText(e.target.value)}
              />
            </label>
            <label className="nlh-adm-field">
              <span>Admin Saved Quick Replies (1 per line)</span>
              <textarea
                rows={4}
                value={quickRepliesText}
                onChange={(e) => setQuickRepliesText(e.target.value)}
              />
            </label>
            <label className="nlh-adm-field">
              <span>Quick-Call Phone Display</span>
              <input
                value={settings.phoneDisplay}
                onChange={(e) =>
                  setSettings({ ...settings, phoneDisplay: e.target.value })
                }
              />
            </label>
            <label className="nlh-adm-field">
              <span>Booking URL</span>
              <input
                value={settings.bookingUrl}
                onChange={(e) =>
                  setSettings({ ...settings, bookingUrl: e.target.value })
                }
              />
            </label>
          </div>
        </form>
      ) : (
        <div className="nlh-adm-chat-shell">
          {/* Left Pane: Visitor Conversations List */}
          <aside className="nlh-adm-chat-list-pane">
            <div className="nlh-adm-chat-list-head">
              <div className="nlh-adm-chat-live-pill">
                <span className="nlh-adm-chat-live-dot" aria-hidden="true" />
                <span>MongoDB Live Sync Active</span>
              </div>
              <input
                type="search"
                className="nlh-adm-chat-search"
                placeholder="Search visitor or message..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <div className="nlh-adm-chat-filters">
                {(["all", "open", "resolved"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilter(f)}
                    className={`nlh-adm-chat-filter-btn${
                      filter === f ? " is-active" : ""
                    }`}
                  >
                    {f === "all"
                      ? `All (${sessions.length})`
                      : f === "open"
                      ? `Open (${sessions.filter((s) => s.status !== "resolved").length})`
                      : `Resolved (${sessions.filter((s) => s.status === "resolved").length})`}
                  </button>
                ))}
              </div>
            </div>

            <div className="nlh-adm-chat-items">
              {filtered.length === 0 ? (
                <div className="nlh-adm-chat-empty-list">
                  <strong>No conversations yet</strong>
                  <p>
                    When a visitor messages you through the floating logo chat
                    button on the website, it appears here instantly.
                  </p>
                </div>
              ) : (
                filtered.map((s) => {
                  const isSelected = s.sessionId === activeSession?.sessionId;
                  return (
                    <button
                      key={s.sessionId}
                      type="button"
                      onClick={() => setSelectedId(s.sessionId)}
                      className={`nlh-adm-chat-item${
                        isSelected ? " is-active" : ""
                      }${s.unreadByAdmin > 0 ? " has-unread" : ""}`}
                    >
                      <div className="nlh-adm-chat-avatar-wrap">
                        <div className="nlh-adm-chat-avatar">
                          {getInitials(s.visitorName)}
                        </div>
                        {s.visitorIsOnline && (
                          <span
                            className="nlh-adm-chat-online-dot"
                            title="Visitor active on website"
                          />
                        )}
                      </div>
                      <div className="nlh-adm-chat-item-body">
                        <div className="nlh-adm-chat-item-top">
                          <strong>{s.visitorName}</strong>
                          <time>{formatRelTime(s.lastMessageAt)}</time>
                        </div>
                        <p className="nlh-adm-chat-preview">
                          {s.visitorIsTyping
                            ? "Typing..."
                            : `${s.lastSender === "admin" ? "You: " : ""}${
                                s.lastMessageText || "Started a chat"
                              }`}
                        </p>
                        <div className="nlh-adm-chat-item-meta">
                          <span
                            className={`nlh-adm-chat-status-tag is-${s.status}`}
                          >
                            {s.status}
                          </span>
                          {s.unreadByAdmin > 0 && (
                            <span className="nlh-adm-chat-unread-pill">
                              {s.unreadByAdmin} new
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* Right Pane: Live Conversation Thread & Reply Composer */}
          <section className="nlh-adm-chat-thread-pane">
            {!activeSession ? (
              <div className="nlh-adm-chat-placeholder">
                <div
                  className="nlh-adm-chat-placeholder-icon"
                  aria-hidden="true"
                >
                  💬
                </div>
                <h3>Live Visitor Chat Console</h3>
                <p>
                  Select a visitor conversation from the left to read messages
                  and reply directly to their live website chat window in real
                  time.
                </p>
              </div>
            ) : (
              <>
                <header className="nlh-adm-chat-thread-head">
                  <div className="nlh-adm-chat-visitor-info">
                    <div className="nlh-adm-chat-avatar-wrap">
                      <div className="nlh-adm-chat-avatar is-lg">
                        {getInitials(activeSession.visitorName)}
                      </div>
                      {activeSession.visitorIsOnline && (
                        <span
                          className="nlh-adm-chat-online-dot"
                          title="Visitor active on website"
                        />
                      )}
                    </div>
                    <div>
                      <div className="nlh-adm-chat-visitor-name-row">
                        <h3>{activeSession.visitorName}</h3>
                        {activeSession.visitorIsOnline && (
                          <span className="nlh-adm-chat-active-tag">
                            Active now
                          </span>
                        )}
                      </div>
                      <div className="nlh-adm-chat-visitor-meta">
                        {activeSession.visitorPhone && (
                          <a href={`tel:${activeSession.visitorPhone}`}>
                            📞 {activeSession.visitorPhone}
                          </a>
                        )}
                        {activeSession.visitorEmail && (
                          <a href={`mailto:${activeSession.visitorEmail}`}>
                            ✉ {activeSession.visitorEmail}
                          </a>
                        )}
                        <span>Page: {activeSession.pageUrl || "/"}</span>
                      </div>
                    </div>
                  </div>

                  <div className="nlh-adm-chat-thread-actions">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(activeSession)}
                      className="nlh-adm-btn-secondary"
                    >
                      {activeSession.status === "resolved"
                        ? "Reopen Chat"
                        : "Mark Resolved"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(activeSession)}
                      className="nlh-adm-btn-danger"
                    >
                      Delete
                    </button>
                  </div>
                </header>

                <div className="nlh-adm-chat-messages">
                  {activeSession.messages.map((m) => {
                    if (m.sender === "system") {
                      return (
                        <div key={m.id} className="nlh-adm-chat-sys">
                          <span>{m.text}</span>
                          <time>{formatMsgTime(m.createdAt)}</time>
                        </div>
                      );
                    }
                    const isAdmin = m.sender === "admin";
                    return (
                      <div
                        key={m.id}
                        className={`nlh-adm-chat-msg ${
                          isAdmin ? "is-admin" : "is-visitor"
                        }`}
                      >
                        <span className="nlh-adm-chat-msg-author">
                          {isAdmin
                            ? m.senderName || settings.agentDisplayName
                            : activeSession.visitorName}
                        </span>
                        <div className="nlh-adm-chat-msg-bubble">{m.text}</div>
                        <time className="nlh-adm-chat-msg-time">
                          {formatMsgTime(m.createdAt)}
                        </time>
                      </div>
                    );
                  })}

                  {activeSession.visitorIsTyping && (
                    <div className="nlh-adm-chat-typing-note">
                      {activeSession.visitorName} is typing...
                    </div>
                  )}

                  <div ref={threadEndRef} />
                </div>

                {/* Dynamic Quick Reply Presets from MongoDB */}
                <div className="nlh-adm-chat-quick-bar">
                  {settings.quickReplies.map((qr, i) => (
                    <button
                      key={i}
                      type="button"
                      className="nlh-adm-chat-quick-chip"
                      onClick={() => setReplyText(qr)}
                    >
                      {qr.length > 48 ? `${qr.slice(0, 48)}…` : qr}
                    </button>
                  ))}
                </div>

                {/* Reply Composer */}
                <form
                  onSubmit={handleSendReply}
                  className="nlh-adm-chat-composer"
                >
                  <textarea
                    rows={2}
                    value={replyText}
                    onChange={(e) => {
                      setReplyText(e.target.value);
                      pingAdminTyping(e.target.value.trim().length > 0);
                    }}
                    onBlur={() => pingAdminTyping(false)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendReply();
                      }
                    }}
                    placeholder={`Reply to ${activeSession.visitorName}... (Press Enter to send)`}
                    disabled={sending}
                  />
                  <button
                    type="submit"
                    className="nlh-adm-btn-primary"
                    disabled={sending || !replyText.trim()}
                  >
                    {sending ? "Sending..." : "Send Reply →"}
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
