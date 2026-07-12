"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown, Filter, Search as SearchIcon, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { TenderCard } from "@/components/tender/tender-card";
import { openTenders } from "@/lib/data/tenders";
import { demoUser } from "@/lib/data/user";
import { scoreMatch } from "@/lib/matching";
import {
  INDUSTRIES,
  PROVINCES,
  provinceName,
  type IndustryCode,
  type ProvinceCode,
} from "@/lib/constants";
import { daysRemaining } from "@/lib/format";
import { cn } from "@/lib/utils";

type SortKey = "match" | "closing_asc" | "value_desc" | "published_desc";

const SORT_LABELS: Record<SortKey, string> = {
  match: "Best match",
  closing_asc: "Closing soonest",
  value_desc: "Highest value",
  published_desc: "Newest",
};

export default function DiscoverPage() {
  const [q, setQ] = useState("");
  const [provinces, setProvinces] = useState<Set<ProvinceCode>>(new Set());
  const [industries, setIndustries] = useState<Set<IndustryCode>>(new Set());
  const [closingDays, setClosingDays] = useState<number | null>(null);
  const [minValue, setMinValue] = useState<number | null>(null);
  const [sort, setSort] = useState<SortKey>("match");
  const [sortOpen, setSortOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const allTenders = openTenders();
  const withMatch = useMemo(
    () =>
      allTenders.map((t) => ({ tender: t, match: scoreMatch(demoUser, t) })),
    [allTenders]
  );

  const filtered = useMemo(() => {
    return withMatch
      .filter(({ tender }) => {
        if (provinces.size && !provinces.has(tender.province)) return false;
        if (
          industries.size &&
          !tender.industries.some((i) => industries.has(i))
        )
          return false;
        if (closingDays != null) {
          const d = daysRemaining(tender.closesAt);
          if (d > closingDays) return false;
        }
        if (minValue != null) {
          if (!tender.valueMinCents || tender.valueMinCents / 100 < minValue)
            return false;
        }
        if (q.trim()) {
          const needle = q.trim().toLowerCase();
          const hay = `${tender.title} ${tender.description} ${tender.tenderNumber}`.toLowerCase();
          if (!hay.includes(needle)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        switch (sort) {
          case "match":
            return b.match.score - a.match.score;
          case "closing_asc":
            return (
              new Date(a.tender.closesAt).getTime() -
              new Date(b.tender.closesAt).getTime()
            );
          case "value_desc":
            return (
              (b.tender.valueMaxCents ?? 0) - (a.tender.valueMaxCents ?? 0)
            );
          case "published_desc":
            return (
              new Date(b.tender.publishedAt).getTime() -
              new Date(a.tender.publishedAt).getTime()
            );
        }
      });
  }, [withMatch, q, provinces, industries, closingDays, minValue, sort]);

  const activeCount =
    provinces.size +
    industries.size +
    (closingDays != null ? 1 : 0) +
    (minValue != null ? 1 : 0);

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">
            Discover
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {filtered.length.toLocaleString("en-ZA")}{" "}
            {filtered.length === 1 ? "tender" : "tenders"} matching your filters
            · Scored against your Northstar Cloud profile.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="lg:hidden"
            onClick={() => setShowFilters((s) => !s)}
          >
            <Filter className="h-4 w-4" />
            Filters {activeCount ? `(${activeCount})` : ""}
          </Button>
          <div className="relative">
            <Button
              variant="outline"
              onClick={() => setSortOpen((s) => !s)}
              onBlur={() => setTimeout(() => setSortOpen(false), 150)}
            >
              <ArrowUpDown className="h-4 w-4" />
              {SORT_LABELS[sort]}
            </Button>
            {sortOpen && (
              <div className="absolute right-0 top-full z-20 mt-1 w-52 rounded-md border border-border bg-popover p-1 shadow-raise">
                {(Object.keys(SORT_LABELS) as SortKey[]).map((k) => (
                  <button
                    key={k}
                    onClick={() => {
                      setSort(k);
                      setSortOpen(false);
                    }}
                    className={cn(
                      "w-full rounded-sm px-2.5 py-1.5 text-left text-sm hover:bg-accent",
                      sort === k && "text-primary"
                    )}
                  >
                    {SORT_LABELS[k]}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mb-4 flex gap-2">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="h-11 pl-9 pr-9"
            placeholder="Search by title, description, or tender number…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          {q && (
            <button
              onClick={() => setQ("")}
              className="absolute right-2 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-accent"
              aria-label="Clear"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {activeCount > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {[...provinces].map((p) => (
            <FilterChip
              key={p}
              label={provinceName(p)}
              onRemove={() => toggleSet(provinces, setProvinces, p)}
            />
          ))}
          {[...industries].map((i) => (
            <FilterChip
              key={i}
              label={INDUSTRIES.find((x) => x.code === i)?.name ?? i}
              onRemove={() => toggleSet(industries, setIndustries, i)}
            />
          ))}
          {closingDays != null && (
            <FilterChip
              label={`Closing in ${closingDays} days`}
              onRemove={() => setClosingDays(null)}
            />
          )}
          {minValue != null && (
            <FilterChip
              label={`Min value R${minValue.toLocaleString("en-ZA")}`}
              onRemove={() => setMinValue(null)}
            />
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setProvinces(new Set());
              setIndustries(new Set());
              setClosingDays(null);
              setMinValue(null);
              setQ("");
            }}
          >
            Clear all
          </Button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside
          className={cn(
            "space-y-4",
            !showFilters && "hidden",
            "lg:block"
          )}
        >
          <FilterCard title="Province">
            {PROVINCES.map((p) => (
              <Checkbox
                key={p.code}
                checked={provinces.has(p.code)}
                onCheckedChange={() =>
                  toggleSet(provinces, setProvinces, p.code)
                }
                label={p.name}
                hint={`${withMatch.filter(({ tender }) => tender.province === p.code).length} live`}
              />
            ))}
          </FilterCard>

          <FilterCard title="Industry">
            {INDUSTRIES.slice(0, 14).map((i) => (
              <Checkbox
                key={i.code}
                checked={industries.has(i.code)}
                onCheckedChange={() =>
                  toggleSet(industries, setIndustries, i.code)
                }
                label={i.name}
              />
            ))}
          </FilterCard>

          <FilterCard title="Closing within">
            {[
              { label: "7 days", days: 7 },
              { label: "14 days", days: 14 },
              { label: "30 days", days: 30 },
              { label: "90 days", days: 90 },
            ].map((o) => (
              <button
                key={o.days}
                onClick={() =>
                  setClosingDays(closingDays === o.days ? null : o.days)
                }
                className={cn(
                  "w-full rounded-md border px-3 py-1.5 text-left text-sm transition-colors",
                  closingDays === o.days
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border hover:bg-accent"
                )}
              >
                {o.label}
              </button>
            ))}
          </FilterCard>

          <FilterCard title="Minimum value">
            {[
              { label: "R100k+", v: 100_000 },
              { label: "R1m+", v: 1_000_000 },
              { label: "R10m+", v: 10_000_000 },
              { label: "R100m+", v: 100_000_000 },
            ].map((o) => (
              <button
                key={o.v}
                onClick={() => setMinValue(minValue === o.v ? null : o.v)}
                className={cn(
                  "w-full rounded-md border px-3 py-1.5 text-left text-sm transition-colors",
                  minValue === o.v
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border hover:bg-accent"
                )}
              >
                {o.label}
              </button>
            ))}
          </FilterCard>
        </aside>

        <div>
          {filtered.length === 0 ? (
            <Card className="p-10 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-muted text-muted-foreground">
                <SearchIcon className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-semibold">No tenders found</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Try relaxing your filters or clearing your search.
              </p>
            </Card>
          ) : (
            <div className="grid gap-3">
              {filtered.map(({ tender, match }) => (
                <TenderCard key={tender.id} tender={tender} match={match} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterChip({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <button
      onClick={onRemove}
      className="group inline-flex items-center gap-1 rounded-full bg-secondary/15 px-2.5 py-1 text-xs font-medium text-secondary ring-1 ring-inset ring-secondary/25 hover:bg-secondary/25"
    >
      {label}
      <X className="h-3 w-3 opacity-70 group-hover:opacity-100" />
    </button>
  );
}

function FilterCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2.5 pt-0">
        {children}
      </CardContent>
    </Card>
  );
}

function toggleSet<T>(set: Set<T>, setter: (v: Set<T>) => void, value: T) {
  const next = new Set(set);
  if (next.has(value)) next.delete(value);
  else next.add(value);
  setter(next);
}
