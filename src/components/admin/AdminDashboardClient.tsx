"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { CmsSiteContent, PopularServiceItem, FaqItem } from "@/lib/cms-defaults";
import AdminLiveChatPanel, {
  type AdminChatSession,
} from "@/components/admin/AdminLiveChatPanel";
import AdminPopupPanel from "@/components/admin/AdminPopupPanel";
import AdminCalculatorPanel from "@/components/admin/AdminCalculatorPanel";
import AdminFormSubmissionsPanel, {
  isAiChatLead,
  isQuoteBookingLead,
  type FormSubmissionItem,
} from "@/components/admin/AdminFormSubmissionsPanel";
import AdminAnalyticsOverview from "@/components/admin/AdminAnalyticsOverview";
import AdminAccountPanel from "@/components/admin/AdminAccountPanel";
import AdminCareersPanel from "@/components/admin/AdminCareersPanel";
import AdminBookingEditorPanel from "@/components/admin/AdminBookingEditorPanel";
import AdminAiTrainPanel from "@/components/admin/AdminAiTrainPanel";
import type { CalculatorServiceItem } from "@/lib/calculator-defaults";
import {
  DEFAULT_BOOKING_MODAL_CONFIG,
  countBookingTotals,
} from "@/lib/booking-catalog-defaults";

type TabId =
  | "overview"
  | "ai_leads"
  | "quotes"
  | "forms"
  | "chat"
  | "ai_train"
  | "popup"
  | "book_online"
  | "homepage"
  | "services"
  | "faqs"
  | "media"
  | "calculator"
  | "careers"
  | "account";

function NavIcon({ id }: { id: TabId }) {
  switch (id) {
    case "overview":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "ai_leads":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M19 8l.9 2.1L22 11l-2.1.9L19 14l-.9-2.1L16 11l2.1-.9L19 8z" />
        </svg>
      );
    case "quotes":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
          <polyline points="9 15 11 17 15 13" />
        </svg>
      );
    case "forms":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="8" y1="13" x2="16" y2="13" />
          <line x1="8" y1="17" x2="13" y2="17" />
        </svg>
      );
    case "chat":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      );
    case "ai_train":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3l1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3z" />
        </svg>
      );
    case "popup":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      );
    case "book_online":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
          <path d="M12 14h4" />
          <path d="M12 18h2" />
          <path d="M8 14h.01" />
          <path d="M8 18h.01" />
        </svg>
      );
    case "homepage":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      );
    case "services":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </svg>
      );
    case "faqs":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      );
    case "media":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
      );
    case "calculator":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="4" y="2" width="16" height="20" rx="2" />
          <line x1="8" y1="6" x2="16" y2="6" />
          <line x1="8" y1="12" x2="10" y2="12" />
          <line x1="14" y1="12" x2="16" y2="12" />
          <line x1="8" y1="16" x2="10" y2="16" />
          <line x1="14" y1="16" x2="16" y2="16" />
        </svg>
      );
    case "careers":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="7" width="20" height="14" rx="2" />
          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        </svg>
      );
    default:
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
  }
}

interface MediaItem {
  _id: string;
  fileName: string;
  alt?: string;
  url: string;
  publicId: string;
  resourceType?: string;
  width?: number;
  height?: number;
  bytes?: number;
}

interface CareerApplication {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
  address?: string;
  cityStateZip?: string;
  yearsExperience?: string;
  earliestStart?: string;
  driversLicense?: string;
  reliableVehicle?: string;
  ownTools?: string;
  workAuthorized?: string;
  backgroundCheck?: string;
  experienceSummary?: string;
  references?: string;
  whyJoin?: string;
  skillRatings?: Record<string, number>;
  averageSkillScore?: number;
  resume?: { url: string; fileName: string } | null;
  photos?: { url: string; fileName: string }[];
  status: string;
  notes?: string;
  createdAt?: string;
}

interface LeadItem {
  _id: string;
  formName?: string;
  pageUrl?: string;
  replyTo?: string;
  fields?: { label: string; value: string }[];
  createdAt?: string;
}

