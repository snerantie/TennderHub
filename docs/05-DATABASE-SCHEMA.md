# TenderHub — Database Schema

Postgres 16 + `pgvector` + `pg_trgm` extensions. Managed via **Prisma** migrations. All timestamps in UTC. All money in cents to avoid float. Currency default `ZAR`.

Table names are `snake_case_plural`. Foreign keys have `ON DELETE` policies stated explicitly.

## 1. Overview (ERD sketch)

```
tenants ─┬─< users ─< sessions
         │           │
         │           └─< company_profiles ─< user_tender_matches
         │
         ├─< subscriptions ─< invoices
         │
         └─< tender_sources ─< scrape_runs
                              │
                              └─< tenders ─┬─< tender_documents
                                           ├─< tender_categories (join)
                                           ├─< watchlist_items ─< watchlist_notes
                                           ├─< user_tender_matches
                                           └─< analyzer_reports
```

## 2. Enumerations

```prisma
enum Province { GT KZN WC EC FS LP MP NW NC NATIONAL }

enum UserRole { OWNER ADMIN MEMBER VIEWER }
enum StaffRole { SUPERADMIN OPS SUPPORT }

enum PlanCode { FREE PROFESSIONAL BUSINESS ENTERPRISE }
enum SubscriptionStatus { TRIALING ACTIVE PAST_DUE CANCELED PAUSED }

enum TenderStatus { OPEN CLOSED CANCELED AWARDED }
enum WatchStatus { INTERESTED ASSESSING BIDDING SUBMITTED AWARDED LOST WITHDRAWN }

enum ScrapeStatus { PENDING RUNNING SUCCESS PARTIAL FAILED }

enum NotificationChannel { IN_APP EMAIL SMS }
enum NotificationKind {
  NEW_MATCH BRIEFING_REMINDER CLOSING_REMINDER
  WATCHLIST_STATUS_CHANGE WEEKLY_DIGEST SYSTEM
}
```

## 3. Core tables

### 3.1 tenants

```
id             uuid pk
slug           text unique (e.g. "public", "acme-esd")
name           text
theme          jsonb           -- branding for Enterprise white-label
sso_config     jsonb null
created_at     timestamptz
```

### 3.2 users

```
id             uuid pk
tenant_id      uuid fk → tenants.id ON DELETE RESTRICT
email          citext unique
full_name      text
avatar_url     text null
role           UserRole default MEMBER
staff_role     StaffRole null                -- non-null only for TenderHub employees
is_active      bool default true
last_seen_at   timestamptz null
created_at     timestamptz
updated_at     timestamptz

INDEX (tenant_id), UNIQUE (tenant_id, email)
```

### 3.3 company_profiles

```
id               uuid pk
user_id          uuid fk → users.id ON DELETE CASCADE (1:1 per user)
company_name     text
industries       text[]                       -- from master taxonomy
provinces        Province[]                   -- preferred provinces
size_bucket      text                         -- '1-10','11-50','51-200','201-500','500+'
bbbee_level      smallint null                -- 1..8 or null
cidb_grades      text[]                       -- e.g. ['4CE','5GB']
csd_number       text null
services         text[]                       -- free-form tags
keywords         text[]                       -- alert-eligible keywords
profile_embedding vector(1536) null           -- pgvector, for semantic matching
created_at       timestamptz
updated_at       timestamptz

INDEX gin(industries), gin(services), gin(keywords)
INDEX ivfflat(profile_embedding vector_cosine_ops)
```

### 3.4 subscriptions

```
id                uuid pk
tenant_id         uuid fk → tenants.id
owner_user_id     uuid fk → users.id
plan_code         PlanCode
status            SubscriptionStatus
seat_count        int default 1
trial_ends_at     timestamptz null
current_period_start timestamptz
current_period_end   timestamptz
stripe_customer_id text null
stripe_subscription_id text null
paystack_customer_id text null
created_at, updated_at

UNIQUE (tenant_id)  -- one active sub per tenant
```

