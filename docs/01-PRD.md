# TenderHub — Product Requirements Document (PRD)

**Owner:** Product · **Status:** v1.0 (MVP-ready) · **Last review:** July 2026

---

## 1. Problem Statement

South African businesses lose winnable tenders because tender data is fragmented across hundreds of publishers, none of which offer search, filtering, alerts, or compliance tooling that a modern professional expects. The average SMME wastes 10–20 hours per week aggregating information manually.

## 2. Product Vision

> **"Every African tender, one intelligent workspace."**

TenderHub is the single place where a business finds, understands, and wins tenders — with AI doing the heavy lifting.

## 3. Product Principles

1. **Time-to-first-value < 5 minutes.** Sign up, profile in 2 clicks, see personalized tenders instantly.
2. **Answer the question, don't dump the data.** Every screen shows the *decision*, not just a list.
3. **Trust the deadline.** Notifications are conservative, correct, and never late.
4. **Explainable AI.** Every match score comes with a plain-English "why".
5. **Mobile-first.** Site inspectors, contractors and directors read tenders on phones between meetings.
6. **Localised by default.** B-BBEE, CIDB, CSD, provinces, and ZAR are first-class citizens.

## 4. Scope (v1.0)

### 4.1 In-scope — MVP

| # | Feature | Priority |
|---|---------|----------|
| F1 | Tender ingestion from eTenders + top 20 sources | P0 |
| F2 | Unified tender data model & detail pages | P0 |
| F3 | Full-text + faceted search (province, industry, org, value, closing) | P0 |
| F4 | User accounts, company profile, B-BBEE level | P0 |
| F5 | AI matching (semantic + rules) with score + explanation | P0 |
| F6 | Deadline tracker with colour coding | P0 |
| F7 | Watchlist with notes and status | P0 |
| F8 | Email + in-app notifications, weekly digest | P0 |
| F9 | AI Tender Analyzer (PDF → summary, requirements, checklist) | P0 |
| F10 | Analytics dashboard (personal + aggregate) | P1 |
| F11 | Subscription billing (Free / Pro / Business / Enterprise) | P0 |
| F12 | Admin portal for internal ops | P0 |

### 4.2 Out of scope — v1.0

- Bid document authoring / e-signature
- Team collaboration threads (Slack-style)
- Marketplace of accredited service providers
- Mobile native apps (PWA only in v1.0)
- Multi-country beyond South Africa (Botswana, Namibia, Kenya are Phase 2)
- CSD auto-registration integrations

## 5. Detailed Feature Requirements

### F1 — Tender Ingestion

- Scraping workers pull from every configured source at a per-source cadence (5min–24h).
- Sources: eTenders, National Treasury CSD, Gauteng/WC/KZN/EC provincial portals, 100+ municipality sites, SOE portals (Eskom, Transnet, Denel, PRASA), university procurement (Wits, UCT, UKZN, UP, Stellenbosch, UJ, NWU), private curated feeds.
- Normalizer converts source-specific fields to canonical schema (see [DB schema](./05-DATABASE-SCHEMA.md)).
- Deduplicator merges cross-published tenders using `(organization, tender_number)` + fuzzy title match.
- Every ingestion event is auditable and re-runnable.

**Acceptance criteria**
- ≥ 95% of tenders on eTenders appear on TenderHub within 60 minutes of publication.
- Duplicate rate < 2%.
- Broken source alerts fire to admin within 24h.

### F2 — Tender Data Model

Each tender exposes:
- Tender title, number, organization, province, city
- Industry category (multi-select against master taxonomy)
- Description, publication date, closing date, briefing date (+ location if in-person)
- Estimated value (min/max, currency, confidence)
- List of downloadable documents (proxied through TenderHub CDN)
- Official source URL
- CIDB grade required, B-BBEE requirements, functionality thresholds
- Contact person, contact email, contact phone

### F3 — Search

- Global search bar (⌘K / Ctrl+K) with instant results.
- Facets: province (multi), city, industry (multi), organization, value range slider, closing-date range, briefing required (Y/N).
- Sort: relevance (default), closing soonest, newest, highest value.
- Saved searches with alerts.
- Response < 300 ms p95.

### F4 — User Accounts & Company Profile

- Email + OAuth (Google, LinkedIn) signup.
- Company profile: name, industry (multi), province, size, B-BBEE level, CSD number, CIDB grades, services offered (free text + tag suggestions), keywords to track.
- Team management (Business+ plan): invite by email, roles (Owner/Admin/Member/Viewer).
- POPIA-compliant consent for personalized recommendations.

### F5 — AI Tender Matching

- Every tender × user pair gets a **Match Score 0–100**.
- Score components (weighted): industry fit (30%), keyword fit (20%), province preference (15%), value fit vs company size (10%), B-BBEE fit (10%), CIDB fit (10%), historical behaviour (5%).
- Every score is accompanied by a 1–3 sentence **suitability explanation** ("Your company specializes in AWS cloud services and this tender requires cloud migration expertise.").
- Recommended next steps (1–3 bullets): e.g. *"Register on CSD if not already"*, *"Attend briefing on 12 Aug"*, *"Prepare tax clearance PIN"*.
- **Feedback loop:** Users can mark ✅ "Good match" or ❌ "Not for us" — feeds training signal.

### F6 — Deadline Tracker

