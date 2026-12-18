"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import BookOnlineModal from "@/components/BookOnlineModal";

// Keep our custom in-site BookOnlineModal preserved in codebase, hidden for now
// while using Housecall Pro's official on-site embed modal (HCPWidget.openModal).
const USE_HOUSECALL_PRO_MODAL = true;

export const HCP_ORG_NAME = "The-Next-Level-Handyman-LLC";
export const HCP_BOOKING_TOKEN = "0f0f84140c8345cd85f07df176d6ee53";
const HCP_SCRIPT_SRC = `https://online-booking.housecallpro.com/script.js?token=${HCP_BOOKING_TOKEN}&orgName=${HCP_ORG_NAME}`;

declare global {
  interface Window {
    HCPWidget?: {
      openModal: () => void;
      openModalWithParams?: (params: Record<string, unknown>) => void;
    };
  }
}

interface BookingModalContextValue {
  openBookingModal: () => void;
  closeBookingModal: () => void;
  isOpen: boolean;
}

const BookingModalContext = createContext<BookingModalContextValue>({
  openBookingModal: () => {},
  closeBookingModal: () => {},
  isOpen: false,
});

export function useBookingModal() {
  return useContext(BookingModalContext);
}

export function BookingModalProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdminRoute = Boolean(pathname && pathname.startsWith("/admin"));

  const [isOpen, setIsOpen] = useState(false);
  const [pendingOpen, setPendingOpen] = useState(false);

  const triggerHcpModal = useCallback(() => {
    if (typeof window === "undefined") return false;
    if (window.HCPWidget && typeof window.HCPWidget.openModal === "function") {
      window.HCPWidget.openModal();
      return true;
    }
    return false;
  }, []);

  // If visitor clicked Book Online Now while the async HCP script was still initializing,
  // automatically open the modal as soon as window.HCPWidget becomes available.
  useEffect(() => {
    if (!pendingOpen) return;
    let attempts = 0;
    const timer = window.setInterval(() => {
      attempts += 1;
      if (triggerHcpModal() || attempts >= 40) {
        window.clearInterval(timer);
        setPendingOpen(false);
      }
    }, 150);
    return () => window.clearInterval(timer);
  }, [pendingOpen, triggerHcpModal]);

  const openBookingModal = useCallback(() => {
    if (USE_HOUSECALL_PRO_MODAL) {
      if (!triggerHcpModal()) {
        setPendingOpen(true);
      }
      return;
    }
    setIsOpen(true);
  }, [triggerHcpModal]);

  const closeBookingModal = useCallback(() => setIsOpen(false), []);

  return (
    <BookingModalContext.Provider
      value={{ openBookingModal, closeBookingModal, isOpen }}
    >
      {children}

      {/* Official Housecall Pro On-Site Booking Modal Script (opens right on our site, no redirect) */}
      {USE_HOUSECALL_PRO_MODAL && !isAdminRoute && (
        <Script
          id="housecallpro-online-booking-widget"
          src={HCP_SCRIPT_SRC}
          strategy="afterInteractive"
          onLoad={() => {
            if (pendingOpen && triggerHcpModal()) {
              setPendingOpen(false);
            }
          }}
        />
      )}

      {/* Custom Booking Modal preserved & hidden while USE_HOUSECALL_PRO_MODAL is active */}
      {!USE_HOUSECALL_PRO_MODAL && isOpen && (
        <BookOnlineModal onClose={closeBookingModal} />
      )}
    </BookingModalContext.Provider>
  );
}
