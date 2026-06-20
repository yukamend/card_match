import type { CardTier, RewardCategory, TopUpMethod } from "@/lib/types";
import { UNKNOWN_VALUE } from "@/lib/cardDisplay";
import { getTierRequirementSummary } from "@/lib/tierRequirements";

export const topUpLabels: Record<TopUpMethod, string> = {
  bank_transfer: "Bank transfer",
  stablecoins: "Stablecoins",
  crypto_assets: "Crypto assets",
  fiat_balance: "Fiat balance",
  card_transfer: "Card transfer",
  other: "Other",
};

export const rewardCategoryLabels: Record<RewardCategory, string> = {
  general_cashback: "General cashback",
  ai_software: "AI/software cashback",
  airlines_travel: "Airline/travel cashback",
  dining: "Dining cashback",
  groceries: "Grocery cashback",
  subscriptions: "Subscription cashback",
  online_shopping: "Online shopping cashback",
  atm: "ATM-related benefits",
  other: "Other rewards",
};

export function formatTopUpMethods(methods: TopUpMethod[]): string {
  return methods.length ? methods.map((method) => topUpLabels[method]).join(", ") : UNKNOWN_VALUE;
}

export function formatTopUpMatch(method: TopUpMethod | null): string {
  if (!method) return UNKNOWN_VALUE;
  const label = method === "stablecoins" ? "Stablecoin" : topUpLabels[method];
  return `Supports ${label.toLowerCase()} top-up`;
}

export function formatRewardCategory(category: RewardCategory | null): string {
  return category ? rewardCategoryLabels[category] : UNKNOWN_VALUE;
}

export function formatTierRequirement(tier: CardTier | null): string {
  return getTierRequirementSummary(tier);
}

export function formatNetworkTier(tier: CardTier | null): string {
  return tier?.networkTier && tier.networkTier !== "Unknown" ? tier.networkTier : UNKNOWN_VALUE;
}
