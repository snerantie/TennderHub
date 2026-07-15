# TenderHub

> **Every South African tender, one intelligent workspace.**
>
> The intelligent tender discovery platform for African businesses — search, match, analyze, and win.

TenderHub aggregates tenders from every South African government, municipal, SOE, university, and private source into a single searchable, AI-powered SaaS. This repository contains **both** the founder-grade strategy pack **and** a runnable Next.js MVP that demonstrates the vision end-to-end.

## Status

- ✅ **Real authentication (Auth.js v5) + Postgres (Neon) + persisted company profile** *(this PR)*
- ✅ Full strategy pack in [`docs/`](./docs/) — PRD, architecture, database schema, GTM, roadmap
- ✅ End-to-end UX: landing, dashboard, discover, tender detail, watchlist, analyzer, analytics, admin
- 🚧 Real tender ingestion (eTenders scraper) — coming in the next PR
- 🚧 Real AI Analyzer (OpenAI/Anthropic) — coming in the next PR
- 🚧 Stripe + Paystack billing — coming after that

> Tender data displayed in the app is currently seeded illustrative content
> while ingestion is being wired up. A yellow banner in the app makes this
> obvious to end-users.

## Deployment

**One-click Vercel deploy:**

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fsnerantie%2FTennderHub&project-name=tenderhub&repository-name=tenderhub&env=DATABASE_URL,DIRECT_DATABASE_URL,NEXTAUTH_SECRET,RESEND_API_KEY,EMAIL_FROM,AUTH_TRUST_HOST&envDescription=Neon%20Postgres%20%2B%20Resend%20email.%20See%20docs%2FDEPLOY.md%20for%20a%20step-by-step%20guide.&envLink=https%3A%2F%2Fgithub.com%2Fsnerantie%2FTennderHub%2Fblob%2Fmain%2Fdocs%2FDEPLOY.md)

After deploying you'll be prompted for six environment variables. The exact
values and where to get them are in [`docs/DEPLOY.md`](./docs/DEPLOY.md) — the
whole setup takes about 10 minutes across [Neon](https://neon.tech) (Postgres),
[Resend](https://resend.com) (magic-link emails), and Vercel.

## Local development

Requires Node 20+.

```bash
git clone https://github.com/snerantie/TennderHub.git
cd TennderHub
npm install

# Configure environment
cp .env.example .env.local
# Edit .env.local — set DATABASE_URL to your Neon dev branch,
# set DEV_AUTH_BYPASS=true to skip email setup

# Create the tables
npm run db:push

# Run
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

With `DEV_AUTH_BYPASS=true` you can sign in with any email locally without
setting up Resend.

## What's in the repo

| Area | Location |
|------|----------|
| **Strategy pack** (14 docs) | [`docs/`](./docs/) |
| **Deployment guide** | [`docs/DEPLOY.md`](./docs/DEPLOY.md) |
| **Prisma schema** | [`prisma/schema.prisma`](./prisma/schema.prisma) |
| **Auth.js config** | [`src/auth.ts`](./src/auth.ts), [`src/auth.config.ts`](./src/auth.config.ts) |
| **Server actions** | [`src/lib/actions/`](./src/lib/actions/) |
| **Design system + pages** | [`src/`](./src/) |

## Feature tour

Once you're signed in:

1. `/` — marketing landing page
2. `/login` — email magic link + optional Google OAuth
3. `/onboarding` — 3-step profile setup (industries, company details, keywords)
4. `/app` — dashboard with your top matches, deadlines, and profile
5. `/app/discover` — faceted tender search scored against your profile
6. `/app/tenders/[id]` — tender detail with AI match card and compliance overlay
7. `/app/watchlist` — list + Kanban modes; save/status transitions persist to DB
8. `/app/analyzer` — AI PDF Analyzer (demo output for now — real LLM in PR 3)
9. `/app/analytics` — charts and market snapshot
10. `/admin` — operations console

## Tech stack

- **Next.js 14** (App Router, RSC, streaming) · **TypeScript 5.6** strict
- **Auth.js v5** with Prisma adapter, magic-link email via Resend, optional Google OAuth
- **Postgres (Neon)** via **Prisma 5** ORM
- **Tailwind CSS 3.4** with a custom design token system
- **shadcn/ui-style primitives** built locally (no runtime UI dependency)
- **Recharts** for charts, **Lucide** for icons
- **Zod** for env + form validation
- Deploys on **Vercel** with zero config

## Repository layout

```
TennderHub/
├── docs/                   # Founder-grade strategy pack (14 docs) + DEPLOY.md
├── prisma/
│   └── schema.prisma       # Postgres schema (Auth.js + TenderHub domain)
├── src/
│   ├── auth.ts             # Auth.js v5 config with providers + adapter
│   ├── auth.config.ts      # Edge-safe config for middleware
│   ├── middleware.ts       # Route protection
│   ├── env.ts              # Zod-validated env vars
│   ├── app/                # Next.js App Router
│   │   ├── (auth)/         # /login, /verify-request
│   │   ├── onboarding/     # 3-step profile setup
│   │   ├── app/            # Signed-in product
│   │   ├── admin/          # Admin portal
│   │   └── api/auth/…      # Auth.js route handler
│   ├── components/         # UI + app + tender + charts
│   └── lib/
│       ├── db.ts           # Prisma client singleton
│       ├── current-user.ts # getCurrentUser / requireUser*
│       ├── actions/        # Server actions (onboarding, watchlist)
│       ├── matching.ts     # Explainable match scorer
│       └── data/           # Seed tender + organization catalogues
├── tailwind.config.ts
├── tsconfig.json
├── .env.example            # Documented env vars
└── package.json
```

## Notes

- All tender content is currently illustrative — no live scraping is performed
  yet. Real ingestion lands in the next PR.
- Made in South Africa 🇿🇦