### 3.5 invoices

```
id                uuid pk
subscription_id   uuid fk → subscriptions.id
number            text unique
period_start      timestamptz
period_end        timestamptz
amount_cents      bigint
vat_cents         bigint
currency          char(3) default 'ZAR'
status            text                    -- 'paid','open','void','uncollectible'
pdf_url           text null
issued_at         timestamptz
```

## 4. Tender data

### 4.1 tender_sources

```
id             uuid pk
code           text unique                     -- 'etenders','wc-provincial','uct'
name           text
url            text
kind           text                            -- 'html','rss','api','manual'
scrape_config  jsonb                           -- selectors, auth, cadence
cadence_minutes int
is_active      bool default true
last_success_at timestamptz null
created_at, updated_at
```

### 4.2 scrape_runs

```
id             uuid pk
source_id      uuid fk → tender_sources.id ON DELETE CASCADE
started_at     timestamptz
finished_at    timestamptz null
status         ScrapeStatus
found_count    int default 0
new_count      int default 0
error_summary  text null
raw_uri        text null                       -- s3://.../snapshot.html.gz

INDEX (source_id, started_at desc)
```

### 4.3 organizations

```
id             uuid pk
name           text
kind           text                            -- 'government','municipality','soe','university','private'
province       Province null
website        text null

UNIQUE (name)
```

### 4.4 tenders

```
id                uuid pk
source_id         uuid fk → tender_sources.id
organization_id   uuid fk → organizations.id
tender_number     text
title             text
description       text                         -- rendered markdown (source: HTML sanitized)
description_text  text                         -- plain-text index for FTS
province          Province
city              text null
industries        text[]                       -- master taxonomy tags
status            TenderStatus default OPEN
published_at      timestamptz
closes_at         timestamptz
briefing_at       timestamptz null
briefing_venue    text null
briefing_is_compulsory bool default false
value_min_cents   bigint null
value_max_cents   bigint null
value_confidence  smallint null                -- 0..100
currency          char(3) default 'ZAR'
cidb_grade_required text null
bbbee_min_level   smallint null
contact_name      text null
contact_email     citext null
contact_phone     text null
official_url      text                         -- canonical source link
embedding         vector(1536) null
fts               tsvector generated always as (
                    setweight(to_tsvector('english', coalesce(title,'')), 'A') ||
                    setweight(to_tsvector('english', coalesce(description_text,'')), 'B')
                  ) stored
created_at, updated_at

UNIQUE (organization_id, tender_number)
INDEX (closes_at) WHERE status = 'OPEN'
INDEX (province, closes_at)
INDEX gin(industries), gin(fts)
INDEX ivfflat(embedding vector_cosine_ops)
```

### 4.5 tender_documents

```
id             uuid pk
tender_id      uuid fk → tenders.id ON DELETE CASCADE
label          text                            -- e.g. 'RFP','Annexure A'
mime_type      text
size_bytes     bigint
storage_key    text                            -- R2 object key
source_url     text                            -- original
sha256         char(64)
added_at       timestamptz
```

### 4.6 categories (master taxonomy)

```
id       text pk        -- 'construction.civil','it.cloud','security.guarding',...
name     text
parent_id text null
```

`tenders.industries` and `company_profiles.industries` are `text[]` referencing `categories.id` — denormalized for search speed.

## 5. User-tender interactions

### 5.1 watchlist_items

```
id             uuid pk
user_id        uuid fk → users.id ON DELETE CASCADE
tender_id      uuid fk → tenders.id ON DELETE CASCADE
status         WatchStatus default INTERESTED
bid_value_cents bigint null                    -- what we quoted, if bidding
outcome_note   text null
created_at, updated_at

UNIQUE (user_id, tender_id)
INDEX (user_id, status), (user_id, created_at desc)
```

### 5.2 watchlist_notes

