import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  DollarSign,
  RefreshCw,
  Users,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { organizations } from "@/lib/data/organizations";
import { openTenders } from "@/lib/data/tenders";

const sourceHealth = [
  { code: "etenders", name: "eTenders Portal", status: "green", lastRun: "2 min ago", newTenders: 12 },
  { code: "coj", name: "City of Johannesburg", status: "green", lastRun: "5 min ago", newTenders: 3 },
  { code: "coct", name: "City of Cape Town", status: "green", lastRun: "6 min ago", newTenders: 2 },
  { code: "ethek", name: "eThekwini Municipality", status: "amber", lastRun: "48 min ago", newTenders: 0 },
  { code: "eskom", name: "Eskom Holdings", status: "green", lastRun: "12 min ago", newTenders: 1 },
  { code: "transnet", name: "Transnet SOC", status: "red", lastRun: "6h 12m ago", newTenders: 0 },
  { code: "wits", name: "Wits University", status: "green", lastRun: "18 min ago", newTenders: 0 },
  { code: "prasa", name: "PRASA", status: "amber", lastRun: "1h 5m ago", newTenders: 0 },
];

export default function AdminOverviewPage() {
  const tenderCount = openTenders().length;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">
            Operations overview
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Sunday 12 July 2026 · 09:00 SAST · All systems nominal.
          </p>
        </div>
        <Button variant="outline">
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      {/* KPI row */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <AdminKpi
          icon={Users}
          label="Active users (30d)"
          value="1,847"
          delta="+12.4% vs prior period"
          tone="brand"
        />
        <AdminKpi
          icon={DollarSign}
          label="MRR"
          value="R412,300"
          delta="+R38.2k vs last month"
          tone="success"
        />
        <AdminKpi
          icon={Activity}
          label="Live tenders indexed"
          value={tenderCount.toLocaleString("en-ZA")}
          delta="+23 in last 24h"
          tone="brand"
        />
        <AdminKpi
          icon={Zap}
          label="Analyzer runs today"
          value="428"
          delta="Median latency 24.6s"
          tone="warning"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Source health */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Data source health</CardTitle>
                <CardDescription>
                  Last successful ingestion per source. Red sources page the on-call.
                </CardDescription>
              </div>
              <Badge variant="destructive">1 down</Badge>
            </div>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            {sourceHealth.map((s) => (
              <div
                key={s.code}
                className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-3">
                  <StatusDot status={s.status as "green" | "amber" | "red"} />
                  <div>
                    <div className="font-medium">{s.name}</div>
                    <div className="text-xs text-muted-foreground">
                      Last success: {s.lastRun} · {s.newTenders} new
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {s.status === "red" && (
                    <Badge variant="destructive">
                      <AlertTriangle className="h-3 w-3" />
                      Investigate
                    </Badge>
                  )}
                  <Button variant="ghost" size="sm">
                    Retry
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Alerts */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <AlertTriangle className="h-4 w-4 text-destructive" />
                Alerts (2)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="rounded-md border border-destructive/40 bg-destructive/5 p-3">
                <div className="font-medium">Transnet scraper failing</div>
                <div className="mt-1 text-xs text-muted-foreground">
                  HTTP 403 for 4 consecutive runs. Likely bot-block.
                </div>
                <div className="mt-2 flex gap-2">
                  <Button size="sm" variant="destructive">Acknowledge</Button>
                  <Button size="sm" variant="outline">Runbook</Button>
                </div>
              </div>
              <div className="rounded-md border border-warning/40 bg-warning/5 p-3">
                <div className="font-medium">eThekwini fetch cadence drift</div>
                <div className="mt-1 text-xs text-muted-foreground">
                  Last success 48 min ago (SLA: 30 min).
                </div>
                <div className="mt-2 flex gap-2">
                  <Button size="sm" variant="outline">Investigate</Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Recent activity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <ActivityRow who="Ayesha (OPS)" what="edited tender t-014 category" when="8m ago" />
              <ActivityRow who="Stripe" what="paid invoice INV-2401 (R14,990)" when="24m ago" />
              <ActivityRow who="System" what="ingested 12 tenders from eTenders" when="41m ago" />
              <ActivityRow who="Thabo M." what="upgraded to Business plan" when="1h ago" />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Quick links */}
      <div className="grid gap-4 md:grid-cols-4">
        <QuickCard
          title={`${organizations.length} organisations`}
          hint="Publisher directory"
          href="/admin/tenders"
        />
        <QuickCard
          title="1,847 active users"
          hint="Search, edit, impersonate"
          href="/admin/users"
        />
        <QuickCard
          title={`${sourceHealth.length} sources`}
          hint="Cadence, health, retry"
          href="/admin/sources"
        />
        <QuickCard
          title="Audit log"
          hint="Every admin action"
          href="/admin/audit"
        />
      </div>
    </div>
  );
}

function AdminKpi({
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

function StatusDot({ status }: { status: "green" | "amber" | "red" }) {
  const map = {
    green: "bg-success",
    amber: "bg-warning",
    red: "bg-destructive",
  };
  return <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${map[status]}`} />;
}

function ActivityRow({
  who,
  what,
  when,
}: {
  who: string;
  what: string;
  when: string;
}) {
  return (
    <div className="flex items-start gap-2">
      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-secondary" />
      <div className="flex-1">
        <span className="font-medium">{who}</span>{" "}
        <span className="text-muted-foreground">{what}</span>
      </div>
      <div className="shrink-0 text-muted-foreground">{when}</div>
    </div>
  );
}

function QuickCard({
  title,
  hint,
  href,
}: {
  title: string;
  hint: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="card-hover flex items-center justify-between rounded-xl border border-border bg-card p-5 shadow-soft"
    >
      <div>
        <div className="text-sm font-semibold">{title}</div>
        <div className="mt-0.5 text-xs text-muted-foreground">{hint}</div>
      </div>
      <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
    </Link>
  );
}
