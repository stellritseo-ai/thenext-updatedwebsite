export type PopupFrequency = "once_ever" | "once_session" | "always";

export interface SitePopupConfig {
  enabled: boolean;
  campaignVersion: number;
  frequency: PopupFrequency;
  delayMs: number;
  imageUrl: string;
  imagePublicId: string;
  imageAlt: string;
  badgeText: string;
  headline: string;
  description: string;
  ctaText: string;
  ctaUrl: string;
  ctaOpenNewTab: boolean;
  secondaryText: string;
  secondaryUrl: string;
  dismissText: string;
  showTextOverlayBelow: boolean;
  updatedAt?: string;
}

export const DEFAULT_SITE_POPUP: SitePopupConfig = {
  enabled: true,
  campaignVersion: 1,
  frequency: "once_ever",
  delayMs: 1200,
  imageUrl:
    "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797390200/nextlevelhandy/images/gift-card-popup.jpg",
  imagePublicId: "nextlevelhandy/images/gift-card-popup",
  imageAlt:
    "The Next Level Handyman LLC Gift Card — The gift of a finished to-do list",
  badgeText: "Official Digital Gift Cards • No Expiration Date",
  headline: "Give the Gift of a Finished To-Do List",
  description:
    "Good for any handyman service across Bradley, Bourbonnais, Kankakee & a 30-mile radius — repairs, TV mounting, painting, honey-do lists & more.",
  ctaText: "Buy a Gift Card Now",
  ctaUrl:
    "https://checkout.yourgift.cards/f94a3fd6-c581-4cce-8e8a-eb55d421acb9",
  ctaOpenNewTab: true,
  secondaryText: "See Instant Prices",
  secondaryUrl: "/quote/",
  dismissText: "No thanks, continue to site",
  showTextOverlayBelow: true,
};
