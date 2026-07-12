# TenderHub — API Design

## 1. Principles

- **Versioned** under `/api/v1/`. Breaking changes bump version and run in parallel for 6 months.
- **Two consumers, one API surface**: internal Next.js (tRPC-style, JSON) and Enterprise external (REST + OpenAPI 3.1).
- **Predictable REST**: nouns, plural resources, ISO-8601 timestamps, cents for money.
- **Idempotent writes** where possible (`Idempotency-Key` header, especially for billing).
- **Cursor pagination** everywhere; no `page=N`.
- **JSON:API-ish envelope** for lists (`data`, `meta.next_cursor`, `meta.total_estimated`).
- **Rate limits** returned as `X-RateLimit-*` headers.
- **Auth**: `Authorization: Bearer <jwt-or-api-key>`; API keys are scoped and rotatable.

## 2. Resource Map

| Resource | Endpoints | Notes |
|----------|-----------|-------|
| `auth` | `POST /auth/magic-link`, `POST /auth/callback/oauth`, `POST /auth/logout` | |
| `me` | `GET /me`, `PATCH /me`, `GET /me/notifications`, `PATCH /me/notifications/prefs` | Current user |
| `company_profile` | `GET /me/profile`, `PUT /me/profile` | |
| `tenders` | `GET /tenders` (search), `GET /tenders/:id`, `GET /tenders/:id/documents` | Public + gated fields |
| `matches` | `GET /me/matches`, `POST /me/matches/:tenderId/feedback` | Personalized |
| `watchlist` | `GET /me/watchlist`, `POST /me/watchlist`, `PATCH /me/watchlist/:id`, `DELETE /me/watchlist/:id`, `POST /me/watchlist/:id/notes` | |
| `saved_searches` | `GET/POST /me/saved-searches`, `PATCH/DELETE /me/saved-searches/:id` | |
| `analyzer` | `POST /analyzer/upload` (multipart), `GET /analyzer/reports/:id`, `GET /me/analyzer/reports` | Rate-limited by plan |
| `notifications` | `GET /me/notifications`, `POST /me/notifications/:id/read`, `POST /me/notifications/read-all` | |
| `subscriptions` | `GET /me/subscription`, `POST /me/subscription/checkout`, `POST /me/subscription/cancel` | Stripe/Paystack webhooks: `/api/webhooks/stripe`, `/api/webhooks/paystack` |
| `analytics` | `GET /me/analytics/personal`, `GET /analytics/market` | Aggregate, cached |
| `admin.*` | see below | Staff only |

## 3. Search endpoint (the workhorse)

### `GET /api/v1/tenders`

Query parameters:

| Param | Type | Example | Notes |
|-------|------|---------|-------|
| `q` | string | `cloud migration` | FTS |
| `province` | csv | `GT,KZN` | any-of |
| `city` | string | `Cape Town` | |
| `industry` | csv | `it.cloud,it.security` | any-of |
| `organization_id` | uuid | | |
| `value_min` / `value_max` | int cents | | |
| `closing_from` / `closing_to` | ISO date | | |
| `briefing_required` | bool | | |
| `status` | csv | `OPEN` default | |
| `sort` | enum | `relevance` (default), `closing_asc`, `value_desc`, `published_desc` | |
| `cursor` | opaque string | | pagination |
| `limit` | int (1..100) | 20 default | |

Response 200:

```json
{
  "data": [
    {
      "id": "01HH…",
      "title": "Provision of cloud migration services to Wits ICT",
      "tender_number": "WITS/ICT/2026/03",
      "organization": { "id": "…", "name": "University of the Witwatersrand" },
      "province": "GT",
      "city": "Johannesburg",
      "industries": ["it.cloud", "it.consulting"],
      "published_at": "2026-07-08T09:00:00Z",
      "closes_at": "2026-08-14T11:00:00Z",
      "briefing_at": "2026-07-22T10:00:00Z",
      "value_min_cents": 250000000,
      "value_max_cents": 500000000,
      "currency": "ZAR",
      "days_remaining": 33,
      "match_score": 92,
      "match_rationale": "Cloud services + Gauteng preference…",
      "cidb_grade_required": null,
      "bbbee_min_level": 4,
      "official_url": "https://…"
    }
  ],
  "meta": {
    "next_cursor": "eyJvIjozMzMzfQ",
    "total_estimated": 1247,
    "facets": {
      "provinces": [{"key":"GT","count":420}, ...],
      "industries": [{"key":"it.cloud","count":88}, ...]
    }
  }
}
```

