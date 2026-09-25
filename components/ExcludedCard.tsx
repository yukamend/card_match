import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ExcludedRecommendation } from "@/lib/scoring";

const CATEGORY_LABELS: Record<string, string> = {
  eligibility: "Location",
  us_person: "US persons",
  custody: "Custody",
  features: "Must-have",
  top_up: "Top-up",
  lockup: "Lockup",
  tier: "Tier",
};

export function ExcludedCard({ excluded }: { excluded: ExcludedRecommendation }) {
  return (
    <div className="rounded-2xl border border-line bg-white/60 p-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <p className="font-semibold">{excluded.card.name}</p>
          <div className="mt-3 grid gap-2">
            {excluded.reasons.map((reason) => (
              <div key={`${reason.code ?? reason.category}-${reason.tierId ?? ""}-${reason.reason}`} className="flex flex-wrap items-center gap-2 text-sm text-muted">
                <span className="rounded-full border border-line bg-white px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-ink">{CATEGORY_LABELS[reason.category] ?? reason.category}</span>
                <span>{reason.reason}</span>
              </div>
            ))}
          </div>
        </div>
        <Link className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold" href={`/cards/${excluded.card.slug}`}>
          View details <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
