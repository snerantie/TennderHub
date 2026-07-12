# TenderHub — Full Implementation Plan

The complete engineering path from empty repo to public launch. Written so a new engineer joining on day one can pick up any task.

## 1. Repository layout (monorepo)

```
TennderHub/
├── docs/                       # Strategy & design (this folder)
├── apps/
│   ├── web/                    # Next.js 14 (App Router) — user-facing + admin
│   ├── ingestion/              # Python: scrapers, normalizer, deduper
│   └── analyzer/               # Python (FastAPI): PDF Analyzer service
├── packages/
│   ├── ui/                     # Shared React components (design system)
│   ├── db/                     # Prisma schema + client
│   ├── config/                 # ESLint, tsconfig, Tailwind, Prettier presets
│   └── contracts/              # Zod schemas + OpenAPI generation
├── prompts/                    # Versioned LLM prompts
├── infra/
│   ├── terraform/              # Neon, R2, Cloudflare, Fly
│   └── migrations/             # SQL migrations (Prisma-generated + manual)
└── .github/workflows/          # CI/CD
```

For the **MVP scaffold in this repo** we ship a single Next.js app under `apps/web/` with the design system inlined. The Python services are documented and stubbed but not required to demo the UX.

## 2. Tech stack summary

- **Web app:** Next.js 14.2 (App Router, RSC) · TypeScript 5.5 · Tailwind CSS 3.4 · Radix UI + shadcn/ui · Lucide icons · Recharts · TanStack Query · React Hook Form + Zod.
- **Auth:** Auth.js v5, Prisma adapter, magic link + Google + LinkedIn.
- **DB:** Postgres 16 (Neon), `pgvector`, `pg_trgm`. Prisma ORM.
- **Search:** Postgres FTS v1 → Meilisearch v2.
- **Storage:** Cloudflare R2 for docs, uploads, analyzer artifacts.
- **Queue:** BullMQ over Upstash Redis.
- **Ingestion:** Python 3.12, Playwright, Scrapy, pydantic.
- **Analyzer:** Python FastAPI, pdfplumber, Tesseract, OpenAI + Anthropic SDKs, `instructor`.
- **Payments:** Stripe (cards, global) + Paystack (SA cards + EFT). Webhook-driven state.
- **Email:** Postmark. **SMS:** Twilio.
- **Analytics:** PostHog + GA4.
- **Monitoring:** Sentry + Better Stack + Grafana Cloud.
- **CI/CD:** GitHub Actions → Vercel (web) + Fly.io (Python services).

## 3. Environments

- `dev` — engineer laptop; `.env.local`, seeded DB via `pnpm db:seed`.
- `preview` — every PR gets a Vercel preview and a Neon DB branch.
- `staging` — pre-prod; anonymized data.
- `prod` — live.

## 4. Coding standards

- TypeScript strict mode everywhere; `noUncheckedIndexedAccess: true`.
- ESLint (`@typescript-eslint`, `eslint-plugin-import`, `eslint-plugin-tailwindcss`) + Prettier.
- Files ≤ 400 lines; components colocated by feature (`app/(app)/tenders/_components/...`).
- Server-only utilities under `src/server/*`; client components carry `"use client"` explicitly.
- Never call Prisma from a Client Component; always via Server Actions or Route Handlers.
- Every new feature ships with a Storybook story (Business+ complexity) and a Playwright happy path.
- All money is `bigint` cents.
- All timestamps are UTC ISO-8601 across the wire; render in `Africa/Johannesburg` in UI.

## 5. Git workflow

- Trunk-based development off `main`.
- Feature branches: `feat/short-slug`, `fix/short-slug`, `chore/…`.
- PR template requires: what, why, screenshots, migrations, rollout plan.
- Squash-merge; conventional commit prefixes.
- Direct pushes to `main` disabled; 1 review + green CI required.

## 6. CI/CD gates

- `typecheck`, `lint`, `unit test`, `build` on every PR.
- `e2e` (Playwright) on nightly + release branches.
- Prisma migration `deploy` step gated by staging success.
- LLM prompt eval (`promptfoo`) required to be green for any change under `prompts/`.

## 7. Sprint-by-sprint execution (weeks 1–12)

See [Roadmap § 90-day sprint plan](./10-ROADMAP.md#detailed-90-day-sprint-plan-mvp) for the sprint breakdown. Each sprint ships to staging on Friday, to prod on Monday, with a demo to the founder.

## 8. Definition of Done (per feature)

- [ ] Product spec approved
- [ ] UI shipped with dark + light mode
- [ ] Mobile responsive (Lighthouse ≥ 90 mobile)
- [ ] Feature flag wired (`packages/config/flags.ts`)
- [ ] Plan-gating middleware where applicable
- [ ] Metrics event(s) fired to PostHog
- [ ] Storybook + Playwright happy path
- [ ] Migration reviewed if schema change
- [ ] Documentation updated (`docs/*` + inline)
- [ ] Rollout & rollback plan documented

## 9. Backfill of tender data on launch day

- 6 weeks before launch, run scrapers on read-only mode into a shadow schema.
- 2 weeks before, quality-audit + tune category classifier.
- Launch day: flip `tender_sources.is_active = true`; scrapers hit live cadence.
- Backfill the last 60 days of eTenders + top 20 sources so users see a rich feed on day 1.

## 10. Security & compliance implementation

- Data classification review before any new column.
- POPIA workflows:
  - Data export endpoint (`GET /me/data-export.zip`) — user's own data + notes + reports.
  - Erasure endpoint (`DELETE /me`) — 30-day soft delete, then permanent purge.
- Cookie banner respecting POPIA + GDPR (categories: essential / analytics / marketing).
- Penetration test at week 10.
- Bug bounty program via HackerOne within 6 months of launch.

## 11. Operational readiness

- **Runbooks:** `runbooks/*.md` for common incidents (source down, DB failover, payment webhook drift, LLM outage).
- **On-call:** Founder + lead engineer rotating weekly until Month 6.
- **SLOs:** Search p95 latency, ingestion freshness, notification latency. Error budget policy defined.
- **Support:** Intercom on the marketing site; email support@tenderhub.co.za.

## 12. Hiring plan

| Month | Hire |
|-------|------|
| 0 | Founder + FS engineer + AI engineer |
| 3 | Product designer (FT) |
| 4 | Content marketer (FT) |
| 6 | SDR |
| 8 | AE (Enterprise) |
| 9 | 2nd FS engineer |
| 12 | Head of Customer Success |
| 15 | DevOps / SRE |
| 18 | Head of Data (scraping ops) |

Total 12-month headcount: 9.

## 13. What's already in this repository

Under this MVP scaffold you'll find:

- Founder-grade strategy pack in `docs/*` (this pack).
- Runnable Next.js 14 app under `apps/web/` demonstrating:
  - Marketing landing page
  - Onboarding flow
  - Discover / search UI with filters
  - Tender detail page with AI match card & AI summary
  - Watchlist (list + kanban toggle)
  - Analyzer (drag-drop UI with mocked pipeline output)
  - Analytics dashboard with charts
  - Admin portal shell
- Realistic sample data (~30 SA tenders) in `apps/web/src/lib/data/tenders.ts` reflecting the canonical schema.
- Design tokens matching the brand (Deep Blue, Teal).

The Python services and live Postgres are documented as future work; the app runs entirely on the seeded data so a designer or investor can evaluate the vision immediately with `pnpm install && pnpm dev`.
