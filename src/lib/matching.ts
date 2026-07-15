import type { CompanyProfile, MatchScore, Tender } from "./types";
import { provinceName } from "./constants";

/**
 * A minimal user shape the matcher needs. Any object with `id` + `profile`
 * works — the real signed-in user (from `getCurrentUser`) as well as any
 * synthetic user we might build for testing.
 */
export type Matchable = { id: string; profile: CompanyProfile };

/**
 * Deterministic, explainable matching used for the demo.
 * Mirrors the production score formula documented in docs/07-AI-ARCHITECTURE.md.
 *
 * Weights (max score = 100):
 *   industry 30 · keyword 20 · province 15 · value 10 · bbbee 10 · cidb 10 · behaviour 5
 *
 * The demo doesn't compute a behaviour component; it's baked into a small deterministic
 * pseudo-random signal per (user,tender) so match scores are stable across renders.
 */

function pseudoBehaviour(userId: string, tenderId: string): number {
  // Deterministic hash → 0..1 range for the 5-point behaviour signal.
  let h = 2166136261;
  const s = `${userId}::${tenderId}`;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = (h * 16777619) >>> 0;
  }
  return (h % 1000) / 1000;
}

function jaccard(a: string[], b: string[]): number {
  if (a.length === 0 || b.length === 0) return 0;
  const setA = new Set(a);
  const setB = new Set(b);
  let inter = 0;
  setA.forEach((x) => {
    if (setB.has(x)) inter += 1;
  });
  const union = new Set([...a, ...b]).size;
  return inter / union;
}

function keywordScore(profile: CompanyProfile, tender: Tender): number {
  if (profile.keywords.length === 0) return 0;
  const haystack = `${tender.title} ${tender.description}`.toLowerCase();
  const hits = profile.keywords.filter((kw) =>
    haystack.includes(kw.toLowerCase())
  ).length;
  return Math.min(1, hits / Math.max(3, profile.keywords.length * 0.5));
}

function provinceScore(profile: CompanyProfile, tender: Tender): number {
  if (profile.provinces.includes(tender.province)) return 1;
  if (tender.province === "NATIONAL") return 0.85;
  if (profile.provinces.includes("NATIONAL")) return 0.65;
  return 0.25;
}

function valueScore(profile: CompanyProfile, tender: Tender): number {
  if (!tender.valueMinCents && !tender.valueMaxCents) return 0.5;
  const mid =
    ((tender.valueMinCents ?? tender.valueMaxCents ?? 0) +
      (tender.valueMaxCents ?? tender.valueMinCents ?? 0)) /
    2 /
    100; // rand
  // Ideal band by company size bucket
  const band: Record<CompanyProfile["sizeBucket"], [number, number]> = {
    "1-10": [500_000, 20_000_000],
    "11-50": [2_000_000, 80_000_000],
    "51-200": [10_000_000, 250_000_000],
    "201-500": [30_000_000, 800_000_000],
    "500+": [80_000_000, 5_000_000_000],
  };
  const [lo, hi] = band[profile.sizeBucket];
  if (mid >= lo && mid <= hi) return 1;
  // Gaussian falloff outside the band
  const distance =
    mid < lo ? (lo - mid) / lo : (mid - hi) / hi;
  return Math.max(0.15, Math.exp(-distance));
}

function bbbeeScore(profile: CompanyProfile, tender: Tender): number {
  if (!tender.bbbeeMinLevel) return 0.85; // unspecified — favourable
  if (!profile.bbbeeLevel) return 0.4;
  // Lower BEE level number is better (Level 1 > Level 8).
  return profile.bbbeeLevel <= tender.bbbeeMinLevel ? 1 : 0.15;
}

function cidbScore(profile: CompanyProfile, tender: Tender): number {
  if (!tender.cidbGradeRequired) return 0.9;
  if (profile.cidbGrades.length === 0) return 0.2;
  const requiredNum = parseInt(tender.cidbGradeRequired, 10);
  const requiredKind = tender.cidbGradeRequired.slice(String(requiredNum).length);
  const has = profile.cidbGrades.some((g) => {
    const n = parseInt(g, 10);
    const k = g.slice(String(n).length);
    return k === requiredKind && n >= requiredNum;
  });
  return has ? 1 : 0.1;
}

