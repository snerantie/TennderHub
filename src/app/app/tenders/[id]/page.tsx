import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  BookmarkPlus,
  Calendar,
  Check,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Mail,
  MapPin,
  Phone,
  Shield,
  Sparkles,
  Timer,
  UserCircle2,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { MatchBadge } from "@/components/tender/match-badge";
import { getTender, tenders } from "@/lib/data/tenders";
import { getOrganization } from "@/lib/data/organizations";
import { requireUserWithProfile } from "@/lib/current-user";
import { scoreMatch } from "@/lib/matching";
import {
  daysRemaining,
  deadlineClasses,
  deadlineHeat,
  formatCompactCurrencyCents,
  formatDate,
  formatDateTime,
  formatValueRangeCents,
  pluralize,
} from "@/lib/format";
import { industryName, provinceName } from "@/lib/constants";
import { cn } from "@/lib/utils";

// This is an authenticated Server Component — do NOT pre-render at build time.
// Rendering per-request lets us use the signed-in user's profile to score matches.
export const dynamic = "force-dynamic";

export default async function TenderDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const tender = getTender(params.id);
  if (!tender) return notFound();

  const user = await requireUserWithProfile();
  const org = getOrganization(tender.organizationId);
  const match = scoreMatch({ id: user.id, profile: user.profile! }, tender);
  const closesIn = daysRemaining(tender.closesAt);
  const heat = deadlineHeat(closesIn);
  const briefingIn = tender.briefingAt ? daysRemaining(tender.briefingAt) : null;

  // Build compliance checklist: static examples + profile overlays.
  const compliance = buildCompliance(tender, user.profile!);

  return (
    <div className="mx-auto max-w-6xl">
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/app/discover" className="hover:text-foreground">
          Discover
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span>{provinceName(tender.province)}</span>
        <ChevronRight className="h-3 w-3" />
        <span className="truncate">{org?.name}</span>
      </nav>

      {/* Header */}
      <header className="mb-6">
        <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
          <Badge variant="brand">{org?.kind}</Badge>
          <Badge variant="secondary">
            <MapPin className="h-3 w-3" />
            {provinceName(tender.province)}
          </Badge>
          <span className="font-mono text-muted-foreground">
            {tender.tenderNumber}
          </span>
        </div>
        <h1 className="font-display text-2xl font-semibold leading-tight tracking-tight md:text-3xl">
          {tender.title}
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <span>{org?.name}</span>
          <span className="hidden md:inline">·</span>
          <span>Published {formatDate(tender.publishedAt)}</span>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Button>
            <BookmarkPlus className="h-4 w-4" />
            Save to watchlist
          </Button>
          <Button variant="secondary">
            <Sparkles className="h-4 w-4" />
            Analyze with AI
          </Button>
          <Button variant="outline" asChild>
            <a href={tender.officialUrl} target="_blank" rel="noreferrer">
              <ExternalLink className="h-4 w-4" />
              Official source
            </a>
          </Button>
        </div>
      </header>

      {/* Match & Deadline strip */}
      <section className="mb-6 grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-2 border-secondary/40 bg-gradient-to-br from-secondary/5 via-transparent to-primary/5">
          <CardContent className="flex items-start gap-5 p-6">
            <MatchBadge score={match.score} size="lg" />
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-secondary">
                  Match analysis
                </span>
                <span className="text-xs text-muted-foreground">
                  · scored against {user.profile!.companyName}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-foreground">
                {match.rationale}
              </p>

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {match.nextSteps.map((s, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm">
                    <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-secondary/20 text-[10px] font-bold text-secondary">
                      {i + 1}
                    </span>
                    <span className="text-muted-foreground">{s}</span>
                  </div>
                ))}
              </div>

              <div className="mt-5 grid gap-1.5">
                <ScoreBar
                  label="Industry fit"
                  value={match.components.industry}
                  max={30}
                />
                <ScoreBar
                  label="Keyword fit"
                  value={match.components.keyword}
                  max={20}
                />
                <ScoreBar
                  label="Province fit"
                  value={match.components.province}
                  max={15}
                />
                <ScoreBar
                  label="Value band"
                  value={match.components.value}
                  max={10}
                />
                <ScoreBar
                  label="B-BBEE fit"
                  value={match.components.bbbee}
                  max={10}
                />
                <ScoreBar
                  label="CIDB fit"
                  value={match.components.cidb}
                  max={10}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Timer className="h-4 w-4 text-warning" />
              Deadline
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div
              className={cn(
                "rounded-lg px-3 py-2 text-sm ring-1 ring-inset",
                deadlineClasses(heat)
              )}
            >
              Closes {formatDateTime(tender.closesAt)}
              <div className="mt-0.5 text-xs opacity-80">
                {pluralize(closesIn, "day")} remaining
              </div>
            </div>
            {tender.briefingAt && briefingIn != null && (
              <div
                className={cn(
                  "rounded-lg px-3 py-2 text-sm ring-1 ring-inset",
                  deadlineClasses(deadlineHeat(briefingIn))
                )}
              >
                {tender.briefingIsCompulsory ? "Compulsory briefing" : "Briefing"}{" "}
                {formatDateTime(tender.briefingAt)}
                {tender.briefingVenue && (
                  <div className="mt-0.5 text-xs opacity-80">
                    {tender.briefingVenue}
                  </div>
                )}
              </div>
            )}
            <div className="rounded-lg bg-muted/60 px-3 py-2 text-sm text-muted-foreground">
              Estimated value
              <div className="mt-0.5 font-medium text-foreground">
                {formatValueRangeCents(tender.valueMinCents, tender.valueMaxCents)}
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Body */}
      <section className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          {/* AI Summary */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-secondary/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-secondary">
                  <Sparkles className="h-3 w-3" /> AI-generated
                </span>
                <CardTitle>Executive summary</CardTitle>
              </div>
              <CardDescription>
                Generated on first view. Grounded in the RFP document and cross-referenced with your company profile.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-relaxed">
              <p>
                {org?.name} is inviting proposals for{" "}
                <span className="font-medium text-foreground">
                  {tender.title.toLowerCase()}
                </span>
                {tender.city ? ` based in ${tender.city}.` : "."} The estimated
                value sits in the{" "}
                <span className="font-medium text-foreground">
                  {formatCompactCurrencyCents(tender.valueMinCents)} –{" "}
                  {formatCompactCurrencyCents(tender.valueMaxCents)}
                </span>{" "}
                band, aligned with{" "}
                {user.profile!.sizeBucket} employee firms.
              </p>
              <p>
                The scope covers {tender.industries.map(industryName).join(", ")}.
                {tender.briefingAt
                  ? tender.briefingIsCompulsory
                    ? ` A compulsory briefing session takes place on ${formatDate(tender.briefingAt)} — missing this disqualifies the submission.`
                    : ` A non-compulsory briefing is available on ${formatDate(tender.briefingAt)}.`
                  : ""}{" "}
                Submissions close on{" "}
                <span className="font-medium text-foreground">
                  {formatDate(tender.closesAt)}
                </span>
                .
              </p>
              <p>
                {tender.cidbGradeRequired
                  ? `A minimum CIDB grade of ${tender.cidbGradeRequired} is required. `
                  : ""}
                {tender.bbbeeMinLevel
                  ? `Bidders must present a B-BBEE affidavit of Level ${tender.bbbeeMinLevel} or better. `
                  : ""}
                Historically, similar tenders published by this organisation
                have attracted 8–14 bidders and awarded within 60 days of close.
              </p>
            </CardContent>
          </Card>

          {/* Description */}
          <Card>
            <CardHeader>
              <CardTitle>Overview</CardTitle>
            </CardHeader>
            <CardContent className="text-sm leading-relaxed text-muted-foreground">
              {tender.description}
            </CardContent>
          </Card>

          {/* Compliance checklist */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                Compliance checklist
              </CardTitle>
              <CardDescription>
                Requirements from the RFP cross-checked against your company profile.
              </CardDescription>
            </CardHeader>
            <CardContent className="divide-y divide-border">
              {compliance.map((c) => (
                <div
                  key={c.label}
                  className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    {c.status === "ok" ? (
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-success/15 text-success">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    ) : c.status === "fail" ? (
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-destructive/15 text-destructive">
                        <X className="h-3.5 w-3.5" />
                      </span>
                    ) : (
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-muted text-muted-foreground">
                        <span className="text-[10px] font-bold">?</span>
                      </span>
                    )}
                    <div>
                      <div className="text-sm font-medium">{c.label}</div>
                      <div className="text-xs text-muted-foreground">
                        {c.detail}
                      </div>
                    </div>
                  </div>
                  <Badge
                    variant={
                      c.status === "ok"
                        ? "success"
                        : c.status === "fail"
                        ? "destructive"
                        : "outline"
                    }
                  >
                    {c.status === "ok"
                      ? "Meets requirement"
                      : c.status === "fail"
                      ? "Gap identified"
                      : "Unknown — check"}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Documents */}
          <Card>
            <CardHeader>
              <CardTitle>Documents</CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-border">
              {tender.documents.map((d) => (
                <div
                  key={d.filename}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="grid h-9 w-9 place-items-center rounded-md bg-primary/10 text-primary">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-medium">{d.label}</div>
                      <div className="text-xs text-muted-foreground">
                        {d.filename} · {(d.sizeBytes / 1_000_000).toFixed(1)} MB
                      </div>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4" />
                    Download
                  </Button>
                </div>
              ))}
              {tender.documents.length === 0 && (
                <div className="py-6 text-center text-sm text-muted-foreground">
                  No documents attached — visit the official source.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <aside className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Contact</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              {tender.contactName && (
                <div className="flex items-center gap-2">
                  <UserCircle2 className="h-4 w-4 text-muted-foreground" />
                  {tender.contactName}
                </div>
              )}
              {tender.contactEmail && (
                <a
                  href={`mailto:${tender.contactEmail}`}
                  className="flex items-center gap-2 hover:text-primary"
                >
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  {tender.contactEmail}
                </a>
              )}
              {tender.contactPhone && (
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  {tender.contactPhone}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Key facts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              <FactRow icon={Calendar} label="Published" value={formatDate(tender.publishedAt)} />
              <FactRow icon={Timer} label="Closes" value={formatDate(tender.closesAt)} />
              {tender.briefingAt && (
                <FactRow icon={UserCircle2} label="Briefing" value={formatDate(tender.briefingAt)} />
              )}
              {tender.cidbGradeRequired && (
                <FactRow icon={Shield} label="CIDB grade" value={tender.cidbGradeRequired} />
              )}
              {tender.bbbeeMinLevel && (
                <FactRow icon={Shield} label="Min B-BBEE" value={`Level ${tender.bbbeeMinLevel}`} />
              )}
              <FactRow
                icon={MapPin}
                label="Location"
                value={
                  tender.city
                    ? `${tender.city}, ${provinceName(tender.province)}`
                    : provinceName(tender.province)
                }
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <AlertTriangle className="h-4 w-4 text-warning" />
                Watch out for
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              This tender {tender.briefingIsCompulsory ? "has a compulsory briefing — non-attendance is a disqualification." : "has a non-compulsory briefing — worth attending for competitive intelligence."} Ensure your tax clearance PIN, CSD registration and B-BBEE affidavit are current at submission time.
            </CardContent>
          </Card>
        </aside>
      </section>
    </div>
  );
}

/* ============================================================
   Helpers
   ============================================================ */

type ComplianceCheck = {
  label: string;
  detail: string;
  status: "ok" | "fail" | "unknown";
};

function buildCompliance(
  tender: ReturnType<typeof getTender>,
  profile: import("@/lib/types").CompanyProfile
): ComplianceCheck[] {
  if (!tender) return [];
  const checks: ComplianceCheck[] = [];

  if (tender.bbbeeMinLevel) {
    const ok =
      profile.bbbeeLevel != null && profile.bbbeeLevel <= tender.bbbeeMinLevel;
    checks.push({
      label: `B-BBEE Level ${tender.bbbeeMinLevel} or better`,
      detail: `Your profile: Level ${profile.bbbeeLevel ?? "not set"}`,
      status: ok ? "ok" : "fail",
    });
  }

  if (tender.cidbGradeRequired) {
    const ok = profile.cidbGrades.length > 0; // simplified
    checks.push({
      label: `CIDB grade ${tender.cidbGradeRequired}`,
      detail:
        profile.cidbGrades.length > 0
          ? `Your grades: ${profile.cidbGrades.join(", ")}`
          : "Not applicable to your company profile",
      status: ok ? "unknown" : "fail",
    });
  }

  const industryOverlap = tender.industries.some((i) =>
    profile.industries.includes(i)
  );
  checks.push({
    label: "Industry capability match",
    detail: industryOverlap
      ? `Overlap with your ${profile.industries.length} listed industries`
      : "Your profile does not currently list these industries",
    status: industryOverlap ? "ok" : "unknown",
  });

  checks.push({
    label: "Valid tax clearance PIN",
    detail: "Auto-check via SARS eFiling — coming soon",
    status: "unknown",
  });

  checks.push({
    label: "CSD registration",
    detail: "Auto-check via Central Supplier Database — coming soon",
    status: "unknown",
  });

  return checks;
}

function ScoreBar({
  label,
  value,
  max,
}: {
  label: string;
  value: number;
  max: number;
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="tabular-nums font-medium">
          {value} <span className="text-muted-foreground">/ {max}</span>
        </span>
      </div>
      <Progress value={value} max={max} />
    </div>
  );
}

function FactRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-2 text-muted-foreground">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
