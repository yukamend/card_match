import type {
  CardTier, CashbackCategory, CashbackProgram, CryptoCard, MonthlySpendBand,
  RewardPreference, UserProfile,
} from "@/lib/types";

const PREFERENCE_CATEGORIES: Record<Exclude<RewardPreference, "no_rewards_needed">, CashbackCategory[]> = {
  general_cashback: ["general"],
  ai_software: ["ai_software"],
  airlines_travel: ["travel", "airlines", "hotels"],
  dining: ["dining"], groceries: ["groceries"], subscriptions: ["subscriptions"],
  online_shopping: ["online_shopping"], atm: ["atm"], other: ["other"],
};

export const CASHBACK_CATEGORY_LABELS: Record<CashbackCategory, string> = {
  general: "General cashback", travel: "Travel cashback", airlines: "Airline cashback",
  hotels: "Hotel cashback", ai_software: "AI/software cashback", subscriptions: "Subscription cashback",
  dining: "Dining cashback", groceries: "Grocery cashback", online_shopping: "Online shopping cashback",
  atm: "ATM cashback", other: "Other cashback",
};

export function selectedCashbackCategories(user: UserProfile): CashbackCategory[] {
  return [...new Set(user.rewardPreferences.flatMap((preference) =>
    preference === "no_rewards_needed" ? [] : PREFERENCE_CATEGORIES[preference],
  ))];
}

export function getMatchingCashbackPrograms(tier: CardTier | null, user: UserProfile): CashbackProgram[] {
  if (!tier || user.rewardPreferences.includes("no_rewards_needed")) return [];
  const selected = selectedCashbackCategories(user);
  if (selected.length) return tier.cashbackPrograms.filter((program) => selected.includes(program.category));
  const defaults = tier.cashbackPrograms.filter((program) => program.isDefault && program.category === "general");
  return defaults.length ? defaults : tier.cashbackPrograms.filter((program) => program.isDefault);
}

export function monthlySpendFromBand(band?: MonthlySpendBand): number | null {
  return band ? ({ under_500: 250, "500_1000": 750, "1000_3000": 2000, "3000_10000": 6500, "10000_plus": 10000 } as const)[band] : null;
}

export function monthlySpendRangeFromBand(band?: MonthlySpendBand): { min: number; max: number | null; label: string } | null {
  if (!band) return null;
  return ({
    under_500: { min: 0, max: 500, label: "under $500 monthly spend" },
    "500_1000": { min: 500, max: 1000, label: "$500-$1,000 monthly spend" },
    "1000_3000": { min: 1000, max: 3000, label: "$1,000-$3,000 monthly spend" },
    "3000_10000": { min: 3000, max: 10000, label: "$3,000-$10,000 monthly spend" },
    "10000_plus": { min: 10000, max: null, label: "$10,000+ monthly spend" },
  } as const)[band];
}

function isCashEquivalent(program: CashbackProgram): boolean {
  if (program.valueBasis === "cash_equivalent") return true;
  if (program.valueBasis === "token_market_value" || program.valueBasis === "points_estimated") return true;
  return program.valueBasis === "unknown" && (program.rewardAsset === "fiat" || program.rewardAsset === "stablecoin");
}

function monthlyCapAmount(capAmount: number | null, capPeriod: string): number | null {
  if (capAmount === null) return null;
  if (capPeriod === "annual") return capAmount / 12;
  if (capPeriod === "monthly" || capPeriod === "transaction" || capPeriod === "unknown") return capAmount;
  return null;
}

