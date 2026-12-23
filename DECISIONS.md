# Architectural & Engineering Decisions

This document explains the stack choices, trade-offs, core reliability mechanisms, scoring and downgrade rules, mocked or skipped components, and scaling bottlenecks in FlowPilot.

---

## 1. Built vs. Skipped (and Why)

### Built

- **Authentication & Session Security:** Email/password signup and login with `bcryptjs`, `httpOnly` cookie-based JWT access (`15m`) + rotating refresh tokens (`7d`) with reuse detection, single-use 15-minute forgot-password tokens, and `user`/`admin` role enforcement.
- **Razorpay Subscriptions & Webhook Sync:** Hosted Razorpay checkout, checkout payment signature verification, raw-body HMAC-SHA256 webhook verification, idempotent `WebhookEvent` deduplication, monotonic timestamp ordering, and automated website downgrade reconciliation.
- **SSRF-Safe Live Website Verification & Multi-Page Crawler:** DNS + unicast IP validation (`ipaddr.js`), DNS-rebinding-resistant socket lookup pinning, manual redirect inspection, `robots.txt` parsing, `sitemap.xml` / sitemap-index validation, homepage + up to 5 internal pages crawl, broken link/image checks, and deterministic 6-category scoring.
- **Scheduled Background Worker:** `node-cron` minute ticker pulling due websites via MongoDB aggregation, prioritizing `Business` tier (`priority: 2`) over `Pro`/`Free` (`priority: 1`), acquiring distributed-safe lease locks with heartbeat renewal, and scheduling exponential retry backoff (`1m`, `5m`, `15m`) on transient network/HTTP errors.
- **AI Growth Advisor:** Gemini (`@google/genai`) reads only the saved structured audit JSON report (capped at 24 KB, never raw HTML) to generate prioritized SEO, Performance, Accessibility, and Content recommendations for Pro/Business subscribers.
- **Full Responsive Dashboard:** Overview telemetry, Websites management (add, edit label, optimistic pause/resume toggle, delete, on-demand run), Website detail (run history, charts, AI suggestions), Audit report breakdown, Billing & payment history, Settings & active session management, and Admin user directory.
- **Automated Tests & CI:** Node built-in test runner (`node --test`) suite for core server logic, ESLint-clean React client, and GitHub Actions CI.

### Skipped or Scoped Out (and Why)

- **Google PageSpeed Insights / Core Web Vitals (Optional):** Skipped to stay focused on the core crawler, reliability locks, billing sync, and AI pipeline within the 3-day window without adding an external PSI API quota dependency. Response time (`responseTimeMs`) and HTML payload size (`pageSizeBytes`) are measured directly on every fetch instead.
- **Production Email Delivery (Mailtrap / SMTP):** Skipped in favor of console-logged reset tokens in non-production environments to keep local setup zero-config. *Trade-off:* self-service password reset cannot deliver tokens in `NODE_ENV=production` without wiring an email provider.
- **In-Place Paid Plan Switching (`Pro` ↔ `Business`) & `payment.failed` / `subscription.updated` Webhooks:** `createSubscription` intentionally requires `providerSubscriptionId: null` so one user cannot accumulate overlapping Razorpay subscriptions. Switching between paid plans requires cancelling the active subscription first, and Razorpay `payment.failed` / `subscription.updated` webhooks are not mapped into `Payment` records yet.
- **Automatic Retry Backoff for Gemini AI Rate Limits:** Transient crawl failures retry automatically via `retryCount`/`nextRetryAt`, whereas Gemini AI failures mark `aiStatus: 'failed'` so a rate-limited AI call never fails or delays the completed SEO audit; users can re-trigger AI generation manually from the UI.
- **Subpage / `robots.txt` / `sitemap.xml` UI Panels:** The backend stores full multi-page crawl data, `robots.txt` status, and `sitemap.xml` checks under `Audit.report.crawl`, while `AuditReport.jsx` currently renders the homepage score, category breakdown, resource checks, findings, and AI recommendations (`WebsiteDetail.jsx` surfaces `responseTimeMs` and `pageSizeBytes`).

---

## 2. Stack Deviations & Mocked Services

| Area                      | Preferred Stack                          | Chosen Approach                               | Why & Trade-off                                                                                                                                                                                                                                                                                     |
| ------------------------- | ---------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Frontend**        | React / Next.js App Router               | **React 19 + Vite SPA**                 | Cleanly decouples static frontend hosting (Vercel) from a long-lived Express API + `node-cron` worker process (Railway), avoiding serverless function timeouts. *Trade-off:* no SSR/RSC; requires explicit cross-origin `SameSite=None; Secure` cookies and `verifyOrigin` origin checking. |
| **Background Jobs** | `node-cron` / Agenda / BullMQ + Redis  | **`node-cron` + MongoDB lease locks** | Eliminates provisioning/paying for Redis while keeping scheduled execution, priority sorting, and retry backoff self-contained in one process. *Trade-off:* minute-level polling granularity and bounded single-node throughput compared to BullMQ.                                               |
| **Email**           | Mock (console log) / Mailtrap / Ethereal | **Console-log mock**                    | Zero external SMTP setup for local reviewers (`server/src/services/auth.service.js`). *Trade-off:* not suitable for real production password-reset emails without plugging in Mailtrap/Resend/SES.                                                                                              |

