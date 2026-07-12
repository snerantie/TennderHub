/**
 * Formatting helpers. All money in cents (bigint / number).
 * Locale defaults to en-ZA to match the target market.
 */

export const ZAR = new Intl.NumberFormat("en-ZA", {
  style: "currency",
  currency: "ZAR",
  maximumFractionDigits: 0,
});

export function formatCurrencyCents(cents?: number | null): string {
  if (cents == null) return "—";
  return ZAR.format(cents / 100);
}

export function formatValueRangeCents(
  min?: number | null,
  max?: number | null
): string {
  if (min == null && max == null) return "Undisclosed";
  if (min != null && max != null) {
    if (min === max) return formatCurrencyCents(min);
    return `${formatCurrencyCents(min)} – ${formatCurrencyCents(max)}`;
  }
  return formatCurrencyCents(min ?? max);
}

export function formatCompactCurrencyCents(cents?: number | null): string {
  if (cents == null) return "—";
  const value = cents / 100;
  if (value >= 1_000_000_000)
    return `R${(value / 1_000_000_000).toFixed(1)}bn`;
  if (value >= 1_000_000) return `R${(value / 1_000_000).toFixed(1)}m`;
  if (value >= 1_000) return `R${(value / 1_000).toFixed(0)}k`;
  return `R${value.toFixed(0)}`;
}

const dateFmt = new Intl.DateTimeFormat("en-ZA", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Africa/Johannesburg",
});

const dateTimeFmt = new Intl.DateTimeFormat("en-ZA", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Africa/Johannesburg",
});

export function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  return dateFmt.format(new Date(iso));
}

export function formatDateTime(iso?: string | null): string {
  if (!iso) return "—";
  return dateTimeFmt.format(new Date(iso));
}

export function daysBetween(fromISO: string, toISO: string): number {
  const ms = new Date(toISO).getTime() - new Date(fromISO).getTime();
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}

export function daysRemaining(toISO?: string | null, from = new Date()): number {
  if (!toISO) return 0;
  const ms = new Date(toISO).getTime() - from.getTime();
  return Math.max(0, Math.ceil(ms / (1000 * 60 * 60 * 24)));
}

export type DeadlineHeat = "green" | "orange" | "red" | "gray";

export function deadlineHeat(days: number): DeadlineHeat {
  if (days <= 0) return "gray";
  if (days < 7) return "red";
  if (days <= 14) return "orange";
  return "green";
}

export function deadlineClasses(heat: DeadlineHeat) {
  switch (heat) {
    case "red":
      return "text-destructive bg-destructive/10 ring-destructive/30";
    case "orange":
      return "text-warning bg-warning/10 ring-warning/30";
    case "green":
      return "text-success bg-success/10 ring-success/30";
    default:
      return "text-muted-foreground bg-muted ring-border";
  }
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export function pluralize(n: number, word: string, plural?: string) {
  return `${n} ${n === 1 ? word : plural ?? word + "s"}`;
}
