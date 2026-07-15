import { AlertTriangle } from "lucide-react";

/**
 * Beta banner shown across the authenticated app while tender ingestion,
 * AI Analyzer, and billing are being wired up in the follow-up PRs.
 *
 * Removed when PR 4 lands (real tenders + honest landing copy).
 */
export function BetaBanner() {
  return (
    <div className="border-b border-warning/40 bg-warning/10 px-4 py-2 text-xs text-warning md:px-6">
      <div className="mx-auto flex max-w-7xl items-start gap-2">
        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>
          <strong>Beta.</strong> Auth and profile are live. The tender list is
          still seeded illustrative data — real eTenders / municipal / SOE
          ingestion goes live in the next release. Do not treat any tender
          shown here as a real opportunity.
        </span>
      </div>
    </div>
  );
}
