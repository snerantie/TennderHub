# TenderHub — System Architecture

## 1. Guiding Principles

- **Boring where it counts.** Postgres, Next.js, Node, Python. No exotic infrastructure until it earns its place.
- **Read-heavy, write-modest.** 95% of traffic is reads; architecture optimises for cached edge reads.
- **Decouple ingestion from serving.** Scraper failures must never affect end-user latency.
- **Data as an asset.** All ingest is versioned and re-runnable; source truth is preserved separately from normalized data.
- **AI as a service, not a hard dependency.** LLM downtime degrades features gracefully; nothing critical is on a hot LLM path.
- **Multi-tenant from day one.** Enterprise white-labelling is a config change, not a fork.

## 2. High-level Architecture Diagram

```
                       ┌────────────────────────────────────────┐
                       │                Users                   │
                       │  Web (Next.js SSR) · PWA · Email · SMS │
                       └───────────────────┬────────────────────┘
                                           │ HTTPS
                     ┌─────────────────────▼────────────────────┐
                     │             Cloudflare (CDN + WAF)       │
                     └─────────────────────┬────────────────────┘
                                           │
                     ┌─────────────────────▼────────────────────┐
                     │       Next.js 14 App (App Router)        │
                     │   Vercel / Fly.io regional deploys       │
                     │   • Marketing pages                      │
                     │   • Authenticated app                    │
                     │   • Admin portal                         │
                     │   • Server Actions & Route Handlers      │
                     └───────┬──────────────────────┬───────────┘
                             │                      │
                     ┌───────▼───────┐      ┌───────▼────────┐
                     │  Auth (Auth.js│      │ API Gateway    │
                     │  + Postgres)  │      │ (Next Route    │
                     └───────────────┘      │  Handlers +    │
                                            │  tRPC/REST)    │
                                            └───┬─────────┬──┘
                                                │         │
                        ┌───────────────────────▼─┐   ┌───▼────────────────┐
                        │  Core Postgres (RDS)    │   │ Search: Postgres   │
                        │  + pgvector +           │   │ FTS (v1) →         │
                        │  Prisma migrations      │   │ Meilisearch (v2)   │
                        └───┬─────────────────────┘   └────────────────────┘
                            │
                            │
    ┌───────────────────────▼──────────────────────────────────────────────┐
    │                       Background Services                            │
    │                                                                      │
    │  Scraper workers (Python + Playwright)  ─►  Raw source store (S3)    │
    │  Normalizer (Python)                    ─►  Postgres canonical       │
    │  Deduper (Python)                                                    │
    │  Enricher (LLM calls, categorization)    ─►  pgvector embeddings     │
    │  Matcher (score + rationale)             ─►  Redis materialized      │
    │  Notification dispatcher (BullMQ)         ─►  Postmark / Twilio      │
    │  Analyzer (FastAPI + pdfplumber + LLM)                               │
    │  Billing sync (Stripe / Paystack webhooks → Postgres)                │
    └──────────────────────────────────────────────────────────────────────┘
```

## 3. Runtime Components

### 3.1 Frontend / BFF — Next.js 14 (App Router)

