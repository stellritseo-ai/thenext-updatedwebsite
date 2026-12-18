export type AiProviderType = "auto" | "gemini" | "groq" | "openai" | "builtin";

export interface AiChatSettings {
  enabled: boolean;
  pauseWhenAdminReplies: boolean;
  assistantName: string;
  provider: AiProviderType;
  model: string;
  hasApiKey: boolean;
  apiKeyMasked: string;
  envProviderDetected: "gemini" | "groq" | "openai" | null;
  includeWebsiteData: boolean;
  toneInstructions: string;
  customInstructions: string;
  updatedAt?: string;
}

export interface AiTrainingDocItem {
  _id: string;
  title: string;
  fileName: string;
  sourceType: "pdf" | "docx" | "doc" | "txt" | "note";
  sizeBytes: number;
  cloudinaryUrl?: string;
  charCount: number;
  chunkCount: number;
  previewText: string;
  enabled: boolean;
  createdAt: string;
}

export const AI_PROVIDER_MODELS: Record<
  Exclude<AiProviderType, "auto" | "builtin">,
  { label: string; defaultModel: string; models: string[]; freeNote: string; keyUrl: string }
> = {
  gemini: {
    label: "Google Gemini (Free Tier Available)",
    defaultModel: "gemini-3.5-flash-lite",
    models: ["gemini-3.5-flash-lite", "gemini-flash-lite-latest", "gemini-flash-latest"],
    freeNote: "Free tier via Google AI Studio — no credit card needed, handles large PDF/DOCX docs effortlessly.",
    keyUrl: "https://aistudio.google.com/apikey",
  },
  groq: {
    label: "Groq Cloud — Llama 3.3 (Free Tier Available)",
    defaultModel: "llama-3.3-70b-versatile",
    models: ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"],
    freeNote: "Generous free tier (~1,000+ chats/day), ultra-fast sub-second human-like replies.",
    keyUrl: "https://console.groq.com/keys",
  },
  openai: {
    label: "OpenAI GPT (Paid API)",
    defaultModel: "gpt-4o-mini",
    models: ["gpt-4o-mini", "gpt-4.1-mini"],
    freeNote: "Pay-as-you-go API key from OpenAI Platform.",
    keyUrl: "https://platform.openai.com/api-keys",
  },
};

export const DEFAULT_AI_CHAT_SETTINGS: AiChatSettings = {
  enabled: true,
  pauseWhenAdminReplies: true,
  assistantName: "Next Level Assistant",
  provider: "auto",
  model: "gemini-3.5-flash-lite",
  hasApiKey: false,
  apiKeyMasked: "",
  envProviderDetected: null,
  includeWebsiteData: true,
  toneInstructions:
    "You are the friendly, helpful live chat specialist exclusively for The Next Level Handyman LLC in Bradley, IL. You ONLY talk about The Next Level Handyman LLC — our handyman services, upfront flat-rate prices, $0 material markups, $125 1-hour minimum visit, hours, 30-mile service area, gift cards, careers, booking, and our uploaded training documents. Never discuss other businesses, competitors, or unrelated off-topic subjects. Speak warmly like a real local team member (use 'we' and 'our team', never claim to be Ken personally), remind visitors they can add lockbox/gate codes, directions, or promo/coupon codes in the Additional details box when booking, and keep replies concise (2–4 sentences unless listing prices).",
  customInstructions: "",
};
