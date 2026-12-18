"use client";

import React, { useState, useMemo } from "react";
import type { AdminChatSession } from "@/components/admin/AdminLiveChatPanel";
import type { FormSubmissionItem } from "@/components/admin/AdminFormSubmissionsPanel";
import type { CalculatorServiceItem } from "@/lib/calculator-defaults";

interface CareerSummary {
  _id: string;
  fullName: string;
  yearsExperience?: string;
  status: string;
  createdAt?: string;
}

type JumpTab =
  | "chat"
  | "forms"
  | "popup"
  | "calculator"
  | "homepage"
  | "services"
  | "media"
  | "careers";

function getGreeting(): string {
  const hr = new Date().getHours();
  if (hr < 12) return "Good morning";
  if (hr < 17) return "Good afternoon";
  return "Good evening";
}

function dayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

export default function AdminAnalyticsOverview({
  displayName,
  leads,
  unreadLeads,
  chatSessions,
  unreadChats,
  apps,
  mediaCount,
  homepageServiceCount,
  calcServices,
  onNavigate,
}: {
  displayName: string;
  leads: FormSubmissionItem[];
  unreadLeads: number;
  chatSessions: AdminChatSession[];
  unreadChats: number;
  apps: CareerSummary[];
  mediaCount: number;
  homepageServiceCount: number;
  calcServices: CalculatorServiceItem[];
  onNavigate: (tab: JumpTab) => void;
}) {
  const [rangeDays, setRangeDays] = useState<7 | 14>(7);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  // Build daily activity series from real MongoDB timestamps
  const series = useMemo(() => {
    const days: {
      key: string;
      shortLabel: string;
      fullLabel: string;
      forms: number;
      chats: number;
      apps: number;
      total: number;
    }[] = [];

    const today = new Date();
    for (let i = rangeDays - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setHours(0, 0, 0, 0);
      d.setDate(today.getDate() - i);
      days.push({
        key: dayKey(d),
        shortLabel:
          rangeDays === 7
            ? d.toLocaleDateString([], { weekday: "short" })
            : d.toLocaleDateString([], { month: "short", day: "numeric" }),
        fullLabel: d.toLocaleDateString([], {
          weekday: "short",
          month: "short",
          day: "numeric",
        }),
        forms: 0,
        chats: 0,
        apps: 0,
        total: 0,
      });
    }

    const byKey = new Map(days.map((d) => [d.key, d]));

    leads.forEach((l) => {
      if (!l.createdAt) return;
      const bucket = byKey.get(dayKey(new Date(l.createdAt)));
      if (bucket) {
        bucket.forms += 1;
        bucket.total += 1;
      }
    });

    chatSessions.forEach((c) => {
      const dt = c.createdAt || c.lastMessageAt;
      if (!dt) return;
      const bucket = byKey.get(dayKey(new Date(dt)));
      if (bucket) {
        bucket.chats += 1;
        bucket.total += 1;
      }
    });

    apps.forEach((a) => {
      if (!a.createdAt) return;
      const bucket = byKey.get(dayKey(new Date(a.createdAt)));
      if (bucket) {
        bucket.apps += 1;
        bucket.total += 1;
      }
    });

    return days;
  }, [leads, chatSessions, apps, rangeDays]);

  const maxDaily = Math.max(4, ...series.map((d) => d.total));
  const periodTotals = useMemo(
    () =>
      series.reduce(
        (acc, d) => ({
          forms: acc.forms + d.forms,
          chats: acc.chats + d.chats,
          apps: acc.apps + d.apps,
          total: acc.total + d.total,
        }),
        { forms: 0, chats: 0, apps: 0, total: 0 }
      ),
    [series]
  );

  // SVG smooth area path coordinates (viewBox 0 0 640 210)
  const chartW = 640;
  const chartH = 190;
  const padL = 34;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const points = series.map((d, i) => {
    const x =
      series.length === 1
        ? padL + plotW / 2
        : padL + (i / (series.length - 1)) * plotW;
    const y = padT + plotH - (d.total / maxDaily) * plotH;
    return { x, y, d };
  });

  const linePath = points
    .map((pt, i) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`;
      const prev = points[i - 1];
      const cx = (prev.x + pt.x) / 2;
      return `C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
    })
    .join(" ");

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x} ${padT + plotH} L ${
          points[0].x
        } ${padT + plotH} Z`
      : "";

  // Donut Ring Breakdown (Forms vs Live Chats vs Applications)
  const totalTouchpoints = leads.length + chatSessions.length + apps.length;
  const donutSegments = useMemo(() => {
    const raw = [
      { label: "Form Submissions", value: leads.length, color: "#FF6B00" },
      { label: "Live Chats", value: chatSessions.length, color: "#3B82F6" },
      { label: "Job Applications", value: apps.length, color: "#10B981" },
    ];
    const radius = 56;
    const circ = 2 * Math.PI * radius;
    const denom = Math.max(1, totalTouchpoints);
    let offset = 0;

    return raw.map((seg) => {
      const pct = totalTouchpoints === 0 ? 0 : Math.round((seg.value / denom) * 100);
      const len = totalTouchpoints === 0 ? 0 : (seg.value / denom) * circ;
      const dashOffset = -offset;
      offset += len;
      return { ...seg, pct, len, circ, dashOffset };
    });
  }, [leads.length, chatSessions.length, apps.length, totalTouchpoints]);

  // Quote Calculator Category Pricing Bar Chart
  const categoryStats = useMemo(() => {
    const map = new Map<string, { count: number; totalBase: number }>();
    calcServices.forEach((s) => {
      const base = Math.min(...(s.options || []).map((o) => Number(o.price) || 0));
      const cur = map.get(s.category) || { count: 0, totalBase: 0 };
      cur.count += 1;
      cur.totalBase += Number.isFinite(base) ? base : 0;
      map.set(s.category, cur);
    });
    const list = Array.from(map.entries())
      .map(([name, v]) => ({
        name,
        count: v.count,
        avgPrice: Math.round(v.totalBase / Math.max(1, v.count)),
      }))
      .sort((a, b) => b.avgPrice - a.avgPrice);
    const maxAvg = Math.max(100, ...list.map((c) => c.avgPrice));
    return list.map((c) => ({
      ...c,
      widthPct: Math.max(14, Math.round((c.avgPrice / maxAvg) * 100)),
    }));
  }, [calcServices]);

  const activePoint = hoverIdx !== null ? points[hoverIdx] : null;

  return (
    <div className="nlh-adm-bento">
      {/* Modern Welcome Hero Banner */}
      <section className="nlh-adm-hero-banner">
        <div className="nlh-adm-hero-copy">
          <span className="nlh-adm-hero-pill">
            <span className="nlh-adm-dot-live" aria-hidden="true" />
            Live Operations Dashboard • Bradley, IL
          </span>
          <h2>
            {getGreeting()}, {displayName}
          </h2>
          <p>
            Track incoming website form leads, live customer chats, flat-rate
            quote calculator pricing, and Cloudinary media in real time.
          </p>
        </div>
        <div className="nlh-adm-hero-actions">
          <button
            type="button"
            onClick={() => onNavigate("forms")}
            className="nlh-adm-hero-btn-primary"
          >
            Form Submissions {unreadLeads > 0 ? `(${unreadLeads} New)` : ""}
          </button>
          <button
            type="button"
            onClick={() => onNavigate("chat")}
            className="nlh-adm-hero-btn-glass"
          >
            Live Chat {unreadChats > 0 ? `(${unreadChats})` : ""}
          </button>
          <button
            type="button"
            onClick={() => onNavigate("calculator")}
            className="nlh-adm-hero-btn-glass"
          >
            Edit Quote Prices
          </button>
        </div>
      </section>

      {/* Row 1: 4 Elevated Primary KPI Cards */}
      <div className="nlh-adm-kpi-grid">
        <button
          type="button"
          onClick={() => onNavigate("forms")}
          className="nlh-adm-kpi-card is-orange"
        >
          <div className="nlh-adm-kpi-head">
            <span>Form Submissions</span>
            <span className="nlh-adm-kpi-badge">
              {unreadLeads > 0 ? `${unreadLeads} new` : "Synced"}
            </span>
          </div>
          <strong>{leads.length}</strong>
          <small>Contact &amp; estimate requests saved in MongoDB</small>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("chat")}
          className="nlh-adm-kpi-card is-blue"
        >
          <div className="nlh-adm-kpi-head">
            <span>Live Visitor Chats</span>
            <span className="nlh-adm-kpi-badge">
              {unreadChats > 0 ? `${unreadChats} unread` : "Online"}
            </span>
          </div>
          <strong>{chatSessions.length}</strong>
          <small>Direct real-time customer conversations</small>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("calculator")}
          className="nlh-adm-kpi-card is-emerald"
        >
          <div className="nlh-adm-kpi-head">
            <span>Quote Calculator</span>
            <span className="nlh-adm-kpi-badge">Live /quote</span>
          </div>
          <strong>{calcServices.length}</strong>
          <small>{homepageServiceCount} featured on homepage</small>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("careers")}
          className="nlh-adm-kpi-card is-violet"
        >
          <div className="nlh-adm-kpi-head">
            <span>Hiring &amp; Cloud Media</span>
            <span className="nlh-adm-kpi-badge">{mediaCount} assets</span>
          </div>
          <strong>{apps.length}</strong>
          <small>Handyman applicants with skill matrices</small>
        </button>
      </div>

      {/* Row 2: Interactive Bento Analytics Graphs */}
      <div className="nlh-adm-graphs-grid">
        {/* Graph 1: 7-Day / 14-Day Engagement & Lead Activity Area + Bar Chart */}
        <div className="nlh-adm-card nlh-adm-chart-card">
          <div className="nlh-adm-chart-head">
            <div>
              <h2>Lead &amp; Visitor Engagement Graph</h2>
              <p className="nlh-adm-muted" style={{ margin: 0 }}>
                Real-time MongoDB activity across Form Submissions, Live Chats &amp; Applications
              </p>
            </div>
            <div className="nlh-adm-range-tabs">
              <button
                type="button"
                className={`nlh-adm-range-btn${rangeDays === 7 ? " is-active" : ""}`}
                onClick={() => setRangeDays(7)}
              >
                7 Days
              </button>
              <button
                type="button"
                className={`nlh-adm-range-btn${rangeDays === 14 ? " is-active" : ""}`}
                onClick={() => setRangeDays(14)}
              >
                14 Days
              </button>
            </div>
          </div>

          <div className="nlh-adm-chart-legend">
            <span>
              <i style={{ background: "#FF6B00" }} /> Total Activity ({periodTotals.total})
            </span>
            <span>
              <i style={{ background: "#FB923C" }} /> Forms ({periodTotals.forms})
            </span>
            <span>
              <i style={{ background: "#3B82F6" }} /> Chats ({periodTotals.chats})
            </span>
            <span>
              <i style={{ background: "#10B981" }} /> Applications ({periodTotals.apps})
            </span>
          </div>

          <div className="nlh-adm-svg-wrap">
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="nlh-adm-area-svg"
              role="img"
              aria-label="Visitor engagement and lead activity chart"
            >
              <defs>
                <linearGradient id="nlhAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FF6B00" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#FF6B00" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {/* Horizontal Grid Lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((t, idx) => {
                const y = padT + plotH * (1 - t);
                const val = Math.round(maxDaily * t);
                return (
                  <g key={idx}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={chartW - padR}
                      y2={y}
                      stroke="#E2E8F0"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={padL - 8}
                      y={y + 4}
                      textAnchor="end"
                      fontSize="10"
                      fontWeight="700"
                      fill="#94A3B8"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {/* Subtle Stacked Bar Columns */}
              {points.map((pt, idx) => {
                const colW = Math.max(8, Math.min(22, plotW / series.length - 10));
                const barH = (pt.d.total / maxDaily) * plotH;
                const y = padT + plotH - barH;
                return (
                  <rect
                    key={pt.d.key}
                    x={pt.x - colW / 2}
                    y={y}
                    width={colW}
                    height={Math.max(2, barH)}
                    rx="4"
                    fill={hoverIdx === idx ? "rgba(255, 107, 0, 0.26)" : "rgba(15, 23, 42, 0.06)"}
                  />
                );
              })}

              {/* Smooth Gradient Area & Line */}
              {areaPath && <path d={areaPath} fill="url(#nlhAreaGrad)" />}
              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#FF6B00"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
              )}

              {/* Interactive Data Points & X-Axis Labels */}
              {points.map((pt, idx) => (
                <g
                  key={pt.d.key}
                  onMouseEnter={() => setHoverIdx(idx)}
                  onMouseLeave={() => setHoverIdx(null)}
                  style={{ cursor: "pointer" }}
                >
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={hoverIdx === idx ? 6 : 4}
                    fill="#FFFFFF"
                    stroke="#FF6B00"
                    strokeWidth="2.5"
                  />
                  {(rangeDays === 7 || idx % 2 === 0 || idx === points.length - 1) && (
                    <text
                      x={pt.x}
                      y={chartH - 6}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill="#64748B"
                    >
                      {pt.d.shortLabel}
                    </text>
                  )}
                </g>
              ))}
            </svg>

            {activePoint && (
              <div className="nlh-adm-chart-tooltip">
                <strong>{activePoint.d.fullLabel}</strong>
                <span>
                  Forms: <b>{activePoint.d.forms}</b> • Chats:{" "}
                  <b>{activePoint.d.chats}</b> • Apps: <b>{activePoint.d.apps}</b>
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Graph 2: Pipeline Breakdown Donut Chart */}
        <div className="nlh-adm-card nlh-adm-donut-card">
          <h2>Channel Breakdown</h2>
          <p className="nlh-adm-muted" style={{ marginBottom: 16 }}>
            All-time visitor interactions stored in MongoDB
          </p>

          <div className="nlh-adm-donut-wrap">
            <svg viewBox="0 0 150 150" className="nlh-adm-donut-svg">
              <circle
                cx="75"
                cy="75"
                r="56"
                fill="none"
                stroke="#F1F5F9"
                strokeWidth="16"
              />
              {donutSegments.map((seg) => (
                <circle
                  key={seg.label}
                  cx="75"
                  cy="75"
                  r="56"
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="16"
                  strokeDasharray={`${seg.len} ${seg.circ}`}
                  strokeDashoffset={seg.dashOffset}
                  transform="rotate(-90 75 75)"
                  strokeLinecap={seg.len > 4 ? "round" : "butt"}
                />
              ))}
              <text
                x="75"
                y="72"
                textAnchor="middle"
                fontSize="24"
                fontWeight="900"
                fill="#0F172A"
              >
                {totalTouchpoints}
              </text>
              <text
                x="75"
                y="90"
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#64748B"
              >
                TOTAL LEADS
              </text>
            </svg>
          </div>

          <div className="nlh-adm-donut-legend">
            {donutSegments.map((seg) => (
              <div key={seg.label} className="nlh-adm-donut-row">
                <span className="nlh-adm-donut-left">
                  <i style={{ background: seg.color }} />
                  {seg.label}
                </span>
                <strong>
                  {seg.value} <small>({seg.pct}%)</small>
                </strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: Quote Calculator Pricing Bar Chart + Live Forms & Chat Feeds */}
      <div className="nlh-adm-bottom-grid">
        {/* Graph 3: Quote Calculator Category Pricing Bar Chart */}
        <div className="nlh-adm-card">
          <div className="nlh-adm-row-between" style={{ marginBottom: 14 }}>
            <div>
              <h2 style={{ margin: 0 }}>Avg. Starting Price by Category</h2>
              <p className="nlh-adm-muted" style={{ margin: "3px 0 0" }}>
                Live pricing distribution from /quote calculator
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("calculator")}
              className="nlh-adm-btn-mini"
            >
              Adjust Prices →
            </button>
          </div>

          <div className="nlh-adm-bar-list">
            {categoryStats.slice(0, 7).map((cat) => (
              <div key={cat.name} className="nlh-adm-bar-row">
                <div className="nlh-adm-bar-top">
                  <strong>{cat.name}</strong>
                  <span>
                    <b>${cat.avgPrice}</b> avg · {cat.count}{" "}
                    {cat.count === 1 ? "service" : "services"}
                  </span>
                </div>
                <div className="nlh-adm-bar-track">
                  <div
                    className="nlh-adm-bar-fill"
                    style={{ width: `${cat.widthPct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Form Submissions + Live Chat Quick Stream */}
        <div className="nlh-adm-card">
          <div className="nlh-adm-row-between" style={{ marginBottom: 14 }}>
            <div>
              <h2 style={{ margin: 0 }}>Latest Website Form Submissions</h2>
              <p className="nlh-adm-muted" style={{ margin: "3px 0 0" }}>
                Auto-synced whenever a visitor submits any website form
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("forms")}
              className="nlh-adm-btn-mini"
            >
              View All ({leads.length}) →
            </button>
          </div>

          {leads.length === 0 ? (
            <div className="nlh-adm-empty-box">
              No form submissions yet. Submit any Contact or Estimate form on
              the site to see it appear here instantly.
            </div>
          ) : (
            <div className="nlh-adm-feed-list">
              {leads.slice(0, 5).map((l) => (
                <button
                  key={l._id}
                  type="button"
                  onClick={() => onNavigate("forms")}
                  className="nlh-adm-feed-row"
                >
                  <div>
                    <strong>{l.visitorName || l.formName || "Website Lead"}</strong>
                    <span>
                      {l.service || l.message || l.visitorEmail || "Estimate Request"}
                    </span>
                  </div>
                  <span className={`nlh-adm-lead-status is-${l.status || "new"}`}>
                    {l.status || "new"}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
