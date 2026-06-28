import {
  CASHBACK_CATEGORY_LABELS,
  estimateCashbackForMonthlySpend,
  monthlySpendRangeFromBand,
  selectedCashbackCategories,
} from "@/lib/cashback";
import type { ScoredRecommendation } from "@/lib/scoring";
import type { CashbackCategory, CashbackProgram, TierBenefit, UserProfile } from "@/lib/types";

export type ValueComponentKind = "cashback" | "benefit";

export interface ValueComponent {
  kind: ValueComponentKind;
  label: string;
  valueRangeText: string;
  minMonthlyValue: number;
  maxMonthlyValue: number;
}

export interface MonthlyValueEstimate {
  status: "ready" | "unavailable";
  primaryText: string;
  subtext: string;
  minMonthlyValue: number | null;
  maxMonthlyValue: number | null;
  effectivePercent: number | null;
  components: ValueComponent[];
  assumptions: string[];
  warnings: string[];
}

function money(value: number): string {
  const rounded = Math.round(value);
  return `$${rounded.toLocaleString("en-US")}`;
}

function rangeText(min: number, max: number): string {
  if (min <= 0 && max > 0) return `Up to ${money(max)}/mo`;
  if (Math.round(min) === Math.round(max)) return `${money(max)}/mo`;
  return `${money(min)}-${money(max)}/mo`;
}

function categorySpendCeiling(monthlySpendMax: number | null): number {
  return Math.max(0, (monthlySpendMax ?? 10000) * 0.25);
}

function isEstimateReadyProgram(program: CashbackProgram): boolean {
  return Boolean(
    program.sourceUrl
    && program.valueBasis !== "unknown"
    && program.bands.some((band) => band.cashbackPercent !== null),
  );
}

function bestCashbackValue(programs: CashbackProgram[], monthlySpend: number, selectedCategories: CashbackCategory[]) {
  return estimateCashbackForMonthlySpend({
    monthlySpend,
    spendCurrency: "USD",
    programs,
    selectedCategories,
  });
}

function buildCashbackComponents(
  programs: CashbackProgram[],
  user: UserProfile,
): { components: ValueComponent[]; effectivePercent: number | null; assumptions: string[]; warnings: string[] } {
  const spendRange = monthlySpendRangeFromBand(user.monthlySpendBand);
  const assumptions: string[] = [];
  const warnings: string[] = [];
  if (!spendRange) return { components: [], effectivePercent: null, assumptions, warnings: ["Monthly spend is unavailable."] };

  const readyPrograms = programs.filter(isEstimateReadyProgram);
  if (!readyPrograms.length) return { components: [], effectivePercent: null, assumptions, warnings: ["Rewards need verification."] };
  if (readyPrograms.some((program) => program.valueBasis === "token_market_value" || program.valueBasis === "points_estimated")) {
    warnings.push("Reward value depends on token or points conversion.");
  }

  const selectedCategories = selectedCashbackCategories(user);
  const defaultPrograms = readyPrograms.filter((program) => program.category === "general" && program.isDefault);
  const cashbackPrograms = defaultPrograms.length ? defaultPrograms : readyPrograms.filter((program) => program.category === "general");
  const components: ValueComponent[] = [];
  let effectivePercent: number | null = null;

  if (cashbackPrograms.length) {
    const low = bestCashbackValue(cashbackPrograms, spendRange.min, []);
    const high = bestCashbackValue(cashbackPrograms, spendRange.max ?? spendRange.min, []);
    warnings.push(...low.warnings, ...high.warnings);
    const lowValue = spendRange.min === 0 ? 0 : low.estimatedRewardValue;
    if (lowValue !== null && high.estimatedRewardValue !== null) {
      components.push({
        kind: "cashback",
        label: "Cashback",
        minMonthlyValue: lowValue,
        maxMonthlyValue: high.estimatedRewardValue,
        valueRangeText: rangeText(lowValue, high.estimatedRewardValue),
      });
      effectivePercent = high.effectiveCashbackPercent;
      assumptions.push(`General cashback uses ${spendRange.label}.`);
    }
  }

  const specificCategories = selectedCategories.filter((category) => category !== "general");
  for (const category of specificCategories) {
    const matching = readyPrograms.filter((program) => program.category === category);
    if (!matching.length) continue;
    const ceiling = categorySpendCeiling(spendRange.max);
    const high = bestCashbackValue(matching, ceiling, [category]);
    warnings.push(...high.warnings);
    if (high.estimatedRewardValue === null) continue;
    components.push({
      kind: "cashback",
      label: CASHBACK_CATEGORY_LABELS[category].replace(" cashback", ""),
      minMonthlyValue: 0,
      maxMonthlyValue: high.estimatedRewardValue,
      valueRangeText: rangeText(0, high.estimatedRewardValue),
    });
  }
  if (specificCategories.length) {
    assumptions.push("Category boosts use up to 25% of your monthly spend because category-level spend is not collected.");
  }

  return {
    components,
    effectivePercent,
    assumptions,
    warnings: [...new Set(warnings)],
  };
}