export default function AdminDashboardClient({
  user,
  initialContent,
}: {
  user: { username: string; displayName: string };
  initialContent: CmsSiteContent;
}) {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState(user);
  const [tab, setTab] = useState<TabId>("overview");
  const [content, setContent] = useState<CmsSiteContent>(initialContent);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [media, setMedia] = useState<MediaItem[]>([]);
  const [apps, setApps] = useState<CareerApplication[]>([]);
  const [leads, setLeads] = useState<FormSubmissionItem[]>([]);
  const [unreadLeads, setUnreadLeads] = useState(0);
  const [chatSessions, setChatSessions] = useState<AdminChatSession[]>([]);
  const [unreadChats, setUnreadChats] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [calcServices, setCalcServices] = useState<CalculatorServiceItem[]>([]);
  const [calcServiceCount, setCalcServiceCount] = useState(15);
  const [bookOnlineServiceCount, setBookOnlineServiceCount] = useState(() =>
    countBookingTotals(DEFAULT_BOOKING_MODAL_CONFIG.categories).services
  );
  const [aiDocCount, setAiDocCount] = useState(0);
  const [calcMeta, setCalcMeta] = useState<{
    hasCustomHtml: boolean;
    fileName: string;
    updatedAt: string | null;
    sizeBytes: number;
  } | null>(null);

  const [selectedApp, setSelectedApp] = useState<CareerApplication | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [appFilter, setAppFilter] = useState("all");

  // Media Upload State
  const [uploadAlt, setUploadAlt] = useState("");
  const [uploadingMedia, setUploadingMedia] = useState(false);

  // Calculator Upload State
  const [calcHtmlDraft, setCalcHtmlDraft] = useState("");
  const [uploadingCalc, setUploadingCalc] = useState(false);

  // Password Change State
  const [pwForm, setPwForm] = useState({ current: "", next: "" });

  const flash = useCallback((type: "ok" | "err", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 4000);
  }, []);

  const loadChats = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/chat/", { cache: "no-store" });
      if (res.ok) {
        const j = await res.json();
        setChatSessions(j.items || []);
        setUnreadChats(j.totalUnread || 0);
      }
    } catch {
      // ignore transient error
    }
  }, []);

  const loadLeads = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/leads/", { cache: "no-store" });
      if (res.ok) {
        const j = await res.json();
        setLeads(j.items || []);
        setUnreadLeads(j.unreadCount || 0);
      }
    } catch {
      // ignore transient error
    }
  }, []);

  const loadAuxData = useCallback(async () => {
    try {
      const [mRes, aRes, lRes, cRes, bRes, aiRes] = await Promise.all([
        fetch("/api/admin/media/", { cache: "no-store" }),
        fetch("/api/admin/applications/", { cache: "no-store" }),
        fetch("/api/admin/leads/", { cache: "no-store" }),
        fetch("/api/admin/calculator/", { cache: "no-store" }),
        fetch("/api/admin/booking-config/", { cache: "no-store" }),
        fetch("/api/admin/ai-train/", { cache: "no-store" }),
      ]);
      if (mRes.ok) {
        const j = await mRes.json();
        setMedia(j.items || []);
      }
      if (aRes.ok) {
        const j = await aRes.json();
        setApps(j.items || []);
      }
      if (lRes.ok) {
        const j = await lRes.json();
        setLeads(j.items || []);
        setUnreadLeads(j.unreadCount || 0);
      }
      if (cRes.ok) {
        const j = await cRes.json();
        setCalcMeta(j);
        if (Array.isArray(j.config?.services)) {
          setCalcServices(j.config.services);
          setCalcServiceCount(j.config.services.length);
        }
      }
      if (bRes.ok) {
        const j = await bRes.json();
        if (Array.isArray(j.config?.categories)) {
          setBookOnlineServiceCount(
            countBookingTotals(j.config.categories).services
          );
        }
      }
      if (aiRes.ok) {
        const j = await aiRes.json();
        if (Array.isArray(j.docs)) {
          setAiDocCount(j.docs.length);
        }
      }
    } catch {
      // ignore transient error
    }
  }, []);

  useEffect(() => {
    loadAuxData();
    loadChats();
  }, [loadAuxData, loadChats]);

  // Live poll visitor chats & website form submissions automatically
  useEffect(() => {
    const chatTimer = window.setInterval(loadChats, 3500);
    const leadsTimer = window.setInterval(loadLeads, 10000);
    return () => {
      window.clearInterval(chatTimer);
      window.clearInterval(leadsTimer);
    };
  }, [loadChats, loadLeads]);

  const handleSaveContent = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/content/", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        setContent(json.content);
        flash("ok", "Saved! Live website updated in MongoDB.");
      } else {
        flash("err", json.message || "Failed to save changes.");
      }
    } catch {
      flash("err", "Network error while saving.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout/", { method: "POST" });
    router.push("/admin/login/");
    router.refresh();
  };

  // Service Helpers
  const addService = () => {
    const newItem: PopularServiceItem = {
      id: `service-${Date.now()}`,
      name: "New Handyman Service",
      startingPrice: "$125",
      numericPrice: 125,
      category: "Home Repairs",
      description: "Describe what is included in this flat-rate handyman service.",
      included: "Standard installation or repair on existing framing/wiring.",
      estimatedTime: "1 hr",
      image:
        "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376655/nextlevelhandy/images/handy__jpg.jpg",
      href: "/quote/",
    };
    setContent((prev) => ({
      ...prev,
      popularServices: {
        ...prev.popularServices,
        items: [newItem, ...prev.popularServices.items],
      },
    }));
  };

  const updateService = (idx: number, patch: Partial<PopularServiceItem>) => {
    setContent((prev) => {
      const next = [...prev.popularServices.items];
      next[idx] = { ...next[idx], ...patch };
      return {
        ...prev,
        popularServices: { ...prev.popularServices, items: next },
      };
    });
  };

  const removeService = (idx: number) => {
    setContent((prev) => ({
      ...prev,
      popularServices: {
        ...prev.popularServices,
        items: prev.popularServices.items.filter((_, i) => i !== idx),
      },
    }));
  };

  // FAQ Helpers
  const addFaq = () => {
    const nextFaq: FaqItem = {
      id: `faq-${Date.now()}`,
      question: "New Question?",
      answer: "Enter a clear, straightforward answer for homeowners.",
    };
    setContent((prev) => ({
      ...prev,
      faqs: { ...prev.faqs, items: [...prev.faqs.items, nextFaq] },
    }));
  };

  const updateFaq = (idx: number, patch: Partial<FaqItem>) => {
    setContent((prev) => {
      const next = [...prev.faqs.items];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, faqs: { ...prev.faqs, items: next } };
    });
  };

  const moveFaq = (idx: number, dir: -1 | 1) => {
    setContent((prev) => {
      const next = [...prev.faqs.items];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, faqs: { ...prev.faqs, items: next } };
    });
  };

  const removeFaq = (idx: number) => {
    setContent((prev) => ({
      ...prev,
      faqs: {
        ...prev.faqs,
        items: prev.faqs.items.filter((_, i) => i !== idx),
      },
    }));
  };

  // Media Upload
  const handleMediaUpload = async (file: File | null) => {
    if (!file) return;
    setUploadingMedia(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("alt", uploadAlt);
      const res = await fetch("/api/admin/media/", { method: "POST", body: fd });
      const json = await res.json();
      if (res.ok && json.ok) {
        setMedia((prev) => [json.item, ...prev]);
        setUploadAlt("");
        flash("ok", `Uploaded "${file.name}" to Cloudinary!`);
      } else {
        flash("err", json.message || "Upload failed.");
      }
    } catch {
      flash("err", "Upload failed.");
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleUpdateAlt = async (id: string, alt: string) => {
    await fetch("/api/admin/media/", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, alt }),
    });
    flash("ok", "Alt text updated.");
  };

  const handleDeleteMedia = async (id: string) => {
    if (!window.confirm("Delete this file from Cloudinary and database?")) return;
    const res = await fetch(`/api/admin/media/?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setMedia((prev) => prev.filter((m) => m._id !== id));
      flash("ok", "Media deleted from Cloudinary.");
    }
  };

  // Calculator Upload
  const handleCalcFileUpload = async (file: File | null) => {
    if (!file) return;
    setUploadingCalc(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/calculator/", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        setCalcMeta({
          hasCustomHtml: true,
          fileName: json.fileName,
          updatedAt: json.updatedAt,
          sizeBytes: json.sizeBytes,
        });
        flash("ok", "Standalone calculator HTML uploaded and live on /quote!");
      } else {
        flash("err", json.message || "Calculator upload failed.");
      }
    } finally {
      setUploadingCalc(false);
    }
  };

  const handleCalcPasteSave = async () => {
    if (calcHtmlDraft.trim().length < 50) {
      flash("err", "Paste a valid standalone HTML calculator file first.");
      return;
    }
    setUploadingCalc(true);
    try {
      const res = await fetch("/api/admin/calculator/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          html: calcHtmlDraft,
          fileName: "pasted-calculator.html",
        }),
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        setCalcMeta({
          hasCustomHtml: true,
          fileName: json.fileName,
          updatedAt: json.updatedAt,
          sizeBytes: json.sizeBytes,
        });
        setCalcHtmlDraft("");
        flash("ok", "Standalone calculator HTML saved!");
      } else {
        flash("err", json.message || "Failed to save calculator HTML.");
      }
    } finally {
      setUploadingCalc(false);
    }
  };

  const handleResetCalculator = async () => {
    if (!window.confirm("Revert /quote to the built-in default calculator?")) return;
    const res = await fetch("/api/admin/calculator/", { method: "DELETE" });
    if (res.ok) {
      setCalcMeta({
        hasCustomHtml: false,
        fileName: "public/quote-calculator.html (Built-in Default)",
        updatedAt: null,
        sizeBytes: 0,
      });
      flash("ok", "Reverted to built-in standalone calculator.");
    }
  };

  // Career Applications Update
  const handleAppStatus = async (id: string, status: string, notes?: string) => {
    const res = await fetch("/api/admin/applications/", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status, notes }),
    });
    if (res.ok) {
      setApps((prev) =>
        prev.map((a) =>
          a._id === id
            ? { ...a, status, notes: notes !== undefined ? notes : a.notes }
            : a
        )
      );
      if (selectedApp?._id === id) {
        setSelectedApp((prev) =>
          prev
            ? { ...prev, status, notes: notes !== undefined ? notes : prev.notes }
            : null
        );
      }
      flash("ok", `Application marked as "${status}".`);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/password/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currentPassword: pwForm.current,
        newPassword: pwForm.next,
      }),
    });
    const json = await res.json();
    if (res.ok && json.ok) {
      setPwForm({ current: "", next: "" });
      flash("ok", "Admin password updated!");
    } else {
      flash("err", json.message || "Could not update password.");
    }
  };

  const filteredApps =
    appFilter === "all" ? apps : apps.filter((a) => a.status === appFilter);
  const comparedApps = apps.filter((a) => compareIds.includes(a._id));
  const allSkillKeys = Array.from(
    new Set(comparedApps.flatMap((a) => Object.keys(a.skillRatings || {})))
  );

  const navGroups: {
    group: string;
    items: {
      id: TabId;
      label: string;
      desc: string;
      count?: number;
      highlight?: boolean;
    }[];
  }[] = [
    {
      group: "Command Center",
      items: [
        {
          id: "overview",
          label: "Overview",
          desc: "Executive analytics graphs, visitor activity & live metrics",
        },
        {
          id: "quotes",
          label: "Quote Bookings",
          desc: "Instant Price Calculator booking requests with itemized services & totals",
          count:
            leads.filter(
              (l) => isQuoteBookingLead(l) && (!l.isRead || (l.status || "new") === "new")
            ).length > 0
              ? leads.filter(
                  (l) => isQuoteBookingLead(l) && (!l.isRead || (l.status || "new") === "new")
                ).length
              : leads.filter((l) => isQuoteBookingLead(l)).length,
          highlight:
            leads.filter(
              (l) => isQuoteBookingLead(l) && (!l.isRead || (l.status || "new") === "new")
            ).length > 0,
        },
        {
          id: "forms",
          label: "Form Submissions",
          desc: "Every Contact, Estimate & Quote form submitted on your website",
          count: unreadLeads > 0 ? unreadLeads : leads.length,
          highlight: unreadLeads > 0,
        },
        {
          id: "chat",
          label: "Live Chat",
          desc: "Respond to website visitors & manage chat widget settings",
          count: unreadChats > 0 ? unreadChats : chatSessions.length,
          highlight: unreadChats > 0,
        },
        {
          id: "ai_leads",
          label: "AI Leads",
          desc: "Appointments & callback requests booked directly by your Live Chat AI",
          count:
            leads.filter(
              (l) => isAiChatLead(l) && (!l.isRead || (l.status || "new") === "new")
            ).length > 0
              ? leads.filter(
                  (l) => isAiChatLead(l) && (!l.isRead || (l.status || "new") === "new")
                ).length
              : leads.filter((l) => isAiChatLead(l)).length,
          highlight:
            leads.filter(
              (l) => isAiChatLead(l) && (!l.isRead || (l.status || "new") === "new")
            ).length > 0,
        },
        {
          id: "ai_train",
          label: "AI Train",
          desc: "Train your Live Chat AI with PDF/Word files, live pricing & free LLM keys",
          count: aiDocCount > 0 ? aiDocCount : undefined,
        },
        {
          id: "popup",
          label: "Popup",
          desc: "Manage one-time entry popup graphic, copy & campaign trigger",
        },
      ],
    },
    {
      group: "Website & Pricing",
      items: [
        {
          id: "book_online",
          label: "Book Online Edit",
          desc: "Edit Hero Book Online Now popup categories, services, prices & time slots",
          count: bookOnlineServiceCount,
        },
        {
          id: "calculator",
          label: "Quote Calculator",
          desc: "Edit flat-rate prices, size tiers, hours & services on /quote",
          count: calcServiceCount,
        },
        {
          id: "homepage",
          label: "Homepage & SEO",
          desc: "Hero messaging, trust line, values, hours & metadata",
        },
        {
          id: "services",
          label: "Services & Prices",
          desc: "Homepage popular services grid & starting rates",
          count: content.popularServices.items.length,
        },
        {
          id: "faqs",
          label: "FAQs",
          desc: "Add, reorder & edit homepage frequently asked questions",
          count: content.faqs.items.length,
        },
        {
          id: "media",
          label: "Cloud Media",
          desc: "Upload, preview & manage Cloudinary images & videos",
          count: media.length,
        },
      ],
    },
    {
      group: "Hiring & Security",
      items: [
        {
          id: "careers",
          label: "Careers Applications",
          desc: "Review resumes, work photos & compare 1–5 skill ratings",
          count: apps.length,
        },
        {
          id: "account",
          label: "Account & Security",
          desc: "Manage admin password & dashboard credentials",
        },
      ],
    },
  ];

  const allNavItems = navGroups.flatMap((g) => g.items);
  const currentNav = allNavItems.find((n) => n.id === tab);

  const selectTab = (next: TabId) => {
    setTab(next);
    setMobileMenuOpen(false);
  };

  return (
    <div className="nlh-adm-shell">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="nlh-adm-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Executive Dark Sidebar */}
      <aside className={`nlh-adm-sidebar${mobileMenuOpen ? " is-open" : ""}`}>
        <div className="nlh-adm-brand">
          <div className="nlh-adm-logo-box">
            <img
              src="https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376646/nextlevelhandy/images/cropped-logo-4__png.png"
              alt="Logo"
              className="nlh-adm-logo"
            />
          </div>
          <div className="nlh-adm-brand-text">
            <strong>Next Level Admin</strong>
            <span>
              <i className="nlh-adm-online-pip" aria-hidden="true" />
              {currentUser.displayName}
            </span>
          </div>
        </div>

        <nav className="nlh-adm-nav" aria-label="Admin Navigation">
          {navGroups.map((group) => (
            <div key={group.group} className="nlh-adm-nav-group">
              <div className="nlh-adm-nav-group-label">{group.group}</div>
              {group.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  className={`nlh-adm-nav-btn${
                    tab === item.id ? " is-active" : ""
                  }`}
                >
                  <span className="nlh-adm-nav-btn-left">
                    <span className="nlh-adm-nav-ico">
                      <NavIcon id={item.id} />
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {item.count !== undefined && (
                    <span
                      className={`nlh-adm-nav-count${
                        item.highlight ? " is-unread" : ""
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="nlh-adm-side-footer">
          <Link href="/" target="_blank" className="nlh-adm-view-site">
            View Live Website ↗
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="nlh-adm-logout-btn"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Executive Workspace */}
      <main className="nlh-adm-main">
        <header className="nlh-adm-topbar">
          <div className="nlh-adm-topbar-left">
            <button
              type="button"
              className="nlh-adm-mobile-toggle"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <div>
              <div className="nlh-adm-crumb">
                <span>The Next Level Handyman LLC</span>
                <span aria-hidden="true">/</span>
                <strong>{currentNav?.label || "Dashboard"}</strong>
              </div>
              <h1>{currentNav?.label || "Dashboard"}</h1>
              <p>{currentNav?.desc || "Connected live to MongoDB Atlas & Cloudinary CDN"}</p>
            </div>
          </div>

          <div className="nlh-adm-topbar-right">
            <div className="nlh-adm-cloud-pills">
              <span className="nlh-adm-cloud-pill">
                <span className="nlh-adm-dot-live" aria-hidden="true" />
                MongoDB Live
              </span>
              <span className="nlh-adm-cloud-pill">
                <span className="nlh-adm-dot-live" aria-hidden="true" />
                Cloudinary CDN
              </span>
            </div>

            {(tab === "homepage" || tab === "services" || tab === "faqs") && (
              <button
                type="button"
                onClick={handleSaveContent}
                disabled={saving}
                className="nlh-adm-btn-primary"
              >
                {saving ? "Saving..." : "Save Changes to Live Site"}
              </button>
            )}
          </div>
        </header>

        {toast && (
          <div className={`nlh-adm-toast is-${toast.type}`} role="status">
            {toast.text}
          </div>
        )}

        {/* TAB 1: EXECUTIVE ANALYTICS OVERVIEW */}
        {tab === "overview" && (
          <AdminAnalyticsOverview
            displayName={currentUser.displayName}
            leads={leads}
            unreadLeads={unreadLeads}
            chatSessions={chatSessions}
            unreadChats={unreadChats}
            apps={apps}
            mediaCount={media.length}
            homepageServiceCount={content.popularServices.items.length}
            calcServices={calcServices}
            onNavigate={(nextTab) => selectTab(nextTab)}
          />
        )}

        {/* TAB: AI CHAT LEADS */}
        {tab === "ai_leads" && (
          <div className="nlh-adm-section">
            <AdminFormSubmissionsPanel
              mode="ai_leads"
              items={leads.filter((l) => isAiChatLead(l))}
              onRefresh={loadLeads}
              onFlash={flash}
            />
          </div>
        )}

        {/* TAB: INSTANT QUOTE BOOKINGS */}
        {tab === "quotes" && (
          <div className="nlh-adm-section">
            <AdminFormSubmissionsPanel
              mode="quotes"
              items={leads.filter((l) => isQuoteBookingLead(l))}
              onRefresh={loadLeads}
              onFlash={flash}
            />
          </div>
        )}

        {/* TAB: WEBSITE FORM SUBMISSIONS */}
        {tab === "forms" && (
          <div className="nlh-adm-section">
            <AdminFormSubmissionsPanel
              mode="all"
              items={leads}
              onRefresh={loadLeads}
              onFlash={flash}
            />
          </div>
        )}

        {/* TAB: LIVE CHAT CONSOLE */}
        {tab === "chat" && (
          <div className="nlh-adm-section">
            <AdminLiveChatPanel
              sessions={chatSessions}
              onRefresh={loadChats}
              onFlash={flash}
            />
          </div>
        )}

        {/* TAB: AI TRAIN STUDIO */}
        {tab === "ai_train" && (
          <div className="nlh-adm-section">
            <AdminAiTrainPanel
              onFlash={flash}
              onDocCountChange={setAiDocCount}
            />
          </div>
        )}

        {/* TAB: WEBSITE POPUP MANAGER */}
        {tab === "popup" && (
          <div className="nlh-adm-section">
            <AdminPopupPanel
              mediaItems={media}
              onMediaUploaded={loadAuxData}
              onFlash={flash}
            />
          </div>
        )}

        {/* TAB: BOOK ONLINE NOW POPUP EDITOR */}
        {tab === "book_online" && (
          <div className="nlh-adm-section">
            <AdminBookingEditorPanel
              onFlash={flash}
              onCountChange={setBookOnlineServiceCount}
            />
          </div>
        )}

        {/* TAB 2: HOMEPAGE & SEO */}
        {tab === "homepage" && (
          <div className="nlh-adm-section">
            <div className="nlh-adm-card">
              <h2>SEO Metadata</h2>
              <div className="nlh-adm-grid-2">
                <label className="nlh-adm-field">
                  <span>Homepage Page Title</span>
                  <input
                    value={content.seo.title}
                    onChange={(e) =>
                      setContent({ ...content, seo: { ...content.seo, title: e.target.value } })
                    }
                  />
                </label>
                <label className="nlh-adm-field">
                  <span>Canonical URL</span>
                  <input
                    value={content.seo.canonicalUrl}
                    onChange={(e) =>
                      setContent({ ...content, seo: { ...content.seo, canonicalUrl: e.target.value } })
                    }
                  />
                </label>
                <label className="nlh-adm-field nlh-adm-span-2">
                  <span>Meta Description</span>
                  <textarea
                    rows={2}
                    value={content.seo.description}
                    onChange={(e) =>
                      setContent({ ...content, seo: { ...content.seo, description: e.target.value } })
                    }
                  />
                </label>
              </div>
            </div>

            <div className="nlh-adm-card">
              <h2>Hero Section</h2>
              <div className="nlh-adm-grid-2">
                <label className="nlh-adm-field nlh-adm-span-2">
                  <span>Primary H1 Headline</span>
                  <input
                    value={content.hero.headline}
                    onChange={(e) =>
                      setContent({ ...content, hero: { ...content.hero, headline: e.target.value } })
                    }
                  />
                </label>
                <label className="nlh-adm-field nlh-adm-span-2">
                  <span>Subheadline</span>
                  <textarea
                    rows={2}
                    value={content.hero.subheadline}
                    onChange={(e) =>
                      setContent({ ...content, hero: { ...content.hero, subheadline: e.target.value } })
                    }
                  />
                </label>
                <label className="nlh-adm-field">
                  <span>Primary CTA Label</span>
                  <input
                    value={content.hero.primaryCtaText}
                    onChange={(e) =>
                      setContent({ ...content, hero: { ...content.hero, primaryCtaText: e.target.value } })
                    }
                  />
                </label>
                <label className="nlh-adm-field">
                  <span>Housecall Pro Booking URL</span>
                  <input
                    value={content.hero.primaryCtaUrl}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        hero: { ...content.hero, primaryCtaUrl: e.target.value },
                        business: { ...content.business, bookingUrl: e.target.value },
                      })
                    }
                  />
                </label>
                <label className="nlh-adm-field nlh-adm-span-2">
                  <span>Trust Line</span>
                  <input
                    value={content.hero.trustLine}
                    onChange={(e) =>
                      setContent({ ...content, hero: { ...content.hero, trustLine: e.target.value } })
                    }
                  />
                </label>
              </div>
            </div>

            <div className="nlh-adm-card">
              <h2>Why Choose Us &amp; Values Statement</h2>
              <div className="nlh-adm-grid-2">
                <label className="nlh-adm-field nlh-adm-span-2">
                  <span>Section Heading</span>
                  <input
                    value={content.whyChooseUs.heading}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        whyChooseUs: { ...content.whyChooseUs, heading: e.target.value },
                      })
                    }
                  />
                </label>
                <label className="nlh-adm-field nlh-adm-span-2">
                  <span>Values Statement</span>
                  <textarea
                    rows={3}
                    value={content.whyChooseUs.valuesStatement}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        whyChooseUs: {
                          ...content.whyChooseUs,
                          valuesStatement: e.target.value,
                        },
                      })
                    }
                  />
                </label>
                <label className="nlh-adm-field nlh-adm-span-2">
                  <span>Showcase Image URL (Cloudinary)</span>
                  <input
                    value={content.whyChooseUs.imageUrl}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        whyChooseUs: { ...content.whyChooseUs, imageUrl: e.target.value },
                      })
                    }
                  />
                </label>
              </div>
            </div>

            <div className="nlh-adm-card">
              <h2>Service Area &amp; Closing CTA</h2>
              <div className="nlh-adm-grid-2">
                <label className="nlh-adm-field nlh-adm-span-2">
                  <span>Service Area Heading</span>
                  <input
                    value={content.serviceArea.heading}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        serviceArea: { ...content.serviceArea, heading: e.target.value },
                      })
                    }
                  />
                </label>
                <label className="nlh-adm-field nlh-adm-span-2">
                  <span>Service Area Description</span>
                  <textarea
                    rows={3}
                    value={content.serviceArea.description}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        serviceArea: {
                          ...content.serviceArea,
                          description: e.target.value,
                        },
                      })
                    }
                  />
                </label>
                <label className="nlh-adm-field">
                  <span>Closing CTA Heading</span>
                  <input
                    value={content.closingCta.heading}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        closingCta: { ...content.closingCta, heading: e.target.value },
                      })
                    }
                  />
                </label>
                <label className="nlh-adm-field">
                  <span>Closing CTA Text</span>
                  <input
                    value={content.closingCta.text}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        closingCta: { ...content.closingCta, text: e.target.value },
                      })
                    }
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SERVICES & PRICES */}
        {tab === "services" && (
          <div className="nlh-adm-section">
            <div className="nlh-adm-card">
              <div className="nlh-adm-row-between">
                <div>
                  <h2>Homepage Services &amp; Starting Prices</h2>
                  <p className="nlh-adm-muted">
                    Edits here update the homepage &amp; /services display without overwriting your independent /quote calculator HTML.
                  </p>
                </div>
                <button type="button" onClick={addService} className="nlh-adm-btn-secondary">
                  + Add Service
                </button>
              </div>

              <div className="nlh-adm-list-stack">
                {content.popularServices.items.map((svc, idx) => (
                  <div key={svc.id} className="nlh-adm-item-card">
                    <div className="nlh-adm-grid-3">
                      <label className="nlh-adm-field">
                        <span>Service Name</span>
                        <input
                          value={svc.name}
                          onChange={(e) => updateService(idx, { name: e.target.value })}
                        />
                      </label>
                      <label className="nlh-adm-field">
                        <span>Starting Price</span>
                        <input
                          value={svc.startingPrice}
                          onChange={(e) => updateService(idx, { startingPrice: e.target.value })}
                        />
                      </label>
                      <label className="nlh-adm-field">
                        <span>Category</span>
                        <input
                          value={svc.category}
                          onChange={(e) => updateService(idx, { category: e.target.value })}
                        />
                      </label>
                      <label className="nlh-adm-field nlh-adm-span-2">
                        <span>Description</span>
                        <input
                          value={svc.description}
                          onChange={(e) => updateService(idx, { description: e.target.value })}
                        />
                      </label>
                      <label className="nlh-adm-field">
                        <span>Link URL</span>
                        <input
                          value={svc.href}
                          onChange={(e) => updateService(idx, { href: e.target.value })}
                        />
                      </label>
                      <label className="nlh-adm-field nlh-adm-span-2">
                        <span>Image URL (Cloudinary)</span>
                        <input
                          value={svc.image}
                          onChange={(e) => updateService(idx, { image: e.target.value })}
                        />
                      </label>
                      <div className="nlh-adm-item-actions">
                        <button
                          type="button"
                          onClick={() => removeService(idx)}
                          className="nlh-adm-btn-danger"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: FAQS */}
        {tab === "faqs" && (
          <div className="nlh-adm-section">
            <div className="nlh-adm-card">
              <div className="nlh-adm-row-between">
                <h2>FAQ Manager (Add, Edit, Delete &amp; Reorder)</h2>
                <button type="button" onClick={addFaq} className="nlh-adm-btn-secondary">
                  + Add Question
                </button>
              </div>
              <div className="nlh-adm-list-stack">
                {content.faqs.items.map((faq, idx) => (
                  <div key={faq.id} className="nlh-adm-item-card">
                    <div className="nlh-adm-row-between" style={{ marginBottom: 10 }}>
                      <strong>Question #{idx + 1}</strong>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button type="button" onClick={() => moveFaq(idx, -1)} className="nlh-adm-btn-mini">↑</button>
                        <button type="button" onClick={() => moveFaq(idx, 1)} className="nlh-adm-btn-mini">↓</button>
                        <button type="button" onClick={() => removeFaq(idx)} className="nlh-adm-btn-danger">Delete</button>
                      </div>
                    </div>
                    <label className="nlh-adm-field" style={{ marginBottom: 10 }}>
                      <span>Question</span>
                      <input
                        value={faq.question}
                        onChange={(e) => updateFaq(idx, { question: e.target.value })}
                      />
                    </label>
                    <label className="nlh-adm-field">
                      <span>Answer</span>
                      <textarea
                        rows={3}
                        value={faq.answer}
                        onChange={(e) => updateFaq(idx, { answer: e.target.value })}
                      />
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: CLOUD MEDIA */}
        {tab === "media" && (
          <div className="nlh-adm-section">
            <div className="nlh-adm-card">
              <h2>Upload Image or Video to Cloudinary</h2>
              <div className="nlh-adm-grid-2">
                <label className="nlh-adm-field">
                  <span>Alt Text Description</span>
                  <input
                    placeholder="e.g. Ceiling fan installation in Bradley IL"
                    value={uploadAlt}
                    onChange={(e) => setUploadAlt(e.target.value)}
                  />
                </label>
                <label className="nlh-adm-field">
                  <span>Select Image or Video (Max 25 MB)</span>
                  <input
                    type="file"
                    accept="image/*,video/*"
                    disabled={uploadingMedia}
                    onChange={(e) => handleMediaUpload(e.target.files?.[0] || null)}
                  />
                </label>
              </div>
              {uploadingMedia && <p className="nlh-adm-muted">Uploading to Cloudinary...</p>}
            </div>

            <div className="nlh-adm-media-grid">
              {media.map((m) => (
                <div key={m._id} className="nlh-adm-media-card">
                  <div className="nlh-adm-media-thumb">
                    {m.resourceType === "video" ? (
                      <video src={m.url} controls />
                    ) : (
                      <img src={m.url} alt={m.alt || m.fileName} loading="lazy" />
                    )}
                  </div>
                  <div className="nlh-adm-media-body">
                    <strong title={m.fileName}>{m.fileName}</strong>
                    <input
                      className="nlh-adm-alt-input"
                      defaultValue={m.alt || ""}
                      placeholder="Edit alt text..."
                      onBlur={(e) => handleUpdateAlt(m._id, e.target.value)}
                    />
                    <div className="nlh-adm-media-actions">
                      <button
                        type="button"
                        className="nlh-adm-btn-mini"
                        onClick={() => {
                          navigator.clipboard.writeText(m.url);
                          flash("ok", "Cloudinary URL copied!");
                        }}
                      >
                        Copy URL
                      </button>
                      <button
                        type="button"
                        className="nlh-adm-btn-danger"
                        onClick={() => handleDeleteMedia(m._id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: DYNAMIC QUOTE CALCULATOR EDITOR */}
        {tab === "calculator" && (
          <div className="nlh-adm-section">
            <AdminCalculatorPanel onFlash={flash} />
          </div>
        )}

        {/* TAB 7: CAREERS APPLICATIONS — EXECUTIVE ATS & INLINE CV VIEWER */}
        {tab === "careers" && (
          <div className="nlh-adm-section">
            <AdminCareersPanel
              items={apps}
              onRefresh={loadAuxData}
              onFlash={flash}
            />
          </div>
        )}

        {/* TAB: ACCOUNT & SECURITY */}
        {tab === "account" && (
          <div className="nlh-adm-section">
            <AdminAccountPanel
              initialUser={currentUser}
              onAccountUpdated={(next) => setCurrentUser(next)}
              onSiteContactUpdated={(next) =>
                setContent((prev) => ({
                  ...prev,
                  business: {
                    ...prev.business,
                    phoneDisplay: next.phoneDisplay,
                    phoneHref: next.phoneHref,
                    email: next.email,
                  },
                  hero: {
                    ...prev.hero,
                    secondaryCtaText: `Call ${next.phoneDisplay}`,
                  },
                  closingCta: {
                    ...prev.closingCta,
                    secondaryCtaText: `Call ${next.phoneDisplay}`,
                  },
                }))
              }
              onLogout={handleLogout}
              onFlash={flash}
            />
          </div>
        )}
      </main>
    </div>
  );
}
