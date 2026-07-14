# TenderHub

> **Every South African tender, one intelligent workspace.**
>
> The intelligent tender discovery platform for African businesses — search, match, analyze, and win.

TenderHub aggregates tenders from every South African government, municipal, SOE, university, and private source into a single searchable, AI-powered SaaS. This repository contains **both** the founder-grade strategy pack **and** a runnable Next.js MVP that demonstrates the vision end-to-end.

## See it live in 90 seconds

The MVP is production-ready as a static Next.js build with zero external dependencies (no DB, no API keys). Deploy to Vercel with one click:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fsnerantie%2FTennderHub&project-name=tenderhub&repository-name=tenderhub)

Or clone and run locally:

```bash
git clone https://github.com/snerantie/TennderHub.git
cd TennderHub
npm install
npm run dev
# → http://localhost:3000
```

---

## Contents

| Deliverable | Location |
|-------------|----------|
| Executive summary | [`docs/00-EXECUTIVE-SUMMARY.md`](./docs/00-EXECUTIVE-SUMMARY.md) |
| Product Requirements Document | [`docs/01-PRD.md`](./docs/01-PRD.md) |
| User personas | [`docs/02-PERSONAS.md`](./docs/02-PERSONAS.md) |
| User journeys | [`docs/03-USER-JOURNEYS.md`](./docs/03-USER-JOURNEYS.md) |
| System architecture | [`docs/04-ARCHITECTURE.md`](./docs/04-ARCHITECTURE.md) |
| Database schema (Postgres + pgvector) | [`docs/05-DATABASE-SCHEMA.md`](./docs/05-DATABASE-SCHEMA.md) |
| API design (REST + OpenAPI) | [`docs/06-API-DESIGN.md`](./docs/06-API-DESIGN.md) |
| AI feature architecture | [`docs/07-AI-ARCHITECTURE.md`](./docs/07-AI-ARCHITECTURE.md) |
| Monetization strategy | [`docs/08-MONETIZATION.md`](./docs/08-MONETIZATION.md) |
| Go-to-market strategy | [`docs/09-GO-TO-MARKET.md`](./docs/09-GO-TO-MARKET.md) |
| Development roadmap | [`docs/10-ROADMAP.md`](./docs/10-ROADMAP.md) |
| MVP definition | [`docs/11-MVP.md`](./docs/11-MVP.md) |
| Wireframes | [`docs/12-WIREFRAMES.md`](./docs/12-WIREFRAMES.md) |
| Full implementation plan | [`docs/13-IMPLEMENTATION-PLAN.md`](./docs/13-IMPLEMENTATION-PLAN.md) |
| Runnable MVP app | `src/` (Next.js 14 + TypeScript + Tailwind) |
| Seed data (30 SA tenders) | [`src/lib/data/tenders.ts`](./src/lib/data/tenders.ts) |
| Match-scoring engine | [`src/lib/matching.ts`](./src/lib/matching.ts) |

---

## What the MVP demonstrates

Every core feature from the PRD is visible and interactive in the scaffold:

- 🏠 **Marketing landing page** — hero, value props, feature grid, 4-tier pricing (Free / Professional / Business / Enterprise).
- 🎯 **Discover** with real facets: province, industry, closing window, minimum value, keyword search, and match-sorted results.
- 📄 **Tender detail** page with a full match-analysis card (industry / keyword / province / value / B-BBEE / CIDB sub-scores), AI executive summary, compliance checklist cross-checked against the demo user profile, and downloadable documents.
- 💾 **Watchlist** in both list and Kanban modes — Interested → Assessing → Bidding → Submitted → Awarded → Lost — with notes and bid values.
- 🤖 **AI Analyzer** with drag-and-drop upload, an animated 8-stage pipeline, and a full report (executive summary, requirements with must-have flags, mandatory-docs checklist, deadlines with confidence, risk flags, compliance score).
- 📊 **Analytics** dashboard — match-score trend, industries donut, provinces bar, top engaged organisations, market snapshot.
- 🛡 **Admin portal** at `/admin` — source-health board, KPI stats, users table, subscriptions, scrape jobs, tender editor, audit log.
- 🌗 **Dark & light modes**, responsive down to 375px, semantic tokens, WCAG-focused focus rings.

The whole demo runs with **zero external services** — no database, no API keys — because the seed data and matching engine are self-contained. This is intentional so a designer, investor, or new engineer can clone and run it in under 60 seconds.

---

## Tech stack (as implemented in the MVP)

