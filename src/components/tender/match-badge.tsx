import { cn } from "@/lib/utils";

export function MatchBadge({
  score,
  size = "md",
}: {
  score: number;
  size?: "sm" | "md" | "lg";
}) {
  const tone =
    score >= 80
      ? "from-secondary to-primary text-secondary-foreground"
      : score >= 60
      ? "from-primary/70 to-secondary/70 text-secondary-foreground"
      : score >= 40
      ? "from-muted-foreground/40 to-muted-foreground/20 text-foreground"
      : "from-muted to-muted text-muted-foreground";

  const dim =
    size === "lg" ? "h-14 w-14 text-base" : size === "sm" ? "h-9 w-9 text-[10px]" : "h-11 w-11 text-xs";

  return (
    <div
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-gradient-to-br shadow-soft",
        tone,
        dim
      )}
      title={`Match score ${score} / 100`}
    >
      <div className="text-center font-semibold leading-none tabular-nums">
        <div className="text-[1.05em]">{score}</div>
        <div className="mt-0.5 text-[0.55em] font-medium opacity-90">MATCH</div>
      </div>
    </div>
  );
}