Errors follow **RFC 7807 Problem Details**.

## 4. Watchlist

### `POST /api/v1/me/watchlist`

```json
{ "tender_id": "01HH…", "status": "INTERESTED", "note": "Attending briefing" }
```

Response 201 with the created item. `409 Conflict` if already exists.

### `PATCH /api/v1/me/watchlist/:id`

Update `status`, `bid_value_cents`, `outcome_note`.

### `POST /api/v1/me/watchlist/:id/notes`

```json
{ "body_markdown": "Team assigned: **Thabo, Lerato**." }
```

## 5. Analyzer

### `POST /api/v1/analyzer/upload` (multipart/form-data)

- Fields: `file` (PDF, ≤ 50MB), `tender_id` (optional, for compliance checklist vs profile).
- Response 202 with `report_id`; poll `GET /analyzer/reports/:id` until `status == "ready"`.
- Enforces plan quota (`402 Payment Required` on exhaustion with `plan_upgrade_url`).

### `GET /api/v1/analyzer/reports/:id`

```json
{
  "id": "01HH…",
  "status": "ready",
  "executive_summary": "…",
  "requirements": [
    { "text": "Bidders must be CIDB grade 4CE or higher.", "must_have": true, "section_ref": "3.2" }
  ],
  "mandatory_docs": [
    { "name": "SBD 4 - Declaration of Interest", "user_has": null },
    { "name": "Valid Tax Clearance PIN", "user_has": true }
  ],
  "deadlines": [
    { "label": "Compulsory briefing session", "date": "2026-07-22T10:00:00Z", "confidence": 95 },
    { "label": "Submission deadline", "date": "2026-08-14T11:00:00Z", "confidence": 100 }
  ],
  "risks": [
    { "label": "Very short response window", "severity": "high", "reason": "Only 12 working days between briefing and close." }
  ],
  "compliance_score": 78
}
```

## 6. Notifications

### `GET /api/v1/me/notifications?filter=unread`

Streams via **Server-Sent Events** for real-time bell updates: `GET /api/v1/me/notifications/stream`.

## 7. Public Enterprise API

Available on the Enterprise plan with a scoped API key.

- `GET /api/v1/public/tenders` — same schema as internal, but requires API key. Rate limits: 60 req/min default, negotiable.
- `POST /api/v1/public/webhooks` — register a callback URL to receive new-tender events matching a saved search.
- OpenAPI spec at `/api/v1/openapi.json`, interactive docs at `/api/docs` (Scalar).
- API keys managed in `/app/settings/api-keys`; each key has scopes (`tenders:read`, `matches:read`, `analyzer:write`).

## 8. Admin API (`/api/v1/admin/…`)

Every endpoint is gated by `staff_role in {SUPERADMIN, ADMIN, OPS, SUPPORT}` and every call is logged to `audit_events`.

- `GET /admin/users`, `PATCH /admin/users/:id`, `POST /admin/users/:id/impersonate`
- `GET /admin/subscriptions`, `POST /admin/subscriptions/:id/comp` (grants free time)
- `GET /admin/sources`, `POST /admin/sources`, `PATCH /admin/sources/:id`, `POST /admin/sources/:id/pause`
- `GET /admin/scrape-runs`, `POST /admin/scrape-runs/:id/retry`
- `GET /admin/tenders`, `PATCH /admin/tenders/:id` (edit categories, redact PII), `POST /admin/tenders/:id/hide`
- `GET /admin/analytics/overview`
- `GET /admin/audit`

## 9. Webhooks (inbound)

- `POST /api/webhooks/stripe` — subscription events, invoice paid/failed.
- `POST /api/webhooks/paystack` — same, ZAR-first.
- `POST /api/webhooks/postmark` — email opens, bounces, complaints.
- `POST /api/webhooks/twilio` — SMS delivery.

All signed; unsigned or expired-timestamp requests are dropped.

## 10. Error Contract (RFC 7807)

```json
{
  "type": "https://tenderhub.co.za/errors/quota-exceeded",
  "title": "Analyzer daily quota exceeded",
  "status": 402,
  "detail": "Your Professional plan allows 1 analyzer run per day. Upgrade to Business for 20/day.",
  "code": "quota.analyzer.daily",
  "meta": { "plan": "PROFESSIONAL", "reset_at": "2026-07-13T00:00:00Z" }
}
```

## 11. Backwards compatibility rules

- Add fields freely; never rename or repurpose.
- Deprecations announced with `Sunset` HTTP header + 90-day notice.
- Enum values are strings; new values documented as "clients should ignore unknown values gracefully."
