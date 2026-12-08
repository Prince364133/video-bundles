# IMPLEMENTATION_PLAN.md — Website Transformation Roadmap

**Project:** Transform *The Better You Library* into a Premium, Red-and-White Romantic Content Platform Preview (Non-Transactional, Compliance-Gated)  
**Source Codebase:** `the-better-you-library` (Next.js 16 App Router + React 19 + TypeScript + Tailwind CSS v4)  
**Target GitHub Remote:** `https://github.com/Prince364133/video-bundles`  
**Prior History:** Archived in [docs/archive/EBOOK_IMPLEMENTATION_PLAN.md](archive/EBOOK_IMPLEMENTATION_PLAN.md)

---

## Non-Negotiable Legal & Business Constraints

- **Platform Status:** **Non-transactional preview under legal, licensing, payment, and hosting review.**
- **Explicitly Prohibited:**
  - NO sexually explicit content, previews, trailers, thumbnails, or outbound video links.
  - NO live checkout or payment integration for the proposed catalogue; NO ₹149 or ₹199 purchase claims; NO "40+ video catalogue available for purchase" claims.
  - NO Google Drive delivery URLs or public video folder distribution.
  - NO payment-provider policy workarounds or claiming the business is legally approved.
  - NO treating an age gate as legal clearance.
  - NO sensitive identity documents stored in `public/` or leaked in logs/client responses.
  - NO bypassing mandatory legal, rights, performer-age, consent, or hosting-provider checks in admin workflows.

---

## Phased Transformation Plan

### Phase 1 — Existing Project Audit (COMPLETED — Awaiting Review Before Major Changes)
- [x] Inspect complete repository, dependencies, routes, APIs, env vars, assets, and tests.
- [x] Create backup branch `backup/pre-transformation` (`3eeff97`) and working branch `feat/romantic-platform-transformation`.
- [x] Verify target remote `https://github.com/Prince364133/video-bundles` connectivity.
- [x] Run baseline verification (`type-check`, `lint`, `vitest`, `next build`, `npm audit`).
- [x] Deliver `docs/PROJECT_AUDIT.md`, `docs/CURRENT_ARCHITECTURE.md`, and `docs/IMPLEMENTATION_PLAN.md`.
- [ ] **Phase 1 Gate:** Report audit and implementation plan to the user before executing architectural changes.

---

### Phase 2 — Brand System & Visual Tokens
**Goal:** Establish a refined, editorial red-and-white romantic brand system with WCAG 2.2 AA contrast verification and unified documentation.

1. **Palette Tokens (`src/styles/tokens.css` & `src/styles/globals.css`):**
   - Crimson: `#A30F2D` (`--color-brand-primary`; white text contrast `7.48:1` AAA)
   - Romance Red: `#D92745` (`--color-brand-accent`; hover/accent border & active highlights)
   - Blush White: `#FFF7F7` (`--color-bg-blush` / `--color-bg-canvas`)
   - White: `#FFFFFF` (`--color-surface-card`)
   - Primary Text: `#251D20` (`--color-ink-primary`; `>15:1` on white/blush)
   - Secondary Text: `#766A6E` (`--color-ink-secondary`; verify exact contrast on `#FFFFFF` and `#FFF7F7` — note: `#766A6E` on `#FFFFFF` is `5.32:1` AA, on `#FFF7F7` is `~5.0:1` AA, passing `>= 4.5:1`; adjust supporting border/hover tokens cleanly).
   - Deep Wine (`#6F0A1E` / `#7C0C23`) for primary hover & dark editorial footer/callout surfaces.
   - Hairline borders (`#F0DCE0`) and control borders (`#8D7D82`) meeting WCAG 1.4.11 `>= 3:1`.
2. **Typography & Motion:**
   - Retain self-hosted `Newsreader` (editorial display serif), `Plus Jakarta Sans` (clean UI sans), and `JetBrains Mono` (content IDs, timestamps, audit codes).
   - Remove the jarring multi-colored marquee strips; add restrained, purposeful CSS transitions (`150ms–220ms`, `prefers-reduced-motion` guarded).
3. **Licensed Non-Explicit Visual Assets:**
   - Remove stale ebook showcase banners, commercial book covers, and third-party stock images from `public/images/`.
   - Generate original, non-explicit editorial romantic imagery (e.g., candlelit evening table, hands holding softly, rose petals on linen, architectural evening skyline) via `image-generator` or bespoke SVG/editorial compositions, stored under `public/images/editorial/`.
