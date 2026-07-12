# TenderHub — Wireframe Descriptions

Text-mode wireframes suitable for a designer to translate into Figma. Every screen listed here also exists as a real page in the Next.js scaffold under `/apps/web/src/app/*`.

Legend: `[Button]`, `▢` container, `↳` action, `⏱` time-sensitive.

## 1. Marketing / Landing (`/`)

```
┌────────────────────────────────────────────────────────────────┐
│  ▢ Navbar: TenderHub • Product ▾ Pricing Docs   [Sign in] [Get │
│                                                    started]    │
├────────────────────────────────────────────────────────────────┤
│  Hero (dark-blue gradient):                                    │
│  H1: Win more. Guess less.                                     │
│  Sub: Every South African tender, one intelligent dashboard.   │
│  [Start free — no card] [See it in action ▸]                   │
│  ▢ Trust bar: "3,842 tenders indexed today"                    │
├────────────────────────────────────────────────────────────────┤
│  Feature grid (3 × 2):                                         │
│  • Aggregated tenders    • AI match score    • Deadline tracker│
│  • AI PDF analyzer       • Weekly digest      • Team seats     │
├────────────────────────────────────────────────────────────────┤
│  "How it works" 4-step animated section.                       │
├────────────────────────────────────────────────────────────────┤
│  Social proof: 3 SMME testimonials with photos + firm names.   │
├────────────────────────────────────────────────────────────────┤
│  Pricing table (Free / Professional / Business / Enterprise).  │
├────────────────────────────────────────────────────────────────┤
│  Footer: About, Privacy (POPIA), Contact, Careers.             │
└────────────────────────────────────────────────────────────────┘
```

## 2. Signup / Onboarding (`/onboarding`)

Three horizontal steps.

- **Step 1 — Industry & provinces.** Multi-select chips.
- **Step 2 — Company profile.** Company name, size bucket, B-BBEE level (with tooltip), CIDB grade optional, services keywords (autocomplete).
- **Step 3 — Preferences.** Alert channels, quiet hours (default 20:00–07:00 SAST).
- CTA: `[Show me my tenders ▸]` → `/app/dashboard`.

## 3. Dashboard (`/app`)

```
┌─────────────┬──────────────────────────────────────────────────┐
│ SIDEBAR     │ TOPBAR: Search ⌘K            🔔  Avatar ▾         │
│             ├──────────────────────────────────────────────────┤
│ Dashboard   │  Greeting: "Good morning, Thabo ☀"                │
│ Discover    │                                                  │
│ Watchlist   │  ▢ Stat cards row (4):                           │
│ Analyzer    │   • 12 new matches • 3 briefings this week       │
│ Analytics   │   • 5 closing < 7d • R23.4m pipeline value        │
│ Team        │                                                  │
│ Settings    │  ▢ "Your top matches" (5 cards):                 │
│             │     - Title, org, province                       │
│  ── admin ──│     - Match score badge (92%)                    │
│ Console     │     - Rationale: "Cloud + Gauteng preference…"   │
│             │     - Closes in 33 days · [Save] [Analyze]       │
│             │                                                  │
│             │  ▢ "Deadline tracker" horizontal timeline        │
│             │     colored red/orange/green.                    │
│             │                                                  │
│             │  ▢ "Recently updated by your team" list.         │
└─────────────┴──────────────────────────────────────────────────┘
```

## 4. Tender discovery (`/app/discover`)

Two-column layout on desktop, stacked on mobile.

- **Left rail (280px)** — filters:
  - Provinces (checkbox list, all 9 + National)
  - Industries (multi-select, hierarchical)
  - Organization type (Government / Municipality / SOE / University / Private)
  - Value range slider (R0 – R1bn+)
  - Closing date range (today / 7d / 30d / custom)
  - Briefing required (Any / Yes / No)
  - CIDB / B-BBEE (from profile — auto-checked)
