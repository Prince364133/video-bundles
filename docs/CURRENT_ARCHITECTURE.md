# CURRENT_ARCHITECTURE.md — Baseline System Architecture Snapshot

**Captured:** 2026-12-08  
**Branch Snapshot:** `backup/pre-transformation` (`3eeff97`)  
**Stack:** Next.js `16.5.1` (App Router) · React `19.3.1` · TypeScript `5.9.3` · Tailwind CSS v4

---

## 1. High-Level System Topology (Current State)

```text
Browser / Client
 ├── Static/SSG Pages: /, /library, /about, /faq, /contact, /terms, /privacy,
 │   /refund-policy, /delivery-policy, /copyright, /checkout/success
 ├── Global Client Wrappers (src/app/layout.tsx):
 │   ├── MetaPixel inline snippet (head) + MetaPixel route tracker (ID 1134798476127191)
 │   ├── 180 Pay SDK <Script src="https://pay.vaishora.com/sdk/v1/180-core-sdk.min.js" />
 │   └── DirectCheckoutProvider (sticky ₹199 bar + bottom-sheet modal)
 └── API Route Handlers (src/app/api/*):
     ├── POST /api/leads            ──► 180 Traffic Director (s5nzh2c2zy)
     ├── POST /api/checkout/session ──► 180 Pay API (api.180core.cloud)
     ├── POST /api/webhooks/180     ──► In-Memory Map (verifiedWebhookLedger)
     └── GET  /api/delivery         ──► 180 Pay status API + APPROVED_LIBRARY_DELIVERY_URL
```

---

## 2. Directory & Module Map

```text
src/
├── app/
│   ├── layout.tsx                   # Fonts (local .woff2), Meta Pixel script, DirectCheckoutProvider, Header, HomeOnlyFooter, 180 Pay Script
│   ├── page.tsx                     # Home storefront (HeroDeviceShowcase + 8 HomeShowcaseSections)
│   ├── library/page.tsx             # Library catalog wrapper -> LibraryExplorer (33 items)
│   ├── about/page.tsx               # Ebook curation philosophy
│   ├── faq/page.tsx                 # Accordion FAQs + sticky ₹199 aside
│   ├── contact/page.tsx             # ContactFormFromParams + inquiry guidance
│   ├── checkout/success/page.tsx    # DeliveryVerificationClient (noindex, nofollow)
│   ├── terms|privacy|refund-policy|delivery-policy|copyright/page.tsx
│   ├── api/
│   │   ├── leads/route.ts           # Server proxy to 180 Traffic Director
│   │   ├── checkout/session/route.ts# 180 Pay session creation
│   │   ├── webhooks/180/route.ts    # Constant-time HMAC SHA-256 verification
│   │   └── delivery/route.ts        # Payment-verified Drive URL resolver
│   ├── icon.svg, opengraph-image.tsx, robots.ts, sitemap.ts, not-found.tsx
├── components/
│   ├── analytics/MetaPixel.tsx      # SPA PageView tracker
│   ├── checkout/                    # DirectCheckoutProvider, BundleCheckoutIntake, DeliveryVerificationClient
│   ├── forms/                       # ContactForm, ContactFormFromParams
│   ├── layout/                      # BrandLogo, Container, Footer, Header, HomeOnlyFooter, SectionWrapper
│   ├── legal/                       # LegalDocumentShell
│   ├── library/                     # BookDetailSheet, BookSpecimenCard, LibraryExplorer, RightsBadge + unused CollectionTabs/CategoryPills
│   ├── navigation/                  # Breadcrumbs, NavLinks, SkipToContent
│   ├── sections/                    # HomeShowcaseSections, HomeInteractiveBookStrip
│   ├── seo/                         # JsonLd
│   ├── ui/                          # Accordion, Alert, Badge, Button, Card, FormControls
│   └── visuals/                     # CurriculumMatrixVisual, GuideSampleSpecimen, HeroDeviceShowcase
├── config/
│   └── site.ts                      # Brand config, env flags, nav & footer links
├── data/
│   ├── books.ts                     # 33 static BookRecord entries (31 rights_review, 2 blocked, 0 approved)
│   ├── categories.ts                # 6 personal-growth pillars
│   ├── faqs.ts                      # 8 FAQ entries
│   └── packages.ts                  # completeLibraryOffer (₹199, status: "confirmed")
├── lib/
│   ├── cn.ts                        # Classname utility
│   ├── gmail.ts                     # Gmail Web Compose & mailto URL builders
│   ├── meta-pixel.ts                # fbq helpers & Purchase deduplication
│   ├── one-eighty-pay.ts            # 180 Pay API client, HMAC verifier, in-memory ledger
│   ├── rights-guard.ts              # Fail-closed rights predicates (currently has env override)
│   ├── seo.ts                       # Metadata & JSON-LD generators
│   ├── traffic-director.ts          # 180 Traffic Director schema mapper & submitter
│   └── validation.ts                # ContactForm & CheckoutIntake validators
├── styles/
│   ├── tokens.css                   # Current Warm Alabaster (#FAF6F5) / Burgundy (#8F1D22) tokens
│   └── globals.css                  # Tailwind v4 @theme inline + @layer base + animations
└── types/
    └── library.ts                   # BookRecord, CategoryRecord, OfferTier, FaqEntry, ContactSubmissionPayload
```

---

## 3. Data Flow & Authorization Analysis

### 3.1 Catalog & Rights Data Flow
- All catalog records are static compile-time TypeScript constants in `src/data/books.ts`.
- **Current Gap:** There is no administrative UI or API to create, inspect, review, transition, suspend, or remove catalogue records; no performer-age, consent, or hosting-approval fields exist; and `src/lib/rights-guard.ts` includes an `ownerConfirmedBundleCleared` override that bypasses per-item checks.

### 3.2 Authentication & Session State
- **Current Gap:** Zero authentication routes, zero user/admin roles, zero session cookies, zero server-side RBAC guards, zero rate limiting, and zero audit logs.

### 3.3 Commerce & Delivery Flow (To Be Disabled)
- Currently, `DirectCheckoutProvider` opens a checkout bottom sheet from any CTA on the storefront, calls `POST /api/checkout/session`, and expects `180 Pay` + `APPROVED_LIBRARY_DELIVERY_URL` (Google Drive).
- While `NEXT_PUBLIC_CHECKOUT_ENABLED` defaults to `"false"` in `.env.example`, the UI still advertises live `₹199` purchase CTAs and embeds the external payment SDK script globally.

### 3.4 Styling & Design Token Flow
- `src/styles/tokens.css` defines `--color-bg-canvas: #faf6f5`, `--color-brand-primary: #8f1d22`, `--color-ink-primary: #1b1618`, `--color-ink-secondary: #5a4e52`, and `--color-accent-gold*` tokens.
- `src/styles/globals.css` maps these into Tailwind v4 `@theme inline`.
- Notice `docs/DESIGN.md` still describes an earlier Forest Green / Warm Ivory specification while `tokens.css` was later shifted to Burgundy/Alabaster — a documentation drift that the Phase 2 brand system will unify cleanly under the new red-and-white palette.
