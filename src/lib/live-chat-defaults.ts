export interface LiveChatSettings {
  enabled: boolean;
  isOnline: boolean;
  launcherLabel: string;
  logoUrl: string;
  headerTitle: string;
  onlineStatusText: string;
  offlineStatusText: string;
  agentDisplayName: string;
  welcomeTag: string;
  welcomeHeading: string;
  welcomeSubtext: string;
  autoReplyMessage: string;
  offlineAutoReplyMessage: string;
  phoneDisplay: string;
  phoneHref: string;
  bookingUrl: string;
  quickTopics: string[];
  quickReplies: string[];
  updatedAt?: string;
}

export const DEFAULT_LIVE_CHAT_SETTINGS: LiveChatSettings = {
  enabled: true,
  isOnline: true,
  launcherLabel: "Live Chat",
  logoUrl:
    "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376646/nextlevelhandy/images/cropped-logo-4__png.png",
  headerTitle: "The Next Level Handyman",
  onlineStatusText: "Live Chat • Bradley, IL",
  offlineStatusText: "Leave a Message • Replies Mon–Fri 9–5",
  agentDisplayName: "The Next Level Handyman Team",
  welcomeTag: "Upfront Flat-Rate Handyman Help",
  welcomeHeading: "Hi there! How can we help today?",
  welcomeSubtext:
    "Start a live chat with our team in Bradley, IL. Ask about services, pricing, or scheduling — we reply right here.",
  autoReplyMessage:
    "Thanks for reaching out, {name}! Our team has received your message in our live dashboard and will reply right here shortly. Need us right away? Call (815) 401-2059.",
  offlineAutoReplyMessage:
    "Thanks for your message, {name}! Our office hours are Monday–Friday 9 AM–5 PM. Your message is saved in our dashboard and we'll respond as soon as we're back — or you can book online 24/7.",
  phoneDisplay: "(815) 401-2059",
  phoneHref: "tel:+18154012059",
  bookingUrl:
    "https://book.housecallpro.com/book/The-Next-Level-Handyman-LLC/0f0f84140c8345cd85f07df176d6ee53",
  quickTopics: [
    "Get a price estimate",
    "Book a handyman",
    "Question about a service",
    "Check availability",
  ],
  quickReplies: [
    "Hi! Thanks for reaching out to The Next Level Handyman LLC. How can we help today?",
    "You can view our upfront flat-rate prices anytime on our Instant Price Calculator at /quote/.",
    "We'd love to get that taken care of! Would you like to book online or call us at (815) 401-2059?",
    "We serve Bradley, Bourbonnais, Kankakee, and a 30-mile radius (Mon–Fri, 9 AM–5 PM).",
  ],
};
