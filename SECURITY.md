# Security Architecture & Known Gaps

This document summarizes the security controls implemented in FlowPilot and known security/operational gaps.

---

## 1. Security Measures Implemented

### Authentication, Passwords & Sessions
- **Password Hashing:** Passwords are hashed with `bcryptjs` using `SALT_ROUNDS = 12` ([`server/src/services/auth.service.js`](server/src/services/auth.service.js)). `passwordHash`, `passwordResetTokenHash`, and `passwordResetExpiresAt` are marked `select: false` in [`server/src/models/User.js`](server/src/models/User.js).
- **Scoped Cookie Transport:** Access (`15m`) and refresh (`7d`) JWTs are stored in `httpOnly` cookies (`secure` and `sameSite: 'none'` in production; `sameSite: 'lax'` in development). The refresh cookie is path-scoped to `/api/auth` ([`server/src/utils/cookies.js`](server/src/utils/cookies.js)).
- **Token Hardening & Rotation:** Access and refresh tokens use distinct signing secrets, enforce `issuer: 'flowpilot'`, `audience: 'flowpilot-client'`, and explicit `type` claims (`access` vs `refresh`). Refresh tokens carry a unique `jti`, are stored only as SHA-256 hashes with a MongoDB TTL index, rotate atomically via `findOneAndUpdate`, and trigger full `familyId` session revocation on token reuse detection ([`server/src/utils/tokens.js`](server/src/utils/tokens.js), [`server/src/services/auth.service.js`](server/src/services/auth.service.js)).
- **Live Account Validation & RBAC:** Every authenticated request checks `User.findById` so disabled accounts are rejected immediately ([`server/src/middleware/authenticate.js`](server/src/middleware/authenticate.js)). Admin routes enforce `requireAdmin` (`role === 'admin'`), prevent admins from disabling themselves, and escape regex metacharacters in search input ([`server/src/controllers/admin.controller.js`](server/src/controllers/admin.controller.js)).
- **Password Reset Hygiene:** Forgot-password returns a generic message to prevent email enumeration, hashes single-use reset tokens (15-minute expiry) before saving, and revokes all active refresh sessions upon password reset.

### HTTP, CSRF & Input Validation
- **Security Headers & CORS:** `helmet()` sets protective HTTP headers, and CORS restricts credentialed browser access to normalized origins matching `CLIENT_URL` / `CLIENT_URLS` ([`server/src/config/cors.js`](server/src/config/cors.js)).
- **Origin Verification on Mutations:** Mutating routes (`POST`, `PATCH`, `DELETE`) across auth, websites, audits, subscriptions, and admin endpoints enforce `verifyOrigin` ([`server/src/middleware/csrf.js`](server/src/middleware/csrf.js)).
- **Schema Validation & Rate Limiting:** Auth payloads are validated with `zod` ([`server/src/middleware/validate.js`](server/src/middleware/validate.js)), and sensitive auth endpoints are rate-limited (`10` requests per 15 minutes via `express-rate-limit` in [`server/src/routes/auth.routes.js`](server/src/routes/auth.routes.js)).

### SSRF & DNS-Rebinding Protection (Website Crawler)
Because FlowPilot accepts user-supplied URLs and fetches them server-side, [`server/src/utils/urlSafety.js`](server/src/utils/urlSafety.js) and [`server/src/services/safeFetch.service.js`](server/src/services/safeFetch.service.js) apply layered SSRF defenses:
- Rejects non-HTTP(S) schemes, URLs with embedded credentials, non-standard ports (only `80`/`443` allowed), `localhost`, single-label hostnames, and reserved suffixes (`.localhost`, `.local`, `.internal`, `.home.arpa`, `.test`, `.example`, `.invalid`).
- Resolves all DNS A/AAAA records (`dns.lookup(..., { all: true, verbatim: true })`) and uses `ipaddr.js` (unwrapping IPv4-mapped IPv6 addresses) to reject any non-`unicast` IP (loopback, RFC1918 private, link-local / cloud metadata `169.254.169.254`, CGNAT, multicast).
- Uses a custom `pinnedLookup` on `http.Agent` / `https.Agent` (`keepAlive: false`, `proxy: false`) so the resolved public IP is re-checked at socket connection time to prevent DNS rebinding.
- Disables automatic redirects (`maxRedirects: 0`) and validates every intermediate redirect target (capped at 5 hops), enforces content-type checks, timeouts (`5s–15s`), and maximum response byte limits (`3 MB` HTML, `256 KB` resource checks, `5 MB` sitemaps).

### Billing & AI Prompt-Injection Protections
- **Webhook Authenticity & Replay Protection:** `/api/subscriptions/webhook` uses `express.raw` so `X-Razorpay-Signature` is verified via HMAC-SHA256 and `crypto.timingSafeEqual` over raw bytes before JSON parsing. Events are deduplicated via `WebhookEvent.eventId` and guarded by `lastWebhookCreatedAt` ([`server/src/controllers/subscription.controller.js`](server/src/controllers/subscription.controller.js)).
- **Server-Side Plan Enforcement:** Website counts, monitoring intervals, AI access, and job queue priority are all enforced server-side from database `Subscription` state.
- **Untrusted Audit Report Framing for AI:** [`server/src/services/aiSuggestions.service.js`](server/src/services/aiSuggestions.service.js) passes the structured JSON audit report (never raw scraped HTML, truncated at 24,000 chars) with explicit prompt isolation rules and strictly filters returned categories, priorities, difficulties, and field lengths.

---

## 2. Known Gaps & Hardening Roadmap

1. **`verifyOrigin` Permits Missing `Origin` Headers:** `isAllowedOrigin` in [`server/src/config/cors.js`](server/src/config/cors.js) returns `true` when `Origin` is absent so non-browser clients/healthchecks continue working. While `SameSite` cookies mitigate cross-site form submissions, adding a double-submit CSRF token or `Sec-Fetch-Site` check would harden browser mutation protection further.
2. **Reverse-Proxy IP Handling & In-Memory Rate Limiter:** `app.set('trust proxy', 1)` is not explicitly configured in [`server/src/server.js`](server/src/server.js), and `express-rate-limit` uses its default in-memory store. Behind Railway/cloud proxies, client IPs may resolve to the proxy unless `trust proxy` is enabled, and non-auth routes (`/api/websites`, `/api/audits`, `/api/subscriptions`) do not yet have dedicated per-user rate limits.
3. **Refresh Tokens on Admin Account Disable:** `authenticate` and `rotateRefreshToken` block disabled users on their next API call or refresh, so disabled accounts lose access immediately—however, `updateUserStatus` in [`server/src/controllers/admin.controller.js`](server/src/controllers/admin.controller.js) does not eagerly revoke existing `RefreshToken` documents in the database upon disablement.
4. **Password Reset Delivery in Production:** Because email sending is mocked via `console.log` when `NODE_ENV !== 'production'`, forgot-password cannot deliver reset tokens on a production deployment until integrated with Mailtrap/Ethereal/SMTP.
5. **Admin Audit Trail & CSP:** There is no dedicated `AdminAuditLog` recording who enabled/disabled user accounts, and Helmet runs with default CSP settings rather than a tailored frontend/Razorpay CSP policy.
6. **Legacy Unused Route/Scripts Hygiene:** [`server/src/config/cors.js`](server/src/config/cors.js) includes a hardcoded deployment origin (`https://flow-pilot-sandy.vercel.app`) alongside `CLIENT_URL`, and helper scripts ([`server/check-audit.mjs`](server/check-audit.mjs), [`server/test-resource-redirect.js`](server/test-resource-redirect.js)) remain in `server/`.
