import Link from "next/link";
import {
  ArrowUpRight,
  BellRing,
  CalendarClock,
  ClipboardList,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MatchBadge } from "@/components/tender/match-badge";
import { openTenders } from "@/lib/data/tenders";
import { requireUserWithProfile } from "@/lib/current-user";
import { getWatchlistWithTenders } from "@/lib/actions/watchlist";
import { scoreMatch } from "@/lib/matching";
import {
  daysRemaining,
  deadlineClasses,
  deadlineHeat,
  formatCompactCurrencyCents,
  formatDate,
  pluralize,
} from "@/lib/format";
import { industryName } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Tender } from "@/lib/types";

export default async function DashboardPage() {
  const user = await requireUserWithProfile();
  const matcherUser = { id: user.id, profile: user.profile! };

  const tenders = openTenders();
  const matched = tenders
    .map((t) => ({ tender: t, match: scoreMatch(matcherUser, t) }))
    .sort((a, b) => b.match.score - a.match.score);

  const topMatches = matched.slice(0, 5);

  const watched = await getWatchlistWithTenders();

  const closingSoon = watched
    .filter(
      (w) =>
        daysRemaining(w.tender.closesAt) <= 14 && w.tender.status === "OPEN"
    )
    .sort(
      (a, b) => daysRemaining(a.tender.closesAt) - daysRemaining(b.tender.closesAt)
    );

  const pipelineCents = watched
    .filter((w) => ["BIDDING", "SUBMITTED", "ASSESSING"].includes(w.status))
    .reduce((sum, w) => sum + (w.bidValueCents ?? 0), 0);

  const briefingsThisWeek = tenders.filter((t) => {
    if (!t.briefingAt) return false;
    const d = daysRemaining(t.briefingAt);
    return d >= 0 && d <= 7;
  }).length;

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Greeting */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">
            {greeting}, {(user.fullName.split(" ")[0] ?? user.fullName)} <span className="ml-1">☀</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {topMatches.length} new matches scored against your profile ·{" "}
            {closingSoon.length}{" "}
            {pluralize(closingSoon.length, "tender")} closing within 14 days.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href="/app/analyzer">
              <Sparkles className="h-4 w-4" />
              Try Analyzer
            </Link>
          </Button>
          <Button asChild>
            <Link href="/app/discover">
              Discover tenders
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Stat row */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Sparkles}
          label="New matches today"
          value={String(topMatches.filter((m) => m.match.score >= 70).length)}
          hint={`Median score ${median(topMatches.map((m) => m.match.score))}`}
          tone="brand"
        />
        <StatCard
          icon={CalendarClock}
          label="Briefings this week"
          value={String(briefingsThisWeek)}
          hint="Attend or forfeit compulsory bids"
          tone="warning"
        />
        <StatCard
          icon={BellRing}
          label="Closing < 7 days"
          value={String(
            watched.filter((w) => daysRemaining(w.tender.closesAt) < 7).length
          )}
          hint={`${
            closingSoon.length -
            watched.filter((w) => daysRemaining(w.tender.closesAt) < 7).length
          } more in the 7–14 day band`}
          tone="danger"
        />
        <StatCard
          icon={TrendingUp}
          label="Pipeline value"
          value={formatCompactCurrencyCents(pipelineCents)}
          hint={`${
            watched.filter((w) =>
              ["BIDDING", "SUBMITTED", "ASSESSING"].includes(w.status)
            ).length
          } active opportunities`}
          tone="success"
        />
      </div>

      {/* Two-column */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Your top matches</h2>
              <Link
                href="/app/discover"
                className="text-xs font-medium text-primary hover:underline"
              >
                View all →
              </Link>
            </div>
            <div className="grid gap-3">
              {topMatches.slice(0, 4).map(({ tender, match }) => (
                <TopMatchRow
                  key={tender.id}
                  tender={tender}
                  score={match.score}
                  rationale={match.rationale}
                />
              ))}
            </div>
          </section>

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Deadline timeline</h2>
              <Link
                href="/app/watchlist"
                className="text-xs font-medium text-primary hover:underline"
              >
                Open watchlist →
              </Link>
            </div>
            <DeadlineTimeline tenders={watched.map((w) => w.tender)} />
          </section>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Company profile</CardTitle>
              <CardDescription>
                Your match scores are computed from this profile.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <ProfileRow label="Company" value={user.profile!.companyName} />
              <ProfileRow
                label="B-BBEE"
                value={
                  user.profile!.bbbeeLevel
                    ? `Level ${user.profile!.bbbeeLevel}`
                    : "—"
                }
              />
              <ProfileRow
                label="Team size"
                value={user.profile!.sizeBucket + " employees"}
              />
              <div>
                <div className="mb-1 text-xs uppercase tracking-wider text-muted-foreground">
                  Industries
                </div>
                <div className="flex flex-wrap gap-1">
                  {user.profile!.industries.map((i) => (
                    <Badge key={i} variant="secondary">
                      {industryName(i)}
                    </Badge>
                  ))}
                </div>
              </div>
              {user.profile!.keywords.length > 0 && (
                <div>
                  <div className="mb-1 text-xs uppercase tracking-wider text-muted-foreground">
                    Keywords
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {user.profile!.keywords.map((k) => (
                      <Badge key={k} variant="outline">
                        {k}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              <Button asChild variant="outline" className="mt-2 w-full">
                <Link href="/app/settings">Edit profile</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ClipboardList className="h-4 w-4 text-secondary" />
                Recently updated
              </CardTitle>
              <CardDescription>
                {watched.length === 0
                  ? "Save a tender to see it here."
                  : "Latest activity across your bids."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {watched.slice(0, 4).map((w) => (
                <div key={w.tenderId} className="text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={`/app/tenders/${w.tenderId}`}
                      className="line-clamp-1 font-medium hover:text-primary"
                    >
                      {w.tender.title}
                    </Link>
                    <Badge variant="outline" className="shrink-0">
                      {w.status}
                    </Badge>
                  </div>
                  {w.note && (
                    <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                      {w.note}
                    </p>
                  )}
                </div>
              ))}
              {watched.length === 0 && (
                <div className="rounded-md border border-dashed border-border/70 p-4 text-center text-xs text-muted-foreground">
                  Nothing on your watchlist yet.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* helpers */

function median(nums: number[]) {
  if (nums.length === 0) return 0;
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? (sorted[mid] ?? 0)
    : Math.round(((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2);
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  hint: string;
  tone: "brand" | "warning" | "danger" | "success";
}) {
  const t = {
    brand: "text-primary bg-primary/5 ring-primary/15",
    warning: "text-warning bg-warning/5 ring-warning/20",
    danger: "text-destructive bg-destructive/5 ring-destructive/20",
    success: "text-success bg-success/5 ring-success/20",
  }[tone];
  return (
    <Card className="p-5">
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "grid h-10 w-10 place-items-center rounded-lg ring-1 ring-inset",
            t
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">
            {label}
          </div>
          <div className="mt-0.5 font-display text-2xl font-semibold tabular-nums">
            {value}
          </div>
        </div>
      </div>
      <div className="mt-3 text-xs text-muted-foreground">{hint}</div>
    </Card>
  );
}

function TopMatchRow({
  tender,
  score,
  rationale,
}: {
  tender: Tender;
  score: number;
  rationale: string;
}) {
  const remaining = daysRemaining(tender.closesAt);
  const heat = deadlineHeat(remaining);
  return (
    <Link
      href={`/app/tenders/${tender.id}`}
      className="card-hover flex items-start gap-4 rounded-xl border border-border bg-card p-4 shadow-soft"
    >
      <MatchBadge score={score} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="truncate">{tender.tenderNumber}</span>
          <span>·</span>
          <span className="truncate">{tender.city}</span>
        </div>
        <h3 className="mt-1 line-clamp-1 text-sm font-semibold">
          {tender.title}
        </h3>
        <p className="mt-1 line-clamp-1 text-xs text-secondary">{rationale}</p>
      </div>
      <div
        className={cn(
          "shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
          deadlineClasses(heat)
        )}
      >
        {pluralize(remaining, "day")} left
      </div>
    </Link>
  );
}

function DeadlineTimeline({ tenders }: { tenders: Tender[] }) {
  const upcoming = tenders
    .filter((t) => t.status === "OPEN")
    .sort(
      (a, b) =>
        new Date(a.closesAt).getTime() - new Date(b.closesAt).getTime()
    );

  if (upcoming.length === 0) {
    return (
      <Card className="p-6 text-center text-sm text-muted-foreground">
        No deadlines in your watchlist yet — save a tender to see it here.
      </Card>
    );
  }

  const first = new Date(upcoming[0]!.closesAt).getTime();
  const last = new Date(upcoming[upcoming.length - 1]!.closesAt).getTime();
  const span = Math.max(1, last - first);

  return (
    <Card className="p-6">
      <div className="mb-6 flex items-center justify-between text-xs text-muted-foreground">
        <span>{formatDate(new Date(first).toISOString())}</span>
        <span>{formatDate(new Date(last).toISOString())}</span>
      </div>

      <div className="relative h-16">
        <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-border" />
        {upcoming.map((t) => {
          const pos = ((new Date(t.closesAt).getTime() - first) / span) * 100;
          const heat = deadlineHeat(daysRemaining(t.closesAt));
          const dot =
            heat === "red"
              ? "bg-destructive"
              : heat === "orange"
              ? "bg-warning"
              : "bg-success";
          return (
            <div
              key={t.id}
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${pos}%` }}
              title={t.title}
            >
              <div
                className={cn(
                  "h-3 w-3 rounded-full ring-4 ring-background",
                  dot
                )}
              />
              <div className="absolute left-1/2 mt-2 w-24 -translate-x-1/2 text-center text-[10px] text-muted-foreground">
                {formatDate(t.closesAt)}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex items-center justify-center gap-4 text-xs text-muted-foreground">
        <LegendDot color="bg-success" label="> 14 days" />
        <LegendDot color="bg-warning" label="7–14 days" />
        <LegendDot color="bg-destructive" label="< 7 days" />
      </div>
    </Card>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn("h-2 w-2 rounded-full", color)} />
      {label}
    </span>
  );
}

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
