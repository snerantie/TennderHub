import Link from "next/link";
import {
  Building2,
  CalendarClock,
  ExternalLink,
  MapPin,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getOrganization } from "@/lib/data/organizations";
import {
  daysRemaining,
  deadlineClasses,
  deadlineHeat,
  formatCompactCurrencyCents,
  formatDate,
  pluralize,
} from "@/lib/format";
import { industryName, provinceName } from "@/lib/constants";
import type { Tender } from "@/lib/types";
import { MatchBadge } from "./match-badge";
import type { MatchScore } from "@/lib/types";
import { cn } from "@/lib/utils";

export function TenderCard({
  tender,
  match,
  compact = false,
}: {
  tender: Tender;
  match?: MatchScore;
  compact?: boolean;
}) {
  const org = getOrganization(tender.organizationId);
  const remaining = daysRemaining(tender.closesAt);
  const heat = deadlineHeat(remaining);

  return (
    <Link
      href={`/app/tenders/${tender.id}`}
      className="card-hover group block rounded-xl border border-border bg-card shadow-soft"
    >
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center gap-2 text-xs text-muted-foreground">
              <Building2 className="h-3.5 w-3.5" />
              <span className="truncate">{org?.name}</span>
              <span className="text-border">·</span>
              <span className="font-mono">{tender.tenderNumber}</span>
            </div>
            <h3
              className={cn(
                "font-semibold leading-snug tracking-tight text-foreground group-hover:text-primary",
                compact ? "line-clamp-2 text-sm" : "line-clamp-2 text-base"
              )}
            >
              {tender.title}
            </h3>
          </div>
          {match && <MatchBadge score={match.score} />}
        </div>

        {!compact && (
          <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
            {tender.description}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <Badge variant="secondary" className="gap-1">
            <MapPin className="h-3 w-3" />
            {provinceName(tender.province)}
          </Badge>
          {tender.industries.slice(0, 2).map((ind) => (
            <Badge key={ind} variant="outline">
              {industryName(ind)}
            </Badge>
          ))}
          {tender.industries.length > 2 && (
            <Badge variant="outline">+{tender.industries.length - 2}</Badge>
          )}
          {tender.valueMinCents && (
            <Badge variant="outline" className="tabular-nums">
              {formatCompactCurrencyCents(tender.valueMinCents)} –{" "}
              {formatCompactCurrencyCents(tender.valueMaxCents)}
            </Badge>
          )}
          {tender.bbbeeMinLevel && (
            <Badge variant="outline">B-BBEE ≤ L{tender.bbbeeMinLevel}</Badge>
          )}
          {tender.cidbGradeRequired && (
            <Badge variant="outline">CIDB {tender.cidbGradeRequired}</Badge>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
          <div
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
              deadlineClasses(heat)
            )}
          >
            <CalendarClock className="h-3.5 w-3.5" />
            Closes {formatDate(tender.closesAt)} · {pluralize(remaining, "day")} left
          </div>
          <div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
            {tender.briefingAt && (
              <span className="flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                Briefing {formatDate(tender.briefingAt)}
              </span>
            )}
            <ExternalLink className="h-3.5 w-3.5 opacity-40 group-hover:opacity-100" />
          </div>
        </div>
      </div>
    </Link>
  );
}
