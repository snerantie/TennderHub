import { cn } from "@/lib/utils";

export function Logo({
  className,
  showWordmark = true,
}: {
  className?: string;
  showWordmark?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 font-display font-semibold tracking-tight",
        className
      )}
    >
      <span
        aria-hidden
        className="grid h-8 w-8 place-items-center rounded-lg bg-brand-gradient shadow-soft"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4 text-white"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 12l4 4 8-10" />
          <path d="M13 20l3-3" />
          <circle cx="19" cy="17" r="2" />
        </svg>
      </span>
      {showWordmark && (
        <span className="text-lg leading-none">
          Tender<span className="text-secondary">Hub</span>
        </span>
      )}
    </span>
  );
}
