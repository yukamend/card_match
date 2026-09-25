import {
  CASHBACK_CATEGORY_LABELS,
  estimateCashbackForMonthlySpend,
  getMatchingCashbackPrograms,
  monthlySpendFromBand,
  selectedCashbackCategories,
} from "@/lib/cashback";
import { topUpLabels } from "@/lib/cardMatchDisplay";
import { canonicalChain, effectiveCustodyLevel } from "@/lib/profileMappings";
import type { ExcludedRecommendation, RecommendationResult, ScoredRecommendation } from "@/lib/scoring";
import type { UserProfile } from "@/lib/types";
import { estimateMonthlyCardValue, type MonthlyValueEstimate } from "@/lib/valueEstimation";

/**
 * View model for a recommended card. This is the single place where raw scoring
 * output (engine-voice `reasons`/`warnings`) and card/tier data are translated
 * into the user-facing copy the results UI shows. Scoring stays untouched; this
 * layer is pure and unit-testable.
 */
export interface ResultPresentation {
  /** Personalized "why this fits you" statements, strongest first. */
  fitReasons: string[];
  /** Short chips (max 3) naming the strongest match drivers. */
  highlightBadges: string[];
  /** Specific, real tradeoffs worth surfacing before applying. */
  cautions: string[];
  /** Count of generic "needs verification" notes, aggregated into one line. */
  verifyCount: number;
  /**
   * Eligibility requirements that couldn't be confirmed either way (location, US
   * persons, must-haves, tier conditions). Null when eligibility is confirmed.
   */
  eligibilityChecks: string[] | null;
  cashback: {
    label: string | null;
    estimateText: string;
    effectivePercent: number | null;
    hasThreshold: boolean;
    capText: string | null;
  };
  monthlyValue: MonthlyValueEstimate;
  applyUrl: string;
  detailUrl: string;
  hasReferral: boolean;
}

function includesIgnoreCase(values: string[], target: string | undefined): boolean {
  return Boolean(target) && values.some((value) => value.toLowerCase() === target!.toLowerCase());
}

export function formatPercent(value: number): string {
  return `${value.toFixed(2).replace(/\.00$/, "").replace(/(\.\d)0$/, "$1")}%`;
}

function lowerFirst(value: string): string {
  return value ? value.charAt(0).toLowerCase() + value.slice(1) : value;
}

/** Personalized statements, each gated on the user wanting it AND the card delivering it. */
export function buildFitReasons(recommendation: ScoredRecommendation, user: UserProfile): string[] {
  const { card, selectedTier: tier } = recommendation;
  const priorities = new Set(user.priorities);
  const reasons: string[] = [];

  if (priorities.has("lowest_fees") && tier?.monthlyFee === 0) {
    reasons.push(
      tier.issuanceFee === 0
        ? "You wanted the lowest fees — no monthly or issuance fee"
        : "You wanted the lowest fees — no monthly fee",
    );
  }

  if (user.topUpMethods.includes("stablecoins") && card.topUp.methods.includes("stablecoins")) {
    const matched = user.assets.filter((asset) => includesIgnoreCase(card.topUp.supportedStablecoins, asset));
    reasons.push(
      matched.length
        ? `You top up with stablecoins — ${matched.slice(0, 3).join(", ")} supported`
        : "You top up with stablecoins — supported directly",
    );
  }

  const otherTopUp = user.topUpMethods.find(
    (method) => method !== "stablecoins" && card.topUp.methods.includes(method),
  );
  if (otherTopUp) reasons.push(`You fund with ${topUpLabels[otherTopUp].toLowerCase()} — supported`);

  if ((user.lockupTolerance === "no" || priorities.has("no_lockup")) && tier?.requiresTokenLockup === false) {
    reasons.push("You ruled out lockups — no token lock required");
  }

  const programs = getMatchingCashbackPrograms(tier, user);
  if (programs.length) {
    const category = CASHBACK_CATEGORY_LABELS[programs[0].category];
    const estimate = estimateCashbackForMonthlySpend({
      monthlySpend: monthlySpendFromBand(user.monthlySpendBand),
      spendCurrency: null,
      programs: [programs[0]],
      selectedCategories: selectedCashbackCategories(user),
    });
    reasons.push(
      estimate.effectiveCashbackPercent !== null
        ? `You want ${lowerFirst(category)} — about ${formatPercent(estimate.effectiveCashbackPercent)} at your spend`
        : `You want ${lowerFirst(category)} — matched on this tier`,
    );
  }

  const custodyLevel = effectiveCustodyLevel(user);
  if (custodyLevel !== undefined && custodyLevel > 0 && card.basics.custodyModel === "self_custody") {
    reasons.push("You prefer self-custody — you keep control of your funds");
  }

  const assetMatches = user.assets.filter((asset) => includesIgnoreCase(card.compatibility.supportedAssets, asset));
  if (assetMatches.length) reasons.push(`You hold ${assetMatches.slice(0, 2).join(" and ")} — supported`);

  const chainMatches = user.chains.filter((chain) =>
    card.compatibility.supportedChains.some((supported) => canonicalChain(supported) === canonicalChain(chain)),
  );
  if (chainMatches.length) reasons.push(`You use ${chainMatches.slice(0, 2).join(" and ")} — supported`);

  if (
    (user.preferredTier === "premium" || user.preferredTier === "highest_available") &&
    (tier?.level === "premium" || tier?.level === "elite")
  ) {
    const network = tier?.networkTier && tier.networkTier !== "Unknown" ? ` (${tier.networkTier})` : "";
    reasons.push(`You wanted a top tier — premium tier matched${network}`);
  }

  if (user.requiredFeatures.includes("physical_card") && card.features.physicalCard === true) {
    reasons.push("You need a physical card — included");
  }
  if (user.requiredFeatures.includes("apple_pay") && (card.features.applePay === true || card.features.googlePay === true)) {
    const wallets = [card.features.applePay === true ? "Apple Pay" : null, card.features.googlePay === true ? "Google Pay" : null].filter(Boolean);
    reasons.push(`You need Apple Pay or Google Pay — ${wallets.join(" and ")} supported`);
  }

  const unique = Array.from(new Set(reasons));
  if (!unique.length) {
    unique.push(
      card.positioning.bestFor
        ? `A strong fit for ${lowerFirst(card.positioning.bestFor)}`
        : "Ranked among your top matches overall",
    );
  }
  return unique;
}

