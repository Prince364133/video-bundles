# QA_REPORT.md — Quality Assurance & Verification Report

**QA Date:** 2026-12-08  
**Branch:** `feat/romantic-platform-transformation`  
**Build Under Test:** `crimson-romance-preview@0.2.0` (`next build` — Next.js `16.5.1` Turbopack)  
**Scope:** Standalone single-page preview (`/`) after removal of header navigation bar, mobile drawer, and all sub-pages (`/catalogue`, `/about`, `/help`, `/contact`, `/legal-notices`, `/admin`, `/privacy`, `/terms`, `/refund-policy`).

---

## 1. Automated Verification Summary

| Check | Command | Outcome | Notes |
| --- | --- | --- | --- |
| Security dependency audit | `npm audit` | **PASS** (`0` vulnerabilities) | Verified with proxy CA intact |
| Clean production build | `npm run build` (`next build`) | **PASS** (`0` errors, `0` warnings) | Clean `.next` build: `7` static outputs + `3` disabled commerce stubs |
| TypeScript static check | `npm run type-check` (`tsc --noEmit`) | **PASS** (`0` errors) | Verified against fresh `.next/types` |
| ESLint check | `npm run lint` (`eslint .`) | **PASS** (`0` errors, `0` warnings) | Strict React & Next rules |
| Unit & integration tests | `npm run test` (`vitest run`) | **PASS** (`4` files, `15` tests passed in `10.79s`) | Governance helpers, SEO, crimson shell, and homepage compliance |
| Playwright E2E suite | `npm run test:e2e -- --reporter=list` | **PASS** (`6` passed in `30.3s`) | Responsive (`320`–`1920`), `@axe-core`, live mood controls, `404`/`503`, Web Vitals |

---

## 2. Unit & Integration Test Breakdown (`vitest run`)

| Suite | Tests | Scope Covered |
| --- | --- | --- |
| `tests/unit/catalogue-governance.test.ts` | 5 passed | Pure governance types/state-machine checks (`DRAFT` default, non-bypassable approval gates) |
| `tests/unit/seo.test.ts` | 4 passed | Homepage metadata, JSON-LD `<` escaping (`\u003c`), locked commerce flags, homepage-only `sitemap.xml` & `robots.txt` |
| `tests/integration/shell-primitives.test.tsx` | 4 passed | `Button`/`ButtonLink`, `Badge`/`Alert`, `Accordion`, menu-free `Header` (zero nav/drawer), link-free `Footer`, `SkipToContent` |
| `tests/integration/pages-smoke.test.tsx` | 2 passed | Mandated homepage copy, zero `₹149`/`₹199`/Drive/tracker strings, zero links to deleted sub-pages, `404` recovery to `/` |

---

## 3. End-to-End Browser Verification (`playwright test`)

### 3.1 Multi-Viewport Responsive, Broken-Asset & Console Health
- **Tested widths (8):** `320px`, `375px`, `430px`, `768px`, `1024px`, `1280px`, `1440px`, `1920px` on `/`
- **Assertions:**
  - `scrollWidth <= clientWidth` across all 8 widths (zero horizontal overflow)
  - Single `<h1>` landmark, zero broken images (`naturalWidth > 0`), `document.fonts.status === "loaded"`
  - Zero uncaught `pageerror`, zero `console.error`, zero unexpected HTTP `>= 400` responses
- **Verified Screenshots:**
  - `docs/screenshots/home-320.png`
  - `docs/screenshots/home-768.png`
  - `docs/screenshots/home-1440.png`

### 3.2 Accessibility (`@axe-core/playwright` + Keyboard)
- **Automated Axe Audits:** Ran tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` at `375px` mobile and `1280px` desktop on `/`: **`0` violations**.
- **Keyboard & DOM Navigation (`375px`):** Confirmed zero header `<nav>` elements, zero `Open navigation menu` button, zero `<dialog>` drawer, `Tab` focuses `SkipToContent`, `Enter` moves focus to `#main-content`, and `<footer>` renders cleanly.

### 3.3 Platform Safety, Removed Routes & Disabled Commerce Endpoints
- Confirmed `/` renders *"Stories that bring people closer."* and *"A thoughtfully curated destination for romance, connection and meaningful experiences."*, with zero `₹149`, `₹199`, `₹1,999`, `40+ video`, `drive.google.com`, `fbevents`, `180core`, or `pay.vaishora` references.
- Confirmed removed routes (`/catalogue`, `/catalogue/letters-across-the-courtyard`, `/about`, `/help`, `/contact`, `/legal-notices`, `/admin`, `/admin/login`, `/admin/integrations`, `/privacy`, `/terms`, `/refund-policy`) all return `404`.
- Confirmed `POST /api/checkout/session`, `POST /api/webhooks/180`, and `GET /api/delivery` fail closed with `503` and no `deliveryUrl`.

### 3.4 Technical SEO & Measured Core Web Vitals (`1280×900`)
- `/sitemap.xml`: `200 OK` (lists only `/` and excludes `/catalogue` and `/admin`).
- `/robots.txt`: `200 OK` (`Allow: /`, `Disallow: /api/`).
- `/opengraph-image`: `200 OK` (`image/png`).
- `/missing-preview-route`: Custom `404` recovery back to `/`.
- **Measured Chromium Web Vitals on `/`:** `TTFB = 16ms`, `FCP = 712ms`, `LCP = 712ms`, `CLS = 0`.

---

## 4. Open Compliance Holds
All trademark, corporate/legal entity, legal counsel, rights/consent, payment-processor, and media-hosting approvals remain unobtained and are documented in [`docs/KNOWN_LIMITATIONS.md`](./KNOWN_LIMITATIONS.md).
