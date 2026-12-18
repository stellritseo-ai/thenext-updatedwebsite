import rawCatalog from "@/data/bookingCatalog.json";

export interface BookingServiceItem {
  uuid: string;
  name: string;
  description: string;
  priceCents: number;
  bookableAs: "job" | "estimate" | string;
}

export interface BookingSubcategoryItem {
  uuid: string;
  name: string;
  services: BookingServiceItem[];
}

export interface BookingCategoryItem {
  uuid: string;
  name: string;
  subcategories: BookingSubcategoryItem[];
  directServices: BookingServiceItem[];
}

export interface BookingModalConfig {
  headerTitle: string;
  headerSubtitle: string;
  industryLabel: string;
  step1Heading: string;
  step1Subtitle: string;
  step2Heading: string;
  step2Subtitle: string;
  allowPhotoUpload: boolean;
  maxPhotos: number;
  step3Heading: string;
  step3Subtitle: string;
  addressHelperText: string;
  smsConsentText: string;
  termsUrl: string;
  privacyUrl: string;
  step4Heading: string;
  scheduleNote: string;
  arrivalWindows: string[];
  step5Heading: string;
  submitButtonLabel: string;
  payNote: string;
  phoneDisplay: string;
  categories: BookingCategoryItem[];
  updatedAt?: string;
}

export const DEFAULT_BOOKING_MODAL_CONFIG: BookingModalConfig = {
  headerTitle: "The Next Level Handyman LLC",
  headerSubtitle: "Online Service Booking · Bradley, IL",
  industryLabel: rawCatalog.industry || "Handyman",
  step1Heading: "What can we do for you?",
  step1Subtitle:
    "Choose a category below or search all flat-rate services with upfront pricing.",
  step2Heading: "Additional details (optional)",
  step2Subtitle:
    "Have a lockbox code, gate or door code, parking directions, or a promotion/coupon code? Add it in the Additional details box below — plus optional photos so our team arrives prepared.",
  allowPhotoUpload: true,
  maxPhotos: 10,
  step3Heading: "Add your contact details",
  step3Subtitle:
    "We'll send appointment reminders and arrival updates here.",
  addressHelperText:
    "Please add the address where you want the service to take place.",
  smsConsentText:
    "By checking this box, I consent to receive marketing and promotional text messages from The Next Level Handyman LLC at the phone number I have provided above. Message and data rates may apply. Message frequency varies. Reply HELP for help and STOP to stop.",
  termsUrl: "https://client.housecallpro.com/marketing/terms",
  privacyUrl: "https://client.housecallpro.com/marketing/privacy",
  step4Heading: "Pick an arrival window",
  scheduleNote:
    "Business hours: Monday–Friday, 9 AM–5 PM CST (Saturday & Sunday closed).",
  arrivalWindows: [
    "9:00 AM - 10:00 AM",
    "10:00 AM - 11:00 AM",
    "11:00 AM - 12:00 PM",
    "1:00 PM - 2:00 PM",
    "2:00 PM - 3:00 PM",
    "3:00 PM - 4:00 PM",
  ],
  step5Heading: "Booking confirmation",
  submitButtonLabel: "Book my appointment →",
  payNote:
    "No payment required today — pay only when the work is complete.",
  phoneDisplay: "(815) 401-2059",
  categories: rawCatalog.categories as BookingCategoryItem[],
};

export function countBookingTotals(categories: BookingCategoryItem[]) {
  let subcategories = 0;
  let services = 0;
  for (const c of categories) {
    subcategories += c.subcategories.length;
    services += c.directServices.length;
    for (const sub of c.subcategories) {
      services += sub.services.length;
    }
  }
  return { categories: categories.length, subcategories, services };
}