- **Main** — search bar with `⌘K`, sort dropdown, result count, results as cards or table toggle.
- Results: card = title, org logo, badges (province, industry, value bracket), match score badge, closing colour, `[Save]` / `[Open]`.
- Sticky bottom bar on mobile: `[Filters (3)] [Sort]`.

## 5. Tender detail (`/app/tenders/[id]`)

```
┌────────────────────────────────────────────────────────────────┐
│ Breadcrumb: Discover › Gauteng › IT › Wits ICT — WITS/ICT/2026│
├────────────────────────────────────────────────────────────────┤
│ Title (H1)                                                     │
│ Org · Province · Published · [Save ▾] [Analyze with AI]        │
│ ⏱ Closes in 33 days (green) · Briefing 22 July (orange)       │
├────────────────────────────────────────────────────────────────┤
│ Match card (highlighted teal):                                 │
│   Score 92% · "Cloud services + Gauteng focus…"                │
│   Next steps:                                                  │
│     ✓ Confirm valid tax clearance PIN                          │
│     ✓ Attend briefing on 22 July                               │
│     ✓ Prepare CSD registration proof                           │
├────────────────────────────────────────────────────────────────┤
│ Tabs: Overview | Documents | Compliance | AI Summary           │
│   Overview: rendered description (sanitized markdown)          │
│   Documents: list of downloadable files                        │
│   Compliance: table of requirements × user profile             │
│   AI Summary: 60-second read, generated on first view          │
├────────────────────────────────────────────────────────────────┤
│ Sidebar (right, sticky):                                       │
│   Contact person, phone, email                                 │
│   Estimated value: R2.5m – R5m                                 │
│   CIDB: N/A · B-BBEE: Level 4+                                 │
│   Official source link ↗                                       │
└────────────────────────────────────────────────────────────────┘
```

## 6. AI Analyzer (`/app/analyzer`)

- Empty state: large dashed dropzone "Drop a tender PDF here".
- After upload: skeleton loading with steps ("Extracting text… Analyzing requirements… Building compliance checklist…").
- Result view: same layout as tender detail's "AI Summary" tab, printable/export to PDF.

## 7. Watchlist (`/app/watchlist`)

- Toggle: **List** / **Kanban**.
- Kanban columns: Interested · Assessing · Bidding · Submitted · Awarded · Lost.
- Cards draggable; each has title, closing colour dot, avatar of assigned teammate.
- Filter chips: My tenders / Team tenders.

## 8. Analytics (`/app/analytics`)

- Row 1: 4 KPI tiles (opportunities viewed, saved, submitted, awarded).
- Row 2: line chart of match-score trend (30/90/365d).
- Row 3: bar chart of pipeline value by status.
- Row 4: heatmap tenders-by-province.
- Row 5: table of top orgs you've engaged.

## 9. Settings (`/app/settings/*`)

- Profile
- Notifications
- Company
- Team & seats
- Billing (invoices, plan, cancel)
- API keys (Business+ / Enterprise)
- Security (2FA, sessions)
- Privacy (POPIA data export, delete account)

## 10. Admin portal (`/admin`)

Left nav: Overview · Users · Subscriptions · Sources · Scrape jobs · Tenders · Notifications · Feature flags · Audit log.

Each page follows a "table with side drawer for detail" pattern. Every mutation is logged.

## 11. Design system snapshot

- **Colours**
  - `--brand-blue: #0B3B72`
  - `--brand-teal: #0FBFA9`
  - `--brand-slate: #0F172A` (dark bg)
  - `--brand-ink: #0B1220` (dark text)
  - `--brand-cloud: #F7F9FC`
  - `--brand-mist: #E9EEF5`
  - Semantic: success `#0F9D58`, warn `#F59E0B`, danger `#DC2626`
- **Type**: Inter (UI), IBM Plex Sans (marketing headlines), Fira Code (code).
- **Spacing**: 4-pt grid.
- **Radii**: 6px controls, 12px cards, 20px hero blocks.
- **Motion**: 150ms ease-out for interactions, 400ms for section transitions.
- **Elevation**: 3 tiers only (rest, hover, dialog).