function industryScore(profile: CompanyProfile, tender: Tender): number {
  const direct = jaccard(profile.industries, tender.industries);
  // Family-level fuzzy match (before the dot)
  const familyOf = (s: string) => s.split(".")[0] ?? s;
  const family = jaccard(
    profile.industries.map(familyOf),
    tender.industries.map(familyOf)
  );
  return Math.min(1, 0.7 * direct + 0.5 * family);
}

export function scoreMatch(user: Matchable, tender: Tender): MatchScore {
  const p = user.profile;
  const s = {
    industry: industryScore(p, tender),
    keyword: keywordScore(p, tender),
    province: provinceScore(p, tender),
    value: valueScore(p, tender),
    bbbee: bbbeeScore(p, tender),
    cidb: cidbScore(p, tender),
  };
  const behaviour = pseudoBehaviour(user.id, tender.id);

  const total =
    30 * s.industry +
    20 * s.keyword +
    15 * s.province +
    10 * s.value +
    10 * s.bbbee +
    10 * s.cidb +
    5 * behaviour;

  const score = Math.min(100, Math.round(total));

  return {
    score,
    components: {
      industry: Math.round(30 * s.industry),
      keyword: Math.round(20 * s.keyword),
      province: Math.round(15 * s.province),
      value: Math.round(10 * s.value),
      bbbee: Math.round(10 * s.bbbee),
      cidb: Math.round(10 * s.cidb),
    },
    rationale: buildRationale(user, tender, s),
    nextSteps: buildNextSteps(user, tender, s),
  };
}

function buildRationale(
  user: Matchable,
  tender: Tender,
  s: {
    industry: number;
    keyword: number;
    province: number;
    value: number;
    bbbee: number;
    cidb: number;
  }
): string {
  const parts: string[] = [];
  if (s.industry >= 0.5)
    parts.push(
      `${user.profile.companyName} operates in ${tender.industries.slice(0, 2).join(" and ")}, matching this tender's scope.`
    );
  if (s.keyword >= 0.4)
    parts.push(
      `Your keywords appear directly in the requirement description.`
    );
  if (s.province >= 0.85)
    parts.push(
      `${provinceName(tender.province)} is a preferred region on your profile.`
    );
  if (s.bbbee === 1 && tender.bbbeeMinLevel)
    parts.push(
      `Your B-BBEE Level ${user.profile.bbbeeLevel ?? "–"} meets the minimum Level ${tender.bbbeeMinLevel} requirement.`
    );
  if (s.value === 1)
    parts.push(`The estimated value fits your company's typical bid band.`);

  if (parts.length === 0) {
    return `This tender partially matches your profile — review the requirements before committing time to a full proposal.`;
  }
  return parts.slice(0, 3).join(" ");
}

function buildNextSteps(
  user: Matchable,
  tender: Tender,
  s: { industry: number; bbbee: number; cidb: number }
): string[] {
  const steps: string[] = [];
  if (tender.briefingAt)
    steps.push(
      `Attend the${tender.briefingIsCompulsory ? " compulsory" : ""} briefing on ${new Date(
        tender.briefingAt
      ).toLocaleDateString("en-ZA", { day: "numeric", month: "long" })}.`
    );
  steps.push("Confirm valid tax clearance PIN and CSD registration.");
  if (tender.cidbGradeRequired && s.cidb < 1)
    steps.push(
      `Verify or partner for CIDB ${tender.cidbGradeRequired} grade before submitting.`
    );
  if (tender.bbbeeMinLevel && s.bbbee < 1)
    steps.push(
      `Uplift your B-BBEE affidavit or consider a joint venture to meet Level ${tender.bbbeeMinLevel}.`
    );
  if (s.industry < 0.6)
    steps.push(
      `Prepare 2–3 case studies showing capability in the requested scope.`
    );
  return steps.slice(0, 3);
}
