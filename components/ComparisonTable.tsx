import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { UNKNOWN_VALUE } from "@/lib/cardDisplay";
import { formatNetworkTier, formatRewardCategory, formatTopUpMatch } from "@/lib/cardMatchDisplay";
import { getBestRewardCategory, getTopUpMatch, type ScoredRecommendation } from "@/lib/scoring";
import { UNKNOWN_TIER_DATA } from "@/lib/tierRequirements";
import type { UserProfile } from "@/lib/types";

function formatAmount(value: number | null): string {
  return value === null ? UNKNOWN_VALUE : String(value);
}

function formatRequirementFlag(value: boolean | "unknown"): string {
  if (value === "unknown") return "Unknown";
  return value ? "Yes" : "No";
}

export function ComparisonTable({ recommendations, user }: { recommendations: ScoredRecommendation[]; user: UserProfile }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line/90 bg-white shadow-card">
      <table className="w-full min-w-[1420px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line bg-[#fbfaf7] text-xs font-semibold uppercase tracking-wider text-muted">
            <th className="px-5 py-4">Card</th>
            <th className="px-5 py-4">Recommended tier</th>
            <th className="px-5 py-4">Network tier</th>
            <th className="px-5 py-4">Fit score</th>
            <th className="px-5 py-4">Requirement</th>
            <th className="px-5 py-4">Best reward match</th>
            <th className="px-5 py-4">Top-up match</th>
            <th className="px-5 py-4">Monthly fee</th>
            <th className="px-5 py-4">Lockup</th>
            <th className="px-5 py-4">Subscription</th>
            <th className="px-5 py-4">Apply</th>
          </tr>
        </thead>
        <tbody>
          {recommendations.map(({ card, selectedTier, score, tierRequirements }) => {
            const rewardCategory = getBestRewardCategory(user, selectedTier);
            const topUpMatch = getTopUpMatch(user, card);
            const detailUrl = selectedTier ? `/cards/${card.slug}?tier=${encodeURIComponent(selectedTier.id)}` : `/cards/${card.slug}`;
            return (
              <tr key={`${card.id}-${selectedTier?.id ?? "unknown"}`} className="border-b border-line align-top transition hover:bg-canvas/45 last:border-0">
                <th className="min-w-40 px-5 py-5 font-semibold"><Link href={detailUrl} className="hover:text-moss">{card.name}</Link></th>
                <td className="min-w-40 px-5 py-5 font-medium">{selectedTier?.name ?? UNKNOWN_TIER_DATA}</td>
                <td className="min-w-40 px-5 py-5">{formatNetworkTier(selectedTier)}</td>
                <td className="px-5 py-5 font-semibold">{Math.round(score.total)}%</td>
                <td className="max-w-64 px-5 py-5 leading-5">{tierRequirements.requirementSummary}</td>
                <td className="min-w-48 px-5 py-5 leading-5">{formatRewardCategory(rewardCategory)}</td>
                <td className="min-w-48 px-5 py-5 leading-5">{formatTopUpMatch(topUpMatch)}</td>
                <td className="min-w-32 px-5 py-5">{formatAmount(tierRequirements.monthlyFee)}</td>
                <td className="px-5 py-5">{formatRequirementFlag(tierRequirements.requiresTokenLockup)}</td>
                <td className="px-5 py-5">{formatRequirementFlag(tierRequirements.requiresSubscription)}</td>
                <td className="px-5 py-5">
                  <a href={card.links.referral ?? card.links.website} target="_blank" rel="sponsored noreferrer" className="inline-flex items-center gap-1 font-semibold underline decoration-line underline-offset-4 hover:decoration-ink">
                    Apply <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
