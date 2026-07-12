"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { KanbanSquare, List, StickyNote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TenderCard } from "@/components/tender/tender-card";
import { getTender } from "@/lib/data/tenders";
import { demoUser, demoWatchlist } from "@/lib/data/user";
import { scoreMatch } from "@/lib/matching";
import {
  daysRemaining,
  deadlineClasses,
  deadlineHeat,
  formatCompactCurrencyCents,
  formatDate,
  pluralize,
} from "@/lib/format";
import { WATCH_STATUSES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { WatchlistItem } from "@/lib/types";

type Mode = "list" | "kanban";

export default function WatchlistPage() {
  const [mode, setMode] = useState<Mode>("kanban");

  const items = useMemo(
    () =>
      demoWatchlist
        .map((w) => {
          const t = getTender(w.tenderId);
          return t ? { ...w, tender: t, match: scoreMatch(demoUser, t) } : null;
        })
        .filter((x): x is NonNullable<typeof x> => x !== null),
    []
  );

  const totalPipeline = items
    .filter((i) => ["ASSESSING", "BIDDING", "SUBMITTED"].includes(i.status))
    .reduce((sum, i) => sum + (i.bidValueCents ?? 0), 0);

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">
            Watchlist
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {items.length} tracked opportunities · Pipeline value{" "}
            <span className="font-medium text-foreground">
              {formatCompactCurrencyCents(totalPipeline)}
            </span>
          </p>
        </div>
        <div className="inline-flex rounded-md border border-border bg-card p-0.5">
          <Button
            size="sm"
            variant={mode === "list" ? "default" : "ghost"}
            onClick={() => setMode("list")}
            className={cn("h-8", mode !== "list" && "text-muted-foreground")}
          >
            <List className="h-4 w-4" />
            List
          </Button>
          <Button
            size="sm"
            variant={mode === "kanban" ? "default" : "ghost"}
            onClick={() => setMode("kanban")}
            className={cn("h-8", mode !== "kanban" && "text-muted-foreground")}
          >
            <KanbanSquare className="h-4 w-4" />
            Kanban
          </Button>
        </div>
      </div>

      {mode === "list" ? (
        <div className="grid gap-3">
          {items.map((i) => (
            <TenderCard key={i.tenderId} tender={i.tender} match={i.match} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
          {WATCH_STATUSES.map((s) => {
            const col = items.filter((i) => i.status === s.code);
            return (
              <div key={s.code} className="flex flex-col rounded-xl bg-muted/40 p-3">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    {s.name}
                    <Badge variant="outline" className="tabular-nums">
                      {col.length}
                    </Badge>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  {col.map((i) => (
                    <KanbanCard key={i.tenderId} item={i} />
                  ))}
                  {col.length === 0 && (
                    <div className="rounded-md border border-dashed border-border/70 p-6 text-center text-xs text-muted-foreground">
                      Drop tenders here
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function KanbanCard({
  item,
}: {
  item: WatchlistItem & { tender: ReturnType<typeof getTender> & object; match: ReturnType<typeof scoreMatch> };
}) {
  const remaining = daysRemaining(item.tender.closesAt);
  const heat = deadlineHeat(remaining);
  return (
    <Link
      href={`/app/tenders/${item.tender.id}`}
      className="card-hover block rounded-lg border border-border bg-card p-3 shadow-soft"
    >
      <div className="mb-1 flex items-start justify-between gap-2">
        <div className="text-[10px] font-mono text-muted-foreground">
          {item.tender.tenderNumber}
        </div>
        <div className="text-[10px] font-semibold tabular-nums text-secondary">
          {item.match.score}%
        </div>
      </div>
      <h3 className="line-clamp-2 text-sm font-medium leading-snug">
        {item.tender.title}
      </h3>
      {item.note && (
        <p className="mt-2 flex items-start gap-1 text-xs text-muted-foreground">
          <StickyNote className="mt-0.5 h-3 w-3 shrink-0" />
          <span className="line-clamp-2">{item.note}</span>
        </p>
      )}
      <div className="mt-3 flex items-center justify-between text-[10px]">
        <span
          className={cn(
            "rounded-full px-2 py-0.5 ring-1 ring-inset",
            deadlineClasses(heat)
          )}
        >
          {pluralize(remaining, "day")} · {formatDate(item.tender.closesAt)}
        </span>
        {item.bidValueCents && (
          <span className="tabular-nums text-muted-foreground">
            {formatCompactCurrencyCents(item.bidValueCents)}
          </span>
        )}
      </div>
    </Link>
  );
}
