# TenderHub — AI Architecture

Two AI experiences drive differentiation: **Matching** (implicit, always-on) and **Analyzer** (explicit, on-demand). Both share the same primitives.

## 1. Design principles

1. **Extract before you reason.** Cheap, deterministic pipelines pull structured data (dates, values, doc lists); the LLM only *reasons* over that structure. Reduces hallucination and cost.
2. **Everything is explainable.** Any score or claim renders with human-readable "why" + section citation.
3. **Small models by default, big models on demand.** Classify with embeddings + `gpt-4.1-mini`; only use `gpt-4.1` / Claude Sonnet 4 for Analyzer.
4. **Cache aggressively.** Same source PDF → same summary. Same profile → same match rationale until profile changes.
5. **Feedback closes the loop.** Every ✅/❌ signal fine-tunes the matcher.

## 2. AI stack

| Layer | Choice | Reason |
|-------|--------|--------|
| LLM (Analyzer) | OpenAI `gpt-4.1` primary, Anthropic Claude 4 Sonnet fallback | Quality on structured extraction |
| LLM (classification, quick rewrites) | `gpt-4.1-mini` | 10x cheaper, sufficient |
| Embeddings | `text-embedding-3-large` (1536 dims) | Best quality/price for semantic search |
| PDF text | `pdfplumber` + Tesseract OCR fallback | Handles scanned + digital PDFs |
| Vector store | `pgvector` HNSW indexes in Postgres | One less system to run |
| Orchestration | Python (FastAPI service) with `pydantic` schemas + `instructor` for structured output | Type-safe LLM calls |
| Prompt registry | Git-versioned `prompts/*.md` files with front-matter (name, model, temp, max_tokens) | Reviewable & diffable |
| Eval harness | `promptfoo` + hand-labelled golden set (200 tenders, 50 profiles) | Regression-safe changes |
| Observability | Traces to LangFuse (open source) | Latency, cost, prompt debugging |

## 3. Tender Matching Engine

### 3.1 Score formula

```
score = 30 * industry_fit
      + 20 * keyword_fit
      + 15 * province_fit
      + 10 * value_fit
      + 10 * bbbee_fit
      + 10 * cidb_fit
      + 5  * behaviour_fit

(all sub-scores are 0..1, so final is 0..100)
```

- **industry_fit**: cosine similarity between `company_profiles.profile_embedding` and `tenders.embedding`, boosted if any industry tag overlaps.
- **keyword_fit**: proportion of the user's keywords that appear in title/description with BM25 weighting.
- **province_fit**: 1.0 if tender's province ∈ user's preferred; 0.5 if tender is `NATIONAL`; 0.2 otherwise.
- **value_fit**: gaussian around user's size-appropriate band (e.g. 51-200 employees → sweet spot R2m–R20m).
- **bbbee_fit / cidb_fit**: 1.0 if user meets requirement, 0.5 if requirement is unspecified, 0.0 if user does not meet.
- **behaviour_fit**: rolling 30-day interaction similarity (users who acted on similar tenders).

### 3.2 Rationale generation

Once a score is computed, a small LLM call generates 1–3 sentences summarizing why. The prompt sees only:

- User profile summary (short structured JSON)
- Tender summary (title, industries, top 3 sentences from description)
- Sub-scores + which components are highest/lowest

This keeps the LLM's role narrow ("explain this scoring") and eliminates the incentive to hallucinate.

### 3.3 Cache & compute

- Matches are materialized in `user_tender_matches`.
- Triggered by: (a) new tender ingested, (b) user profile changed, (c) periodic refresh (every 15 min).
- Cost budget: median new-tender fanout to top-100 profiles = ~0.1 cents/tender in rationale cost.

### 3.4 Feedback loop

- `match_feedback` records ✅ good / ❌ bad / 👀 viewed / 💾 saved / 📝 applied.
- Nightly job trains a lightweight logistic regression *per user* on top of the sub-scores, adjusting weights within ±20% of the defaults.
- After 100 feedback events, personal weights become active.

## 4. AI Tender Analyzer

The Analyzer is a **pipeline**, not a single prompt.

```
Upload PDF
  → Store raw file in R2
  → Extract text (pdfplumber → Tesseract if <10% text)
  → Chunk into semantic sections (regex + Layout heuristics)
  → Stage 1 — Structural extraction (function-calling)
       • deadlines
       • mandatory documents
       • CIDB / B-BBEE requirements
       • estimated value if stated
  → Stage 2 — Requirements extraction (JSON list w/ must-have flag + section ref)
  → Stage 3 — Risk analysis (rule-based + LLM checks on unusual clauses)
  → Stage 4 — Executive summary (200 words, plain language, cites sections)
  → Stage 5 — Compliance overlay (compare vs profile: B-BBEE, CIDB, services)
  → Persist analyzer_reports row + emit event
```

Each stage returns a **Pydantic model** — validated structured output — so downstream code doesn't need to parse free text.

### 4.1 Guardrails

- **Grounding**: every requirement / deadline includes a `section_ref` (e.g. "3.2"). The UI links back to the section for user verification.
- **Confidence**: dates < 100% confidence flagged with a ⚠ badge.
- **Refusal**: if extracted text < 500 chars (blank PDF, DRM, etc.), the pipeline returns a friendly error.
- **PII scrubbing**: SA ID numbers, phone patterns removed from LLM prompts.

### 4.2 Cost & latency

- Median: 8k input tokens + 2k output tokens with `gpt-4.1` ≈ $0.05.
- Latency target: p95 < 45s.

## 5. Prompts (excerpts)

Kept in `prompts/` folder, versioned. Example header for `match_rationale.md`:

```yaml
---
name: match_rationale
model: gpt-4.1-mini
temperature: 0.2
max_tokens: 220
version: 3
---
```

## 6. Embeddings hygiene

- Tenders and profiles are embedded from a *normalized* representation:
  - Tender: `title\ncity, province\nindustries: [...]\nrequirements summary\n`
  - Profile: `industries: [...]\nservices: [...]\nkeywords: [...]\n`
- Embeddings recomputed when input changes; hashed to avoid duplicate cost.

## 7. Evaluation

- **Golden set**: 200 hand-labelled (profile, tender) pairs with expert-annotated "would you bid: yes/no/maybe".
- **Metrics**: nDCG@10 for matching; F1 per requirement-class for Analyzer.
- **Regression gate**: every prompt change must not drop nDCG@10 by more than 2% on golden set before merge.

## 8. Data & model governance

- Model cards published for internal review of each prompt (intent, inputs, expected outputs, known failure modes).
- No user data leaves the platform unless the user has opted into "help us improve" (POPIA consent).
- All LLM calls logged (prompt hash + response hash) for audit; raw content pruned at 60 days.

## 9. Roadmap for AI

| Milestone | Description |
|-----------|-------------|
| v1 (MVP) | Rules + embeddings + LLM rationale |
| v1.5 | Per-user personalized weights (feedback loop live) |
| v2 | Bid draft assistant — LLM helps outline the technical response |
| v2.5 | Compliance vault — analyzer references user's uploaded certs (BEE certificate, tax clearance) automatically |
| v3 | Fine-tuned smaller model for classification, cutting cost 5x |
