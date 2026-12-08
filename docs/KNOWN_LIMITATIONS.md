# KNOWN_LIMITATIONS.md — Open Approvals, Architecture Scope & Constraints

**Last Updated:** 2026-12-08  
**Platform Status:** Single-Page Non-Transactional Preview — Under Legal, Rights, Hosting & Payment Review

---

## 1. Unresolved Legal & Business Approvals (Hard Launch Blockers)

None of the following approvals have been received or verified, and **no part of this repository claims otherwise**:

1. **Legal Counsel Clearance:** Written jurisdiction-by-jurisdiction legal opinion on intended catalogue content, IT Act / IT Rules compliance, and age-assurance requirements has not been obtained.
2. **Commercial Distribution Rights & Performer Consents:** Only safe, non-explicit homepage placeholder visuals and cards exist. Zero live commercial titles have verified licensing, performer adulthood documentation, or consent files.
3. **Payment Processor Written Approval:** No payment gateway (`Cashfree`, `Zoho Payments`, `Razorpay`, `180 Pay`, etc.) has reviewed and approved the business model in writing. All checkout endpoints (`/api/checkout/session`, `/api/webhooks/180`) remain disabled (`503`).
4. **Hosting & Video Delivery Approval:** No media storage or streaming provider has issued written approval for a commercial video catalogue. Google Drive delivery is disabled and prohibited.
5. **Trademark & Entity Details:** *Crimson Romance* is a working preview brand name (not trademark-cleared); legal entity name, registered correspondence address, grievance officer, and support inbox remain unconfirmed placeholders.

---

## 2. Current Functional Scope (By Operator Direction)

1. **Navigation Menus, Mobile Side Drawer & Sub-Pages Removed:**
   - Top navigation links, mobile navigation drawer (`MobileNavDrawer`), and all secondary routes (`/catalogue`, `/catalogue/[slug]`, `/about`, `/help`, `/contact`, `/legal-notices`, `/admin`, `/admin/login`, `/admin/integrations`, `/privacy`, `/terms`, `/refund-policy`) were deleted per operator request, leaving only the standalone `/` homepage and locked `503` commerce/delivery stubs.
2. **No Active Forms, Accounts, or Backend Persistence:**
   - Because all sub-pages and admin routes were removed, contact/legal-report intake forms and admin workflow UI are not active in the current build. Re-enable legal/reporting pages, privacy/terms disclosures, and admin governance before moving toward production launch.
3. **Dual Lockfiles Retained in Repo:**
   - Both `package-lock.json` and `pnpm-lock.yaml` remain from the baseline repo; CI/local verification used `npm ci` (`package-lock.json`).
