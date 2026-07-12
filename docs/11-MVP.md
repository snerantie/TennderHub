# TenderHub — MVP Definition

## 1. MVP hypothesis

> "If we give a South African SMME a personalized daily list of tenders they can actually win, with match scores, deadlines, and an AI-generated executive summary, they will pay R499/month to save 10 hours a week."

The MVP exists to test this hypothesis against 500 real users.

## 2. What's in the MVP

Only what is needed to falsify or validate the hypothesis.

| Bucket | In | Out |
|--------|----|-----|
| **Ingestion** | eTenders + 30 top sources | Long tail of municipalities |
| **Search** | Postgres FTS, 6 facets | Meilisearch, boolean operators |
| **Match** | Rules + embeddings + LLM rationale | Personalized weights (Phase 2) |
| **Analyzer** | PDF summary, requirements, deadlines, mandatory docs, risks | Compliance vault, bid draft assistant |
| **Watchlist** | Save, status, notes | File attachments, team boards |
| **Notifications** | In-app + email + weekly digest | SMS (Business+), Slack/Teams |
| **Analytics** | Personal + minimal market | Custom dashboards |
| **Billing** | Free + Professional | Business seats & Enterprise (fast-follow) |
| **Admin** | Users, sources, tenders, jobs | Advanced BI |
| **UI/UX** | Web (SSR) + PWA, dark/light | Native mobile app |

## 3. MVP Success criteria

- 500 sign-ups within 60 days of public launch.
- ≥ 8% Free → Professional conversion within 14 days.
- ≥ 60% activation (profile + first save within 24h).
- ≥ 85% Week-4 retention of paying users.
- Median search latency < 300 ms.
- Ingest freshness < 60 minutes for eTenders.
- Zero P0 security incidents.
- NPS ≥ 40.

If ≥ 5 of the above 8 are met, we double down. If < 3, we pivot messaging / target segment before feature expansion.

## 4. Non-goals for MVP

- Multi-country (SA only).
- Team collaboration threads.
- Mobile native apps.
- Marketplace of service providers.
- Auto-registration on CSD.
- White-label enterprise.

## 5. Timeline

- Week 0–2: Foundations (repo, infra, auth).
- Week 3–4: Data model + seed data + search skeleton.
- Week 5–6: Ingestion of first source.
- Week 7–8: Profile + matching.
- Week 9–10: Watchlist + notifications.
- Week 11–12: Analyzer + billing + admin.
- Week 13: Private beta.
- Week 14–16: Bug bash + polish.
- Week 17: Public launch.

## 6. Team for MVP

- 1 Product Manager (founder plays this)
- 1 Full-stack engineer (Next.js + TypeScript)
- 1 Data/AI engineer (Python + LLM)
- 1 Product designer (part-time)
- 1 Content marketer (part-time from Month 3)

Total burn ≈ R450k/month. Runway required to launch and hit MVP metrics: ~R3m.
