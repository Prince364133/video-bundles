# Crimson Romance (Single-Page Platform Preview)

> *"Stories that bring people closer."*  
> A non-transactional, editorial homepage preview built on Next.js 16, React 19, TypeScript, and Tailwind CSS v4.

**Important Legal & Business Notice:**  
This repository presents a **single-page, non-transactional preview under legal, distribution-rights, performer-consent, payment, and hosting-provider review**. All top navigation menus, the mobile side drawer, and secondary sub-pages (`/catalogue`, `/about`, `/help`, `/contact`, `/legal-notices`, `/admin`, `/privacy`, `/terms`, `/refund-policy`) have been removed per operator direction. No explicit content is publicly hosted or accessible, no checkout or payment processor is enabled, and no Google Drive or public video links are distributed.

---

## Tech Stack & Design System

- **Framework:** Next.js `16.5.1` (App Router, Turbopack) + React `19.3.1` + TypeScript (`strict: true`)
- **Styling:** Tailwind CSS v4 `@theme inline` aligned with [docs/DESIGN_TOKENS.md](docs/DESIGN_TOKENS.md) & [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md)
  - Palette: Crimson `#A30F2D`, Romance Red `#D92745`, Blush White `#FFF7F7`, White `#FFFFFF`, Primary Text `#251D20`, Secondary Text `#766A6E`
- **Typography:** Self-hosted variable `.woff2` fonts (`Newsreader`, `Plus Jakarta Sans`, `JetBrains Mono`) via `next/font/local`
- **Testing & QA:** Vitest + React Testing Library (`jsdom`), Playwright Chromium E2E, and `@axe-core/playwright` WCAG 2.2 AA auditing

---

## Active Routes & Locked API Endpoints

- `/` — Standalone editorial homepage (*"Stories that bring people closer."*) with preview-under-review disclosure, curated theme cards, safe placeholder concepts, compliance standards overview, and platform FAQ accordion
- `/icon.svg`, `/opengraph-image`, `/robots.txt`, `/sitemap.xml` — Technical branding and crawler metadata restricted to `/`
- `POST /api/checkout/session`, `POST /api/webhooks/180`, `GET /api/delivery` — Permanently locked (`503 Service Unavailable`) while commerce and media delivery remain disabled

---

## Local Setup & Verification

```bash
# 1. Install dependencies
npm ci

# 2. Run verification checks
npm run build
npm run type-check
npm run lint
npm run test
npm run test:e2e
```

See [docs/QA_REPORT.md](docs/QA_REPORT.md), [docs/SECURITY_REVIEW.md](docs/SECURITY_REVIEW.md), [docs/DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md), and [docs/KNOWN_LIMITATIONS.md](docs/KNOWN_LIMITATIONS.md) for current verification metrics and open approval requirements.
