# TenderHub — Deployment Guide

The path from *"code is on GitHub"* to *"users can sign in"* is 3 services and about 10 minutes.

You need three free accounts:

1. **[Neon](https://neon.tech)** — serverless Postgres (free tier: 10 projects, 0.5 GB storage)
2. **[Resend](https://resend.com)** — magic-link email delivery (free tier: 3,000 emails/month, 100/day)
3. **[Vercel](https://vercel.com)** — hosting (already done)

Optional but recommended for a "Continue with Google" button:

4. **[Google Cloud Console](https://console.cloud.google.com)** OAuth credentials

---

## Step 1 — Neon Postgres (3 minutes)

1. Sign up at [neon.tech](https://neon.tech) with GitHub.
2. Click **Create project**. Name: `tenderhub`, region: `Europe (Frankfurt)` (fastest to SA).
3. On the project dashboard, click **Connection Details**. Copy two connection strings:
   - **Pooled** connection (uses `-pooler` in the host) → this is your `DATABASE_URL`.
   - **Direct** connection (no `-pooler`) → this is your `DIRECT_DATABASE_URL`.
4. Keep the tab open — you'll paste these into Vercel next.

## Step 2 — Resend (2 minutes)

1. Sign up at [resend.com](https://resend.com) with GitHub.
2. Go to **API Keys** → **Create API Key** with **Sending access**. Name: `tenderhub-prod`. Copy the key (starts with `re_…`).
3. Sender identity:
   - **For quick testing**: use `onboarding@resend.dev` — works immediately but goes to spam sometimes.
   - **For production**: verify your custom domain in **Domains → Add**. Follow the DNS instructions. Once verified, use `no-reply@tenderhub.co.za` (or your domain).

## Step 3 — Add environment variables in Vercel (3 minutes)

1. Open your project in the Vercel dashboard.
2. Go to **Settings → Environment Variables**.
3. Add each of these for **Production**, **Preview**, and **Development**:

| Name | Value | Notes |
|------|-------|-------|
| `DATABASE_URL` | *(pooled URL from Neon)* | Ends with `?sslmode=require` |
| `DIRECT_DATABASE_URL` | *(direct URL from Neon)* | Used only during migrations |
| `NEXTAUTH_SECRET` | *(generate below)* | 32+ random bytes |
| `RESEND_API_KEY` | `re_…` | From Resend |
| `EMAIL_FROM` | `TenderHub <onboarding@resend.dev>` | Or your verified sender |
| `AUTH_TRUST_HOST` | `true` | Tells Auth.js to trust the Vercel host |

**Generate `NEXTAUTH_SECRET`** by running this in a terminal:

```bash
openssl rand -base64 32
```

Or online at [generate-secret.vercel.app](https://generate-secret.vercel.app/32).

## Step 4 — First database migration (2 minutes)

Prisma needs to create the tables. Easiest way:

**Option A — Via your local machine (recommended):**

```bash
# Set the DIRECT_DATABASE_URL in a local .env.local (do NOT commit)
echo 'DIRECT_DATABASE_URL="postgres://…"' >> .env.local
echo 'DATABASE_URL="postgres://…"' >> .env.local

npx prisma migrate deploy
# or, for the very first migration on an empty DB:
npx prisma db push
```

**Option B — Vercel build step (one-time):**

Temporarily add `npx prisma migrate deploy && ` to the front of `build` in `package.json`, deploy once, then remove it. This isn't ideal for scaling but works for the first migration.

Verify with `npx prisma studio` and confirm the User / Account / Session / CompanyProfile / WatchlistItem tables exist.

## Step 5 — Redeploy on Vercel (30 seconds)

Environment variable changes require a redeploy. Two ways:

- Push any commit to `main` (Vercel auto-deploys), or
- In Vercel dashboard: **Deployments** → latest → **⋯** → **Redeploy**.

## Step 6 — Test the flow (2 minutes)

1. Visit your deployed URL (e.g. `https://tender-hub.vercel.app`).
2. Click **Get started** or **Sign in** → land on `/login`.
3. Enter your email → click **Send magic link**.
4. Check your inbox (and spam folder). Click the link.
5. You land on `/onboarding`. Fill in industries, provinces, company details, keywords.
6. Click **Show me my tenders** → you're now signed in with a persisted profile.
7. Sign out via the avatar menu top-right → confirm you get bounced back to `/login`.

## Optional — Google OAuth (5 minutes)

For a **Continue with Google** button on `/login`:

1. Go to [console.cloud.google.com](https://console.cloud.google.com).
2. Create a new project (or select an existing one).
3. **APIs & Services → Credentials → Create Credentials → OAuth client ID**.
4. Application type: **Web application**. Name: `TenderHub`.
5. **Authorised redirect URIs**: add
   ```
   https://tender-hub.vercel.app/api/auth/callback/google
   ```
   (and `http://localhost:3000/api/auth/callback/google` if you develop locally).
6. Copy the Client ID and Client Secret.
7. Add to Vercel env vars:
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
8. Redeploy.

## Local development

Copy `.env.example` to `.env.local` and fill in the values. Simplest local setup:

```bash
cp .env.example .env.local
# edit .env.local — set DATABASE_URL (Neon dev branch works great) + DEV_AUTH_BYPASS=true
npm run db:push       # creates tables
npm run dev
```

With `DEV_AUTH_BYPASS=true` you can sign in with any email locally without Resend.

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| `UntrustedHost` in logs | Ensure `AUTH_TRUST_HOST=true` in Vercel env, redeploy |
| `P1001 Can't reach database` | Wrong `DATABASE_URL`, or Neon compute is asleep — visit Neon dashboard once to wake it |
| Magic-link email never arrives | Check Resend logs. On the sandbox sender, delivery to Gmail spam is common |
| `Missing NEXTAUTH_SECRET` | Add it to Vercel env vars and redeploy |
| Google sign-in error `redirect_uri_mismatch` | Add your exact deployed URL's `/api/auth/callback/google` to the Google OAuth redirect URIs |
| POPIA data export not working | Feature ships in PR 4 |

## What's next after PR 1 merges

You now have a real signup and profile-driven personalization. Coming in follow-up PRs:

- **PR 2** — Real tender ingestion (eTenders + municipal sources scraped every hour via Vercel Cron)
- **PR 3** — Real AI Analyzer (OpenAI/Anthropic PDF extraction)
- **PR 4** — Landing polish, remove fake testimonials, honest stats
