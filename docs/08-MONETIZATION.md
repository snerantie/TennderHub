# TenderHub — Monetization Strategy

## 1. Pricing tiers (ZAR, ex-VAT)

| Feature | Free | Professional | Business | Enterprise |
|---------|------|--------------|----------|------------|
| **Monthly price** | R0 | **R499** | **R1,499** | from **R7,500** |
| **Annual price (16% off)** | R0 | R4,990 | R14,990 | Custom |
| Included seats | 1 | 1 | 5 (add'l R249/seat) | Unlimited (fair use) |
| Tender search | 10 results/query, 20 queries/day | Unlimited | Unlimited | Unlimited |
| Filters & saved searches | 2 saved | Unlimited | Unlimited | Unlimited |
| Alerts | 3 alerts, email only | Unlimited email + in-app | + SMS | + SMS + Slack/Teams |
| AI matching | Basic (top 3/day) | Full (unlimited, personalized) | Full + team | Full + custom weights |
| AI Analyzer runs | 0 | 1 per day | 20 per day | Unlimited |
| Watchlist size | 3 tenders | Unlimited | Unlimited | Unlimited |
| Notes / attachments | Notes only | Notes + files (100MB) | Notes + files (5GB) | Unlimited |
| Analytics | Personal only | Personal + market | + Team + Win-rate | + Custom dashboards |
| API access | — | — | Read-only, 300 rpm | Full, 3000 rpm, webhooks |
| SSO | — | — | — | ✔ (Google, Azure AD, Okta) |
| SLA | — | — | 99.5% | 99.9% + dedicated CSM |
| Support | Community | Email 48h | Email 8h + chat | Priority + Slack channel |
| Custom sources | — | — | 1 private source | Unlimited private sources |
| White-label / subdomain | — | — | — | ✔ |
| Contract term | Monthly | Monthly / Annual | Monthly / Annual | Annual |

**Rationale**
- Free tier is a *lead-gen tool*, not a real product — deliberately constrained.
- Professional at R499 is priced against the "one lost opportunity pays for a year" test.
- Business at R1,499 targets teams of 3-10; the seat model gives us expansion revenue.
- Enterprise floor of R7,500 filters serious buyers and reflects the value of custom integrations + SSO.

## 2. Alternative revenue streams

### 2.1 Marketplace commissions (Phase 2, Year 2)

- Verified service providers (bid writers, tax consultants, translation, printing) listed inside TenderHub.
- Booking fee: 10% commission on completed engagements.
- Estimated at R2m ARR by end of Year 2 (small but strategic — increases user retention).

### 2.2 ESD / Chamber partnerships (Phase 2)

- White-label the platform for Enterprise & Supplier Development programmes.
- Sale is *to* the corporate sponsor (Sasol, MTN, Standard Bank ESD funds), *for* their supplier base.
- Deal size: R150k–R600k per year per sponsor. 20 sponsors × R300k = R6m ARR.

### 2.3 Sponsored / promoted opportunities (Phase 3, tightly controlled)

- Private-sector buyers can pay to *feature* their RFP in the feed.
- Never overrides match score; clearly labelled "Sponsored" with the same rigor as Google Ads on relevance.

### 2.4 Data & insights (Phase 3)

- Anonymized aggregate reports ("Q3 2027 South African procurement trends") sold to analysts and consultancies.
- Governance-first: no user- or company-level data ever leaves.

## 3. Unit economics

Assumptions (blended, Year 2 target):

| Metric | Value |
|--------|-------|
| ARPU | R950/mo |
| Gross margin | 82% (LLM + hosting + payments) |
| Voluntary churn (paying) | 3.5%/mo |
| CAC (organic-heavy mix) | R1,800 |
| Payback period | 3.4 months |
| LTV (Kaplan-Meier) | R13,000 |
| **LTV / CAC** | **7.2×** |

Sensitivity: LLM cost spike + 40% → gross margin falls to 76%; still healthy.

## 4. Discounting & promotions

- **Annual discount**: 16.7% (2 months free) — pushes annual and improves cashflow.
- **SMME starter promo**: 3 months of Professional for R99 total. Refers new members. Gated to first-time customers.
- **ESD sponsor grants**: enterprises buy Professional/Business seats *for* their SMME suppliers; billed to sponsor.
- **Educational**: 50% off for students/universities on request.

## 5. Billing infrastructure

- Stripe for global cards; Paystack for South African cards + instant EFT + SnapScan.
- Currency: ZAR primary; USD available for Enterprise cross-border.
- VAT: 15% added and remitted (SARS-compliant tax invoice PDFs).
- Dunning: 3 attempts over 14 days, then downgrade to Free with a "reinstate" one-click.
- Proration on plan changes.

## 6. Retention levers

1. **Deadline notifications** — the more we save you from missing, the harder to cancel.
2. **Watchlist value dashboard** — sunk-cost visualisation of what you have in progress.
3. **Annual review email** — "This year you saved 42 hours; here's what to do next year."
4. **Team invitations** — every new seat is another anchor.
5. **Bid archive** — historical wins/losses; hard to migrate away from.

## 7. Expansion revenue

- Seats (Business tier).
- Add-on: **Bid Draft Assistant** (Phase 2) — R199/seat/mo.
- Add-on: **Compliance vault** with document expiry alerts — R99/seat/mo.
- Add-on: **API access on Business** — R499/mo.

## 8. Financial projection summary

| End of | Paying users | ARPU | ARR |
|--------|--------------|------|-----|
| Y1 | 500 | R750 | R4.5m |
| Y2 | 2,500 | R850 | R25m |
| Y3 | 8,000 | R950 | R91m + R9m other = **R100m** |
| Y4 | 15,000 + 100 Ent | R1,050 | R190m |

Path to profitability: month 22 at ~R2.5m MRR with lean team.