```
id             uuid pk
watchlist_item_id uuid fk → watchlist_items.id ON DELETE CASCADE
author_id      uuid fk → users.id
body_markdown  text
created_at
```

### 5.3 user_tender_matches (materialized)

```
user_id        uuid
tender_id      uuid
score          smallint                        -- 0..100
components     jsonb                           -- {industry:24, keyword:18, ...}
rationale      text                            -- generated LLM string
next_steps     text[]                          -- 1..3 bullets
computed_at    timestamptz

PRIMARY KEY (user_id, tender_id)
INDEX (user_id, score desc)
INDEX (tender_id, score desc)
```

### 5.4 match_feedback

```
id             uuid pk
user_id        uuid
tender_id      uuid
signal         text                            -- 'good','bad','viewed','saved','applied'
created_at
```

## 6. Analyzer

### 6.1 analyzer_reports

```
id                uuid pk
user_id           uuid fk → users.id
tender_id         uuid null fk → tenders.id     -- may be a random uploaded PDF
document_key      text                          -- R2 key of uploaded PDF
executive_summary text
requirements      jsonb                         -- [{text, must_have, section_ref}]
mandatory_docs    jsonb                         -- [{name, source_section, user_has:boolean|null}]
deadlines         jsonb                         -- [{label, date, confidence}]
risks             jsonb                         -- [{label, severity:'low|med|high', reason}]
compliance_score  smallint null                 -- 0..100 (needs profile)
raw_text_key      text                          -- extracted text stored in R2
model             text                          -- 'gpt-4.1' etc.
tokens_in         int
tokens_out        int
cost_cents        int
created_at
```

## 7. Notifications

### 7.1 notifications

```
id             uuid pk
user_id        uuid fk → users.id
kind           NotificationKind
channel        NotificationChannel
subject        text
body_md        text
payload        jsonb
tender_id      uuid null
scheduled_for  timestamptz
sent_at        timestamptz null
opened_at      timestamptz null
error          text null
```

### 7.2 notification_preferences

```
user_id        uuid pk fk → users.id ON DELETE CASCADE
prefs          jsonb          -- {NEW_MATCH:{EMAIL:true,IN_APP:true,SMS:false}, ...}
quiet_hours    jsonb          -- {tz:'Africa/Johannesburg', start:'20:00', end:'07:00'}
```

## 8. Search & saved queries

### 8.1 saved_searches

```
id             uuid pk
user_id        uuid fk → users.id ON DELETE CASCADE
name           text
query          jsonb          -- {q, provinces, industries, value_min, value_max, closing_from, closing_to}
alert_channel  NotificationChannel[]
created_at, updated_at
```

## 9. Audit / admin

### 9.1 audit_events

```
id             uuid pk
actor_user_id  uuid null
tenant_id      uuid null
action         text                            -- 'user.impersonate.start','tender.edit',...
target_kind    text
target_id      text
data           jsonb
occurred_at    timestamptz
ip             inet null
user_agent     text null
```

Append-only via trigger; readable only via admin portal.

### 9.2 feature_flags

```
key            text pk
enabled        bool
rollout        jsonb          -- {plan:['ENTERPRISE'], percent:25, tenants:[...]}
description    text
updated_at
```

## 10. Views / materialized views

- `v_tender_search` — flattened join for search facets.
- `mv_analytics_daily` — per-day counts by province, industry, org (refresh every hour).
- `mv_user_pipeline_value` — sum of watchlist value by status (refresh nightly).

## 11. RLS (Row-Level Security)

- All user-facing tables gated by `tenant_id` and (where relevant) `user_id`.
- Staff bypass RLS via a `service_role`.
- Enforced in Postgres, not just app code (defense in depth).

## 12. Migration & seed strategy

- Migrations are additive-first (no destructive migrations in prod without a maintenance window).
- Seed script populates:
  - master `categories` taxonomy (~120 rows)
  - starter `tender_sources` (~40 rows)
  - master `organizations` (~200 rows, all provincial governments + 100 municipalities)
