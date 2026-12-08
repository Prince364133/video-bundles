import { expect, test } from "@playwright/test";

test.describe("Single-page homepage preview safety, removed routes & SEO", () => {
  test("verifies homepage copy, zero prohibited offers/trackers, and zero sub-page menu links", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });

    await expect(
      page.getByRole("heading", { name: /Stories that bring people closer\./i }),
    ).toBeVisible();
    await expect(
      page
        .locator("#main-content")
        .getByText(/A thoughtfully curated destination for romance, connection/i),
    ).toBeVisible();

    const homeHtml = await page.content();
    expect(homeHtml).not.toMatch(
      /₹149|₹199|₹1,999|40\+ video|drive\.google\.com|fbevents|180core|pay\.vaishora/i,
    );

    // Ensure no links or buttons remain for the deleted menu & sub-pages
    await expect(page.locator("header nav")).toHaveCount(0);
    await expect(
      page.getByRole("link", {
        name: /^(Catalogue|About|Help Centre|Contact|Legal Notices|Admin Review)$/i,
      }),
    ).toHaveCount(0);

    // Ensure removed header/hero review banners are not rendered
    await expect(page.getByText(/Preview Status Disclosure/i)).toHaveCount(0);
    await expect(
      page.getByText(/Platform Preview — Under Legal, Rights & Provider Review/i),
    ).toHaveCount(0);
    await expect(page.locator("header")).not.toContainText(/Under Review/i);

    // Test interactive live Hero showcase mood switcher & Pause button
    await page.getByRole("button", { name: /Barish & Chai/i }).click();
    await expect(page.getByText(/Monsoon Veranda Edition/i)).toBeVisible();
    await page
      .getByRole("button", { name: /Pause live showcase rotation/i })
      .click();
    await expect(
      page.getByRole("button", { name: /Resume live showcase rotation/i }),
    ).toBeVisible();
  });

  test("confirms all removed sub-pages return 404 and disabled commerce endpoints return 503", async ({
    page,
  }) => {
    const removedRoutes = [
      "/catalogue",
      "/catalogue/letters-across-the-courtyard",
      "/about",
      "/help",
      "/contact",
      "/legal-notices",
      "/admin",
      "/admin/login",
      "/admin/integrations",
      "/privacy",
      "/terms",
      "/refund-policy",
    ] as const;

    for (const route of removedRoutes) {
      const res = await page.request.get(route);
      expect(res.status(), `Expected 404 for removed route ${route}`).toBe(404);
    }

    const checkoutRes = await page.request.post("/api/checkout/session", {
      data: {},
    });
    expect(checkoutRes.status()).toBe(503);

    const webhookRes = await page.request.post("/api/webhooks/180", {
      data: {},
    });
    expect(webhookRes.status()).toBe(503);

    const deliveryRes = await page.request.get("/api/delivery");
    expect(deliveryRes.status()).toBe(503);
    const deliveryJson = (await deliveryRes.json()) as { deliveryUrl?: string };
    expect(deliveryJson.deliveryUrl).toBeUndefined();
  });

  test("verifies technical SEO endpoints (sitemap.xml, robots.txt, opengraph-image, 404) & Core Web Vitals", async ({
    page,
  }) => {
    const sitemapRes = await page.request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    const sitemapXml = await sitemapRes.text();
    expect(sitemapXml).toContain("<loc>");
    expect(sitemapXml).not.toContain("/catalogue");
    expect(sitemapXml).not.toContain("/admin");

    const robotsRes = await page.request.get("/robots.txt");
    expect(robotsRes.status()).toBe(200);
    const robotsTxt = await robotsRes.text();
    expect(robotsTxt).toContain("Disallow: /api/");

    const ogRes = await page.request.get("/opengraph-image");
    expect(ogRes.status()).toBe(200);
    expect(ogRes.headers()["content-type"]).toContain("image/png");

    const notFoundRes = await page.goto("/missing-preview-route", {
      waitUntil: "networkidle",
    });
    expect(notFoundRes?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { name: /This page could not be located/i }),
    ).toBeVisible();

    await page.setViewportSize({ width: 1280, height: 900 });
    await page.addInitScript(() => {
      (window as unknown as Record<string, unknown>).__qaPerf = {
        lcp: 0,
        cls: 0,
      };
      try {
        new PerformanceObserver((list) => {
          const last = list.getEntries().at(-1);
          if (last) {
            (
              (window as unknown as Record<string, unknown>)
                .__qaPerf as Record<string, number>
            ).lcp = Math.round(last.startTime);
          }
        }).observe({ type: "largest-contentful-paint", buffered: true });
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as Array<
            PerformanceEntry & { value?: number; hadRecentInput?: boolean }
          >) {
            if (!entry.hadRecentInput && typeof entry.value === "number") {
              (
                (window as unknown as Record<string, unknown>)
                  .__qaPerf as Record<string, number>
              ).cls += entry.value;
            }
          }
        }).observe({ type: "layout-shift", buffered: true });
      } catch {
        // unsupported
      }
    });

    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForTimeout(300);

    const perf = await page.evaluate(() => {
      const nav = performance.getEntriesByType("navigation")[0] as
        | PerformanceNavigationTiming
        | undefined;
      const paint = performance.getEntriesByName("first-contentful-paint")[0];
      const obs = (window as unknown as Record<string, unknown>).__qaPerf as {
        lcp: number;
        cls: number;
      };
      return {
        ttfbMs: nav ? Math.round(nav.responseStart - nav.requestStart) : 0,
        fcpMs: paint ? Math.round(paint.startTime) : 0,
        lcpMs: obs.lcp,
        cls: Number(obs.cls.toFixed(4)),
      };
    });

    expect(perf.cls).toBeLessThan(0.1);
    expect(perf.lcpMs).toBeLessThan(4000);
    console.log("PLAYWRIGHT_WEB_VITALS:", JSON.stringify({ "/": perf }));
  });
});
