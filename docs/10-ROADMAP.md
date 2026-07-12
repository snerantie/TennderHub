# TenderHub — Development Roadmap

12-month rolling roadmap, then a 24-month strategic view. Everything is a working assumption until validated.

## 0–3 months — Foundations & MVP

**Theme:** Build the machine that ingests, matches, and shows tenders reliably.

- Repo, CI/CD, infra baseline (Vercel + Neon + Fly).
- Auth, tenants, subscriptions (Stripe + Paystack).
- Ingestion pipeline: eTenders + 5 provincial + 20 municipal + 3 SOE + 5 university sources.
- Tender detail pages + faceted search (Postgres FTS).
- AI matching v1 (rules + embeddings + LLM rationale).
- Watchlist + deadline tracker with colour coding.
- AI Analyzer v1 (PDF → structured JSON pipeline).
- In-app + email notifications.
- Basic admin portal.
- Private beta with 30 SMMEs.

**Exit criteria:** 30 active beta users, ≥ 95% eTenders coverage, p95 search < 300ms.

## 3–6 months — Open beta + product-market fit

**Theme:** Prove people pay.

- Public launch, Professional tier live at R499/mo (or R249 promo).
- Weekly digest email fully personalized.
- Team seats (Business tier).
- Saved searches with alerts.
- Analytics dashboard (personal + market).
- Content ops: 24 articles, 1 flagship report.
- 500 sign-ups, ≥ 80 paying customers by end of Month 6.

## 6–9 months — Scale product & sales

- Onboard 20 more sources (target: ≥ 200 sources total).
- Meilisearch for search (as data grows).
- Slack + Teams webhook alerts (Enterprise).
- Feedback-driven personalized match weights.
- ESD partnership pilot (target: 1 signed).
- SDR + AE hires.

## 9–12 months — Enterprise readiness

- SSO (Google, Azure AD, Okta), SCIM.
- Public API with OpenAPI, dev docs, sandbox.
- Audit exports, POPIA subject-access self-service.
- SOC 2 Type I gap analysis.
- White-label config for enterprise tenants.
- 500+ paying customers, first Enterprise close.

## 12–18 months — Africa expansion Phase 1

- **Botswana + Namibia** live: local sources, currency, tax.
- Bid Draft Assistant (AI writes outline of technical proposal).
- Compliance vault (upload BEE cert, tax clearance — expiry alerts).
- Marketplace beta: verified bid writers, translators.

## 18–24 months — Category dominance

- **Kenya launch**: M-Pesa integration, local content team.
- Mobile app (React Native) for on-site users.
- Enterprise vertical packs: Construction, IT, Security.
- SOC 2 Type II certification.
- 8,000 paying customers, R90m+ ARR.

---

## Detailed 90-day sprint plan (MVP)

### Sprint 1 (weeks 1–2) · Repo & infra
- Next.js 14 + Tailwind + shadcn/ui scaffold.
- Neon Postgres + Prisma; migrations for `users`, `tenants`, `subscriptions`, `tenders`, `tender_sources`.
- Auth.js with Google + email.
- Vercel deploy of `main`.
- Fly.io project for Python service (empty FastAPI).

### Sprint 2 (weeks 3–4) · Data model & seed
- Master categories taxonomy.
- Seed 100 realistic tenders (hand-curated from eTenders public archive).
- Tender detail pages (SSR, SEO tags).
- Basic search list page.

### Sprint 3 (weeks 5–6) · Scraper #1 + ingestion path
- eTenders scraper via Playwright.
- Normalizer + deduper + upsert into Postgres.
- Admin scrape monitor page.

### Sprint 4 (weeks 7–8) · Auth + profile + matching v1
- Onboarding flow.
- Company profile CRUD.
- Rule-based matcher (industry + province + keywords).
- Match badge on tender cards.

### Sprint 5 (weeks 9–10) · Watchlist + deadlines + notifications
- Watchlist CRUD, kanban view.
- Deadline tracker with countdowns.
- Postmark email + in-app notification centre.
- Weekly digest generator.

### Sprint 6 (weeks 11–12) · Analyzer + billing + admin polish
- Python Analyzer service.
- Stripe + Paystack checkout, webhook handling.
- Feature gating middleware.
- Admin: users, sources, scrape jobs, tender editor.
- Ship to private beta.

## Risks & sequencing decisions

- **Scraping is a moving target.** We allocate 30% of engineering to keep sources green — permanently.
- **AI ships in stages.** Rules first, embeddings second, LLM rationale third. If any step fails we still ship a useful product.
- **Payments in ZAR first.** International cards handled but not headline.
- **We resist mobile-native app** until PWA metrics prove it's necessary — usually around 2,000 paying customers.