export function buildHighlightBadges(recommendation: ScoredRecommendation, user: UserProfile): string[] {
  const { card, selectedTier: tier } = recommendation;
  const badges: string[] = [];
  if (tier?.monthlyFee === 0) badges.push("No monthly fee");
  if (tier?.requiresTokenLockup === false) badges.push("No lockup");
  if (user.topUpMethods.includes("stablecoins") && card.topUp.methods.includes("stablecoins")) {
    badges.push("Stablecoin top-up");
  }
  const programs = getMatchingCashbackPrograms(tier, user);
  if (programs.length) badges.push(CASHBACK_CATEGORY_LABELS[programs[0].category]);
  if (card.basics.custodyModel === "self_custody") badges.push("Self-custody");
  return Array.from(new Set(badges)).slice(0, 3);
}

/**
 * Split engine warnings into specific, actionable cautions vs. generic
 * "needs verification" noise (aggregated into a single count). Profile-gap
 * warnings (e.g. "no assets were selected") are about the user's own input,
 * not this card, so they are dropped here.
 */
export function partitionWarnings(warnings: string[]): { cautions: string[]; verifyCount: number } {
  const cautions: string[] = [];
  let verifyCount = 0;
  for (const warning of warnings) {
    const lower = warning.toLowerCase();
    if (/was provided|were selected/.test(lower)) continue;
    if (/verif|may vary|cannot be normalized|unverified|no cashback bands|does not define a rate/.test(lower)) {
      verifyCount += 1;
      continue;
    }
    cautions.push(warning);
  }
  return { cautions: Array.from(new Set(cautions)), verifyCount };
}

function buildCashback(recommendation: ScoredRecommendation, user: UserProfile): ResultPresentation["cashback"] {
  const { selectedTier: tier } = recommendation;
  const matching = getMatchingCashbackPrograms(tier, user);
  const bestProgram =
    matching[0] ??
    tier?.cashbackPrograms.find((program) => program.isDefault) ??
    tier?.cashbackPrograms[0] ??
    null;
  const estimate = estimateCashbackForMonthlySpend({
    monthlySpend: monthlySpendFromBand(user.monthlySpendBand),
    spendCurrency: null,
    programs: bestProgram ? [bestProgram] : [],
    selectedCategories: selectedCashbackCategories(user),
  });
  const hasCap = Boolean(bestProgram?.capNote || bestProgram?.bands.some((band) => band.capAmount !== null));
  return {
    label: bestProgram ? `Best reward match: ${CASHBACK_CATEGORY_LABELS[bestProgram.category]}` : null,
    estimateText:
      estimate.effectiveCashbackPercent === null
        ? "Cashback needs verification"
        : `Estimated effective cashback: ${formatPercent(estimate.effectiveCashbackPercent)} at your spend`,
    effectivePercent: estimate.effectiveCashbackPercent,
    hasThreshold: Boolean(
      bestProgram?.bands.some((band) => band.appliesFromSpend !== null || band.appliesToSpend !== null),
    ),
    capText: hasCap
      ? bestProgram?.capNote ?? "A reward cap applies"
      : bestProgram?.needsVerification
        ? "Reward cap needs verification"
        : null,
  };
}