4. **Phase 2 Deliverables:**
   - `docs/BRAND_GUIDELINES.md`
   - `docs/DESIGN_SYSTEM.md`
   - `docs/DESIGN_TOKENS.md` (updated 1:1 with `tokens.css`)

---

### Phase 3 — Website Transformation (Public Pages & Editorial Content)
**Goal:** Transform the existing storefront into a non-transactional romantic content platform preview while preserving reusable layout/form/SEO architecture.

1. **Navigation & Layout Shell (`Header.tsx`, `Footer.tsx`, `site.ts`):**
   - Replace `HomeOnlyFooter` suppression so the footer renders across all public routes (providing persistent access to policies, Help Centre, Contact, and Legal Notices).
   - Upgrade `Header.tsx` with responsive desktop navigation + accessible `<dialog>` mobile navigation drawer (`Menu` button at `< 1024px`) linking to: Home (`/`), Catalogue (`/catalogue`), About (`/about`), Help Centre (`/help`), Contact (`/contact`), and Admin/Preview status entry.
   - Remove sticky `Buy All 33 — ₹199` bar (`DirectCheckoutProvider`) and remove `180 Pay` SDK / unconsented `MetaPixel` scripts from `layout.tsx`.
   - Clear "Platform Preview — Under Review" notice banner/badge.
