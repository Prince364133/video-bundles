# SECURITY_REVIEW.md — Security Architecture & Controls Assessment

**Review Date:** 2026-12-08  
**Branch:** `feat/romantic-platform-transformation`  
**Scope:** Application codebase (`src/`), API route handlers (`src/app/api/*`), Next.js security headers (`next.config.ts`), authentication/session handling, catalogue governance, and dependency audit.

---

## 1. Authentication & Session Security

- **Password Storage (`src/lib/auth.ts`):** Passwords configured in `ADMIN_USERS_JSON` or `ADMIN_BOOTSTRAP_PASSWORD_HASH` are hashed using `node:crypto.scryptSync` with 16-byte random salts (`scrypt$<saltHex>$<hashHex>`) and compared via constant-time `timingSafeEqual`. No plaintext or default administrator passwords exist in application source code.
- **Session Signing & Fail-Closed Production Guard:** Session payloads are signed with HMAC SHA-256 using `AUTH_SESSION_SECRET` and verified via `timingSafeEqual`. In `NODE_ENV === "production"`, missing or short (`< 24` chars) `AUTH_SESSION_SECRET` or missing account env configuration fails closed (`503` on login, `null` on verification).
- **Cookie Flags:** `crimson_session` sets `HttpOnly: true`, `SameSite: "lax"`, `Path: "/"`, `Max-Age: 28800` (8 hours), and `Secure: true` when served over HTTPS in production.
- **Session Revocation:** Signing out (`POST /api/auth/logout`) records the `sessionId` in `private-data/revoked-sessions.json` and clears the cookie, rejecting subsequent replay of that token.

---

## 2. Authorization & Role-Based Access Control (RBAC)

- **Defense in Depth:** `src/proxy.ts` blocks unauthenticated requests to `/admin/*` (redirecting to `/admin/login`) and `/api/admin/*` (`401`). Every `/admin` Server Component and `/api/admin/*` Route Handler also independently enforces `getCurrentAdminSession()` and `hasRequiredRole(...)`.
- **Roles Implemented:**
  - `VIEWER`: Read-only access to catalogue governance and audit logs; blocked (`403`) from creating records, editing metadata, transitioning states, or reading restricted documents.
  - `CATALOGUE_EDITOR`: Can create `DRAFT` records, edit descriptive metadata, and submit `DRAFT -> UNDER_REVIEW`. Blocked (`403`) from modifying compliance statuses, approving records, or accessing restricted documents.
  - `LEGAL_REVIEWER`: Can update rights/age/consent/legal/territory/hosting statuses, transition records across review/rejection/suspension/removal states, inspect legal reports, and read/register restricted document metadata. Blocked (`403`) from final `APPROVED` transition.
  - `ADMIN`: Full operational capabilities including `PROVIDER_REVIEW -> APPROVED` **only when all 7 mandatory compliance checks pass**.
- **Non-Bypassable Governance Guard (`src/lib/catalogue-governance.ts`):**
  - `createDraftCatalogueRecord` ignores caller-supplied `publicationStatus` and forces `DRAFT` + `ACTIVE`.
  - `evaluateCatalogueTransition` rejects any `APPROVED` transition (`422`) unless rights, performer age, consent, legal review, territories, hosting approval, and active removal status are all satisfied.
  - `PATCH /api/admin/catalogue/[id]` automatically demotes an `APPROVED` record back to `UNDER_REVIEW` if any compliance check degrades.

---

## 3. Data Minimisation, Restricted Storage & Audit Logging

- **Restricted Document Isolation:** Compliance document metadata (`private-data/restricted-docs.json`) is stored strictly outside `public/`, excluded from git in `.gitignore`, and served only via `GET /api/admin/documents/[docId]` (`ADMIN` & `LEGAL_REVIEWER` only) with `Cache-Control: no-store` and `X-Content-Type-Options: nosniff`.
- **No Raw Identity Scans or Public Video URLs:** Public routes expose only safe placeholder metadata (`id`, `slug`, `publicTitle`, `description`, `categoryId`, `placeholderImageSrc`, `publicationStatus`) — never `internalTitle`, `restrictedEvidenceRef`, or raw media URLs.
- **Audit Trail (`src/lib/server/audit.ts`):** Records logins (success/failure), logouts, catalogue creates/updates/transitions/blocked transitions, restricted document creates/reads, legal report submissions, and blocked commerce endpoint calls. Sensitive keys (`password`, `token`, `secret`, `cookie`, `authorization`) are scrubbed to `[REDACTED]`.

---

## 4. Input Validation, Rate Limiting & HTTP Security Headers

- **Validation (`src/lib/validation.ts`):** All forms and API payloads enforce length bounds, enum allowlists, email format checks, and slug sanitization; JSON-LD serialization escapes `<` to `\u003c` (`src/lib/seo.ts`).
- **Rate Limiting (`src/lib/server/rate-limit.ts`):** Sliding-window protection returns `429` with `Retry-After` on `/api/auth/login` (`10 / 15m`), `/api/legal-reports` (`5 / 15m`), `/api/leads` (`10 / 15m`), and `/api/admin/catalogue` mutations (`30 / 1m`).
- **Response Headers (`next.config.ts`):**
  - `Content-Security-Policy` (`default-src 'self'`, `media-src 'none'`, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`)
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  - `Cross-Origin-Opener-Policy: same-origin-allow-popups`
  - `Cache-Control: no-store` and `X-Robots-Tag: noindex, nofollow` on `/admin/*` and `/api/admin/*`

---

## 5. Commerce, Tracking & Media Lockdown

- Removed `MetaPixel` tracking scripts, `180 Pay` frontend SDK `<Script>`, sticky buy bars, and `APPROVED_LIBRARY_DELIVERY_URL` (Google Drive) delivery logic.
- `POST /api/checkout/session`, `POST /api/webhooks/180`, and `GET /api/delivery` fail closed with `503 Service Unavailable` and log `COMMERCE_ENDPOINT_BLOCKED`.
- `npm audit` reported `0` vulnerabilities across runtime and dev dependencies (re-verified in Phase 7 QA).