export interface CardAward {
  cardId: string;
  label: string;
}

/**
 * Picks the category wins worth showing — only the ones that match what the user
 * said they care about — and attaches each to the card that won it (max 3).
 * Replaces the old undifferentiated 9-cell "category winners" grid.
 */
export function selectAwards(result: RecommendationResult, user: UserProfile): CardAward[] {
  const winners = result.categoryWinners;
  const candidates: { winner: ScoredRecommendation | null; label: string; relevant: boolean }[] = [
    {
      winner: winners.lowestFee,
      label: "Lowest fees",
      relevant: user.priorities.includes("lowest_fees") || user.tierTolerance === "free_only",
    },
    {
      winner: winners.bestStablecoinTopUp,
      label: "Best stablecoin top-up",
      relevant: user.topUpMethods.includes("stablecoins"),
    },
    {
      winner: winners.bestBankTransferTopUp,
      label: "Best bank top-up",
      relevant: user.topUpMethods.includes("bank_transfer") || user.topUpMethods.includes("fiat_balance"),
    },
    {
      winner: winners.bestAiSoftwareCashback,
      label: "Best AI/software cashback",
      relevant: user.rewardPreferences.includes("ai_software"),
    },
    {
      winner: winners.bestAirlineTravelCashback,
      label: "Best travel cashback",
      relevant: user.rewardPreferences.includes("airlines_travel") || user.priorities.includes("travel_friendly"),
    },
    {
      winner: winners.bestRewards,
      label: "Best rewards",
      relevant:
        user.priorities.includes("highest_cashback") ||
        user.rewardPreferences.some((preference) => preference !== "no_rewards_needed"),
    },
    {
      winner: winners.bestFreeTier,
      label: "Best free tier",
      relevant: user.tierTolerance === "free_only" || user.preferredTier === "entry",
    },
    {
      winner: winners.bestPremiumTier,
      label: "Best premium tier",
      relevant: user.preferredTier === "premium" || user.preferredTier === "highest_available",
    },
  ];

  const awards: CardAward[] = [];
  const usedLabels = new Set<string>();
  for (const candidate of candidates) {
    if (awards.length >= 3) break;
    if (!candidate.relevant || !candidate.winner || usedLabels.has(candidate.label)) continue;
    awards.push({ cardId: candidate.winner.card.id, label: candidate.label });
    usedLabels.add(candidate.label);
  }
  return awards;
}

const EXCLUSION_SUMMARY_LABELS: Record<string, string> = {
  eligibility: "unavailable in your region",
  us_person: "not open to US persons",
  custody: "custody mismatch",
  features: "missing a must-have",
  top_up: "top-up mismatch",
  lockup: "lockup required",
  tier: "tier mismatch",
};

/** One-line summary of why cards were filtered out, grouped by primary reason. */
export function summarizeExclusions(excluded: ExcludedRecommendation[]): string {
  const counts = new Map<string, number>();
  for (const card of excluded) {
    const category = card.reasons[0]?.category ?? "other";
    counts.set(category, (counts.get(category) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([category, count]) => `${count} ${EXCLUSION_SUMMARY_LABELS[category] ?? "excluded"}`)
    .join(" · ");
}

export function buildResultPresentation(
  recommendation: ScoredRecommendation,
  user: UserProfile,
): ResultPresentation {
  const { card, selectedTier, score, tierReasons, tierWarnings } = recommendation;
  const { cautions, verifyCount } = partitionWarnings(Array.from(new Set([...tierWarnings, ...score.warnings])));
  const eligibilityChecks = recommendation.eligibility.status === "needs_verification"
    ? Array.from(new Set(recommendation.eligibility.warnings.map(({ message }) => message)))
    : null;
  // tierReasons/score.reasons stay available for debugging, but the UI uses the
  // personalized fitReasons below.
  void tierReasons;
  return {
    fitReasons: buildFitReasons(recommendation, user),
    highlightBadges: buildHighlightBadges(recommendation, user),
    cautions,
    verifyCount,
    eligibilityChecks,
    cashback: buildCashback(recommendation, user),
    monthlyValue: estimateMonthlyCardValue(recommendation, user),
    applyUrl: card.links.referral ?? card.links.website,
    detailUrl: selectedTier
      ? `/cards/${card.slug}?tier=${encodeURIComponent(selectedTier.id)}`
      : `/cards/${card.slug}`,
    hasReferral: Boolean(card.links.referral),
  };
}
