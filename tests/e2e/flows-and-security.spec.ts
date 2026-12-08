import { expect, test } from "@playwright/test";

test.describe("Platform preview safety, admin governance RBAC, disabled commerce & SEO", () => {
  test("verifies homepage copy, zero prohibited offers/trackers, catalogue shell, detail template & legal reporting", async ({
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
    expect(homeHtml).not.toMatch(/₹149|₹199|₹1,999|40\+ video|drive\.google\.com|fbevents|180core|pay\.vaishora/i);

    await page.goto("/catalogue", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Date Nights/i }).click();
    await page.getByRole("link", { name: /View Preview Template/i }).first().click();

    await expect(page).toHaveURL(/\/catalogue\//);
    await expect(page.getByText(/Media Playback Disabled/i)).toBeVisible();
    await expect(page.getByText(/Commerce Placeholder — Purchasing Disabled/i)).toBeVisible();

    await page.goto("/legal-notices", { waitUntil: "networkidle" });
    await page.getByLabel(/Your Full Name/i).fill("Compliance Reviewer");
    await page.getByLabel(/Reply Email Address/i).fill("legal@example.org");
    await page
      .getByLabel(/Basis of Notice/i)
      .fill("Submitting an end-to-end verification notice for audit trail QA.");
    await page
      .getByRole("button", { name: /Submit Legal \/ Removal Request/i })
      .click();

    await expect(
      page.getByText(/Legal \/ Removal Request Recorded/i),
    ).toBeVisible();
  });

  test("enforces disabled commerce endpoints, unauthenticated /admin redirect, and real admin RBAC flow", async ({
    page,
  }) => {
    // Commerce & delivery endpoints must return 503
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

    // Unauthenticated /api/admin/* -> 401; /admin & /admin/integrations -> redirect to /admin/login
    const unauthApi = await page.request.get("/api/admin/catalogue");
    expect(unauthApi.status()).toBe(401);

    await page.goto("/admin/integrations", { waitUntil: "networkidle" });
    await expect(page).toHaveURL(/\/admin\/login/);

    await page.goto("/admin", { waitUntil: "networkidle" });
    await expect(page).toHaveURL(/\/admin\/login/);

    // Sign in as E2E Admin
    await page.getByLabel(/Administrator Email/i).fill("admin@preview.test");
    await page.getByLabel(/Password/i).fill("E2eAdminPass#2026");
    await page.getByRole("button", { name: /Sign In to Governance/i }).click();

    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByText(/Role: ADMIN/i)).toBeVisible();

    // Create a new catalogue record -> defaults to DRAFT
    await page.getByLabel(/Internal Title/i).fill("E2E Romantic Vignette");
    await page.getByLabel(/Content Source/i).fill("Internal Studio QA");
    await page
      .getByLabel(/Description/i)
      .fill("A safe non-explicit vignette created during E2E QA.");
    await page.getByRole("button", { name: /Create Record \(DRAFT\)/i }).click();
    await expect(page.getByText(/in default DRAFT state/i)).toBeVisible();

    // Attempt premature transition to APPROVED -> blocked by governance checks
    await page.getByLabel(/Next Publication Status/i).selectOption("APPROVED");
    await page
      .getByLabel(/Mandatory Audit Reason/i)
      .fill("Attempting premature approval during E2E test");
    await page.getByRole("button", { name: /Transition to APPROVED/i }).click();
    await expect(page.getByText(/Transition from DRAFT to APPROVED|Cannot mark record APPROVED/i)).toBeVisible();

    // Verify Audit Log tab shows events
    await page.getByRole("tab", { name: /Audit Log/i }).click();
    await expect(page.getByText(/CATALOGUE_CREATE/i)).toBeVisible();
    await expect(page.getByText(/CATALOGUE_TRANSITION_BLOCKED/i)).toBeVisible();

    // Verify dedicated /admin/integrations Integration Readiness Matrix renders DISABLED / NOT APPROVED gates
    await page.goto("/admin/integrations", { waitUntil: "networkidle" });
    await expect(
      page.getByRole("heading", { name: /Integration Readiness Matrix/i }),
    ).toBeVisible();
    await expect(page.getByText(/DISABLED \/ NOT APPROVED/i).first()).toBeVisible();
    await expect(
      page.getByText(/Payment Processor Integration/i),
    ).toBeVisible();
    await expect(
      page.getByText(/Media Storage & Signed Playback Provider/i),
    ).toBeVisible();
    await expect(page.getByText(/Legal Counsel Sign-Off/i)).toBeVisible();

    // Return to /admin and sign out -> confirms /admin redirects back to login
    await page.goto("/admin", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Sign Out/i }).click();
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("verifies technical SEO endpoints (sitemap.xml, robots.txt, opengraph-image, 404) & Core Web Vitals", async ({
    page,
  }) => {
    const sitemapRes = await page.request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    const sitemapXml = await sitemapRes.text();
    expect(sitemapXml).toContain("/catalogue");
    expect(sitemapXml).not.toContain("/admin");

    const robotsRes = await page.request.get("/robots.txt");
    expect(robotsRes.status()).toBe(200);
    const robotsTxt = await robotsRes.text();
    expect(robotsTxt).toContain("Disallow: /api/");
    expect(robotsTxt).toContain("Disallow: /admin/");
    expect(robotsTxt).toContain("Disallow: /checkout/");

    const ogRes = await page.request.get("/opengraph-image");
    expect(ogRes.status()).toBe(200);
    expect(ogRes.headers()["content-type"]).toContain("image/png");

    const notFoundRes = await page.goto("/missing-preview-route", {
      waitUntil: "networkidle",
    });
    expect(notFoundRes?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { name: /This story page could not be located/i }),
    ).toBeVisible();

    // Record Web Vitals on Home & Catalogue
    await page.setViewportSize({ width: 1280, height: 900 });
    const vitals: Record<string, unknown> = {};
    for (const route of ["/", "/catalogue"] as const) {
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

      await page.goto(route, { waitUntil: "networkidle" });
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
      vitals[route] = perf;
    }
    console.log("PLAYWRIGHT_WEB_VITALS:", JSON.stringify(vitals));
  });
});
