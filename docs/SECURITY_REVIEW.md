# SECURITY_REVIEW.md — Security Architecture & Controls Assessment

**Review Date:** 2026-12-08  
**Branch:** `feat/romantic-platform-transformation`  
**Scope:** Single-page preview application (`src/`), locked commerce/delivery API stubs (`src/app/api/*`), HTTP security headers (`next.config.ts`), static asset surface (`public/`), and dependency audit.

---

## 1. Surface Minimization (Single-Page Preview)

- All administrative, authentication, form-submission, policy, and secondary routes (`/admin/*`, `/api/admin/*`, `/api/auth/*`, `/api/leads`, `/api/legal-reports`, `/catalogue/*`, `/about`, `/help`, `/contact`, `/legal-notices`, `/privacy`, `/terms`, `/refund-policy`) and navigation drawer components have been removed per operator request.
- Zero user accounts, session cookies, credentials, or writable JSON/SQLite data stores exist in the runtime codebase.

---

## 2. Static Assets & Data Minimization (`public/`)

- `public/images/editorial/` contains only 6 local non-explicit visual assets (`hero-crimson-romance.jpg`, `editorial-connection-hands.jpg`, `editorial-evening-lanterns.svg`, `editorial-letters-journal.svg`, `editorial-monsoon-chai.svg`, `editorial-courtyard-diyas.svg`) — zero unverified third-party Internet URLs.
- Zero identity documents, explicit videos, legacy ebook images, Google Drive delivery links, `MetaPixel` scripts, or `180 Pay` frontend SDKs remain in `src/` or `public/`.

---

## 3. Hardened HTTP Security Headers (`next.config.ts`)

Every route serves strict defensive headers:
- `Content-Security-Policy`: `default-src 'self'`; `media-src 'none'`; `object-src 'none'`; `frame-ancestors 'none'`; `base-uri 'self'`; `form-action 'self'`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`

---

## 4. Commerce & Media Delivery Fail-Closed Locks

- `POST /api/checkout/session`, `POST /api/webhooks/180`, and `GET /api/delivery` all return `503 Service Unavailable` with `Cache-Control: no-store` and never expose checkout URLs or media delivery URLs ([`src/lib/commerce-lock.ts`](../src/lib/commerce-lock.ts)).
- `npm audit` reported `0` vulnerabilities across dependencies.
