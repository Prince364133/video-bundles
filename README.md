# Crimson Romance (Platform Preview)

> *"Stories that bring people closer."*  
> A non-transactional, compliance-gated editorial romantic platform preview built on Next.js 16, React 19, TypeScript, and Tailwind CSS v4.

**Important Legal & Business Notice:**  
This repository represents a **non-transactional preview under legal, distribution-rights, performer-consent, payment, and hosting-provider review**. No explicit content is publicly hosted or accessible, no checkout or payment processor is enabled, and no Google Drive or public video links are distributed.

---

## Tech Stack & Design System

- **Framework:** Next.js `16.5.1` (App Router, Turbopack) + React `19.3.1` + TypeScript (`strict: true`)
- **Styling:** Tailwind CSS v4 `@theme inline` synchronized 1:1 with [docs/DESIGN_TOKENS.md](docs/DESIGN_TOKENS.md) & [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md)
  - Palette: Crimson `#A30F2D`, Romance Red `#D92745`, Blush White `#FFF7F7`, White `#FFFFFF`, Primary Text `#251D20`, Secondary Text `#766A6E`
- **Typography:** Self-hosted variable `.woff2` fonts (`Newsreader`, `Plus Jakarta Sans`, `JetBrains Mono`) via `next/font/local`
- **Testing & QA:** Vitest + React Testing Library (`jsdom`), Playwright Chromium E2E, and `@axe-core/playwright` WCAG 2.2 AA auditing

---

## Routes & API Endpoints

### Public Preview Pages
- `/` — Editorial homepage (*"Stories that bring people closer."*) with preview-under-review disclosure
- `/catalogue` — Safe placeholder catalogue shell with category filter pills & search (`/library` redirects here)
- `/catalogue/[slug]` — Safe placeholder content detail template with disabled media/commerce placeholders
- `/about` — Brand philosophy, editorial restraint, and mandatory 5-gate review criteria
- `/help` — Help Centre FAQ accordions (`/faq` redirects here)
- `/contact` — Accessible inquiry form with Gmail Web Compose, `mailto:`, clipboard copy, and optional `/api/leads` relay
- `/privacy`, `/terms`, `/refund-policy` — Draft policy placeholders pending legal counsel review
- `/legal-notices` — Legal reporting & removal-request portal (`/copyright` redirects here)
- `/checkout/success` — `noindex` notice confirming commerce and fulfillment are disabled

### Administration & Security Endpoints
- `/admin/login` & `/admin` — Authenticated role-based governance console (`ADMIN`, `LEGAL_REVIEWER`, `CATALOGUE_EDITOR`, `VIEWER`)
- `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/session` — `scrypt` password verification + HMAC-SHA256 signed `HttpOnly` sessions + revocation
- `GET / POST /api/admin/catalogue`, `PATCH /api/admin/catalogue/[id]`, `POST /api/admin/catalogue/[id]/transition` — 8-state review lifecycle (`DRAFT`..`REMOVED`) with non-bypassable approval checks
- `GET /api/admin/documents/[docId]`, `POST /api/admin/documents` — Restricted compliance metadata (stored outside `public/`, `ADMIN`/`LEGAL_REVIEWER` only, audit-logged)
- `GET /api/admin/audit` — Immutable-style audit trail
- `POST / GET /api/legal-reports` — Rate-limited public removal-request intake + restricted admin review
- `POST /api/checkout/session`, `POST /api/webhooks/180`, `GET /api/delivery` — Permanently locked (`503`) while commerce & delivery remain disabled

---

## Local Setup & Verification

```bash
# 1. Install dependencies
npm ci

# 2. Copy environment template and configure AUTH_SESSION_SECRET + ADMIN_USERS_JSON
cp .env.example .env.local

# 3. Run verification checks
npm run type-check
npm run lint
npm run test
npm run build
npm run test:e2e
```

See [docs/DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md), [docs/SECURITY_REVIEW.md](docs/SECURITY_REVIEW.md), [docs/QA_REPORT.md](docs/QA_REPORT.md), and [docs/KNOWN_LIMITATIONS.md](docs/KNOWN_LIMITATIONS.md) for deployment, backup/recovery, and open approval requirements.