---

## 3. Top 3 Hardest Engineering Trade-offs

1. **MongoDB-Backed `node-cron` Scheduler vs. Redis + BullMQ**

   - *Decision:* Run `node-cron` every minute inside the Express process and coordinate execution via MongoDB atomic locks (`Website.auditLockToken` + `auditLockExpiresAt`) and an `$lookup` priority sort.
   - *Trade-off:* Zero extra infrastructure on free-tier hosting, at the cost of minute-granularity scheduling, a hard cap of `20` websites per tick (`MAX_CONCURRENT_AUDITS = 2`), and coupling web/worker memory in one container.
2. **Webhook-Authoritative Subscription State vs. Immediate Activation on Checkout Callback**

   - *Decision:* `POST /api/subscriptions/verify` verifies Razorpay's checkout HMAC signature, **but does not upgrade `Subscription.plan`**. Only verified webhooks (`subscription.activated`, `subscription.charged`, `subscription.resumed`) promote the plan, record `Payment` rows, and reconcile website limits.
   - *Trade-off:* Prevents spoofed or prematurely closed client callbacks from granting unpaid access, at the cost of a short activation delay on the client (handled by polling `/api/subscriptions/me` in `client/src/utils/razorpayCheckout.js`).
3. **Strict SSRF & DNS-Rebinding Pinning vs. Crawler Flexibility**

   - *Decision:* Every URL addition, HTML fetch, `robots.txt`/`sitemap.xml` read, and resource check enforces standard ports (`80`/`443`), rejects private/reserved IPv4/IPv6 ranges via `ipaddr.js`, disables automatic redirects (`maxRedirects: 0`) to inspect every redirect hop, and pins the resolved public IP onto Node's `http.Agent`/`https.Agent` `lookup` hook.
   - *Trade-off:* Strongly protects the backend from internal-network SSRF and DNS rebinding attacks, though some strict CDNs or non-standard setups may fail verification or block the crawler.

---

## 4. Core Reliability Mechanisms

### Idempotency & Retry-Safe Audit Execution

- **Run Locking & Lease Heartbeat:** Before executing an audit (`server/src/services/auditExecution.service.js`), the worker atomically claims the `Website` via `findOneAndUpdate` only if `auditLockToken` is `null` or `auditLockExpiresAt <= now`, setting a 5-minute lease (`AUDIT_LOCK_DURATION_MS`) and a random `lockToken`. A 60-second heartbeat renews the lease while crawling, and pre-save lock ownership verification ensures a stalled worker whose lease expired cannot overwrite a newer run.
- **Crash Recovery & Processed-Run Uniqueness:** Expired `pending`/`running` `Audit` rows are marked `failed` when a new run claims the website. Each `Audit` carries a unique `idempotencyKey`, and AI generation uses a separate atomic lease (`Audit.aiGenerationLockUntil`) so automatic background generation and manual user clicks cannot run duplicate Gemini calls simultaneously.
- **Transient Failure Backoff:** Retryable network codes (`ECONNABORTED`, `ETIMEDOUT`, `ECONNRESET`, `ECONNREFUSED`, `EHOSTUNREACH`, `EPIPE`, `EAI_AGAIN`) and HTTP statuses (`408`, `425`, `429`, `5xx`) schedule `nextRetryAt` with delays of `1m → 5m → 15m` (`server/src/config/retry.js`). Non-retryable failures (or retries past `maxRetries: 3`) reset `retryCount` and advance `nextRunAt` by `scheduleMinutes`.

### Refresh Token Rotation & Reuse Detection

- **Dual-Token Cookies:** Login issues a `15m` JWT access token (`path: '/'`) and a `7d` JWT refresh token (`path: '/api/auth'`), both signed with separate secrets (`iss: 'flowpilot'`, `aud: 'flowpilot-client'`) and delivered as `httpOnly` cookies (`server/src/utils/cookies.js`).
- **Atomic Rotation & Family Revocation:** Refresh tokens include a unique `jti` (`crypto.randomUUID()`) and a session `familyId`, stored as SHA-256 hashes in `RefreshToken` (with a MongoDB TTL index on `expiresAt`). `rotateRefreshToken` atomically marks the presented token revoked (`revokedAt: null` → timestamp + `replacedByTokenHash`) using `findOneAndUpdate`. If an already-revoked token is replayed—indicating token theft or race conflict—every active token sharing that `familyId` is immediately revoked (`revokedAt = now`), forcing re-login.
- **Revocation:** Logout revokes the current refresh token; password reset revokes all sessions; password change revokes all other sessions while preserving the active one.

