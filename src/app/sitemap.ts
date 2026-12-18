import type { MetadataRoute } from "next";

const BASE = "https://thenextlevelhandymanllc.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    { path: "/", priority: 1.0, changeFrequency: "weekly" as const },
    { path: "/quote/", priority: 0.95, changeFrequency: "weekly" as const },
    { path: "/services/", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/handyman/", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/drywall-contractors/", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/window-installation/", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/about-us/", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/our-works/", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/reviews/", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/careers/", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/free-estimate/", priority: 0.85, changeFrequency: "monthly" as const },
    { path: "/contact-us/", priority: 0.85, changeFrequency: "monthly" as const },
    {
      path: "/2026/03/30/handyman-near-me-bradley-il/",
      priority: 0.75,
      changeFrequency: "monthly" as const,
    },
  ];

  const now = new Date();
  return routes.map((r) => ({
    url: `${BASE}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
