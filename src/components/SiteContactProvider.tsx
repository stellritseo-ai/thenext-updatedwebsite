"use client";

import React, { createContext, useContext, useState } from "react";
import { DEFAULT_CMS_CONTENT } from "@/lib/cms-defaults";

export interface SiteContactInfo {
  businessName: string;
  phoneDisplay: string;
  phoneHref: string;
  email: string;
  emailHref: string;
  address: string;
}

const DEFAULT_SITE_CONTACT: SiteContactInfo = {
  businessName: DEFAULT_CMS_CONTENT.business.name,
  phoneDisplay: DEFAULT_CMS_CONTENT.business.phoneDisplay,
  phoneHref: DEFAULT_CMS_CONTENT.business.phoneHref,
  email: DEFAULT_CMS_CONTENT.business.email,
  emailHref: `mailto:${DEFAULT_CMS_CONTENT.business.email}`,
  address: DEFAULT_CMS_CONTENT.business.address,
};

interface SiteContactContextValue extends SiteContactInfo {
  setSiteContact: (next: Partial<SiteContactInfo>) => void;
}

const SiteContactContext = createContext<SiteContactContextValue>({
  ...DEFAULT_SITE_CONTACT,
  setSiteContact: () => {},
});

export function SiteContactProvider({
  initialContact,
  children,
}: {
  initialContact?: Partial<SiteContactInfo>;
  children: React.ReactNode;
}) {
  const [contact, setContact] = useState<SiteContactInfo>(() => {
    const email = initialContact?.email || DEFAULT_SITE_CONTACT.email;
    return {
      businessName:
        initialContact?.businessName || DEFAULT_SITE_CONTACT.businessName,
      phoneDisplay:
        initialContact?.phoneDisplay || DEFAULT_SITE_CONTACT.phoneDisplay,
      phoneHref: initialContact?.phoneHref || DEFAULT_SITE_CONTACT.phoneHref,
      email,
      emailHref: initialContact?.emailHref || `mailto:${email}`,
      address: initialContact?.address || DEFAULT_SITE_CONTACT.address,
    };
  });

  const setSiteContact = (next: Partial<SiteContactInfo>) => {
    setContact((prev) => {
      const nextEmail = next.email ?? prev.email;
      return {
        ...prev,
        ...next,
        email: nextEmail,
        emailHref: next.emailHref || `mailto:${nextEmail}`,
      };
    });
  };

  return (
    <SiteContactContext.Provider value={{ ...contact, setSiteContact }}>
      {children}
    </SiteContactContext.Provider>
  );
}

export function useSiteContact(): SiteContactContextValue {
  return useContext(SiteContactContext);
}