function monthlyBenefitValue(benefit: TierBenefit): number | null {
  if (
    benefit.amount === null
    || benefit.valueBasis !== "cash_equivalent"
    || benefit.needsVerification
    || !benefit.sourceUrl
  ) {
    return null;
  }
  if (benefit.period === "monthly") return benefit.amount;
  if (benefit.period === "annual") return benefit.amount / 12;
  return null;
}

function benefitMatchesUser(benefit: TierBenefit, user: UserProfile): boolean {
  if (benefit.category === "ai_tools") return user.benefitPreferences.includes("ai_tools");
  if (benefit.category === "travel_credit") {
    return user.useCases.includes("travel") || user.rewardPreferences.includes("airlines_travel");
  }
  if (benefit.category === "subscription_credit") return user.rewardPreferences.includes("subscriptions");
  return false;
}

function buildBenefitComponents(benefits: TierBenefit[], user: UserProfile): ValueComponent[] {
  return benefits.flatMap((benefit) => {
    if (!benefitMatchesUser(benefit, user)) return [];
    const value = monthlyBenefitValue(benefit);
    if (value === null) return [];
    const min = benefit.category === "travel_credit" ? value : 0;
    return [{
      kind: "benefit" as const,
      label: benefit.category === "ai_tools"
        ? "AI tools"
        : benefit.category === "travel_credit"
          ? "Travel credit"
          : "Subscription credit",
      minMonthlyValue: min,
      maxMonthlyValue: value,
      valueRangeText: rangeText(min, value),
    }];
  });
}

export function estimateMonthlyCardValue(
  recommendation: ScoredRecommendation,
  user: UserProfile,
): MonthlyValueEstimate {
  const tier = recommendation.selectedTier;
  const { components: cashbackComponents, effectivePercent, assumptions, warnings } = buildCashbackComponents(
    tier?.cashbackPrograms ?? [],
    user,
  );
  const benefitComponents = buildBenefitComponents(tier?.benefits ?? [], user);
  const components = [...cashbackComponents, ...benefitComponents];

  if (!components.length) {
    return {
      status: "unavailable",
      primaryText: "Rewards need verification",
      subtext: "No estimate-ready reward or benefit data",
      minMonthlyValue: null,
      maxMonthlyValue: null,
      effectivePercent: null,
      components: [],
      assumptions,
      warnings: [...new Set(warnings)],
    };
  }

  const min = components.reduce((sum, component) => sum + component.minMonthlyValue, 0);
  const max = components.reduce((sum, component) => sum + component.maxMonthlyValue, 0);
  const labels = components.map((component) => component.kind === "cashback" ? "cashback" : component.label.toLowerCase());

  return {
    status: "ready",
    primaryText: rangeText(min, max),
    subtext: [...new Set(labels)].join(" + "),
    minMonthlyValue: min,
    maxMonthlyValue: max,
    effectivePercent,
    components,
    assumptions: [...new Set(assumptions)],
    warnings: [...new Set(warnings)],
  };
}
