import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { siteConfig } from "@/config/site";
import {
  buildOrganizationSchema,
  buildPageMetadata,
  serializeJsonLd,
} from "@/lib/seo";

describe("SEO metadata, JSON-LD safety, sitemap & robots", () => {
  it("builds route metadata with canonical path and index directives", () => {
    const publicMeta = buildPageMetadata({
      title: "Crimson Romance — Stories that bring people closer.",
      description: "Preview page",
      path: "/",
      absoluteTitle: true,
    });

    expect(publicMeta.title).toEqual({
      absolute: "Crimson Romance — Stories that bring people closer.",
    });
    expect(publicMeta.alternates?.canonical).toBe("/");
    expect(publicMeta.robots).toEqual({ index: true, follow: true });
  });

  it("escapes < characters in serializeJsonLd to prevent script breakout", () => {
    const raw = serializeJsonLd({
      headline: "</script><script>alert(1)</script>",
    });

    expect(raw).not.toContain("<");
    expect(raw).toContain("\\u003c/script>");
  });

  it("keeps commerce and explicit publishing disabled in siteConfig", () => {
    const org = buildOrganizationSchema();
    expect(org.name).toBe("Crimson Romance");
    expect(org.contactPoint).toBeUndefined();
    expect(siteConfig.commerceEnabled).toBe(false);
    expect(siteConfig.explicitPublishingEnabled).toBe(false);
  });

  it("restricts sitemap to homepage and disallows /api/ in robots", () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toEqual([`${siteConfig.siteUrl}/`]);

    const robotsRules = robots();
    const rule = Array.isArray(robotsRules.rules)
      ? robotsRules.rules[0]
      : robotsRules.rules;
    expect(rule.allow).toBe("/");
    expect(rule.disallow).toContain("/api/");
  });
});
