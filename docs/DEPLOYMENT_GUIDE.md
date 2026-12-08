# DEPLOYMENT_GUIDE.md — Configuration, Deployment, Backup & Recovery

**Platform:** Crimson Romance (Non-Transactional Platform Preview)  
**Runtime:** Node.js `>= 22` / `24.x`, Next.js `16.5.1` (App Router)

---

## 1. Pre-Deployment Compliance Hold

Before deploying publicly for anything beyond internal design/governance preview review:
1. Do **NOT** upload, embed, or serve explicit media files.
2. Do **NOT** enable payment checkout until a payment provider's compliance team reviews the finalized lawful catalogue and issues written approval.
3. Do **NOT** configure Google Drive or an unapproved host for media delivery.
4. Confirm and populate `[MISSING_OWNER_INPUT]` legal entity, address, grievance officer, and `NEXT_PUBLIC_SUPPORT_EMAIL` fields after legal counsel review.

---

## 2. Environment Variables (`.env.example`)

| Variable | Scope | Required? | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public | Yes | Canonical URL for SEO metadata, `sitemap.xml`, `robots.txt` |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | Public | Optional (blank until confirmed) | Monitored support inbox powering `/contact` Gmail Compose & `mailto:` |
| `AUTH_SESSION_SECRET` | Server-only | **Required in Prod** (`>= 24` random chars) | HMAC SHA-256 signing secret for `crimson_session` cookies |
| `ADMIN_USERS_JSON` | Server-only | **Required for `/admin`** | JSON array of `{ id, email, displayName, role, passwordHash }` |
| `ADMIN_BOOTSTRAP_EMAIL` | Server-only | Alternative to `ADMIN_USERS_JSON` | Single bootstrap `ADMIN` email |
| `ADMIN_BOOTSTRAP_PASSWORD_HASH` | Server-only | Alternative to `ADMIN_USERS_JSON` | `scrypt$salt$hash` string |
| `PRIVATE_DATA_DIR` | Server-only | Optional | Path outside `public/` for `catalogue.json`, `audit-log.json`, `legal-reports.json`, `restricted-docs.json`, `revoked-sessions.json` |
| `TD_FORM_API_BASE_URL` | Server-only | Optional | Inquiry CRM API base URL |
| `TD_FORM_SLUG` | Server-only | Optional | Inquiry CRM form slug |
| `TD_FORM_API_KEY` | Server-only | Optional | Inquiry CRM private key |

### Generating Secrets & Password Hashes Locally

```bash
# 1. Generate AUTH_SESSION_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# 2. Generate scrypt password hash for ADMIN_USERS_JSON or ADMIN_BOOTSTRAP_PASSWORD_HASH
node -e "const c=require('crypto'),s=c.randomBytes(16).toString('hex');console.log('scrypt$'+s+'$'+c.scryptSync(process.argv[1],s,64).toString('hex'))" "REPLACE_WITH_STRONG_PASSWORD"
```

---

## 3. Build & Verification Commands

```bash
npm ci
npm run lint
npm run type-check
npm run test
npm run build
npm run test:e2e
npm start
```

---

## 4. Hosting Notes

- **Node.js VM / Docker / Persistent Volume:** Recommended for preview/admin testing when persisting `PRIVATE_DATA_DIR` JSON state across restarts. Mount `PRIVATE_DATA_DIR` to a persistent non-public volume (`chmod 700`).
- **Serverless Hosts (Vercel / Edge):** Static and public preview pages run cleanly, while local filesystem writes fall back to `os.tmpdir()` (ephemeral across cold starts). Before multi-user production admin operations, connect an external managed database (PostgreSQL / SQLite volume) via `src/lib/server/store.ts` and distributed rate limiting (Redis).

---

## 5. Backup, Recovery & Incident Response

### Backup Procedure (`PRIVATE_DATA_DIR`)
1. Schedule encrypted daily snapshots of `${PRIVATE_DATA_DIR}` (`catalogue.json`, `audit-log.json`, `legal-reports.json`, `restricted-docs.json`, `revoked-sessions.json`) outside the web root and never inside `public/`.
2. Retain snapshots according to counsel-approved retention rules with checksum verification (`sha256sum`).

### Recovery & Restore Drill
1. Stop application writes or switch `/admin` into read-only maintenance.
2. Restore the encrypted snapshot to a verified staging `PRIVATE_DATA_DIR` path.
3. Start the server and verify record counts, audit log continuity, and login/session verification before promoting to live traffic.

### Secret Rotation & Incident Response
- **Suspected Session Compromise:** Rotate `AUTH_SESSION_SECRET` immediately in host secrets and restart/redeploy; all existing `crimson_session` cookies become invalid immediately.
- **Legal / Takedown Escalation:** Sign into `/admin` as `LEGAL_REVIEWER` or `ADMIN`, transition disputed items to `SUSPENDED` or `REMOVED` with an audit reason, and preserve `audit-log.json` and `legal-reports.json` evidence.