2. **Required Public Routes (`src/app/`):**
   - **`/` (Homepage):**
     - Headline: *"Stories that bring people closer."*
     - Supporting copy: *"A thoughtfully curated destination for romance, connection and meaningful experiences."*
     - Clear "Platform Preview • Under Legal & Licensing Review" status indicator.
     - Editorial story pillars (Romantic Short Narratives, Meaningful Conversations, Date-Night Experiences, Relationship Craft), Editorial Standards strip, Preview Catalogue teaser (safe placeholder records), How Platform Review Works, and FAQ preview.
     - **Zero** ₹149 or ₹199 offers, **zero** "40+ video catalogue available for purchase" claims, **zero** public video streams or Drive links.
   - **`/about` (About Page):** Brand story, editorial curation standards, non-explicit romantic positioning, rights-first governance commitment, and pending owner entity disclosures.
   - **`/catalogue` (Catalogue Shell — replacing `/library` ebook storefront, with `/library` either redirected or adapted cleanly):**
     - Re-activate the orphaned `CollectionTabs` / `CategoryPills` / search UX to filter **safe placeholder editorial records** (clearly labeled as non-transactional preview records; **no playable explicit media, no public video links, no buy buttons**).
   - **`/catalogue/[slug]` (Content Detail Template):**
     - Safe placeholder detail page displaying content ID, category, synopsis, content descriptors, runtime/format notes (placeholder), territory & review status disclosure, and disabled future-playback/access placeholder notice.
   - **`/help` (Help Centre — plus `/faq` redirect or alias so existing links don't break):**
     - Searchable/categorized `<Accordion>` FAQ covering platform preview status, non-transactional policy, content standards, privacy/data handling, and reporting concerns.
   - **`/contact` (Contact Page):**
     - Preserve and adapt `ContactForm` (`Gmail Web Compose`, `mailto:`, clipboard copy, optional consented `/api/leads` sync) with romantic-platform inquiry topics (General Enquiry, Licensing & Creators, Privacy Request, Support, Legal Notice).
   - **`/privacy` (Privacy Policy Placeholder for Legal Review):** Data minimization, session cookie notice, retention limits, `[MISSING_OWNER_INPUT]` legal review checklist.
   - **`/terms` (Terms Placeholder for Legal Review):** Preview-only status, permitted non-commercial browsing, `[MISSING_OWNER_INPUT]` governing law/entity fields.
   - **`/refund-policy` (Refund Policy Placeholder for Legal Review):** Explicitly states commerce is disabled; outlines placeholder digital refund principles awaiting counsel and payment-provider sign-off.
   - **`/legal-notices` (Legal Reporting & Removal-Request Page — plus `/copyright` alias/redirect):**
     - Dedicated legal notices & takedown/removal request workflow + validated server-logged removal/complaint intake endpoint (`POST /api/legal-reports`) writing an auditable record without exposing sensitive details publicly.

---

### Phase 4 — Catalogue Administration (`/admin` & Governance Engine)
**Goal:** Build a fail-closed catalogue administration interface enforcing the mandatory 8-state review lifecycle and non-bypassable compliance checks.

1. **Catalogue Record Schema (`src/types/catalogue.ts`):**
   - `id` (Unique content ID, e.g., `CR-0001`), `slug`, `internalTitle`, `publicTitle`, `description`, `category`, `contentSource` (creator/licensor)
   - `rightsDocumentationStatus`: `"NOT_SUBMITTED" | "PENDING_REVIEW" | "VERIFIED" | "EXPIRED" | "REJECTED"`
   - `performerAgeVerificationStatus`: `"NOT_VERIFIED" | "PENDING_REVIEW" | "VERIFIED" | "FAILED"`
   - `consentDocumentStatus`: `"NOT_SUBMITTED" | "PENDING_REVIEW" | "VERIFIED" | "REVOKED"`
   - `legalReviewStatus`: `"NOT_REVIEWED" | "IN_REVIEW" | "CLEARED" | "FLAGGED"`
   - `approvedTerritories`: `string[]` (e.g., `["IN"]`, `[]` by default)
   - `hostingProviderApprovalStatus`: `"NOT_REQUESTED" | "PENDING" | "APPROVED" | "DENIED"`
   - `publicationStatus`: `"DRAFT" | "UNDER_REVIEW" | "LEGAL_REVIEW" | "PROVIDER_REVIEW" | "APPROVED" | "REJECTED" | "SUSPENDED" | "REMOVED"` (every new record **strictly defaults to `DRAFT`**)
   - `removalStatus`: `"ACTIVE" | "SUSPENDED" | "REMOVED"`
   - `restrictedEvidenceRef` (internal ID pointing to restricted private store, never a `public/` URL)
   - `isPreviewPlaceholder`: `boolean`
   - `createdAt`, `updatedAt`, `updatedBy`
2. **Non-Bypassable Transition & Publication Guard (`src/lib/catalogue-governance.ts`):**
   - Pure server-enforced state machine validating every transition.
   - **Hard Rule:** Transitioning to `APPROVED` (and `isPublishable(record)`) is **impossible** — even for a `SUPER_ADMIN` — unless ALL of the following hold simultaneously:
     1. `rightsDocumentationStatus === "VERIFIED"`
     2. `performerAgeVerificationStatus === "VERIFIED"`
     3. `consentDocumentStatus === "VERIFIED"`
     4. `legalReviewStatus === "CLEARED"`
     5. `approvedTerritories.length > 0`
     6. `hostingProviderApprovalStatus === "APPROVED"`
     7. `removalStatus === "ACTIVE"`
   - Any missing, expired, flagged, revoked, or suspended check automatically blocks `APPROVED` and prevents publication.
   - Even when `APPROVED`, public video playback/checkout remains disabled platform-wide while commerce/publishing flags are locked (`PREVIEW_ONLY_LOCK = true`).
3. **Admin Catalogue UI (`/admin` & `/admin/login`):**
   - Authenticated admin dashboard listing all catalogue items with status filters, create-record form (defaults to `DRAFT`), compliance checklist inspector, state-transition controls with mandatory reason/note, takedown/suspend button, restricted document reference viewer (role-gated), and live **Audit Log** viewer.

---

### Phase 5 — Backend, Persistence, Security & Access Control
**Goal:** Implement production-grade server-side security controls reusing Next.js Route Handlers and `src/proxy.ts`.

1. **Authentication & Secure Session Management (`src/lib/auth.ts`):**
   - Role-based access control (`ADMIN`, `LEGAL_REVIEWER`, `CATALOGUE_EDITOR`, `VIEWER`).
   - Password hashing via Node `crypto.scryptSync` + per-user random salt + `timingSafeEqual` verification (credentials provisioned via server environment variables / hashed seed config — never hardcoded plaintext passwords in source).
   - Signed HTTP-only, `SameSite=Lax`, `Secure` (in prod), `Path=/` session cookies using HMAC SHA-256 (`AUTH_SESSION_SECRET`) with expiration, session ID rotation on login, and logout revocation list.
   - Protected `/admin` routes guarded in `src/proxy.ts` AND inside every Server Component / Route Handler (defense in depth — never rely on proxy or frontend hiding alone).
2. **Server-Side Persistence & Restricted Document Access (`src/lib/server/`):**
   - Private file-backed transactional store (`private-data/`, excluded from git via `.gitignore`, never in `public/`) behind a clean repository interface (`CatalogueRepository`, `AuditLogRepository`, `LegalReportRepository`, `RestrictedDocRepository`), safely falling back to `os.tmpdir()` if deployed on a read-only filesystem (documented transparently in `KNOWN_LIMITATIONS.md`).
   - Restricted document endpoint `GET /api/admin/documents/[docId]` & `POST /api/admin/documents` requiring authenticated `ADMIN` or `LEGAL_REVIEWER` role, returning `X-Content-Type-Options: nosniff`, `Cache-Control: no-store`, and recording every document access in the audit log.
   - **Data Minimization:** Store only non-PII compliance status + evidence reference metadata; never store raw government IDs or sensitive biometric/identity scans in `public/` or logs.
3. **Audit Logging (`src/lib/server/audit.ts`):**
   - Append-only structured audit records (`id`, `timestamp`, `actorId`, `actorRole`, `action`, `targetId`, `previousState`, `nextState`, `reason`, `ipHash` / `requestId`) for logins, logouts, catalogue creates/edits, approval/rejection/suspension/removal transitions, restricted document reads, and legal report submissions.
4. **Input Validation, Rate Limiting & Security Headers:**
   - Strict schema validation (`src/lib/validation.ts`) on all API routes (`POST /api/auth/login`, `/api/admin/catalogue`, `/api/admin/catalogue/[id]/transition`, `/api/admin/documents`, `/api/legal-reports`, `/api/leads`).
   - Sliding-window rate limiter (`src/lib/server/rate-limit.ts`) protecting login (brute-force mitigation), legal reporting, and lead endpoints (`429 Too Many Requests` with `Retry-After`).
   - Hardened `next.config.ts` headers including strict `Content-Security-Policy` (`default-src 'self'; script-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; object-src 'none'; base-uri 'self'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`.
   - Safe, non-leaking error handling (generic messages to clients, zero stack traces/secrets/PII in server responses or logs).
5. **Backup & Recovery Documentation:** Included in `DEPLOYMENT_GUIDE.md` & `SECURITY_REVIEW.md`.

---

### Phase 6 — Commerce & Video Delivery Lockdown
**Goal:** Guarantee zero active checkout, zero payment gateway bypass, and zero explicit media delivery.

1. **Disabled Commerce Layer:**
   - Remove `180 Pay` `<Script>` injection from `src/app/layout.tsx` and remove sticky `Buy ₹199` UI (`DirectCheckoutProvider`).
   - Lock `POST /api/checkout/session`, `POST /api/webhooks/180`, `GET /api/delivery`, and `/checkout/success` to fail closed (`503 Service Unavailable — Commerce and publishing are disabled pending legal, payment, and hosting-provider written approvals`).
   - Replace `APPROVED_LIBRARY_DELIVERY_URL` (Google Drive) resolution with an explicit hard block (`deliveryUrl` is never returned; Drive delivery is permanently removed).
2. **Clearly Marked Integration Placeholders:**
   - Build a read-only **Integration Readiness Matrix** inside `/admin/integrations` (and safe placeholder component on `/catalogue/[slug]`) showing that Payment Processor (`Pending Written Compliance Approval`), Media Hosting (`Pending Written Acceptable-Use Approval`), and Legal Counsel Sign-Off (`Pending`) are all `DISABLED / NOT APPROVED`.

---

### Phase 7 — Quality Assurance, Documentation & GitHub Push
**Goal:** Run comprehensive automated & manual QA, verify all acceptance criteria, author compliance/deployment documentation, and push cleanly to `https://github.com/Prince364133/video-bundles`.

1. **Testing Scope:**
   - Unit tests: catalogue state machine (all 8 states + non-bypassable approval gates), auth password hashing & HMAC sessions, rate limiting, input validation, audit log append integrity, disabled commerce/delivery endpoints.
   - Integration tests: all public pages, `/admin` RBAC enforcement, form validation & error states, Gmail/lead flow.
   - Playwright E2E + `@axe-core/playwright` across desktop (`1440px`, `1280px`), tablet (`768px`, `1024px`), and mobile (`320px`, `375px`, `430px`): navigation, all routes, keyboard accessibility, zero console/page errors, zero horizontal overflow, broken links, zero explicit/ebook/₹149/₹199/Drive leaks.
   - `npm run lint`, `npm run type-check`, `npm run test`, `npm run build`, `npm audit`.
2. **Phase 7 Documentation Deliverables:**
   - `docs/QA_REPORT.md`
   - `docs/SECURITY_REVIEW.md`
   - `docs/DEPLOYMENT_GUIDE.md` (including backup & recovery procedures)
   - `docs/KNOWN_LIMITATIONS.md`
3. **GitHub Push:**
   - Verify clean working tree, zero committed `.env` secrets or `private-data/` artifacts, merge/prepare clean branch, and push to `https://github.com/Prince364133/video-bundles`.