- Personal tracker across watchlisted tenders + top matches.
- Colour coding: green (>14 days), orange (7–14 days), red (<7 days).
- Countdown ticks in real time.
- Timeline view (weekly, monthly).
- Google Calendar / Outlook `.ics` export.

### F7 — Watchlist

- Save/bookmark tender to a personal watchlist.
- Statuses: *Interested*, *Assessing*, *Bidding*, *Submitted*, *Awarded*, *Lost*, *Withdrawn*.
- Notes (Markdown supported) and file attachments (Business+ plan).
- Kanban board view of watchlist by status.

### F8 — Notifications

- Channels: in-app (bell + toast), email (Postmark), SMS (Twilio, Business+ plan only).
- Types: new matching tender, briefing reminder (T-2 days), closing reminder (T-7, T-3, T-1 days), watchlist status change, weekly digest (Monday 07:00 SAST).
- Preferences UI per channel × type.
- Quiet hours honoured.

### F9 — AI Tender Analyzer

- User uploads a PDF (up to 50 MB).
- Server extracts text (pdfplumber + OCR fallback for scans).
- LLM produces:
  - Executive summary (200 words)
  - Requirements list (must-have vs nice-to-have)
  - Key deadlines (with confidence)
  - Mandatory documents checklist
  - Risk flags (unusual clauses, unrealistic timelines, single-source hints)
  - Compliance checklist tied to user profile ("You have B-BBEE Level 2 — this tender requires Level 4 or better ✅")
- Result stored, sharable via link, exportable to PDF.
- Free: 0/day · Pro: 1/day · Business: 20/day · Enterprise: unlimited.

### F10 — Analytics Dashboard

**Personal metrics** (default view):
- Tenders viewed, saved, applied
- Match score trend over time
- Win/loss ratio
- Value pipeline (sum of estimated values in watchlist by status)

**Market metrics** (community view):
- Total tenders published this week / month
- Publication heatmap by province & industry
- Average tender value by sector
- Closing soon (< 7 days) count

### F11 — Subscription Billing

- Stripe for cards, Paystack for local bank + instant EFT.
- Plans: Free (R0), Professional (R499/mo · R4,990/yr), Business (R1,499/mo · R14,990/yr), Enterprise (from R7,500/mo, contract).
- Feature-gating middleware everywhere (`requirePlan("professional")`).
- Self-serve upgrade/downgrade/cancel.
- Invoice PDFs + VAT-compliant.

### F12 — Admin Portal

Under `/admin`, gated by `role in {SUPERADMIN, ADMIN, OPS}`.

- User management (search, edit, suspend, impersonate for support with audit trail)
- Subscription management (view, comp accounts, refunds via Stripe/Paystack)
- Data source management (add/edit/pause sources, view fetch health)
- Scraping job monitor (queue depth, failure rates, per-source SLAs)
- Tender listing editor (fix titles, categories, redact PII)
- Content moderation (flagged notes/comments)
- Global analytics
- Feature flags & rollout controls

## 6. Non-Functional Requirements

| Area | Target |
|------|--------|
| Availability | 99.9% monthly for read-path, 99.5% for write-path |
| Search latency | < 300ms p95, < 800ms p99 |
| Page TTFB | < 400ms globally (edge cache + CDN) |
| Concurrent users | 5,000 sustained, 20,000 peak (launch capacity) |
| Data freshness | Median tender age in feed < 30 minutes from source publish |
| Notification latency | < 5 minutes from trigger event |
| PDF analyzer | < 45 seconds for 50-page document |
| Mobile Lighthouse | Performance ≥ 90, Accessibility ≥ 95 |
| Security | POPIA + GDPR compliant, OWASP Top 10 mitigated, penetration test annually |
| Backups | Postgres PITR + hourly snapshots, 30-day retention |
| RTO / RPO | 1 hour / 15 minutes |

## 7. Success Metrics (North Star + Guardrails)

**North Star:** *Weekly Active Businesses with ≥ 1 tender action* (view detail, save, upload, respond).

**Activation:** % of new sign-ups who complete profile and save first tender within 24h → target 60%.

**Retention:** Week-4 retention of paying users → target 85%.

**Match quality:** Median match-score of tenders users open → target ≥ 70; %  "not for us" clicks → target < 15%.

**Business:** MRR, gross margin, LTV/CAC, NPS ≥ 45.

## 8. Risks & Mitigations

| Risk | Mitigation |
|------|-----------|
| Source portals block scrapers | Diversify sources; respect robots; partner directly where possible; publish attribution. |
| LLM hallucination in Analyzer | Extract-then-summarize architecture, source citations, confidence scores, human review flag. |
| POPIA / data protection breach | Data classification, encryption at rest & in transit, DPO, DPIA per new feature. |
| Cash-strapped SMMEs churn | Aggressive free tier + annual discount + ESD partnerships. |
| Government policy change (e.g. mandating a single portal) | Position as value-add on top of any portal; API-friendly ingestion means we adapt. |
| AI cost blowout | Hybrid: small local models for classification, LLM only for high-value tasks; per-plan quotas. |

## 9. Open Questions

1. Do we build a compliance document vault (POPIA scope) or defer to Phase 2?
2. Which SOE gives us the fastest data-partnership win — Transnet or Eskom?
3. Do we partner with Seda / SEFA for SMME co-marketing on day one?
4. Should Enterprise tier include a "white-label portal" for ESD funds?
