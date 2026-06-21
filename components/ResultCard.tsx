import Link from "next/link";
import { AlertTriangle, ArrowUpRight, Check, ExternalLink } from "lucide-react";
import { CardVisual } from "@/components/CardVisual";
import { SourceDrawer } from "@/components/SourceDrawer";
import { Badge, Card } from "@/components/ui";
import { formatCustody, formatText } from "@/lib/cardDisplay";
import { formatNetworkTier, formatRewardCategory, formatTopUpMatch } from "@/lib/cardMatchDisplay";
import { getBestRewardCategory, getTopUpMatch, type ScoredRecommendation } from "@/lib/scoring";
import { UNKNOWN_TIER_DATA } from "@/lib/tierRequirements";
import type { UserProfile } from "@/lib/types";
import { cn } from "@/lib/cn";
import { CASHBACK_CATEGORY_LABELS, estimateCashbackForMonthlySpend, getMatchingCashbackPrograms, monthlySpendFromBand, selectedCashbackCategories } from "@/lib/cashback";

export function ResultCard({ recommendation, rank, user }: { recommendation: ScoredRecommendation; rank: number; user: UserProfile }) {
  const { card, selectedTier, score, tierReasons, tierWarnings, tierRequirements } = recommendation;
  const applyUrl = card.links.referral ?? card.links.website;
  const rewardCategory = getBestRewardCategory(user, selectedTier);
  const matchingPrograms = getMatchingCashbackPrograms(selectedTier, user);
  const bestProgram = matchingPrograms[0] ?? selectedTier?.cashbackPrograms.find((program) => program.isDefault) ?? selectedTier?.cashbackPrograms[0] ?? null;
  const cashbackEstimate = estimateCashbackForMonthlySpend({ monthlySpend: monthlySpendFromBand(user.monthlySpendBand), spendCurrency: null, programs: bestProgram ? [bestProgram] : [], selectedCategories: selectedCashbackCategories(user) });
  const hasThreshold = bestProgram?.bands.some((band) => band.appliesFromSpend !== null || band.appliesToSpend !== null);
  const hasCap = Boolean(bestProgram?.capNote || bestProgram?.bands.some((band) => band.capAmount !== null));
  const topUpMatch = getTopUpMatch(user, card);
  const detailUrl = selectedTier ? `/cards/${card.slug}?tier=${encodeURIComponent(selectedTier.id)}` : `/cards/${card.slug}`;
  const displayReasons = Array.from(new Set([...tierReasons, ...score.reasons]));
  const displayWarnings = Array.from(new Set([...tierWarnings, ...score.warnings]));
  const featureBadges = [
    card.features.applePay === true ? "Apple Pay" : null,
    card.features.physicalCard === true ? "Physical Card" : null,
    card.basics.custodyModel === "self_custody" ? "Self-Custody" : null,
    selectedTier?.requiresTokenLockup === false ? "No Lockup" : null,
    card.rewards.summary ? "Cashback" : null,
  ].filter((label): label is string => Boolean(label));

  return (
    <Card className={cn("relative overflow-hidden border-line/90 p-5 transition duration-300 hover:border-ink/15 sm:p-7", rank === 1 && "border-moss/35 shadow-lift")}>
      {rank === 1 ? <div className="absolute inset-x-0 top-0 h-0.5 bg-lime-strong" /> : null}
      <div className="grid gap-7 lg:grid-cols-[230px_1fr] lg:items-start">
        <div className="relative">
          <CardVisual card={card} compact />
          <span className="absolute -left-2 -top-2 grid h-10 w-10 place-items-center rounded-full border-4 border-white bg-ink text-sm font-bold text-white">{rank}</span>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-accent text-xl font-semibold text-moss">{rank === 1 ? "best match" : `match no. ${rank}`}</p>
              <h2 className="mt-1 text-2xl font-semibold tracking-[-0.035em]">{card.name}</h2>
              <p className="mt-1 text-sm leading-6 text-muted">{formatText(card.positioning.tagline)}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-semibold text-muted">
                <span>Recommended tier: {selectedTier?.name ?? UNKNOWN_TIER_DATA}</span><span className="text-line">/</span><span>{formatNetworkTier(selectedTier)}</span>
              </div>
            </div>
            <div className={cn("grid h-[82px] min-w-[88px] place-items-center rounded-2xl border px-4 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]", rank === 1 ? "border-ink bg-ink text-white" : "border-line bg-[#faf9f6]") }>
              <div><p className="text-3xl font-semibold leading-none tracking-tight">{Math.round(score.total)}%</p>
              <p className={cn("mt-1.5 text-[10px] font-semibold uppercase tracking-[0.14em]", rank === 1 ? "text-white/55" : "text-muted")}>fit score</p></div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Badge className="border-lime-strong bg-lime/60">Best for: {formatText(card.positioning.bestFor)}</Badge>
            {rewardCategory ? <Badge className="border-moss/20 bg-[#f1f5e9]">Best for: {formatRewardCategory(rewardCategory)}</Badge> : null}
            {topUpMatch ? <Badge>{formatTopUpMatch(topUpMatch)}</Badge> : null}
            <Badge>{formatCustody(card.basics.custodyModel)}</Badge>
            {featureBadges.map((label) => <Badge key={label} className="bg-[#fbfaf7]">{label}</Badge>)}
          </div>

          <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted">
            <span className="rounded-full border border-line bg-canvas px-3 py-1.5">Tier: {selectedTier?.name ?? UNKNOWN_TIER_DATA}</span>
          </div>

          <div className="mt-4 rounded-2xl border border-line bg-white p-4 text-sm">
            <p className="font-semibold">{bestProgram ? `Best reward match: ${CASHBACK_CATEGORY_LABELS[bestProgram.category]}` : "Cashback needs verification"}</p>
            <p className="mt-1 text-muted">{cashbackEstimate.effectiveCashbackPercent === null ? "Cashback needs verification" : `Estimated effective cashback: ${cashbackEstimate.effectiveCashbackPercent.toFixed(2).replace(/\.00$/, "")}% at your spend`}</p>
            {hasThreshold ? <p className="mt-1 text-muted">Cashback drops after monthly spend threshold</p> : null}
            {hasCap ? <p className="mt-1 text-muted">{bestProgram?.capNote ?? "A reward cap applies"}</p> : bestProgram?.needsVerification ? <p className="mt-1 text-muted">Reward cap needs verification</p> : null}
          </div>

          <div className="mt-5 rounded-2xl border border-moss/15 bg-[#f5f7ef] p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-moss">Tier requirement</p>
            <p className="mt-2 text-sm font-medium leading-6">{tierRequirements.requirementSummary}</p>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-line/70 bg-[#fcfbf8] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Why this tier</p>
              <div className="mt-3 grid gap-2">
                {(displayReasons.length ? displayReasons : [formatText(card.positioning.bestFor)]).slice(0, 4).map((reason) => (
                  <span key={reason} className="flex items-start gap-2 text-sm font-medium leading-5">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-lime"><Check className="h-3 w-3" strokeWidth={3} /></span>
                    {reason}
                  </span>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-line/70 bg-canvas/55 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Check before applying</p>
              <div className="mt-3 grid gap-2">
                {(displayWarnings.length ? displayWarnings : ["Verify current provider terms before applying."]).slice(0, 4).map((warning) => (
                  <span key={warning} className="flex items-start gap-2 text-sm leading-5 text-muted">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#9a671c]" /> {warning}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a href={applyUrl} target="_blank" rel="sponsored noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-moss">
              Apply <ArrowUpRight className="h-4 w-4" />
            </a>
            <a href={card.links.website} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line bg-white px-5 py-2.5 text-sm font-semibold transition hover:-translate-y-px hover:border-ink/30">
              Official site <ExternalLink className="h-4 w-4" />
            </a>
            <Link href={detailUrl} className="text-sm font-semibold text-muted hover:text-ink">View tier details</Link>
          </div>
          <p className="mt-3 text-xs leading-5 text-muted">
            {card.links.referral ? "Referral disclosure: we may earn compensation if you apply through this link." : "Referral disclosure: no referral link is currently used for this card."}
          </p>
        </div>
      </div>

      <div className="mt-6 border-t border-line pt-5">
        <SourceDrawer card={card} id={`sources-${card.slug}`} />
      </div>
    </Card>
  );
}
