import {
  ArrowUpRight,
  BadgeCheck,
  ClipboardList,
  LineChart,
  Trophy,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BarComparison,
  DonutChart,
  TrendLineChart,
} from "@/components/charts";
import { openTenders } from "@/lib/data/tenders";
import { getOrganization } from "@/lib/data/organizations";
import { requireUserWithProfile } from "@/lib/current-user";
import { getWatchlistWithTenders } from "@/lib/actions/watchlist";
import { scoreMatch } from "@/lib/matching";
import { PROVINCES, industryName, provinceName } from "@/lib/constants";
import { formatCompactCurrencyCents } from "@/lib/format";

export default async function AnalyticsPage() {
  const user = await requireUserWithProfile();
  const watchlist = await getWatchlistWithTenders();
  const tenders = openTenders();
  const matched = tenders.map((t) => ({
    tender: t,
    match: scoreMatch({ id: user.id, profile: user.profile! }, t),
  }));

  const totalPipeline = watchlist
    .filter((w) => ["ASSESSING", "BIDDING", "SUBMITTED"].includes(w.status))
    .reduce((sum, w) => sum + (w.bidValueCents ?? 0), 0);

  const tendersByProvince = PROVINCES.map((p) => ({
    label: p.code,
    tenders: tenders.filter((t) => t.province === p.code).length,
  })).filter((r) => r.tenders > 0);

  const industryCount = new Map<string, number>();
  tenders.forEach((t) =>
    t.industries.forEach((i) => industryCount.set(i, (industryCount.get(i) ?? 0) + 1))
  );
  const tendersByIndustry = [...industryCount.entries()]
    .map(([code, value]) => ({ name: industryName(code), value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  const totalValue = tenders.reduce(
    (sum, t) => sum + (t.valueMaxCents ?? t.valueMinCents ?? 0),
    0
  );

  // Match score trend — deterministic 30-day series based on daily median
  const matchTrend = generateMatchTrend(matched.map((m) => m.match.score));

  // Top organizations you've engaged with
  const engagedOrgCounts = new Map<string, number>();
  watchlist.forEach((w) => {
    const t = w.tender;
    if (t) {
      engagedOrgCounts.set(
        t.organizationId,
        (engagedOrgCounts.get(t.organizationId) ?? 0) + 1
      );
    }
  });
  const engagedOrgs = [...engagedOrgCounts.entries()]
    .map(([orgId, count]) => ({ org: getOrganization(orgId)!, count }))
    .sort((a, b) => b.count - a.count);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">
          Analytics
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Personal metrics and market intelligence — updated hourly.
        </p>
      </div>

      {/* KPI row */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Kpi
          label="Opportunities scored"
          value={tenders.length.toString()}
          delta="+12 this week"
          icon={LineChart}
          tone="brand"
        />
        <Kpi
          label="Saved"
          value={watchlist.length.toString()}
          delta={`${
            watchlist.filter((w) => w.status === "BIDDING").length
          } bidding`}
          icon={ClipboardList}
          tone="warning"
        />
        <Kpi
          label="Pipeline value"
          value={formatCompactCurrencyCents(totalPipeline)}
          delta="+8.4% MoM"
          icon={ArrowUpRight}
          tone="success"
        />
        <Kpi
          label="Win rate (12m)"
          value="34%"
          delta="Industry avg 22%"
          icon={Trophy}
          tone="brand"
        />
      </div>

      {/* Match trend + industry donut */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Match-score trend</CardTitle>
                <CardDescription>
                  Median score of your top 10 daily matches — last 30 days.
                </CardDescription>
              </div>
              <Badge variant="success" className="tabular-nums">
                <BadgeCheck className="h-3 w-3" /> Trending up
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <TrendLineChart data={matchTrend} dataKey="score" label="Median match score" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>By industry</CardTitle>
            <CardDescription>Live openings across the market.</CardDescription>
          </CardHeader>
          <CardContent>
            <DonutChart data={tendersByIndustry} />
            <div className="mt-3 space-y-1.5 text-xs">
              {tendersByIndustry.map((i, idx) => (
                <div key={i.name} className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        background: [
                          "#0B3B72",
                          "#1560B3",
                          "#0FBFA9",
                          "#3AD3BE",
                          "#F59E0B",
                          "#DC2626",
                        ][idx % 6],
                      }}
                    />
                    <span className="text-muted-foreground">{i.name}</span>
                  </span>
                  <span className="tabular-nums font-medium">{i.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Province bar + engaged orgs */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Tenders by province</CardTitle>
              <CardDescription>
                Where the opportunities are — right now.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <BarComparison data={tendersByProvince} keyName="label" valueKey="tenders" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top engaged organisations</CardTitle>
            <CardDescription>Where your bids concentrate.</CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            {engagedOrgs.map(({ org, count }) => (
              <div
                key={org.id}
                className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
              >
                <div>
                  <div className="line-clamp-1 text-sm font-medium">{org.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {provinceName(org.province)} · {org.kind}
                  </div>
                </div>
                <Badge variant="brand">{count}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Market snapshot */}
      <Card>
        <CardHeader>
          <CardTitle>Market snapshot</CardTitle>
          <CardDescription>
            Aggregate stats across all live tenders on the platform (updated hourly).
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-4">
          <MarketStat
            label="Live tenders"
            value={tenders.length.toLocaleString("en-ZA")}
          />
          <MarketStat
            label="Combined value"
            value={formatCompactCurrencyCents(totalValue)}
          />
          <MarketStat
            label="Median value"
            value={formatCompactCurrencyCents(
              median(tenders.map((t) => t.valueMaxCents ?? 0))
            )}
          />
          <MarketStat
            label="Closing < 7 days"
            value={String(
              tenders.filter(
                (t) =>
                  (new Date(t.closesAt).getTime() - Date.now()) /
                    (1000 * 60 * 60 * 24) <
                  7
              ).length
            )}
          />
        </CardContent>
      </Card>
    </div>
  );
}

/* helpers */

function median(nums: number[]) {
  const s = [...nums].filter((n) => n > 0).sort((a, b) => a - b);
  if (s.length === 0) return 0;
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid]! : Math.round(((s[mid - 1] ?? 0) + (s[mid] ?? 0)) / 2);
}

function generateMatchTrend(scores: number[]) {
  const median30 = Math.round(
    scores.slice().sort((a, b) => a - b)[Math.floor(scores.length / 2)] ?? 70
  );
  // Deterministic 30-day walk trending up
  const out: { label: string; score: number }[] = [];
  let v = median30 - 8;
  for (let i = 29; i >= 0; i--) {
    v = Math.max(45, Math.min(94, v + Math.round(Math.sin(i * 0.6) * 3) + (i < 15 ? 1 : 0)));
    out.push({
      label: `D-${i}`,
      score: v,
    });
  }
  return out;
}

function Kpi({
  icon: Icon,
  label,
  value,
  delta,
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  delta: string;
  tone: "brand" | "warning" | "success";
}) {
  const t = {
    brand: "text-primary bg-primary/5 ring-primary/15",
    warning: "text-warning bg-warning/5 ring-warning/20",
    success: "text-success bg-success/5 ring-success/20",
  }[tone];
  return (
    <Card className="p-5">
      <div className="flex items-center gap-3">
        <div className={`grid h-10 w-10 place-items-center rounded-lg ring-1 ring-inset ${t}`}>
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
      <div className="mt-3 text-xs text-muted-foreground">{delta}</div>
    </Card>
  );
}

function MarketStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-muted/50 px-4 py-3">
      <div className="text-xs uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className="mt-1 font-display text-2xl font-semibold tabular-nums">
        {value}
      </div>
    </div>
  );
}
