# PROJECT_AUDIT.md — Phase 1 Existing Codebase Audit

**Audit Date:** 2026-12-08  
**Repository:** `the-better-you-library`  
**Backup Branch Created:** `backup/pre-transformation` (at commit `3eeff97`)  
**Transformation Branch:** `feat/romantic-platform-transformation`  
**Target Remote for Transformed Site:** `https://github.com/Prince364133/video-bundles` (verified accessible empty GitHub repository)

---

## 1. Executive Summary

The existing codebase is a **Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4** personal-growth ebook storefront (*The Better You Library*). It has a well-structured component architecture, self-hosted variable typography, accessible `<dialog>` modals, an existing Gmail Compose + 180 Traffic Director `/api/leads` intake flow, a fail-closed `rights-guard` pattern, and solid unit/integration/E2E test scaffolding.

**Verdict on Rebuild vs. Modify:** **Do NOT rebuild from scratch.** The existing Next.js 16 App Router foundation, Tailwind v4 `@theme` CSS token pipeline, UI primitives, accessible form controls, legal document shell, SEO metadata helpers, and test infrastructure should be retained and transformed in place.

However, the existing site contains **major legal, domain, compliance, and technical gaps** that conflict with the target romantic content platform preview requirements:
- It actively promotes a **₹199 "All 33 Ebooks"** commercial offer with live checkout buttons (`180 Pay`) and a `Google Drive` delivery endpoint.
- It contains a **rights-guard bypass flag** (`OWNER_CONFIRMED_BUNDLE_CLEARED=true`) and fallback logic returning all unapproved items if none are approved.
- It loads **Meta Pixel (`1134798476127191`)** directly in `<head>` without consent controls.
- It has **zero authentication, zero RBAC, zero admin UI, zero database/persistence, zero audit logs, and zero rate limiting**.
- It hosts **third-party commercial book cover images and iStock/Amazon motivation images** alongside ~24 MB of unoptimized PNG ebook banners.

---

## 2. Technology Stack Identification

