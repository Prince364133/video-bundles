# DEPLOYMENT_GUIDE.md — Configuration, Build & Hosting Guide

**Platform:** Crimson Romance (Single-Page Non-Transactional Preview)  
**Runtime:** Node.js `>= 22` / `24.x`, Next.js `16.5.1` (App Router)

---

## 1. Pre-Deployment Compliance Hold

Before evolving this preview beyond internal design review:
1. Do **NOT** upload, embed, or serve explicit media files.
2. Do **NOT** enable payment checkout until a payment provider's compliance team reviews the finalized lawful business model and issues written approval.
3. Do **NOT** configure Google Drive or an unapproved host for media delivery.
4. Re-introduce counsel-approved legal disclosures (`/privacy`, `/terms`, `/refund-policy`, legal entity, and grievance officer details) prior to any public commercial operation.

---

## 2. Environment Variables (`.env.example`)

| Variable | Scope | Required? | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public | Optional (defaults to `http://localhost:3000`) | Canonical base URL for metadata, `sitemap.xml`, and `robots.txt` |

---

## 3. Build & Verification Commands

```bash
npm ci
npm run build
npm run type-check
npm run lint
npm run test
npm run test:e2e
npm start
```

---

## 4. Backup & Baseline Restoration

- The pre-transformation multi-page storefront snapshot is preserved on Git branch `backup/pre-transformation` (`3eeff97`).
- Git commit history preserves earlier phases cleanly; hosting requires no runtime database volume because the single-page preview is stateless and read-only.
