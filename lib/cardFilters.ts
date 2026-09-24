import type { CashbackCategory, CryptoCard, TopUpMethod } from "@/lib/types";
import { getHighestHeadlineCashback, hasCashbackCategory } from "@/lib/cashback";

export type FilterKey =
  | "type" | "network" | "custody" | "region" | "topup" | "stablecoin"
  | "chain" | "feature" | "reward" | "requirement" | "quality";

export type CardFilterState = Record<FilterKey, string[]> & { search: string };

export const EMPTY_FILTERS: CardFilterState = {
  search: "", type: [], network: [], custody: [], region: [], topup: [],
  stablecoin: [], chain: [], feature: [], reward: [], requirement: [], quality: [],
};

const norm = (value: string | null | undefined) => (value ?? "").trim().toLowerCase();
const includesAny = (values: string[] | undefined, needles: string[]) =>
  (values ?? []).some((value) => needles.some((needle) => norm(value).includes(needle)));

export function getHighestCashback(card: CryptoCard): number | null {
  return getHighestHeadlineCashback(card);
}

export function getLowestMonthlyFee(card: CryptoCard): number | null {
  const values = (card.tiers ?? []).map((tier) => tier.monthlyFee)
    .filter((value): value is number => typeof value === "number");
  return values.length ? Math.min(...values) : null;
}

export function hasMetalCard(card: CryptoCard): boolean {
  return (card.tiers ?? []).some((tier) => tier.physicalCardMaterial === "metal" || tier.metalCardAvailable === true);
}

export function hasRewardCategory(card: CryptoCard, category: string): boolean {
  const normalized = category === "general_cashback" ? "general" : category === "airlines_travel" ? "travel" : category;
  if (normalized === "travel") return ["travel", "airlines", "hotels"].some((value) => hasCashbackCategory(card, value as CashbackCategory));
  return hasCashbackCategory(card, normalized as CashbackCategory);
}

export function hasTopUpMethod(card: CryptoCard, method: string): boolean {
  return (card.topUp?.methods ?? []).includes(method as TopUpMethod);
}

export function hasFeature(card: CryptoCard, feature: string): boolean {
  const map: Record<string, boolean> = {
    apple_pay: card.features?.applePay === true,
    google_pay: card.features?.googlePay === true,
    virtual_card: card.features?.virtualCard === true,
    physical_card: card.features?.physicalCard === true,
    atm_withdrawals: card.features?.atmWithdrawals === true,
    metal_card: hasMetalCard(card),
  };
  return map[feature] ?? false;
}

export function getLastVerifiedSummary(card: CryptoCard): string | null {
  const dates = [
    card.editorial?.reviewedAt, card.availability?.lastVerified, card.topUp?.lastVerified,
    ...(card.tiers ?? []).map((tier) => tier.lastVerified),
    ...(card.tiers ?? []).flatMap((tier) => tier.cashbackPrograms.map((program) => program.lastVerified)),
  ].filter((value): value is string => Boolean(value) && !Number.isNaN(Date.parse(value as string)));
  if (!dates.length) return null;
  return dates.sort((a, b) => Date.parse(b) - Date.parse(a))[0];
}

export function cardNeedsVerification(card: CryptoCard): boolean {
  return [card.positioning, card.basics, card.availability, card.compatibility, card.fees,
    card.features, card.rewards, card.links, card.editorial, card.topUp, ...(card.tiers ?? []),
    ...(card.tiers ?? []).flatMap((tier) => tier.cashbackPrograms)]
    .some((section) => section?.needsVerification);
}

export function getDataCompletenessScore(card: CryptoCard): number {
  const fields: unknown[] = [
    card.positioning?.tagline, card.positioning?.shortDescription, card.basics?.issuer,
    card.basics?.network, card.availability?.regions?.length, card.compatibility?.supportedAssets?.length,
    card.compatibility?.supportedChains?.length, card.topUp?.methods?.length, card.links?.website,
    card.tiers?.length, getHighestCashback(card), getLowestMonthlyFee(card), getLastVerifiedSummary(card),
    card.features?.applePay, card.features?.googlePay, card.features?.physicalCard,
  ];
  return fields.reduce<number>((score, value) => score + (value !== null && value !== undefined && value !== "" && value !== 0 ? 1 : 0), 0);
}

function matchesNetwork(card: CryptoCard, value: string) {
  const network = norm(card.basics?.network);
  if (value === "unknown") return !network || network === "unknown";
  if (value === "other") return Boolean(network) && !network.includes("visa") && !network.includes("mastercard") && network !== "unknown";
  return network.includes(value);
}

