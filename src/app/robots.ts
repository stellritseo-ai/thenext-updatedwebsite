import type { MetadataRoute } from "next";

const BLOCKED_ROBOTS = [
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "CCBot",
  "ClaudeBot",
  "Claude-Web",
  "anthropic-ai",
  "Bytespider",
  "PerplexityBot",
  "Amazonbot",
  "Meta-ExternalAgent",
  "Meta-ExternalFetcher",
  "Applebot-Extended",
  "Diffbot",
  "cohere-ai",
  "ImagesiftBot",
  "YouBot",
  "Omgilibot",
  "PetalBot",
  "Baiduspider",
  "Yandex",
  "YandexBot",
  "Sogou",
  "SeznamBot",
  "360Spider",
  "AhrefsBot",
  "SemrushBot",
  "MJ12bot",
  "DotBot",
  "BLEXBot",
  "DataForSeoBot",
  "Rogerbot",
  "MegaIndex",
  "Barkrowler",
  "ZoominfoBot",
  "SeekportBot",
  "Scrapy",
  "HTTrack",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      ...BLOCKED_ROBOTS.map((userAgent) => ({
        userAgent,
        disallow: "/",
      })),
      {
        userAgent: ["Googlebot", "Bingbot", "Applebot", "DuckDuckBot"],
        allow: "/",
        disallow: ["/api/"],
      },
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/_next/"],
      },
    ],
  };
}
