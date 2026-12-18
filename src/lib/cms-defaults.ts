export interface HeroSlide {
  id: string;
  url: string;
  alt: string;
  caption: string;
}

export interface PopularServiceItem {
  id: string;
  name: string;
  startingPrice: string;
  numericPrice: number;
  category: string;
  description: string;
  included: string;
  estimatedTime: string;
  image: string;
  href: string;
}

export interface ProcessStepItem {
  stepNumber: string;
  title: string;
  description: string;
  iconUrl: string;
}

export interface WhyChoosePoint {
  id: string;
  title: string;
  text: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface CmsSiteContent {
  seo: {
    title: string;
    description: string;
    canonicalUrl: string;
    ogImage: string;
  };
  business: {
    name: string;
    ownerName: string;
    phoneDisplay: string;
    phoneHref: string;
    email: string;
    address: string;
    bookingUrl: string;
    giftCardUrl: string;
    giftCardImage: string;
    googleReviewsUrl: string;
    serviceAreaShort: string;
    hoursWeekdays: string;
    hoursWeekend: string;
    bibleVerse: string;
  };
  hero: {
    badge: string;
    headline: string;
    subheadline: string;
    primaryCtaText: string;
    primaryCtaUrl: string;
    secondaryCtaText: string;
    giftCardCtaText: string;
    trustLine: string;
    slides: HeroSlide[];
  };
  popularServices: {
    badge: string;
    heading: string;
    intro: string;
    bottomNote: string;
    items: PopularServiceItem[];
  };
  howItWorks: {
    badge: string;
    heading: string;
    intro: string;
    ctaText: string;
    ctaUrl: string;
    steps: ProcessStepItem[];
  };
  whyChooseUs: {
    badge: string;
    heading: string;
    valuesStatement: string;
    imageUrl: string;
    imageAlt: string;
    points: WhyChoosePoint[];
  };
  serviceArea: {
    badge: string;
    heading: string;
    description: string;
    cities: string[];
  };
  faqs: {
    badge: string;
    heading: string;
    intro: string;
    imageUrl: string;
    items: FaqItem[];
  };
  closingCta: {
    badge: string;
    heading: string;
    text: string;
    primaryCtaText: string;
    primaryCtaUrl: string;
    secondaryCtaText: string;
  };
  updatedAt?: string;
}

export const HOUSECALL_PRO_BOOKING_URL =
  "https://book.housecallpro.com/book/The-Next-Level-Handyman-LLC/0f0f84140c8345cd85f07df176d6ee53";

export const GIFT_UP_CHECKOUT_URL =
  "https://checkout.yourgift.cards/f94a3fd6-c581-4cce-8e8a-eb55d421acb9";

export const GOOGLE_REVIEWS_URL =
  "https://www.google.com/maps/place/The+Next+Level+Handyman+LLC/data=!4m2!3m1!1s0x0:0xe058416277ae1f89";

export const DEFAULT_CMS_CONTENT: CmsSiteContent = {
  seo: {
    title: "Handyman in Bradley, IL | The Next Level Handyman LLC",
    description:
      "Trusted handyman serving Bradley, Bourbonnais and Kankakee. Upfront flat-rate prices, no material markups. Book online in minutes.",
    canonicalUrl: "https://thenextlevelhandymanllc.com/",
    ogImage:
      "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376644/nextlevelhandy/images/about-img__png.png",
  },
  business: {
    name: "The Next Level Handyman LLC",
    ownerName: "Ken Farris",
    phoneDisplay: "(815) 401-2059",
    phoneHref: "tel:+18154012059",
    email: "thenextlevelhandymanllc@gmail.com",
    address: "349 S Fulton Ave, Bradley, IL 60915",
    bookingUrl: HOUSECALL_PRO_BOOKING_URL,
    giftCardUrl: GIFT_UP_CHECKOUT_URL,
    giftCardImage:
      "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376646/nextlevelhandy/images/cropped-logo-4__png.png",
    googleReviewsUrl: GOOGLE_REVIEWS_URL,
    serviceAreaShort: "Serving Bradley, IL and a 30-mile radius.",
    hoursWeekdays: "Monday to Friday: 9 a.m. to 5 p.m.",
    hoursWeekend: "Saturday and Sunday: Closed.",
    bibleVerse:
      '"Whatever you do, work at it with all your heart, as working for the Lord, not for human masters." — Colossians 3:23 (NIV)',
  },
  hero: {
    badge: "Upfront Flat-Rate Pricing · Book Online in Minutes",
    headline: "Handyman Services in Bradley, IL and Kankakee County",
    subheadline:
      "Home repairs and installs done right, at a flat price you see before you book. No surprise bills, no material markups.",
    primaryCtaText: "Book Online Now",
    primaryCtaUrl: HOUSECALL_PRO_BOOKING_URL,
    secondaryCtaText: "Call (815) 401-2059",
    giftCardCtaText: "Gift Cards",
    trustLine:
      "Insured · BBB A+ Rated · 5-Star Rated on Google, Thumbtack and BBB · 3-Time Nextdoor Neighborhood Faves Winner · Family Owned in Bradley",
    slides: [
      {
        id: "slide-1",
        url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376644/nextlevelhandy/images/Banner1__png.png",
        alt: "Handyman home repairs and precision carpentry in Bradley, IL by The Next Level Handyman LLC",
        caption: "Handyman Repairs & Installs",
      },
      {
        id: "slide-2",
        url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376644/nextlevelhandy/images/banner2__png.png",
        alt: "Fixture installations, lighting upgrades, and home maintenance across Kankakee County",
        caption: "Fixtures, Fans & Home Installs",
      },
      {
        id: "slide-3",
        url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376645/nextlevelhandy/images/banner3__png.png",
        alt: "Trusted local handyman repairs with upfront flat-rate pricing in Bradley, Bourbonnais and Kankakee",
        caption: "Flat-Rate Upfront Pricing",
      },
    ],
  },
  popularServices: {
    badge: "Upfront Flat-Rate Pricing",
    heading: "Popular Handyman Services with Upfront Prices",
    intro:
      "Pick your service, see the price, and book a time that works for you. Each service below should link to its own page once those are built.",
    bottomNote:
      "Don't see your project? Request an estimate and we'll get back to you.",
    items: [
      {
        id: "tv-mounting",
        name: "TV mounting",
        startingPrice: "$185",
        numericPrice: 185,
        category: "Mounting & Installs",
        description:
          "Secure stud mounting, level alignment, and clean hardware setup for your flat-screen TV.",
        included:
          "Standard stud mount installation on drywall; customer supplies mount.",
        estimatedTime: "1.5 hrs",
        image:
          "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797540533/nextlevelhandy/services/tv-mounting.jpg",
        href: "/quote/?service=tv-mounting",
      },
      {
        id: "light-fixture-replacement",
        name: "Light fixture replacement",
        startingPrice: "$150",
        numericPrice: 150,
        category: "Electrical & Lighting",
        description:
          "Swap outdated interior or exterior light fixtures safely on existing electrical boxes.",
        included:
          "Removal of old fixture and installation of customer-provided fixture on existing box.",
        estimatedTime: "1 hr",
        image:
          "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797540534/nextlevelhandy/services/light-fixture-replacement.jpg",
        href: "/quote/?service=light-fixture-replacement",
      },
      {
        id: "ceiling-fan-installation",
        name: "Ceiling fan installation",
        startingPrice: "$225",
        numericPrice: 225,
        category: "Electrical & Lighting",
        description:
          "Balanced, wobble-free ceiling fan assembly and installation on an existing fan-rated box.",
        included:
          "Fan assembly, mounting on existing rated box, wiring hookup, and balance test.",
        estimatedTime: "1.5–2 hrs",
        image:
          "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797540535/nextlevelhandy/services/ceiling-fan-installation.jpg",
        href: "/quote/?service=ceiling-fan-installation",
      },
      {
        id: "faucet-replacement",
        name: "Faucet replacement",
        startingPrice: "$200",
        numericPrice: 200,
        category: "Plumbing Fixtures",
        description:
          "Leak-free kitchen, bathroom, or utility faucet replacement with supply-line check.",
        included:
          "Remove existing faucet, install customer-supplied faucet, and test for leaks.",
        estimatedTime: "1.5 hrs",
        image:
          "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797540536/nextlevelhandy/services/faucet-replacement.jpg",
        href: "/quote/?service=faucet-replacement",
      },
      {
        id: "toilet-installation",
        name: "Toilet installation",
        startingPrice: "$225",
        numericPrice: 225,
        category: "Plumbing Fixtures",
        description:
          "Complete removal of old unit and clean installation of your new toilet with fresh wax ring.",
        included:
          "Old toilet removal, new wax ring & bolts, water hookup, level check, and flush test.",
        estimatedTime: "1.5–2 hrs",
        image:
          "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797540537/nextlevelhandy/services/toilet-installation.jpg",
        href: "/quote/?service=toilet-installation",
      },
      {
        id: "drywall-patch",
        name: "Drywall patch",
        startingPrice: "$250",
        numericPrice: 250,
        category: "Drywall & Surfaces",
        description:
          "Clean drywall patching, taping, mudding, and smooth sanding for holes and wall damage.",
        included:
          "Backing, patch board, tape, compound coats, and sanding ready for paint.",
        estimatedTime: "2 hrs",
        image:
          "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797540538/nextlevelhandy/services/drywall-patch.jpg",
        href: "/drywall-contractors/",
      },
      {
        id: "interior-wall-painting",
        name: "Interior wall painting",
        startingPrice: "$450",
        numericPrice: 450,
        category: "Painting",
        description:
          "Crisp cut-in lines, drop-cloth protection, and even two-coat interior room wall painting.",
        included:
          "Surface prep, masking, floor protection, and two coats on standard room walls.",
        estimatedTime: "4 hrs",
        image:
          "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797540539/nextlevelhandy/services/interior-wall-painting.jpg",
        href: "/quote/?service=interior-wall-painting",
      },
      {
        id: "ceiling-painting",
        name: "Ceiling painting",
        startingPrice: "$350",
        numericPrice: 350,
        category: "Painting",
        description:
          "Bright, streak-free flat ceiling painting with clean wall-line masking and floor coverage.",
        included:
          "Prep, masking, drop cloths, and even ceiling paint coverage.",
        estimatedTime: "3 hrs",
        image:
          "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797540540/nextlevelhandy/services/ceiling-painting.jpg",
        href: "/quote/?service=ceiling-painting",
      },
      {
        id: "furniture-assembly",
        name: "Furniture assembly",
        startingPrice: "$200",
        numericPrice: 200,
        category: "Home Projects",
        description:
          "Sturdy, accurate assembly of bookcases, dressers, desks, beds, and flat-pack furniture.",
        included:
          "Complete assembly, hardware tightening, leveling, and packaging tidy-up.",
        estimatedTime: "1.5 hrs",
        image:
          "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797540542/nextlevelhandy/services/furniture-assembly.jpg",
        href: "/quote/?service=furniture-assembly",
      },
      {
        id: "gutter-cleaning",
        name: "Gutter cleaning",
        startingPrice: "$150",
        numericPrice: 150,
        category: "Exterior Maintenance",
        description:
          "Clear leaves and debris from gutters and check downspout flow to protect your roof and foundation.",
        included:
          "Hand clearing of accessible gutters, downspout check, and debris cleanup.",
        estimatedTime: "1.5 hrs",
        image:
          "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797540543/nextlevelhandy/services/gutter-cleaning.jpg",
        href: "/quote/?service=gutter-cleaning",
      },
      {
        id: "dryer-vent-cleaning",
        name: "Dryer vent cleaning",
        startingPrice: "$150",
        numericPrice: 150,
        category: "Exterior Maintenance",
        description:
          "Remove built-up lint from dryer vent lines to improve drying efficiency and reduce fire risk.",
        included:
          "Disconnect, rotary brush & vacuum lint clearing, reconnect, and airflow check.",
        estimatedTime: "1 hr",
        image:
          "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797540544/nextlevelhandy/services/dryer-vent-cleaning.jpg",
        href: "/quote/?service=dryer-vent-cleaning",
      },
      {
        id: "outlet-switch-smoke-detector",
        name: "Outlet, switch and smoke detector replacement",
        startingPrice: "$125",
        numericPrice: 125,
        category: "Electrical & Lighting",
        description:
          "Replace worn outlets, GFCI receptacles, wall switches, dimmers, or hardwired smoke alarms.",
        included:
          "Safe swap on existing wiring with voltage test and cover plate alignment.",
        estimatedTime: "1 hr",
        image:
          "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797540545/nextlevelhandy/services/outlet-switch-smoke-detector.jpg",
        href: "/quote/?service=outlet-switch-smoke-detector",
      },
      {
        id: "door-repair-adjustment",
        name: "Door repair and adjustment",
        startingPrice: "$125",
        numericPrice: 125,
        category: "Doors & Hardware",
        description:
          "Fix sticking, rubbing, or misaligned interior/exterior doors, hinges, latches, and locksets.",
        included:
          "Hinge tightening/adjustment, strike plate alignment, or hardware swap.",
        estimatedTime: "1 hr",
        image:
          "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797540547/nextlevelhandy/services/door-repair-adjustment.jpg",
        href: "/quote/?service=door-repair-adjustment",
      },
      {
        id: "grab-bar-installation",
        name: "Grab bar installation",
        startingPrice: "$140",
        numericPrice: 140,
        category: "Safety & Accessibility",
        description:
          "Heavy-duty bathroom and hallway safety grab bars anchored securely into framing or rated mounts.",
        included:
          "Stud/anchor mounting, silicone seal in wet areas, and load stability test.",
        estimatedTime: "1 hr",
        image:
          "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797540553/nextlevelhandy/services/grab-bar-installation.jpg",
        href: "/quote/?service=grab-bar-installation",
      },
      {
        id: "blind-curtain-rod-installation",
        name: "Blind and curtain rod installation",
        startingPrice: "$125",
        numericPrice: 125,
        category: "Mounting & Installs",
        description:
          "Precision-leveled installation of window blinds, shades, brackets, and decorative curtain rods.",
        included:
          "Measurement, bracket anchoring, level check, and smooth operation test.",
        estimatedTime: "1 hr",
        image:
          "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797540556/nextlevelhandy/services/blind-curtain-rod-installation.jpg",
        href: "/quote/?service=blind-curtain-rod-installation",
      },
    ],
  },
  howItWorks: {
    badge: "Simple Online Booking",
    heading: "Book Your Handyman in 3 Easy Steps",
    intro:
      "See your upfront flat-rate price, pick a real opening on our calendar, and get your home repair list handled right the first time.",
    ctaText: "Book Online Now",
    ctaUrl: HOUSECALL_PRO_BOOKING_URL,
    steps: [
      {
        stepNumber: "01",
        title: "Pick your service.",
        description:
          "Choose from our list and see the price upfront, with what's included spelled out.",
        iconUrl:
          "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376656/nextlevelhandy/images/process1__png.png",
      },
      {
        stepNumber: "02",
        title: "Choose a time.",
        description:
          "Our calendar shows real openings, and we reserve enough time to finish your job right.",
        iconUrl:
          "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376656/nextlevelhandy/images/process2__png.png",
      },
      {
        stepNumber: "03",
        title: "We show up and get it done.",
        description:
          "You'll get a reminder before we arrive, and you pay when the work is complete.",
        iconUrl:
          "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376656/nextlevelhandy/images/process3__png.png",
      },
    ],
  },
  whyChooseUs: {
    badge: "Why Choose Us",
    heading:
      "Why Homeowners in Kankakee County Choose The Next Level Handyman",
    valuesStatement:
      "Honor. Respect. Integrity. We work at every job with all our heart, as working for the Lord. That means we show up when we say we will, treat your home with respect, and tell you the truth about the work and the price.",
    imageUrl:
      "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376655/nextlevelhandy/images/ken__jpg.jpg",
    imageAlt:
      "The Next Level Handyman LLC team serving Bradley, IL and Kankakee County",
    points: [
      {
        id: "upfront-pricing",
        title: "Honest, upfront pricing.",
        text: "You see the price before you book. Many contractors mark up materials 20% or more. We don't. What we pay is what we charge you.",
      },
      {
        id: "30-years",
        title: "30+ years of experience.",
        text: "The Next Level Handyman brings 30+ years of experience fixing, building and improving homes in our area.",
      },
      {
        id: "clear-scope",
        title: "Clear about what's included.",
        text: "Every service lists exactly what's covered and what isn't, so there are no surprises.",
      },
      {
        id: "insured-bbb",
        title: "Insured and BBB A+ rated.",
        text: "We stand behind our work.",
      },
      {
        id: "five-star",
        title: "5-star rated and award-winning.",
        text: "Rated 5 stars on Google, Thumbtack and BBB, and voted a Nextdoor Neighborhood Faves winner three years in a row (2024, 2025 and 2026) by our neighbors.",
      },
    ],
  },
  serviceArea: {
    badge: "30-Mile Coverage",
    heading: "Proudly Serving Bradley, IL and a 30-Mile Radius",
    description:
      "We serve homes within 30 miles of Bradley across Kankakee County and nearby parts of Iroquois and Will County. Outside our area? Call us, and a small per-mile trip charge may apply.",
    cities: [
      "Bradley, IL",
      "Bourbonnais, IL",
      "Kankakee, IL",
      "Manteno, IL",
      "Momence, IL",
      "Grant Park, IL",
      "Herscher, IL",
      "Bonfield, IL",
      "Aroma Park, IL",
      "Hopkins Park, IL",
      "Reddick, IL",
      "Chebanse, IL",
      "St. Anne, IL",
      "Watseka, IL (Iroquois)",
      "Clifton, IL (Iroquois)",
      "Ashkum, IL (Iroquois)",
      "Peotone, IL (Will)",
      "Beecher, IL (Will)",
      "Wilmington, IL (Will)",
      "Manhattan, IL (Will)",
    ],
  },
  faqs: {
    badge: "Common Inquiries",
    heading: "Frequently Asked Questions",
    intro:
      "Straightforward answers about our upfront flat-rate pricing, minimum visit charge, materials, and scheduling. Need direct help? Call us at (815) 401-2059.",
    imageUrl:
      "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376646/nextlevelhandy/images/faq-bg__png.png",
    items: [
      {
        id: "faq-pricing",
        question: "How does your pricing work?",
        answer:
          "Most jobs have a flat price you see before you book, with what's included listed for each service. Work outside that scope is billed at our hourly rate, and we always tell you before we start.",
      },
      {
        id: "faq-minimum",
        question: "Is there a minimum charge?",
        answer:
          "Yes. Every visit has a 1-hour minimum service charge of $125, which covers travel and setup. Same-visit add-on pricing applies only to services that have an \"Additional ... (same visit)\" line in our price list (such as an additional ceiling fan at $175 or additional shelf at $60); services without a same-visit line, like TV mounting, are full price each.",
      },
      {
        id: "faq-materials",
        question: "Do I need to buy the materials?",
        answer:
          "For most installs, such as faucets, fixtures, fans and TVs, you provide the item so you get exactly the style you want. If we buy materials, you pay exactly what we paid, with no markup.",
      },
      {
        id: "faq-pickup",
        question: "What if I can't pick up the item myself?",
        answer:
          "We can pick it up for you. You pay our drive time, usually about 1 hour, plus the item at receipt cost.",
      },
      {
        id: "faq-remodeling",
        question: "Do you do remodeling?",
        answer:
          "We focus on handyman repairs and small projects so we can serve customers quickly. For full kitchen or bathroom remodels, we're happy to refer you to a trusted local contractor.",
      },
      {
        id: "faq-insured",
        question: "Are you insured?",
        answer:
          "Yes. The Next Level Handyman LLC is insured and BBB A+ rated.",
      },
    ],
  },
  closingCta: {
    badge: "Upfront Prices · Book Online in Minutes",
    heading: "Ready to Check That Project Off Your List?",
    text: "Book online in minutes, or give us a call. We'll take care of the rest.",
    primaryCtaText: "Book Online Now",
    primaryCtaUrl: HOUSECALL_PRO_BOOKING_URL,
    secondaryCtaText: "Call (815) 401-2059",
  },
};