- **Rendering strategy:** RSC for authenticated app, ISR/SSG for marketing + tender detail SEO pages, streaming for search.
- **Auth:** [Auth.js v5](https://authjs.dev) with Postgres adapter. Email magic link + Google + LinkedIn OAuth.
- **State:** TanStack Query for client-side, RSC for server-fetched data.
- **UI:** Tailwind CSS + shadcn/ui + Radix primitives. Dark & light modes via `next-themes`.
- **Forms:** React Hook Form + Zod schemas shared with the API layer.
- **Charts:** Recharts (bar, line, area) + `visx` for anything custom.
- **Icons:** Lucide.
- **PWA:** `next-pwa` for offline shell + push notifications.

### 3.2 API Layer

- Next.js **Route Handlers** for HTTP endpoints (`/api/v1/...`).
- **tRPC** for typesafe internal client → server (dashboard).
- Public **REST + OpenAPI** for Enterprise API access.
- **Rate limiting:** Upstash Redis (`@upstash/ratelimit`) tiered by plan.

### 3.3 Data Services (Python — FastAPI)

Deployed as a separate service (Fly.io / Railway) because Python has the best PDF + scraping ecosystem.

- **Ingestion workers.** Playwright + Scrapy per source. Result written to raw S3 bucket + queued for normalization.
- **Normalizer.** Maps source JSON → canonical Tender schema.
- **Deduper.** Rules + fuzzy title/tender-number match, MinHash for near-duplicates.
- **Enricher.** LLM classification into industry taxonomy; embeddings written to `pgvector`.
- **Matcher.** Runs on schedule (every 15 min) + on new profile → writes to `user_tender_matches` cache.
- **Analyzer.** FastAPI endpoint receives PDF, extracts text, calls LLM tool chain, returns structured JSON.
- **Notification dispatcher.** BullMQ (Node) consumer for scheduled and event-driven notifications.

### 3.4 Data Stores

| Store | Purpose | Managed as |
|-------|---------|------------|
| **Postgres 16 + pgvector** | Canonical data, embeddings | RDS/Neon; PITR + hourly snapshots |
| **Redis** | Rate limits, cache, BullMQ | Upstash |
| **S3** | Raw source HTML/PDFs, uploaded tender docs, analyzer outputs | Cloudflare R2 (egress-free) |
| **Search index** | Meilisearch cluster (v2), Postgres FTS for v1 | Meilisearch Cloud |
| **Object storage CDN** | Public tender document proxy | Cloudflare R2 + Workers |

### 3.5 3rd-party Services

- **Email:** Postmark (transactional), Resend (batch/newsletters as backup).
- **SMS:** Twilio.
- **Payments:** Stripe (cards, global) + Paystack (South Africa cards + EFT).
- **Auth OAuth:** Google, LinkedIn, Microsoft (for Enterprise SSO).
- **Analytics:** PostHog (product), Google Analytics 4 (marketing).
- **Monitoring:** Sentry (errors), Better Stack (logs + uptime), Grafana Cloud (Postgres + workers).
- **AI:** OpenAI (`gpt-4.1-mini` for cost-critical, `gpt-4.1` for Analyzer) + Anthropic Claude for redundancy. Embeddings: `text-embedding-3-large`.

## 4. Deployment & Environments

| Env | Purpose | Data |
|-----|---------|------|
| `dev` | Engineer laptops + Vercel Preview | Synthetic |
| `staging` | Integration + QA | Anonymized production copy, weekly refresh |
| `prod` | Live | Live |

**Regions:** Primary in Europe (fastest to South Africa for Vercel + Neon EU), read replicas in `af-south-1` once traffic justifies.

**CI/CD:** GitHub Actions → Vercel (frontend) + Fly.io (workers/Analyzer). Every PR gets a preview URL with a seeded database branch (Neon branching).

## 5. Multi-tenancy & Enterprise White-labelling

- All queries filtered by `tenant_id` (defaults to `public` for consumer).
- Enterprise tenants get: custom subdomain (`acme.tenderhub.co.za`), branding config (`themes` table), custom source pack, SSO, higher rate limits.

## 6. Scalability Notes

- **Search:** Postgres FTS scales to ~1M tender rows comfortably. At 5M, we move faceted queries to Meilisearch. Vector search stays in `pgvector` (HNSW indexes) until > 20M embeddings.
- **Scraping:** Each source is an independent worker. Failure of one has zero blast radius. Scaling = adding workers.
- **Notifications:** Fanout via BullMQ; peak send at 07:00 SAST digest — pre-computed the night before.
- **AI cost control:** Batch classification + cache-by-embedding; Analyzer is user-triggered and rate-limited by plan.

## 7. Security Architecture

- TLS 1.3 everywhere, HSTS, CSP with nonces.
- Data at rest: AES-256 (RDS + R2 encryption).
- Secrets: Doppler / AWS Secrets Manager.
- Auth: PBKDF2/Argon2 for local passwords, but default is magic link + OAuth.
- RBAC: `owner`, `admin`, `member`, `viewer` (customer side); `superadmin`, `admin`, `ops`, `support` (internal).
- Audit log: every admin action + every impersonation, immutable append-only table.
- POPIA/GDPR: right-to-erasure endpoint, data export endpoint, data classification tags on every column.
- Uploads: virus scan (ClamAV in a Fly Machine) + type-sniff + size limit + user-plan quota.
- Rate limits (defaults; tuned per plan): 60 req/min anon, 300 req/min free, 1200 req/min pro, unlimited Enterprise (with fair-use).
- Web-app OWASP: CSRF via Origin+SameSite=Lax + double-submit; SSRF-safe HTTP client wrapper for scrapers; SQL injection prevented via Prisma; no `dangerouslySetInnerHTML` except for sanitized RFP markdown.

## 8. Observability

- **Logs:** Structured JSON, correlated by `trace_id` across Next.js → Python services.
- **Metrics:** Prometheus/Grafana. SLOs on search latency, ingestion freshness, notification latency.
- **Traces:** OpenTelemetry, sampled 5% + all errors + all admin actions.
- **Alerts:** PagerDuty on-call rotation; SLO-based error budget alerts.

## 9. Disaster Recovery

- **Postgres:** Point-in-time recovery, cross-region snapshot every 6 hours.
- **R2:** Versioned buckets, lifecycle rules for cold archive at 90 days.
- **Runbook drills:** Quarterly; simulate loss of primary DB.

## 10. Cost Envelope (early-stage)

At 5,000 MAU / 1,000 paying / 30k tenders indexed:

- Vercel Pro: ~$150/mo
- Neon Scale: ~$150/mo
- Cloudflare R2 + Workers: ~$40/mo
- Postmark + Twilio: ~$100/mo
- LLM (OpenAI/Anthropic): ~$600/mo (with caching + smaller models for classification)
- Fly.io Machines: ~$120/mo
- Meilisearch Cloud (from Year 2): ~$100/mo
- Monitoring: ~$80/mo

**≈ $1,240/mo (R23,000)** — well under 5% of ARR at that stage.
