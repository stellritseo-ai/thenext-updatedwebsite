"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  DEFAULT_LIVE_CHAT_SETTINGS,
  type LiveChatSettings,
} from "@/lib/live-chat-defaults";
import BookOnlineTrigger from "@/components/BookOnlineTrigger";

const STORAGE_KEY = "nlh_live_chat_session_id";

interface ChatMsg {
  id: string;
  sender: "visitor" | "admin" | "system";
  senderName: string;
  text: string;
  createdAt: string;
}

interface ChatSession {
  sessionId: string;
  visitorName: string;
  visitorPhone?: string;
  visitorEmail?: string;
  status: "open" | "resolved";
  unreadByVisitor: number;
  adminIsTyping?: boolean;
  messages: ChatMsg[];
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export default function LiveChatWidget() {
  const pathname = usePathname() || "/";
  const [config, setConfig] = useState<Omit<LiveChatSettings, "quickReplies">>(
    DEFAULT_LIVE_CHAT_SETTINGS
  );
  const [open, setOpen] = useState(false);
  const [sessionId, setSessionId] = useState<string>("");
  const [session, setSession] = useState<ChatSession | null>(null);
  const [unread, setUnread] = useState(0);

  // Pre-chat intro form
  const [visitorName, setVisitorName] = useState("");
  const [visitorContact, setVisitorContact] = useState("");
  const [firstMessage, setFirstMessage] = useState("");

  // Active thread composer
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [hideLabel, setHideLabel] = useState(false);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const prevMsgCountRef = useRef(0);
  const lastTypingPingRef = useRef(0);

  // Load dynamic chat config from MongoDB on mount
  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    let active = true;
    fetch("/api/chat/config/", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (active && j?.ok && j.config) {
          setConfig((prev) => ({ ...prev, ...j.config }));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  // Restore saved sessionId on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem(STORAGE_KEY) || "";
    if (saved) setSessionId(saved);
  }, []);

  const fetchSession = useCallback(
    async (sid: string, markRead: boolean) => {
      if (!sid) return;
      try {
        const res = await fetch(
          `/api/chat/?sessionId=${encodeURIComponent(sid)}${
            markRead ? "&markRead=1" : ""
          }`,
          { cache: "no-store" }
        );
        if (!res.ok) return;
        const json = await res.json();
        if (json.ok && json.config) {
          setConfig((prev) => ({ ...prev, ...json.config }));
        }
        if (json.ok && json.session) {
          setSession(json.session);
          setUnread(markRead ? 0 : json.session.unreadByVisitor || 0);
        } else if (json.ok && json.session === null) {
          setSession(null);
          setSessionId("");
          setUnread(0);
          if (typeof window !== "undefined") {
            window.localStorage.removeItem(STORAGE_KEY);
          }
        }
      } catch {
        // Ignore transient network errors during background poll
      }
    },
    []
  );

  // Live polling for admin replies + live config sync
  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    if (sessionId) {
      fetchSession(sessionId, open);
      const interval = window.setInterval(
        () => fetchSession(sessionId, open),
        open ? 2500 : 10000
      );
      return () => window.clearInterval(interval);
    }
    // Even before starting a chat, refresh config every 20s when open
    if (open) {
      const interval = window.setInterval(() => {
        fetch("/api/chat/config/", { cache: "no-store" })
          .then((r) => (r.ok ? r.json() : null))
          .then((j) => {
            if (j?.ok && j.config) {
              setConfig((prev) => ({ ...prev, ...j.config }));
            }
          })
          .catch(() => {});
      }, 20000);
      return () => window.clearInterval(interval);
    }
  }, [sessionId, open, pathname, fetchSession]);

  // Smooth auto-scroll when new messages arrive or typing indicator appears
  useEffect(() => {
    const count = session?.messages?.length || 0;
    if (open && scrollRef.current && (count !== prevMsgCountRef.current || session?.adminIsTyping)) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      prevMsgCountRef.current = count;
    } else if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [open, session?.messages?.length, session?.adminIsTyping]);

  if (pathname.startsWith("/admin") || !config.enabled) return null;

  const pingVisitorTyping = (isTyping: boolean) => {
    if (!sessionId) return;
    const now = Date.now();
    if (isTyping && now - lastTypingPingRef.current < 2200) return;
    lastTypingPingRef.current = now;
    fetch("/api/chat/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "typing",
        sessionId,
        typing: isTyping,
      }),
    }).catch(() => {});
  };

  const handleStartChat = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const trimmedName = visitorName.trim() || "Website Visitor";
    const trimmedMsg = firstMessage.trim();
    if (!trimmedMsg) {
      setErrorMsg("Please type your question or project details.");
      return;
    }

    const contact = visitorContact.trim();
    const isEmail = contact.includes("@");

    setSending(true);
    try {
      const res = await fetch("/api/chat/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorName: trimmedName,
          visitorEmail: isEmail ? contact : "",
          visitorPhone: !isEmail ? contact : "",
          pageUrl: pathname,
          text: trimmedMsg,
        }),
      });
      const json = await res.json();
      if (res.ok && json.ok && json.session) {
        setSession(json.session);
        setSessionId(json.session.sessionId);
        setFirstMessage("");
        setUnread(0);
        if (typeof window !== "undefined") {
          window.localStorage.setItem(STORAGE_KEY, json.session.sessionId);
        }
      } else {
        setErrorMsg(json.message || "Could not start chat. Please try again.");
      }
    } catch {
      setErrorMsg(
        `Connection error. Please try again or call ${config.phoneDisplay}.`
      );
    } finally {
      setSending(false);
    }
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg("");
    const text = replyText.trim();
    if (!text || !sessionId || sending) return;

    setSending(true);
    setReplyText("");
    try {
      const res = await fetch("/api/chat/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          pageUrl: pathname,
          text,
        }),
      });
      const json = await res.json();
      if (res.ok && json.ok && json.session) {
        setSession(json.session);
      } else {
        setReplyText(text);
        setErrorMsg(json.message || "Message could not be sent.");
      }
    } catch {
      setReplyText(text);
      setErrorMsg("Network error. Please retry.");
    } finally {
      setSending(false);
    }
  };

  const handleResetChat = () => {
    setSession(null);
    setSessionId("");
    setUnread(0);
    setVisitorName("");
    setVisitorContact("");
    setFirstMessage("");
    setReplyText("");
    setErrorMsg("");
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  };

  const statusText = config.isOnline
    ? config.onlineStatusText
    : config.offlineStatusText;

  return (
    <div className="nlh-lchat-root" aria-label="Live Chat Support">
      {/* Live Chat Window */}
      {open && (
        <section
          className="nlh-lchat-panel"
          role="dialog"
          aria-label={`Live Chat with ${config.headerTitle}`}
        >
          {/* Dark Navy Header */}
          <header className="nlh-lchat-header">
            <div className="nlh-lchat-header-left">
              <div className="nlh-lchat-avatar-box">
                <img
                  src={config.logoUrl}
                  alt={config.headerTitle}
                  className="nlh-lchat-avatar-img"
                />
                <span
                  className={`nlh-lchat-status-dot${
                    config.isOnline ? "" : " is-away"
                  }`}
                  aria-hidden="true"
                />
              </div>
              <div className="nlh-lchat-header-meta">
                <strong>{config.headerTitle}</strong>
                <span className="nlh-lchat-online-line">
                  <span
                    className={`nlh-lchat-online-pip${
                      config.isOnline ? "" : " is-away"
                    }`}
                    aria-hidden="true"
                  />
                  {statusText}
                </span>
              </div>
            </div>

            <div className="nlh-lchat-header-actions">
              <a
                href={config.phoneHref}
                className="nlh-lchat-icon-btn"
                title={`Call ${config.phoneDisplay}`}
                aria-label={`Call ${config.phoneDisplay}`}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              </a>
              <button
                type="button"
                className="nlh-lchat-icon-btn"
                onClick={() => setOpen(false)}
                aria-label="Minimize live chat"
                title="Minimize"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </header>

          {/* Body: Pre-Chat Intro OR Active Live Conversation */}
          {!session ? (
            <div className="nlh-lchat-intro">
              <div className="nlh-lchat-welcome-card">
                <span className="nlh-lchat-welcome-tag">
                  {config.welcomeTag}
                </span>
                <h3>{config.welcomeHeading}</h3>
                <p>{config.welcomeSubtext}</p>
              </div>

              <div className="nlh-lchat-topics" aria-label="Quick topics">
                {config.quickTopics.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    className={`nlh-lchat-topic-chip${
                      firstMessage === topic ? " is-selected" : ""
                    }`}
                    onClick={() => setFirstMessage(topic)}
                  >
                    {topic}
                  </button>
                ))}
              </div>

              <form onSubmit={handleStartChat} className="nlh-lchat-start-form">
                <div className="nlh-lchat-field">
                  <label htmlFor="nlh-chat-name">Your Name *</label>
                  <input
                    id="nlh-chat-name"
                    type="text"
                    required
                    placeholder="e.g., Sarah Miller"
                    value={visitorName}
                    onChange={(e) => setVisitorName(e.target.value)}
                  />
                </div>

                <div className="nlh-lchat-field">
                  <label htmlFor="nlh-chat-contact">
                    Phone or Email <span>(optional)</span>
                  </label>
                  <input
                    id="nlh-chat-contact"
                    type="text"
                    placeholder="(815) 555-0199 or you@email.com"
                    value={visitorContact}
                    onChange={(e) => setVisitorContact(e.target.value)}
                  />
                </div>

                <div className="nlh-lchat-field">
                  <label htmlFor="nlh-chat-msg">How can we help? *</label>
                  <textarea
                    id="nlh-chat-msg"
                    rows={3}
                    required
                    placeholder="Tell us about your handyman repair or project..."
                    value={firstMessage}
                    onChange={(e) => setFirstMessage(e.target.value)}
                  />
                </div>

                {errorMsg && <div className="nlh-lchat-err">{errorMsg}</div>}

                <button
                  type="submit"
                  className="nlh-lchat-start-btn"
                  disabled={sending}
                >
                  <span>{sending ? "Connecting..." : "Start Live Chat"}</span>
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                </button>
              </form>
            </div>
          ) : (
            <>
              <div className="nlh-lchat-messages" ref={scrollRef}>
                <div className="nlh-lchat-thread-top">
                  <span>
                    Connected as <strong>{session.visitorName}</strong>
                  </span>
                  <button
                    type="button"
                    className="nlh-lchat-new-btn"
                    onClick={handleResetChat}
                  >
                    New Chat
                  </button>
                </div>

                {session.messages.map((m) => {
                  if (m.sender === "system") {
                    return (
                      <div key={m.id} className="nlh-lchat-sys-msg">
                        <p>{m.text}</p>
                        <time>{formatTime(m.createdAt)}</time>
                      </div>
                    );
                  }
                  const isVisitor = m.sender === "visitor";
                  return (
                    <div
                      key={m.id}
                      className={`nlh-lchat-row ${
                        isVisitor ? "is-visitor" : "is-admin"
                      }`}
                    >
                      {!isVisitor && (
                        <img
                          src={config.logoUrl}
                          alt="Team"
                          className="nlh-lchat-msg-avatar"
                        />
                      )}
                      <div className="nlh-lchat-bubble-wrap">
                        <span className="nlh-lchat-sender-label">
                          {isVisitor
                            ? "You"
                            : m.senderName || config.agentDisplayName}
                        </span>
                        <div className="nlh-lchat-bubble">{m.text}</div>
                        <time className="nlh-lchat-time">
                          {formatTime(m.createdAt)}
                        </time>
                      </div>
                    </div>
                  );
                })}

                {session.adminIsTyping && (
                  <div className="nlh-lchat-row is-admin">
                    <img
                      src={config.logoUrl}
                      alt="Team"
                      className="nlh-lchat-msg-avatar"
                    />
                    <div className="nlh-lchat-typing-bubble" aria-live="polite">
                      <span className="nlh-lchat-typing-dot" />
                      <span className="nlh-lchat-typing-dot" />
                      <span className="nlh-lchat-typing-dot" />
                    </div>
                  </div>
                )}

                {session.status === "resolved" && (
                  <div className="nlh-lchat-resolved-pill">
                    This chat was marked resolved. Send another message anytime
                    to reopen it.
                  </div>
                )}
              </div>

              {errorMsg && (
                <div className="nlh-lchat-err is-inline">{errorMsg}</div>
              )}

              <form onSubmit={handleSendMessage} className="nlh-lchat-composer">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => {
                    setReplyText(e.target.value);
                    pingVisitorTyping(e.target.value.trim().length > 0);
                  }}
                  onBlur={() => pingVisitorTyping(false)}
                  placeholder="Write a message..."
                  aria-label="Write a live chat message"
                  disabled={sending}
                />
                <button
                  type="submit"
                  className="nlh-lchat-send-btn"
                  disabled={sending || !replyText.trim()}
                  aria-label="Send message"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                </button>
              </form>
            </>
          )}

          {/* Quick Action Footer Bar */}
          <footer className="nlh-lchat-foot">
            <Link
              href="/quote/"
              className="nlh-lchat-foot-link"
              onClick={() => setOpen(false)}
            >
              Instant Price
            </Link>
            <span aria-hidden="true">•</span>
            <BookOnlineTrigger
              className="nlh-lchat-foot-link"
              onClickBefore={() => setOpen(false)}
            >
              Book Online →
            </BookOnlineTrigger>
            <span aria-hidden="true">•</span>
            <a href={config.phoneHref} className="nlh-lchat-foot-link">
              {config.phoneDisplay}
            </a>
          </footer>
        </section>
      )}

      {/* Branded Floating Launcher Row (Bottom-Right) */}
      <div className="nlh-lchat-launcher-row">
        {!open && !hideLabel && (
          <div className="nlh-lchat-pill-wrap">
            <button
              type="button"
              className="nlh-lchat-pill-cta"
              onClick={() => setOpen(true)}
            >
              <span
                className={`nlh-lchat-pill-dot${
                  config.isOnline ? "" : " is-away"
                }`}
                aria-hidden="true"
              />
              <span>{config.launcherLabel}</span>
            </button>
            <button
              type="button"
              className="nlh-lchat-pill-dismiss"
              onClick={() => setHideLabel(true)}
              aria-label="Hide chat label"
            >
              ×
            </button>
          </div>
        )}

        <button
          type="button"
          className={`nlh-lchat-fab${open ? " is-open" : ""}`}
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={
            open
              ? "Close live chat"
              : `Open live chat with ${config.headerTitle}`
          }
        >
          <span className="nlh-lchat-fab-ring" aria-hidden="true" />
          {open ? (
            <span className="nlh-lchat-fab-close" aria-hidden="true">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </span>
          ) : (
            <span className="nlh-lchat-fab-inner">
              <img
                src={config.logoUrl}
                alt={`Live Chat - ${config.headerTitle}`}
                className="nlh-lchat-fab-logo"
              />
            </span>
          )}

          {!open && (
            <span
              className={`nlh-lchat-fab-online${
                config.isOnline ? "" : " is-away"
              }`}
              aria-hidden="true"
            />
          )}

          {!open && unread > 0 && (
            <span
              className="nlh-lchat-fab-badge"
              aria-label={`${unread} unread replies`}
            >
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