| Dimension | Finding | Source / Evidence |
|---|---|---|
| **Framework** | Next.js `^16.5.1` (App Router, Turbopack dev/build), React `^19.3.1`, TypeScript `^5.9.3` (`strict: true`) | `package.json`, `tsconfig.json`, `next.config.ts` |
| **Package Manager** | Dual lockfiles present: `package-lock.json` (`npm` `11.6.2`) & `pnpm-lock.yaml` + `pnpm-workspace.yaml` (`pnpm` `11.25.0`). `README.md` documents `npm`. | `package-lock.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `README.md` |
| **Routing** | Next.js App Router (`src/app/`): 13 page/metadata routes + 4 API Route Handlers | `src/app/**/page.tsx`, `src/app/api/**/route.ts` |
| **Database / Storage** | **None.** Pure static catalog data in `src/data/books.ts` + ephemeral in-memory `Map` (`verifiedWebhookLedger`) in `src/lib/one-eighty-pay.ts`. | `src/data/books.ts`, `src/lib/one-eighty-pay.ts` |
| **Authentication & RBAC** | **None.** No login, no session cookies, no roles, no admin area. | `src/app/` |
| **Styling System** | Tailwind CSS v4 (`@tailwindcss/postcss` `^4.3.5`) with `@theme inline` mapped to CSS custom properties in `src/styles/tokens.css` & `src/styles/globals.css` (`@layer base`, `prefers-reduced-motion`, `forced-colors`). | `src/styles/tokens.css`, `src/styles/globals.css`, `postcss.config.mjs` |
| **Typography** | Self-hosted variable `.woff2` fonts via `next/font/local` (`Newsreader`, `Plus Jakarta Sans`, `JetBrains Mono`) from `@fontsource-variable/*` in `src/fonts/`. | `src/app/layout.tsx`, `src/fonts/` |
| **Deployment Config** | `next.config.ts` (`images: { unoptimized: true }`, security headers). No `vercel.json` or `wrangler.toml` committed; `README.md` cites Vercel Hobby / Cloudflare Workers; `video bundle research.md` notes live site at `https://the-better-you-library.vercel.app/`. | `next.config.ts`, `README.md`, `video bundle research.md` |
| **Testing & Linting** | Vitest `^5.1.2` (`jsdom` + `@testing-library/react`), Playwright `^1.65.2`, `@axe-core/playwright` `^4.14.1`, ESLint `^9.39.1` (`eslint-config-next`). | `package.json`, `vitest.config.ts`, `playwright.config.ts`, `eslint.config.mjs` |

---

## 3. Baseline Verification Results (Unmodified Codebase)

Measured on branch `feat/romantic-platform-transformation` (identical to `backup/pre-transformation` `3eeff97`) after `npm ci`:

| Check | Command | Outcome | Observed Notes |
|---|---|---|---|
| **TypeScript** | `npm run type-check` (`tsc --noEmit`) | **PASS (Exit 0)** | 0 errors |
| **ESLint** | `npm run lint` (`eslint .`) | **PASS (Exit 0)** | 0 errors, 0 warnings |
| **Unit & Integration** | `npm run test` (`vitest run`) | **PASS (Exit 0)** | **10 test files, 44 tests passed** (`28.67s`). Informational Vite CJS warning on `vitest.config.ts`. |
| **Production Build** | `npm run build` (`next build`) | **PASS (Exit 0)** | Compiled in `6.5s`, TS `12.9s`, 17 static/SSG outputs + 4 dynamic API routes |
| **Dependency Audit** | `npm audit` | **PASS (Exit 0)** | `found 0 vulnerabilities` |
| **Playwright E2E** | `npm run test:e2e` | **Not run on baseline** | Notice `tests/e2e/flows-and-seo.spec.ts` asserts live external calls to `api.180core.cloud` / `pay.vaishora.com` and `"ebook self help"` checkout UI. |

---

## 4. Existing Reusable Components & Working Features

### Reusable Core Infrastructure (Retain & Adapt)
- **Design Tokens & Tailwind v4 Layering (`src/styles/tokens.css`, `src/styles/globals.css`):** Clean CSS-first `@theme inline`, `@layer base`, `prefers-reduced-motion`, `forced-colors`, `.visually-hidden`, `.sheet-dialog` bottom-sheet keyframe transitions, and `scroll-padding-top`.
- **UI Primitives (`src/components/ui/`):**
  - `Button.tsx` (`Button`, `ButtonLink` with variants, `min-h-[44px]` touch targets)
  - `Badge.tsx` (status pills with icon + text support)
  - `Alert.tsx` (`status` / `alert` live-region announcements)
  - `Card.tsx` (`Card`, `CardHeader`, `CardBody`, `CardFooter`)
  - `Accordion.tsx` (accessible native `<details>`/`<summary>`, zero nested headings)
  - `FormControls.tsx` (`Input`, `Select`, `Textarea` with `aria-invalid`, `aria-describedby`, hints, and error styling)
- **Layout & Navigation (`src/components/layout/`, `src/components/navigation/`):**
  - `Container.tsx` (`wide` `1320px` and `reading` `768px` widths)
  - `SectionWrapper.tsx` (surface variants & overflow protection)
  - `SkipToContent.tsx`
  - `Breadcrumbs.tsx` (paired with `BreadcrumbList` JSON-LD)
  - `NavLinks.tsx` (`aria-current="page"`)
  - `BrandLogo.tsx` (typographic editorial wordmark pattern)
  - `Footer.tsx` (multi-column responsive footer with owner disclosure block)
- **Forms & Lead Intake (`src/components/forms/`, `src/lib/`):**
  - `ContactForm.tsx` & `ContactFormFromParams.tsx` — accessible field validation, focus-first-invalid-field, Gmail Web Compose URL builder (`src/lib/gmail.ts`), popup-blocker detection, `mailto:`, clipboard copy, and optional `POST /api/leads` (`src/lib/traffic-director.ts`).
- **Legal & Compliance Shells:**
  - `LegalDocumentShell.tsx` — uniform legal draft layout with explicit `[MISSING_OWNER_INPUT]` owner confirmation block and cross-policy links.
  - `src/lib/rights-guard.ts` — fail-closed predicate pattern (requires strict cleanup to remove bypass flag).
  - `src/lib/one-eighty-pay.ts` (`verifyOneEightyWebhookSignature`) — constant-time `timingSafeEqual` HMAC SHA-256 verification helper (useful pattern for signed admin session cookies/webhooks).
- **SEO & Metadata (`src/lib/seo.ts`, `src/components/seo/JsonLd.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/opengraph-image.tsx`, `src/app/icon.svg`):**
  - Safe `serializeJsonLd` (`<` escaped to `\u003c`), per-route metadata builder, sitemap & robots generators.
- **Orphaned / Unused Reusable Components Found in `src/components/library/`:**
  - `CollectionTabs.tsx` (accessible WAI-ARIA `tablist` with ArrowLeft/Right/Home/End keyboard handling)
  - `CategoryPills.tsx` (accessible filter pills with horizontal mobile snap scrolling)
  - `RightsBadge.tsx` (icon + text status badge)
  - `filterBooks()` in `src/data/books.ts`

---

## 5. Broken Functionality, Compliance Violations & Technical Debt

### Critical Legal & Compliance Blockers (Must Fix in Transformation)
1. **Live Commerce UI & 180 Pay SDK Active on Public Routes:** `Header.tsx`, `DirectCheckoutProvider.tsx` (universal bottom sticky bar), `HeroDeviceShowcase.tsx`, `HomeShowcaseSections.tsx`, `LibraryPage`, `FaqPage`, and `BookDetailSheet.tsx` all render `"Buy All 33 — ₹199"` buttons, crossed-out `₹1,999` pricing, and inject `<Script src="https://pay.vaishora.com/sdk/v1/180-core-sdk.min.js" />` in `src/app/layout.tsx`.
2. **Rights-Guard Bypass Backdoor:** `src/lib/rights-guard.ts` (`ownerConfirmedBundleCleared === true`) and `src/lib/one-eighty-pay.ts` (`approvedBooks.length > 0 ? approvedBooks : libraryCatalog`) allow bypassing title-level clearance and exposing all unapproved items.
3. **Google Drive Fulfillment Coupling:** `/checkout/success`, `DeliveryVerificationClient.tsx`, `/api/delivery/route.ts`, and `APPROVED_LIBRARY_DELIVERY_URL` implement Google Drive folder delivery — prohibited for the target catalogue.
4. **Unconsented Meta Pixel Injection:** `src/app/layout.tsx` injects Meta Pixel `1134798476127191` directly in `<head>` on every page load without user consent or privacy configuration, violating data minimization.
5. **Unlicensed / Unsuitable Imagery Assets (~50 MB):**
   - `public/images/covers/` contains 33 commercial book cover files (`01-atomic-habits.jpg`, etc.).
   - `public/images/motivation/` contains third-party stock/Amazon files (`istockphoto-...`, `61v9fsBWUEL...` copied under renamed paths).
   - `public/images/showcase/` contains 12 large (~2 MB each) ebook promotional banners displaying `₹199` / `33+ Ebooks`.
   - Root directories `Ebook cover photos/` (62 files), `motivational images/` (9 files), and `website images/` (12 files) duplicate `public/images/` and bloat the repo by ~24 MB.

### Functional Gaps & Technical Debt
6. **Stale & Contradictory Copy:**
   - Homepage claims `33 ebooks` and `₹199`, while `SixThemesSection` says `29 planned slots`, `terms/page.tsx` says `₹499 / ₹999 / ₹1,499` for `29 Books`, and `opengraph-image.tsx` says `15 Books (₹499) • 14 Books (₹999) • All 29 Books (₹1,499)`.
   - `HomePage` hardcodes `"Start your 2027 year"` and ebook reading copy.
7. **Broken / Stripped UX Features:**
   - `LibraryExplorer.tsx` was stripped down to an unfiltered 33-card grid; `CollectionTabs.tsx` and `CategoryPills.tsx` are unused dead code.
   - `HomeOnlyFooter.tsx` hides the footer on all routes except `/`, leaving inner pages with no policy, contact, or copyright/takedown links.
   - `Header.tsx` only shows a single nav link (`Library`) and a `Buy ₹199` button — no mobile menu drawer or links to About, Catalogue, Help Centre, Contact, or Legal Notices.
   - `robots.ts` currently allows `/checkout/` (`disallow` only has `["/api/"]`), even though `seo.test.ts` explicitly tested that rule after commit `6466b5a`.
8. **Missing Platform Requirements (Phases 3–6):**
   - No romantic content catalogue schema or safe content detail route (`/catalogue` & `/catalogue/[slug]`).
   - No Help Centre page (only `/faq`), no dedicated Legal Reporting & Content Removal Request page (`/legal-notices` / `/copyright`).
   - No administrative catalogue management interface (`/admin`), no 8-state workflow (`DRAFT`, `UNDER_REVIEW`, `LEGAL_REVIEW`, `PROVIDER_REVIEW`, `APPROVED`, `REJECTED`, `SUSPENDED`, `REMOVED`), no age/consent/rights/legal/hosting-approval gate enforcement.
   - No server-side authentication, RBAC, session management, audit logging, restricted document storage/access, or rate limiting.
9. **Build / Config Technical Debt:**
   - Dual lockfiles (`package-lock.json` and `pnpm-lock.yaml`).
   - `next.config.ts` lacks a strict `Content-Security-Policy` header and uses `images: { unoptimized: true }`.
   - `vitest.config.ts` emits an ESM/CJS Vite native config warning.
   - `tests/e2e/flows-and-seo.spec.ts` sends live requests to external `api.180core.cloud` / `pay.vaishora.com` during E2E runs.
10. **Secrets Audit:**
    - Verified `.gitignore` ignores `.env` and `.env*.local` and `.env*`.
    - Verified `.env.example` and all `*.md` / `src/**` / `tests/**` files contain **zero real API secrets, tokens, or Google Drive links**.

---

## 6. Current Pages, APIs, Environment Variables & Integrations Inventory

### Current Pages (`src/app/`)
- `/` (`page.tsx`) — Ebook storefront landing (Hero + 8 sections + sticky ₹199 checkout bar)
- `/library` (`library/page.tsx`) — 33-ebook flat grid + `BookDetailSheet`
- `/about` (`about/page.tsx`) — Ebook curation philosophy
- `/faq` (`faq/page.tsx`) — Ebook formats & pricing FAQs
- `/contact` (`contact/page.tsx`) — Contact & author licensing form
- `/privacy` (`privacy/page.tsx`) — Draft Privacy Policy
- `/terms` (`terms/page.tsx`) — Draft Terms of Service
- `/refund-policy` (`refund-policy/page.tsx`) — Draft Refund Policy
- `/delivery-policy` (`delivery-policy/page.tsx`) — Draft Digital Delivery Policy
- `/copyright` (`copyright/page.tsx`) — Draft Copyright & Takedown Notice
- `/checkout/success` (`checkout/success/page.tsx`) — Payment-verified Drive unlock page (`noindex, nofollow`)
- `/icon.svg`, `/opengraph-image`, `/robots.txt`, `/sitemap.xml`, `not-found.tsx`

### Current API Route Handlers (`src/app/api/`)
- `POST /api/leads` (`src/app/api/leads/route.ts`) — Validates contact form and relays to 180 Traffic Director.
- `POST /api/checkout/session` (`src/app/api/checkout/session/route.ts`) — Creates 180 Pay session (gated by `canActivateLiveCheckout`).
- `POST /api/webhooks/180` (`src/app/api/webhooks/180/route.ts`) — Verifies `X-180-Signature` HMAC SHA-256 and records `sessionId` in memory.
- `GET /api/delivery` (`src/app/api/delivery/route.ts`) — Queries 180 Pay status and returns `APPROVED_LIBRARY_DELIVERY_URL` if paid + cleared.

### Current Environment Variables (`.env.example` — Names Only)
- **Public (`NEXT_PUBLIC_*`):** `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPPORT_EMAIL`, `NEXT_PUBLIC_CHECKOUT_ENABLED`, `NEXT_PUBLIC_180_CLIENT_ID`
- **Server-Only:** `OWNER_CONFIRMED_BUNDLE_CLEARED`, `ONE_EIGHTY_API_BASE_URL`, `ONE_EIGHTY_CLIENT_ID`, `ONE_EIGHTY_CLIENT_SECRET`, `ONE_EIGHTY_WEBHOOK_SECRET`, `TD_FORM_API_BASE_URL`, `TD_FORM_SLUG`, `TD_FORM_API_KEY`, `APPROVED_LIBRARY_DELIVERY_URL`

### Current External Integrations
1. **180 Pay (`api.180core.cloud` + `pay.vaishora.com/sdk/v1/180-core-sdk.min.js`)** — Payment session creation, hosted/bottom-sheet SDK, webhook signature verification, and status polling. *(Must be disabled / placeholder-only for the transformed platform.)*
2. **180 Traffic Director (`api.180trafficdirector.pro`, form slug `s5nzh2c2zy`)** — Lead submission proxy via `POST /api/leads`. *(Safe to retain as an optional, consented inquiry relay when configured.)*
3. **Google Drive (`APPROVED_LIBRARY_DELIVERY_URL`)** — Post-payment ebook delivery destination. *(Must be disabled/removed per critical legal & business constraint.)*
4. **Meta Pixel (`1134798476127191` via `connect.facebook.net`)** — Client-side page/conversion tracking hardcoded in `layout.tsx`. *(Must be removed or gated off by default for privacy/data minimization.)*
5. **Gmail Web Compose (`mail.google.com/mail/?view=cm`)** — Client-side draft generator in `src/lib/gmail.ts`. *(Safe to retain.)*