export function estimateCashbackForMonthlySpend(params: {
  monthlySpend: number | null;
  spendCurrency: string | null;
  programs: CashbackProgram[];
  selectedCategories: CashbackCategory[];
}): { estimatedRewardValue: number | null; effectiveCashbackPercent: number | null; assumptions: string[]; warnings: string[] } {
  const { monthlySpend, spendCurrency, programs, selectedCategories } = params;
  const assumptions: string[] = [];
  const warnings: string[] = [];
  if (monthlySpend === null || monthlySpend < 0) return { estimatedRewardValue: null, effectiveCashbackPercent: null, assumptions, warnings: ["Monthly spend is unavailable."] };
  const relevant = programs.filter((program) => !selectedCategories.length || selectedCategories.includes(program.category));
  if (!relevant.length) return { estimatedRewardValue: null, effectiveCashbackPercent: null, assumptions, warnings: ["No matching cashback program is available."] };

  const estimates = relevant.flatMap((program) => {
    if (!isCashEquivalent(program)) { warnings.push(`${program.name} reward value is not cash-equivalent.`); return []; }
    if (!program.bands.length) { warnings.push(`${program.name} has no cashback bands.`); return []; }
    const bands = [...program.bands].sort((a, b) => (a.appliesFromSpend ?? 0) - (b.appliesFromSpend ?? 0));
    if (program.calculationMode === "whole_spend_tier") {
      const eligibleBands = bands.filter((band) => {
        if (band.cashbackPercent === null) { warnings.push(`${program.name} has an unverified cashback rate.`); return false; }
        if (band.needsVerification) { warnings.push(`${program.name} has reward tiers that need verification.`); return false; }
        if (band.period !== "monthly" && band.period !== "transaction" && band.period !== "unknown") {
          warnings.push(`${program.name} uses a ${band.period} period that cannot be normalized safely.`); return false;
        }
        if (band.spendCurrency && spendCurrency && band.spendCurrency !== spendCurrency) {
          warnings.push(`${program.name} spend currency differs from the selected currency.`); return false;
        }
        const from = band.appliesFromSpend ?? 0;
        const to = band.appliesToSpend ?? Number.POSITIVE_INFINITY;
        return monthlySpend >= from && monthlySpend <= to;
      });
      const band = eligibleBands[eligibleBands.length - 1];
      if (!band || band.cashbackPercent === null) return [];
      let value = monthlySpend * band.cashbackPercent / 100;
      const cap = monthlyCapAmount(band.capAmount, band.capPeriod);
      if (cap !== null) value = Math.min(value, cap);
      if (program.needsVerification) warnings.push("Cashback details need verification.");
      return [{ program, value, effective: monthlySpend === 0 ? 0 : value / monthlySpend * 100 }];
    }
    let value = 0;
    let covered = 0;
    for (const band of bands) {
      if (band.cashbackPercent === null) { warnings.push(`${program.name} has an unverified cashback rate.`); continue; }
      if (band.needsVerification) warnings.push(`${program.name} has cashback bands that need verification.`);
      if (band.period !== "monthly" && band.period !== "transaction" && band.period !== "unknown") {
        warnings.push(`${program.name} uses a ${band.period} period that cannot be normalized safely.`); continue;
      }
      if (band.spendCurrency && spendCurrency && band.spendCurrency !== spendCurrency) {
        warnings.push(`${program.name} spend currency differs from the selected currency.`); continue;
      }
      const from = band.appliesFromSpend ?? 0;
      const to = band.appliesToSpend ?? monthlySpend;
      const eligible = Math.max(0, Math.min(monthlySpend, to) - Math.min(monthlySpend, from));
      let bandValue = eligible * band.cashbackPercent / 100;
      const cap = monthlyCapAmount(band.capAmount, band.capPeriod);
      if (cap !== null) bandValue = Math.min(bandValue, cap);
      value += bandValue;
      covered += eligible;
    }
    if (!covered) return [];
    if (covered < monthlySpend) warnings.push(`${program.name} does not define a rate for all selected spend.`);
    if (program.needsVerification || program.bands.some((band) => band.needsVerification)) warnings.push("Cashback details need verification.");
    return [{ program, value, effective: monthlySpend === 0 ? 0 : value / monthlySpend * 100 }];
  });
  if (!estimates.length) return { estimatedRewardValue: null, effectiveCashbackPercent: null, assumptions, warnings: [...new Set(warnings)] };
  const best = estimates.sort((a, b) => b.value - a.value)[0];
  if (relevant.length > 1) assumptions.push(`Used the strongest relevant category program: ${best.program.name}.`);
  return { estimatedRewardValue: best.value, effectiveCashbackPercent: best.effective, assumptions, warnings: [...new Set(warnings)] };
}

export function getBestCashbackProgram(card: CryptoCard, category?: CashbackCategory): CashbackProgram | null {
  const programs = card.tiers.flatMap((tier) => tier.cashbackPrograms).filter((program) => !category || program.category === category);
  return programs.sort((a, b) => headline(b) - headline(a))[0] ?? null;
}

const headline = (program: CashbackProgram) => Math.max(-1, ...program.bands.map((band) => band.cashbackPercent ?? -1));
export function getHighestHeadlineCashback(card: CryptoCard): number | null {
  const value = Math.max(-1, ...card.tiers.flatMap((tier) => tier.cashbackPrograms).map(headline));
  return value < 0 ? null : value;
}
export function hasCashbackCategory(card: CryptoCard, category: CashbackCategory): boolean {
  return card.tiers.some((tier) => tier.cashbackPrograms.some((program) => program.category === category));
}
export function getEstimatedCashbackForCard(card: CryptoCard, monthlySpend: number | null = null) {
  return estimateCashbackForMonthlySpend({ monthlySpend, spendCurrency: null, programs: card.tiers.flatMap((tier) => tier.cashbackPrograms), selectedCategories: [] });
}
