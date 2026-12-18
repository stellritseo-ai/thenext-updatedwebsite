"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import BookOnlineModal from "@/components/BookOnlineModal";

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
  const [isOpen, setIsOpen] = useState(false);

  const openBookingModal = useCallback(() => setIsOpen(true), []);
  const closeBookingModal = useCallback(() => setIsOpen(false), []);

  return (
    <BookingModalContext.Provider
      value={{ openBookingModal, closeBookingModal, isOpen }}
    >
      {children}
      {isOpen && <BookOnlineModal onClose={closeBookingModal} />}
    </BookingModalContext.Provider>
  );
}
