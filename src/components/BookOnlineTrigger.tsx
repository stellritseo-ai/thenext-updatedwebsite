"use client";

import React from "react";
import {
  useBookingModal,
  HCP_BOOKING_TOKEN,
  HCP_ORG_NAME,
} from "@/components/BookingModalProvider";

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
      data-token={HCP_BOOKING_TOKEN}
      data-orgname={HCP_ORG_NAME}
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
