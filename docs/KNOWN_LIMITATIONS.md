# KNOWN_LIMITATIONS.md — Open Approvals, Architecture Scope & Constraints

**Last Updated:** 2026-12-08  
**Platform Status:** Non-Transactional Preview — Under Legal, Rights, Hosting & Payment Review

---

## 1. Unresolved Legal & Business Approvals (Hard Launch Blockers)

None of the following approvals have been received or verified, and **no part of this repository claims otherwise**:

1. **Legal Counsel Clearance:** Written jurisdiction-by-jurisdiction legal opinion on intended catalogue content, IT Act / IT Rules compliance, and age-assurance requirements has not been obtained.
2. **Commercial Distribution Rights & Performer Consents:** Only safe, non-explicit placeholder preview records exist. Zero live commercial titles have verified licensing, performer adulthood documentation, and consent files.
3. **Payment Processor Written Approval:** No payment gateway (`Cashfree`, `Zoho Payments`, `Razorpay`, `180 Pay`, etc.) has reviewed and approved the business model in writing. All checkout endpoints (`/api/checkout/session`, `/api/webhooks/180`) remain disabled (`503`).
4. **Hosting & Video Delivery Approval:** No media storage or streaming provider has issued written approval for the commercial catalogue. Google Drive delivery is disabled and prohibited.
5. **Trademark & Entity Details (`[MISSING_OWNER_INPUT]`):** *Crimson Romance* is a working preview brand name (not trademark-cleared); legal entity name, registered correspondence address, grievance officer, and `NEXT_PUBLIC_SUPPORT_EMAIL` remain placeholders awaiting owner input and legal counsel review of `/privacy`, `/terms`, and `/refund-policy`.

---

## 2. Technical & Operational Limitations

1. **File-Backed Persistence (`src/lib/server/store.ts`):**
   - Stores catalogue, audit logs, legal reports, restricted document metadata, and revoked sessions in atomic JSON files under `PRIVATE_DATA_DIR` (falling back to `os.tmpdir()` on read-only filesystems).
   - **Limitation:** Suitable for single-node preview deployments and automated tests, **not** multi-instance or ephemeral serverless deployments at scale. Replace `src/lib/server/store.ts` with a transactional SQL database (e.g., PostgreSQL) before multi-reviewer production operation.
2. **In-Memory Sliding-Window Rate Limiter (`src/lib/server/rate-limit.ts`):**
   - Resets on process restart and operates per server instance. Use a shared store (e.g., Redis) before multi-region production traffic.
3. **Restricted Document Storage:**
   - `/api/admin/documents` currently stores compliance **metadata and external evidence reference codes** (not raw file uploads) to uphold data minimisation and prevent sensitive identity documents from entering application storage prematurely.
4. **Disabled Features (Intentional Compliance Controls):**
   - Public video playback, user registration/entitlements, live checkout, and third-party ad analytics (`MetaPixel`) are intentionally disabled.
5. **Dual Lockfiles Retained in Repo:**
   - Both `package-lock.json` and `pnpm-lock.yaml` remain from the baseline repo; CI/local verification used `npm ci` (`package-lock.json`).