### Webhook Sync & Ordering

- **Raw Body Signature Verification:** `express.raw({ type: 'application/json' })` is mounted on `/api/subscriptions/webhook` before `express.json()`, allowing `crypto.createHmac('sha256', RAZORPAY_WEBHOOK_SECRET)` + `crypto.timingSafeEqual` verification on exact raw bytes.
- **Event Deduplication & Out-of-Order Guard:** Each `x-razorpay-event-id` is inserted into `WebhookEvent` (`eventId` unique index) with `status: 'processing'`. Already-`processed` events return HTTP `200` idempotently; `failed` events or stale `processing` locks (> 5 min) can be reclaimed atomically on Razorpay retry; and `Subscription.lastWebhookCreatedAt` discards stale out-of-order events whose `created_at` predates the newest applied event.

---

## 5. Scoring Logic & Downgrade Policy

### Audit Scoring (`server/src/services/seoAnalyzer.service.js`)

Each audited page starts at **`100` overall** and **`100` per category** (`Metadata`, `Content`, `Indexability`, `Technical`, `Accessibility`, `Enhancements`). Findings deduct fixed points per issue, clamped to `[0, 100]`:

- **Critical:** `noindex` directive (`-20`, Indexability), missing `<title>` (`-15`, Metadata), missing meta description (`-12`, Metadata), missing `<h1>` (`-10`, Content), non-HTTPS protocol (`-10`, Technical).
- **Warning:** Title outside 30–60 chars (`-5`), invalid/missing canonical (`-5`), missing viewport (`-5`), invalid JSON-LD (`-5`), description outside 70–160 chars (`-4`), multiple H1s (`-4`), heading hierarchy level jumps (`-3`), missing `<html lang>` (`-3`), missing image `alt` (`-2` per image, capped at `-10`), links without accessible text (`-2` per link, capped at `-6`).
- **Info (`0` deduction):** Missing Open Graph tags, missing image dimensions, no JSON-LD present.
- **Grades:** `>= 90` Excellent, `>= 75` Good, `>= 50` Needs improvement, `< 50` Poor. Multi-page crawls also compute `crawl.averageScore` across the homepage + up to 5 internal pages.

### Subscription Downgrade Policy (`server/src/services/subscriptionDowngrade.service.js`)

When a user downgrades (for example, Business with 40 websites → Free with limit 1) or a paid subscription cancels/expires:

1. All user websites are sorted by `{ isActive: -1, createdAt: 1, _id: 1 }` so currently active and oldest websites are prioritized.
2. Up to `planConfig.websiteLimit` websites remain active and receive the new plan's `scheduleMinutes` (`1440` for Free, `60` for Pro).
3. All excess websites are set to `isActive: false` and `nextRetryAt: null`.
4. **No websites or historical audit reports are deleted**, preserving history and allowing easy reactivation if the user upgrades again.

---

## 6. Scaling to 10,000 Users & First Bottleneck

### First Bottleneck

At 10,000 users (likely 15,000–30,000 monitored websites running every 15–1440 minutes, averaging several hundred audits per minute), the **first bottleneck** is the **single-process `node-cron` scheduler and crawler loop** in `server/src/services/auditScheduler.service.js`:

1. **Throughput Ceiling:** `MAX_WEBSITES_PER_TICK = 20` and `MAX_CONCURRENT_AUDITS = 2` inside a 1-minute cron tick caps throughput at ~20 audits/minute (and even fewer when crawls + up to 5 internal pages + 50 resource checks take 10–30 seconds each). Queues for Pro/Business users will rapidly fall behind schedule.
2. **Database Aggregation Scan:** Every minute, the scheduler executes an aggregation with `$match` (`userId: { $in: activeUserIds }`) + `$lookup` against `subscriptions`. With 10k+ active users, shipping a 10k-element `$in` array and performing cross-collection `$lookup` joins every 60s creates high MongoDB CPU/memory pressure.
3. **Process Memory & Event-Loop Contention:** Running Cheerio HTML parsing, 3 MB HTML buffers, and concurrent HTTP sockets inside the same Node process serving user API requests risks OOM restarts and API latency spikes.

### How to Scale Past It

1. **Split API and Workers with Redis + BullMQ:** Keep the Express API stateless and push due website jobs into priority queues (`business` vs. `standard`) processed by horizontally scalable worker containers.
2. **Denormalize Plan Tier & Schedule onto `Website` (or use a sharded due-index):** Avoid `$lookup` joins on every tick by storing `planPriority` / `planStatus` directly on `Website` (updated on webhook/downgrade), querying `{ isActive: true, planActive: true, nextRunAt: { $lte: now } }` with a compound index.
3. **Isolate Crawl & AI Concurrency:** Rate-limit outbound requests per target domain, cap concurrent AI requests with proper `429` exponential backoff in a dedicated AI queue, and offload static/historical audit payloads if document size grows.
