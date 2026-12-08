import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { siteConfig } from "@/config/site";
import {
  buildBreadcrumbSchema,
  buildOrganizationSchema,
  buildPageMetadata,
  serializeJsonLd,
} from "@/lib/seo";

describe("SEO metadata, JSON-LD safety, sitemap & robots", () => {
  it("builds route metadata with canonical path and index directives", () => {
    const publicMeta = buildPageMetadata({
      title: "Catalogue Shell",
      description: "Explore safe placeholder preview records.",
      path: "/catalogue",
    });

    expect(publicMeta.title).toBe("Catalogue Shell");
    expect(publicMeta.alternates?.canonical).toBe("/catalogue");
    expect(publicMeta.robots).toEqual({ index: true, follow: true });

    const privateMeta = buildPageMetadata({
      title: "Admin Governance",
      description: "Restricted",
      path: "/admin",
      noIndex: true,
    });
    expect(privateMeta.robots).toEqual({ index: false, follow: false });
  });

  it("escapes < characters in serializeJsonLd to prevent script breakout", () => {
    const raw = serializeJsonLd({
      headline: "</script><script>alert(1)</script>",
    });

    expect(raw).not.toContain("<");
    expect(raw).toContain("\\u003c/script>");
  });

  it("omits Organization contactPoint when supportEmail is null and locks commerce off", () => {
    const org = buildOrganizationSchema();
    expect(org.contactPoint).toBeUndefined();
    expect(siteConfig.commerceEnabled).toBe(false);
    expect(siteConfig.explicitPublishingEnabled).toBe(false);
  });

  it("includes public preview routes in sitemap and blocks /api/, /admin/, /checkout/ in robots", () => {
    const crumbs = buildBreadcrumbSchema([
      { label: "Home", href: "/" },
      { label: "Catalogue Shell" },
    ]);
    expect(crumbs["@type"]).toBe("BreadcrumbList");

    const urls = sitemap().map((entry) => entry.url);
    expect(urls.some((u) => u.endsWith("/catalogue"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/legal-notices"))).toBe(true);
    expect(urls.some((u) => u.includes("/admin"))).toBe(false);
    expect(urls.some((u) => u.includes("/checkout"))).toBe(false);
    expect(urls.some((u) => u.includes("/api"))).toBe(false);

    const robotsRules = robots();
    const rule = Array.isArray(robotsRules.rules)
      ? robotsRules.rules[0]
      : robotsRules.rules;
    expect(rule.disallow).toContain("/api/");
    expect(rule.disallow).toContain("/admin/");
    expect(rule.disallow).toContain("/checkout/");
  });
});