- **Next.js 14** (App Router, RSC where sensible, streaming) · **TypeScript 5.6** strict, `noUncheckedIndexedAccess`
- **Tailwind CSS 3.4** with a custom design token system (`--brand-blue`, `--brand-teal`) and dark-mode
- **shadcn/ui-style primitives** (Card, Button, Badge, Progress, Checkbox, Input) built locally with Radix/Lucide — no runtime UI dependency
- **next-themes** for theming, **Recharts** for charts, **Lucide** for icons
- Match scoring is deterministic and transparent — same formula documented in [`docs/07-AI-ARCHITECTURE.md`](./docs/07-AI-ARCHITECTURE.md)

Production stack (as designed in the docs but not yet wired up) extends this with:

- Auth.js v5 + Postgres 16 + Prisma + pgvector
- Python FastAPI service for scraping (Playwright + Scrapy) and AI Analyzer (OpenAI + Anthropic)
- BullMQ over Upstash Redis, Cloudflare R2 for storage
- Stripe (global cards) + Paystack (South Africa cards + EFT)

See [`docs/04-ARCHITECTURE.md`](./docs/04-ARCHITECTURE.md) for the full picture.

---

## Run it locally

Requires Node.js ≥ 20.

```bash
npm install
npm run dev
# → http://localhost:3000
```

Suggested tour, in order:

1. `/` — landing page
2. `/app` — signed-in dashboard (mocked as user "Thabo Mokoena", Northstar Cloud Consulting)
3. `/app/discover` — filter by province, industry, value
4. `/app/tenders/t-001` — Wits ICT cloud migration RFP (92% match example)
5. `/app/watchlist` — toggle List / Kanban
6. `/app/analyzer` — drop any PDF or click a sample; watch the animated 8-stage pipeline and full report
7. `/app/analytics` — charts and market snapshot
8. `/admin` — operations overview, source health, users, tenders, audit

### Scripts

| Command | What it does |
|---------|--------------|
| `npm run dev` | Start Next dev server on port 3000 |
| `npm run build` | Static-generate all 48 pages |
| `npm run start` | Run the built app |
| `npm run lint` | ESLint via `next lint` |
| `npm run typecheck` | `tsc --noEmit` |

---

## Repository layout

```
TennderHub/
├── docs/                   # Founder-grade strategy pack (14 documents)
├── src/
│   ├── app/                # Next.js App Router
│   │   ├── page.tsx          # Marketing landing
│   │   ├── app/              # Signed-in product
│   │   │   ├── page.tsx        # Dashboard
│   │   │   ├── discover/       # Search
│   │   │   ├── tenders/[id]/   # Detail
│   │   │   ├── watchlist/
│   │   │   ├── analyzer/
│   │   │   ├── analytics/
│   │   │   ├── settings/
│   │   │   └── team/
│   │   └── admin/            # Admin portal
│   ├── components/
│   │   ├── ui/              # Design system primitives
│   │   ├── app/             # Sidebar, topbar
│   │   ├── tender/          # TenderCard, MatchBadge
│   │   └── charts/          # Recharts wrappers
│   └── lib/
│       ├── constants.ts      # Provinces, industries, plans
│       ├── format.ts         # Currency (ZAR), dates, deadlines
│       ├── matching.ts       # Explainable match scorer
│       ├── types.ts
│       └── data/
│           ├── organizations.ts
│           ├── tenders.ts    # 30 realistic SA tenders
│           └── user.ts       # Demo user + watchlist
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## Design language

- **Brand blue** `#0B3B72` — trust, government, authority
- **Brand teal** `#0FBFA9` — momentum, discovery, AI accent
- **Cloud / Mist** greys for surfaces
- Typography: **Inter** for UI, **IBM Plex Sans** for display, all loaded via `next/font`
- 4pt grid; radii 6/12/20; three-tier elevation
- Reference vibe: LinkedIn (polish) × Stripe (confidence) × Notion (warmth) × Linear (density)

---

## Roadmap snapshot

The [full 12-month roadmap](./docs/10-ROADMAP.md) is broken into six sprints for the MVP itself:

1. Foundations (repo, infra, auth, base UI) — **done in this PR**
2. Data model + seed tenders + search skeleton — **done in this PR**
3. Scraper #1 (eTenders) + ingestion path — next
4. Auth + profile + matching v1 (Postgres + pgvector wire-up) — next
5. Watchlist + notifications + digest email — next
6. Analyzer service (Python + LLM) + billing (Stripe/Paystack) + admin polish — next

Target: **500 sign-ups in 60 days post-launch**, **8% Free → Professional conversion**, **≥ 60% activation within 24h**.

---

## Notes

- All content and tender data in this MVP is **illustrative** — no live scraping is performed.
- The strategy pack is designed to be picked up by a co-founder, an investor, or a new engineer on day one.

*Made in South Africa.*
