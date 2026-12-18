"use client";

import React from "react";
import { useBookingModal } from "@/components/BookingModalProvider";

export default function BookOnlineTrigger({
  className,
  ariaLabel,
  onClickBefore,
  children,
}: {
  className?: string;
  ariaLabel?: string;
  onClickBefore?: () => void;
  children: React.ReactNode;
}) {
  const { openBookingModal } = useBookingModal();

  return (
    <button
      type="button"
      className={className}
      aria-label={ariaLabel}
      onClick={() => {
        onClickBefore?.();
        openBookingModal();
      }}
    >
      {children}
    </button>
  );
}
