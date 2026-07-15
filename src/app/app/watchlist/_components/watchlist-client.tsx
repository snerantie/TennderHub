"use client";

import Link from "next/link";
import { useState } from "react";
import { BookmarkPlus, KanbanSquare, List, StickyNote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TenderCard } from "@/components/tender/tender-card";
import {
  daysRemaining,
  deadlineClasses,
  deadlineHeat,
  formatCompactCurrencyCents,
  formatDate,
  pluralize,
} from "@/lib/format";
import { WATCH_STATUSES, type WatchStatus } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { MatchScore, Tender } from "@/lib/types";

type Item = {
  tenderId: string;
  status: WatchStatus;
  bidValueCents?: number;
  note?: string;
  updatedAt: string;
  tender: Tender;
  match: MatchScore;
};

type Mode = "list" | "kanban";

export function WatchlistClient({ items }: { items: Item[] }) {
  const [mode, setMode] = useState<Mode>("kanban");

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
            {items.length} tracked{" "}
            {items.length === 1 ? "opportunity" : "opportunities"} · Pipeline value{" "}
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

      {items.length === 0 ? (
        <EmptyWatchlist />
      ) : mode === "list" ? (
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
                      —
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

function EmptyWatchlist() {
  return (
    <div className="rounded-xl border border-dashed border-border bg-card p-16 text-center shadow-soft">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-primary/10 text-primary">
        <BookmarkPlus className="h-6 w-6" />
      </div>
      <h2 className="mt-4 font-display text-xl font-semibold">
        Your watchlist is empty
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
        Save tenders you&apos;re interested in and track them from
        &ldquo;Interested&rdquo; all the way to &ldquo;Awarded&rdquo;.
      </p>
      <div className="mt-5">
        <Button asChild>
          <Link href="/app/discover">Browse tenders →</Link>
        </Button>
      </div>
    </div>
  );
}

function KanbanCard({ item }: { item: Item }) {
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
