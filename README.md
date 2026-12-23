<div align="center">

# FlowPilot: AI-Powered SEO Monitor

Automated website monitoring, technical SEO audits, and AI-powered improvement recommendations.

[![Live Website](https://img.shields.io/badge/Live%20Website-Visit%20FlowPilot-7C3AED?style=for-the-badge&logo=vercel&logoColor=white)](https://flow-pilot-sandy.vercel.app/)

![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google%20Gemini-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white)
![Razorpay](https://img.shields.io/badge/Razorpay-0C2451?style=for-the-badge&logo=razorpay&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub%20Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)

</div>

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite, Tailwind CSS v4, Motion, React Router, Axios |
| Backend | Node.js, Express 5 (`routes → controllers → services → models`) |
| Database | MongoDB + Mongoose |
| Payments | Razorpay Subscriptions (test mode) + HMAC-SHA256 webhook sync |
| Background Jobs | `node-cron` scheduler with priority sorting, lease locks, and retry backoff |
| Website Audit | `axios`, `cheerio`, `robots-parser`, `ipaddr.js` (SSRF-safe fetcher) |
| AI Advisor | Google Gemini (`@google/genai`, default `gemini-3.5-flash-lite`) |
| CI | GitHub Actions |

---

## Subscription Plans

| Plan | Active Websites | Shortest Schedule | AI Suggestions | Job Queue Priority |
| --- | --- | --- | --- | --- |
| **Free** | 1 | Daily (`1440` min) | Disabled | Standard (`1`) |
| **Pro** | 10 | Hourly (`60` min) | Enabled | Standard (`1`) |
| **Business** | Unlimited | Every 15 min (`15` min) | Enabled | Priority (`2`) |

Plan limits and audit schedules are enforced on the server to ensure consistent access and usage policies.

---

## Local Setup (Under 10 Minutes)

### Prerequisites

- **Node.js 20.19+ / 22+ / 24+** and **npm**
- **MongoDB** (local `mongodb://127.0.0.1:27017/flowpilot` or free MongoDB Atlas M0 URI)
- **Razorpay Test Keys** (required by the server at startup)
- **Google Gemini API Key** (free tier; required when testing AI suggestions on Pro/Business plans)

### 1. Clone and install dependencies

```bash
git clone https://github.com/PritamSarbajna/FlowPilot.git
cd FlowPilot

npm --prefix server install
npm --prefix client install
```

### 2. Configure environment variables

Copy the example environment files:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Edit **`server/.env`**:

| Variable | Description | Example / Default |
| --- | --- | --- |
| `PORT` | Express API port | `5000` |
| `NODE_ENV` | `development` (logs reset tokens) or `production` | `development` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/flowpilot` |
| `CLIENT_URL` | Primary frontend origin for CORS & CSRF checks | `http://localhost:5173` |
| `CLIENT_URLS` | Optional comma-separated additional allowed origins | `""` |
| `JWT_ACCESS_SECRET` | Strong random secret (64+ hex chars) | — |
| `JWT_REFRESH_SECRET` | Distinct strong random secret (64+ hex chars) | — |
| `GEMINI_API_KEY` | Google Gemini API key (free tier supported) | — |
| `GEMINI_MODEL` | Gemini model ID | `gemini-3.5-flash-lite` |
| `RAZORPAY_KEY_ID` | Razorpay Test Key ID (`rzp_test_...`) | — |
| `RAZORPAY_KEY_SECRET` | Razorpay Test Key Secret | — |
| `RAZORPAY_PRO_PLAN_ID` | Razorpay monthly plan ID for Pro (`plan_...`) | — |
| `RAZORPAY_BUSINESS_PLAN_ID` | Razorpay monthly plan ID for Business (`plan_...`) | — |
| `RAZORPAY_WEBHOOK_SECRET` | Secret configured on your Razorpay webhook | — |

> Tip: generate JWT secrets quickly with:
> `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

Edit **`client/.env`**:

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Run the backend and frontend

Start the API + background `node-cron` scheduler:

```bash
npm --prefix server run dev
```

In a second terminal, start the Vite frontend:

```bash
npm --prefix client run dev
```

Open **http://localhost:5173** in your browser. The API health endpoint is **http://localhost:5000/api/health**.

---

## Testing Forgot-Password & Admin Features Locally

### Password Reset (Mocked Email Delivery)
When `NODE_ENV=development` (anything other than `production`), requesting a password reset at `/forgot-password` logs the single-use 64-character reset token directly to the backend server console:

```text
[FlowPilot] Password reset token for user@example.com: <64-char-hex-token>
```

Paste that token into `/reset-password` (within 15 minutes) to reset the password and revoke active sessions.

### Promoting an Admin Account
Register a user through `/register`, then promote the account in MongoDB (for example via `mongosh`):

```javascript
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)
```

Sign in again to access **User Management** at `/admin`.

---

## Razorpay Test-Mode Setup & Webhook Testing

1. Create two recurring monthly plans in the **Razorpay Test Mode Dashboard** (INR `499` for Pro, `1499` for Business) and set `RAZORPAY_PRO_PLAN_ID` and `RAZORPAY_BUSINESS_PLAN_ID` in `server/.env`.
2. Configure a Razorpay webhook pointing to `https://<your-public-api-or-tunnel>/api/subscriptions/webhook` with `RAZORPAY_WEBHOOK_SECRET`, subscribed to:
   - `subscription.activated`
   - `subscription.charged`
   - `subscription.resumed`
   - `subscription.pending`
   - `subscription.halted`
   - `subscription.paused`
   - `subscription.cancelled`
   - `subscription.completed`
   - `subscription.expired`
3. Use Razorpay's official test payment instruments (test card / test UPI `success@razorpay`) inside the checkout modal on `/billing` or the in-app upgrade modal.

---

## Lint, Build & Tests

```bash
# Backend syntax validation and unit/integration tests (Node built-in test runner)
npm --prefix server run lint
npm --prefix server test

# Frontend ESLint check and production Vite bundle
npm --prefix client run lint
npm --prefix client run build
```

---

## Reviewer Test Credentials & Live URLs

- **Live Frontend:** [https://flow-pilot-sandy.vercel.app/](https://flow-pilot-sandy.vercel.app/)
- **Test User Account:** `pritam@test.com` / `pritam@test.com`
- **Gateway Test Details:** Use Razorpay Test Mode UPI (`success@razorpay`) or Razorpay standard test cards
- **GitHub Repository:** [https://github.com/PritamSarbajna/FlowPilot](https://github.com/PritamSarbajna/FlowPilot)
- **Screen Recording and Materials:** [Google Drive Folder](https://drive.google.com/drive/folders/18-VN_ruGhH74qyAS6nDIZ1Oqga3CQjJi?usp=sharing)
