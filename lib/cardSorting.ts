import { cardNeedsVerification, getDataCompletenessScore, getHighestCashback, getLastVerifiedSummary, getLowestMonthlyFee, hasMetalCard } from "@/lib/cardFilters";
import type { CryptoCard } from "@/lib/types";
import { getBestCashbackProgram, getEstimatedCashbackForCard } from "@/lib/cashback";

export type CardSort = "recommended" | "name" | "cashback" | "estimated_cashback" | "travel_cashback" | "ai_cashback" | "fee" | "verified" | "complete" | "self_custody" | "metal";

const byName = (a: CryptoCard, b: CryptoCard) => a.name.localeCompare(b.name);

export function sortCards(cards: CryptoCard[], sort: CardSort): CryptoCard[] {
  return [...cards].sort((a, b) => {
    if (sort === "name") return byName(a, b);
    if (sort === "cashback") return (getHighestCashback(b) ?? -1) - (getHighestCashback(a) ?? -1) || byName(a, b);
    if (sort === "estimated_cashback") return (getEstimatedCashbackForCard(b, 2000).effectiveCashbackPercent ?? -1) - (getEstimatedCashbackForCard(a, 2000).effectiveCashbackPercent ?? -1) || byName(a, b);
    if (sort === "travel_cashback") return Math.max(...["travel", "airlines", "hotels"].map((category) => getBestCashbackProgram(b, category as "travel")?.bands.reduce((max, band) => Math.max(max, band.cashbackPercent ?? -1), -1) ?? -1)) - Math.max(...["travel", "airlines", "hotels"].map((category) => getBestCashbackProgram(a, category as "travel")?.bands.reduce((max, band) => Math.max(max, band.cashbackPercent ?? -1), -1) ?? -1)) || byName(a, b);
    if (sort === "ai_cashback") return (getBestCashbackProgram(b, "ai_software")?.bands.reduce((max, band) => Math.max(max, band.cashbackPercent ?? -1), -1) ?? -1) - (getBestCashbackProgram(a, "ai_software")?.bands.reduce((max, band) => Math.max(max, band.cashbackPercent ?? -1), -1) ?? -1) || byName(a, b);
    if (sort === "fee") return (getLowestMonthlyFee(a) ?? Number.POSITIVE_INFINITY) - (getLowestMonthlyFee(b) ?? Number.POSITIVE_INFINITY) || byName(a, b);
    if (sort === "verified") return (Date.parse(getLastVerifiedSummary(b) ?? "") || 0) - (Date.parse(getLastVerifiedSummary(a) ?? "") || 0) || byName(a, b);
    if (sort === "complete") return getDataCompletenessScore(b) - getDataCompletenessScore(a) || byName(a, b);
    if (sort === "self_custody") return Number(b.basics.custodyModel === "self_custody") - Number(a.basics.custodyModel === "self_custody") || byName(a, b);
    if (sort === "metal") return Number(hasMetalCard(b)) - Number(hasMetalCard(a)) || byName(a, b);
    return Number(cardNeedsVerification(a)) - Number(cardNeedsVerification(b)) || getDataCompletenessScore(b) - getDataCompletenessScore(a) || byName(a, b);
  });
}