function matchesRegion(card: CryptoCard, value: string) {
  const regions = [...(card.availability?.regions ?? []), ...(card.availability?.countries ?? [])].map(norm);
  const aliases: Record<string, string[]> = { eu: ["eu", "europe"], uk: ["uk", "united kingdom"], us: ["us", "usa", "united states"], hong_kong: ["hong kong", "hk"], singapore: ["singapore", "sg"], uae: ["uae", "united arab emirates"] };
  if (value === "other") return regions.some((region) => !Object.values(aliases).flat().includes(region));
  return regions.some((region) => (aliases[value] ?? [value]).includes(region));
}

function matchesStablecoin(card: CryptoCard, value: string) {
  const coins = card.topUp?.supportedStablecoins ?? [];
  if (value === "eur") return includesAny(coins, ["eur", "eure"]);
  if (value === "other") return coins.some((coin) => !["usdt", "usdc"].includes(norm(coin)) && !norm(coin).includes("eur"));
  return includesAny(coins, [value]);
}

function matchesChain(card: CryptoCard, value: string) {
  const chains = [...(card.compatibility?.supportedChains ?? []), ...(card.topUp?.supportedTopUpChains ?? [])];
  const aliases: Record<string, string[]> = { ethereum: ["ethereum"], base: ["base"], arbitrum: ["arbitrum"], solana: ["solana"], bnb_chain: ["bnb", "bsc", "binance smart chain"], tron: ["tron", "trc"], gnosis_chain: ["gnosis"] };
  if (value === "other") return chains.some((chain) => !Object.values(aliases).flat().some((known) => norm(chain).includes(known)));
  return includesAny(chains, aliases[value] ?? [value]);
}

function matchesRequirement(card: CryptoCard, value: string) {
  const tiers = card.tiers ?? [];
  if (value === "no_lockup") return tiers.some((tier) => tier.requiresTokenLockup === false);
  if (value === "lockup_required") return tiers.some((tier) => tier.requiresTokenLockup === true);
  if (value === "no_subscription") return tiers.some((tier) => tier.requiresSubscription === false);
  if (value === "subscription_required") return tiers.some((tier) => tier.requiresSubscription === true);
  if (value === "free_tier") return tiers.some((tier) => tier.level === "entry" && tier.monthlyFee === 0);
  if (value === "premium_tier") return tiers.some((tier) => tier.level === "premium" || tier.level === "elite");
  return false;
}

function matchesQuality(card: CryptoCard, value: string) {
  if (value === "official_sources") return (card.editorial?.sources ?? []).length > 0;
  if (value === "needs_verification") return cardNeedsVerification(card);
  if (value === "last_verified") return getLastVerifiedSummary(card) !== null;
  return false;
}

export function filterCards(cards: CryptoCard[], filters: CardFilterState): CryptoCard[] {
  return cards.filter((card) => {
    const haystack = [card.name, card.positioning?.tagline, card.positioning?.shortDescription,
      card.basics?.issuer, ...(card.compatibility?.supportedAssets ?? []), ...(card.compatibility?.supportedChains ?? [])]
      .filter(Boolean).join(" ").toLowerCase();
    if (filters.search.trim() && !haystack.includes(filters.search.trim().toLowerCase())) return false;
    const checks: Record<FilterKey, (value: string) => boolean> = {
      type: (value) => card.basics?.type === value,
      network: (value) => matchesNetwork(card, value),
      custody: (value) => card.basics?.custodyModel === value,
      region: (value) => matchesRegion(card, value),
      topup: (value) => hasTopUpMethod(card, value),
      stablecoin: (value) => matchesStablecoin(card, value),
      chain: (value) => matchesChain(card, value),
      feature: (value) => hasFeature(card, value),
      reward: (value) => hasRewardCategory(card, value),
      requirement: (value) => matchesRequirement(card, value),
      quality: (value) => matchesQuality(card, value),
    };
    return (Object.keys(checks) as FilterKey[]).every((key) => !filters[key].length || filters[key].some(checks[key]));
  });
}

export type CatalogueView = "catalogue_empty" | "no_filter_matches" | "results";

/**
 * Distinguishes "the catalogue has nothing published" (an availability problem)
 * from "published cards exist but the active search/filters hide all of them".
 */
export function catalogueView(totalCards: number, visibleCards: number): CatalogueView {
  if (totalCards === 0) return "catalogue_empty";
  return visibleCards === 0 ? "no_filter_matches" : "results";
}
