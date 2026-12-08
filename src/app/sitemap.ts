import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { initialCatalogueRecords } from "@/data/catalogue";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.siteUrl;
  const lastModified = new Date("2026-12-08T00:00:00.000Z");

  const coreRoutes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "", changeFrequency: "weekly", priority: 1.0 },
    { path: "/catalogue", changeFrequency: "weekly", priority: 0.8 },
    { path: "/about", changeFrequency: "monthly", priority: 0.7 },
    { path: "/help", changeFrequency: "monthly", priority: 0.7 },
    { path: "/contact", changeFrequency: "monthly", priority: 0.6 },
    { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
    { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
    { path: "/refund-policy", changeFrequency: "yearly", priority: 0.3 },
    { path: "/legal-notices", changeFrequency: "monthly", priority: 0.5 },
  ];

  const detailRoutes = initialCatalogueRecords.map((item) => ({
    url: `${baseUrl}/catalogue/${item.slug}`,
    lastModified,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  return [
    ...coreRoutes.map((route) => ({
      url: `${baseUrl}${route.path || "/"}`,
      lastModified,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...detailRoutes,
  ];
}
