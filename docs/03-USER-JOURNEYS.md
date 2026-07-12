# TenderHub — User Journeys

Each journey lists **stages**, **user actions**, **system actions**, and **key metrics**. Journeys are written against Thabo (solo IT consultant) unless noted.

---

## Journey 1 — First-time Sign-up to First Personalized Match (Activation)

**Goal:** Sign up → see 5 relevant tenders in < 5 minutes.

| # | Stage | User action | System action | Metric |
|---|-------|-------------|---------------|--------|
| 1 | Awareness | Clicks Google ad → landing page | Serve /page with clear ICP-tailored headline | CTR, bounce |
| 2 | Sign-up | Enters email or clicks "Continue with Google" | Create user, send magic link / OAuth handshake | Signup conversion |
| 3 | Onboarding step 1 | Picks industry (multi), province preferences | Persist to `company_profiles` | Step-1 completion |
| 4 | Onboarding step 2 | Enters company name + B-BBEE level + CIDB (optional) + services keywords | Persist + index for matching | Step-2 completion |
| 5 | Onboarding step 3 | Skip or import from LinkedIn / existing CSD profile | Auto-fill fields | Import rate |
| 6 | First value | Dashboard renders with top 5 personalized tenders + match scores | Matching engine runs profile query, streams results | Time-to-first-tender |
| 7 | First save | Bookmarks 1 tender | Add to watchlist, fire "activated" analytics event | Activation rate |
| 8 | Second-day return | Opens weekly digest email or in-app | Personalized digest generated overnight | Day-2 retention |

**Success:** ≥ 60% of new sign-ups reach step 7 within 24 hours.

---

## Journey 2 — Daily Deal-Flow Ritual

**Goal:** Every weekday morning, the user makes bid/no-bid decisions on all new relevant tenders in < 15 minutes.

| Stage | User action | System action |
|-------|-------------|---------------|
| Morning notification | Opens 07:30 in-app / email digest | Overnight scoring job composes personalized email |
| Scan the queue | Reviews top 10 tenders sorted by match score | Renders cards with match badge + closing colour |
| Filter noise | Marks 3 as "Not for us" | Feedback stored → downweights similar tenders |
| Deep read | Opens 2 promising tenders | Detail page loads with AI-generated 60-second summary |
| Analyzer | Uploads full PDF for 1 tender | Analyzer produces summary + checklist in < 45s |
| Watchlist | Adds "Bidding" status + note "Attending briefing 12 Aug" | Calendar invite generated, reminders scheduled |
| Team hand-off (Business+) | @mentions colleague on the tender | In-app + email notification to teammate |

**Success:** Median time-in-app per day 8–15 minutes; > 70% of paying users open the app 4+ weekdays a week.

---

## Journey 3 — Bid Manager Team Workflow (Nomvula)

Weekly ritual, Monday morning.

1. Nomvula opens the **team dashboard**.
2. Sees the **pipeline board**: 12 tenders in Assessing, 5 in Bidding, 2 in Submitted.
3. Reviews **new matches** (18 tenders published over the weekend, scored against firm's CIDB grade + value floor).
4. Assigns 3 tenders to junior coordinators via `@mention`.
5. Uploads the RFP PDFs for the 3 shortlisted; each coordinator gets AI-generated executive summary and compliance checklist.
6. On Thursday, reviews **submission-ready checklist**: mandatory docs green-lit, no red risks.
7. Marks 1 as Submitted; team logs actual bid value.
8. Later, marks it Awarded / Lost — feeds win-rate analytics for the board pack.

---

## Journey 4 — AI Tender Analyzer (Standalone Utility Flow)

Even non-power-users hit this as an entry point.

1. User lands on `/analyzer` from an SEO article ("How to read an eTenders RFP").
2. Uploads a PDF (free trial for anonymous, gated to sign-up after result).
3. Sees the analyzer report:
   - Executive summary
   - Requirements (must-have highlighted)
   - Mandatory documents (with "you have this / you don't" if signed in)
   - Deadlines timeline
   - Risk flags
4. Prompted to sign up to save & get similar tenders auto-fed.

**Growth flywheel:** Analyzer as top-of-funnel content magnet.

---

## Journey 5 — Enterprise Onboarding (Dr. Reena's University)

1. Sales-qualified lead via inbound form.
2. AE demos custom source integration + white-label branding.
3. Contract signed via DocuSign; SSO configured (Google Workspace / Azure AD).
4. CSM sets up custom source ingestion (university's own procurement RSS).
5. Team of 15 staff invited; SSO login on day 1.
6. Enterprise dashboard shows both external tenders *and* internally published RFPs (with anonymized bid analytics for the buyer side).

---

## Journey 6 — Renewal & Upgrade

- 14 days before annual renewal, in-app banner + email summarises value delivered ("You saved 42 hours and shortlisted 18 tenders worth R23m this year").
- One-click renew; VAT-compliant invoice PDF.
- Downgrades routed through a **save flow**: offer 20% discount + concierge onboarding call.

## Journey 7 — Churn Recovery

- Cancelled users get a personalized "you may have missed" email 14 days after cancel.
- Re-activation offer: 30 days at 50% off.

## Journey 8 — Admin Ops (Ayesha)

- Morning: check "Source health" dashboard → 3 sources red.
- Click into red source → view last successful fetch, HTTP error, retry.
- If persistent, mark the source as "under investigation"; SLA clock stops.
- Support inbox → user reports mis-categorized tender → she edits the tender's categories in-line and the correction propagates.
