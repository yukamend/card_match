import type { CashbackCategory, PreferredTier, TierTolerance, TopUpMethod, UserProfile } from "@/lib/types";

/**
 * Shared profile lookup tables and derivations — the single source of truth for
 * the questionnaire vocabulary.
 *
 * The quiz UI (`app/(frontend)/quiz`), the scoring engine (`lib/scoring`), and
 * the results page all read their option vocabulary from here so the question
 * options can never drift from what scoring actually understands.
 */

// ---------------------------------------------------------------------------
// Regions & countries
// ---------------------------------------------------------------------------

/** Canonical regions used by both the quiz and card availability data. */
export const REGIONS = ["US", "EU", "UK", "LATAM", "APAC", "MEA", "Africa"] as const;
export type Region = (typeof REGIONS)[number];

/** Human labels for the region chips. */
export const REGION_LABELS: Record<Region, string> = {
  US: "United States",
  EU: "Europe (EU/EEA)",
  UK: "United Kingdom",
  LATAM: "Latin America",
  APAC: "Asia–Pacific",
  MEA: "Middle East",
  Africa: "Africa",
};

/** Aliases that map noisy region strings (in card data) onto the canonical set. */
const REGION_ALIASES: Record<string, Region> = {
  us: "US", usa: "US", "united states": "US", "north america": "US",
  eu: "EU", eea: "EU", europe: "EU", "european union": "EU",
  uk: "UK", gb: "UK", "great britain": "UK", "united kingdom": "UK",
  latam: "LATAM", "latin america": "LATAM", "south america": "LATAM",
  apac: "APAC", asia: "APAC", "asia pacific": "APAC", "asia-pacific": "APAC", oceania: "APAC",
  mea: "MEA", mena: "MEA", "middle east": "MEA",
  africa: "Africa",
};

/** Normalize an arbitrary region string onto the canonical vocabulary. */
export function normalizeRegion(value: string | undefined): Region | undefined {
  if (!value) return undefined;
  const key = value.trim().toLowerCase();
  if (REGION_ALIASES[key]) return REGION_ALIASES[key];
  const direct = REGIONS.find((region) => region.toLowerCase() === key);
  return direct;
}

/** A country the user can type/select; drives region derivation and exclusion matching. */
export interface CountryOption {
  name: string;
  region: Region;
}

/**
 * Country → region table. Deliberately broad (not fitted to the sample cards) and
 * includes every country that appears in card exclusion lists so a typed country
 * can be matched against `availability.exclusions`.
 */
export const COUNTRIES: CountryOption[] = [
  // North America (US person handled separately)
  { name: "United States", region: "US" },
  { name: "Canada", region: "US" },
  // Europe (EU / EEA)
  { name: "Germany", region: "EU" },
  { name: "France", region: "EU" },
  { name: "Spain", region: "EU" },
  { name: "Italy", region: "EU" },
  { name: "Netherlands", region: "EU" },
  { name: "Belgium", region: "EU" },
  { name: "Austria", region: "EU" },
  { name: "Ireland", region: "EU" },
  { name: "Portugal", region: "EU" },
  { name: "Poland", region: "EU" },
  { name: "Sweden", region: "EU" },
  { name: "Denmark", region: "EU" },
  { name: "Finland", region: "EU" },
  { name: "Norway", region: "EU" },
  { name: "Switzerland", region: "EU" },
  { name: "Estonia", region: "EU" },
  { name: "Lithuania", region: "EU" },
  { name: "Latvia", region: "EU" },
  { name: "Czechia", region: "EU" },
  { name: "Hungary", region: "EU" },
  { name: "Greece", region: "EU" },
  { name: "Romania", region: "EU" },
  { name: "Bulgaria", region: "EU" },
  { name: "Croatia", region: "EU" },
  { name: "Slovenia", region: "EU" },
  { name: "Slovakia", region: "EU" },
  { name: "Luxembourg", region: "EU" },
  { name: "Malta", region: "EU" },
  { name: "Cyprus", region: "EU" },
  // United Kingdom
  { name: "United Kingdom", region: "UK" },
  // Latin America
  { name: "Brazil", region: "LATAM" },
  { name: "Mexico", region: "LATAM" },
  { name: "Argentina", region: "LATAM" },
  { name: "Colombia", region: "LATAM" },
  { name: "Chile", region: "LATAM" },
  { name: "Peru", region: "LATAM" },
  { name: "Venezuela", region: "LATAM" },
  { name: "Uruguay", region: "LATAM" },
  { name: "Ecuador", region: "LATAM" },
  { name: "Bolivia", region: "LATAM" },
  { name: "Cuba", region: "LATAM" },
  // Asia-Pacific
  { name: "Singapore", region: "APAC" },
  { name: "Hong Kong", region: "APAC" },
  { name: "Japan", region: "APAC" },
  { name: "South Korea", region: "APAC" },
  { name: "Australia", region: "APAC" },
  { name: "New Zealand", region: "APAC" },
  { name: "India", region: "APAC" },
  { name: "Indonesia", region: "APAC" },
  { name: "Malaysia", region: "APAC" },
  { name: "Thailand", region: "APAC" },
  { name: "Vietnam", region: "APAC" },
  { name: "Philippines", region: "APAC" },
  { name: "China", region: "APAC" },
  { name: "Taiwan", region: "APAC" },
  { name: "Bangladesh", region: "APAC" },
  { name: "Nepal", region: "APAC" },
  // Middle East
  { name: "United Arab Emirates", region: "MEA" },
  { name: "Saudi Arabia", region: "MEA" },
  { name: "Israel", region: "MEA" },
  { name: "Turkey", region: "MEA" },
  { name: "Qatar", region: "MEA" },
  { name: "Kuwait", region: "MEA" },
  { name: "Bahrain", region: "MEA" },
  { name: "Iraq", region: "MEA" },
  { name: "Syria", region: "MEA" },
  // Africa
  { name: "Nigeria", region: "Africa" },
  { name: "South Africa", region: "Africa" },
  { name: "Kenya", region: "Africa" },
  { name: "Egypt", region: "Africa" },
  { name: "Ghana", region: "Africa" },
  { name: "Morocco", region: "Africa" },
  // Other commonly-excluded jurisdictions
  { name: "Russia", region: "EU" },
  { name: "Belarus", region: "EU" },
  { name: "Ukraine", region: "EU" },
  { name: "North Korea", region: "APAC" },
];

const COUNTRY_REGION_LOOKUP: Record<string, Region> = Object.fromEntries(
  COUNTRIES.map((country) => [country.name.toLowerCase(), country.region]),
);

/** Resolve the region for a country label (case-insensitive). Accepts region strings too. */
export function regionForCountry(country: string | undefined): string | undefined {
  if (!country) return undefined;
  return COUNTRY_REGION_LOOKUP[country.trim().toLowerCase()] ?? normalizeRegion(country);
}

// ---------------------------------------------------------------------------
// Assets
// ---------------------------------------------------------------------------

export interface AssetOption {
  value: string;
  label: string;
}

/** Canonical spend/hold assets. Values are the symbols cards list in `supportedAssets`. */
export const ASSET_OPTIONS: AssetOption[] = [
  { value: "USDC", label: "USDC" },
  { value: "USDT", label: "USDT" },
  { value: "EURe", label: "EUR stablecoin" },
  { value: "BTC", label: "BTC" },
  { value: "ETH", label: "ETH" },
  { value: "SOL", label: "SOL" },
  { value: "HYPE", label: "HYPE" },
  { value: "Other", label: "Other" },
];

// ---------------------------------------------------------------------------
// Networks / chains
// ---------------------------------------------------------------------------

export interface ChainOption {
  value: string;
  label: string;
}

/** Canonical networks. Broad on purpose — real cards add chains over time. */
export const CHAIN_OPTIONS: ChainOption[] = [
  { value: "Ethereum", label: "Ethereum" },
  { value: "Base", label: "Base" },
  { value: "Arbitrum", label: "Arbitrum" },
  { value: "Optimism", label: "Optimism" },
  { value: "Polygon", label: "Polygon" },
  { value: "Solana", label: "Solana" },
  { value: "BNB Chain", label: "BNB Chain" },
  { value: "Tron", label: "Tron" },
  { value: "Hyperliquid", label: "Hyperliquid" },
  { value: "Gnosis Chain", label: "Gnosis Chain" },
  { value: "Other", label: "Other" },
];

const CHAIN_ALIASES: Record<string, string> = {
  "bnb chain": "bnb", "bnb smart chain": "bnb", "binance smart chain": "bnb", bsc: "bnb",
  "gnosis chain": "gnosis", gnosis: "gnosis", xdai: "gnosis",
  ethereum: "ethereum", eth: "ethereum", mainnet: "ethereum",
  arbitrum: "arbitrum", "arbitrum one": "arbitrum",
  optimism: "optimism", op: "optimism",
  polygon: "polygon", matic: "polygon",
  base: "base", solana: "solana", sol: "solana", tron: "tron",
  hyperliquid: "hyperliquid", "hyperliquid l1": "hyperliquid", hyperevm: "hyperliquid", hl: "hyperliquid",
  linea: "linea", scroll: "scroll",
};

/** Canonical key for a chain name so quiz labels and card data match despite naming variance. */
export function canonicalChain(value: string): string {
  const key = value.trim().toLowerCase();
  return CHAIN_ALIASES[key] ?? key;
}

// ---------------------------------------------------------------------------
// Top-up funding (deduped options → underlying TopUpMethod values)
// ---------------------------------------------------------------------------

export interface TopUpOption {
  value: string;
  label: string;
  methods: TopUpMethod[];
}

/**
 * User-facing funding options. One option can emit several underlying methods
 * (e.g. bank transfer and an in-app fiat balance are the same thing to a user,
 * but the data and the results "best top-up" winners keep them distinct).
 */
export const TOP_UP_OPTIONS: TopUpOption[] = [
  { value: "stablecoins", label: "Stablecoins", methods: ["stablecoins"] },
  { value: "crypto", label: "Other crypto", methods: ["crypto_assets"] },
  { value: "bank", label: "Bank transfer / fiat", methods: ["bank_transfer", "fiat_balance"] },
  { value: "card", label: "Debit / credit card", methods: ["card_transfer"] },
];

// ---------------------------------------------------------------------------
// Use cases (now scored — see lib/scoring)
// ---------------------------------------------------------------------------

export interface UseCaseOption {
  value: string;
  label: string;
}

export const USE_CASE_OPTIONS: UseCaseOption[] = [
  { value: "daily_spending", label: "Everyday purchases" },
  { value: "travel", label: "Spending abroad / travel" },
  { value: "online_subscriptions", label: "Recurring online payments" },
  { value: "atm_withdrawals", label: "ATM cash withdrawals" },
  { value: "business_expenses", label: "Business expenses" },
  { value: "stablecoin_spending", label: "Spending stablecoins" },
];

/** Cashback categories implied by a use case, used to give a small reward nudge. */
const USE_CASE_CASHBACK_CATEGORIES: Record<string, CashbackCategory[]> = {
  daily_spending: ["general", "groceries", "dining"],
  travel: ["travel", "airlines", "hotels"],
  online_subscriptions: ["subscriptions"],
  business_expenses: ["ai_software", "subscriptions"],
  atm_withdrawals: ["atm"],
  stablecoin_spending: [],
};

export function cashbackCategoriesForUseCases(useCases: string[]): CashbackCategory[] {
  return [...new Set(useCases.flatMap((useCase) => USE_CASE_CASHBACK_CATEGORIES[useCase] ?? []))];
}

// ---------------------------------------------------------------------------
// Must-have features (hard requirements → requiredFeatures exclusions)
// ---------------------------------------------------------------------------

export interface MustHaveOption {
  value: string;
  label: string;
}

/** Values map directly onto the `requiredFeatures` checks in lib/scoring. */
export const MUST_HAVE_OPTIONS: MustHaveOption[] = [
  { value: "physical_card", label: "Physical card" },
  { value: "apple_pay", label: "Apple Pay / Google Pay" },
  { value: "stablecoin_top_up", label: "Stablecoin top-up" },
  { value: "metal_card", label: "Metal card" },
];

// ---------------------------------------------------------------------------
// Tiers
// ---------------------------------------------------------------------------

/**
 * Maps the single "what tier are you open to?" quiz answer onto the two
 * profile fields it drives. `tierTolerance` governs fees/subscriptions only;
 * token lockup is driven separately by `lockupTolerance` so the two can't conflict.
 */
export const TIER_PREFERENCE_MAP: Record<string, [PreferredTier, TierTolerance]> = {
  free_only: ["entry", "free_only"],
  paid_ok: ["mid", "paid_ok"],
  highest_available: ["highest_available", "paid_ok"],
};

export interface TierOption {
  value: string;
  label: string;
  description: string;
}

export const TIER_OPTIONS: TierOption[] = [
  { value: "free_only", label: "Free / basic only", description: "No monthly fee, no subscription." },
  { value: "paid_ok", label: "Paid tier is fine", description: "A monthly fee or subscription is acceptable." },
  { value: "highest_available", label: "Show me the best", description: "Rank the strongest tier regardless of cost." },
];

// ---------------------------------------------------------------------------
// Custody
// ---------------------------------------------------------------------------

/**
 * The custody slider produces a 0-4 level. Levels 0/1/2 also map onto the
 * coarser `custodyPreference` enum kept for backwards compatibility.
 */
export function custodyPreferenceFromLevel(level: number): UserProfile["custodyPreference"] {
  if (level === 0) return "provider_custody_ok";
  if (level === 1) return "depends";
  return "prefer_self_custody";
}

/** Derive a 0-2 custody level from the legacy `custodyPreference` enum. */
export function custodyLevelFromPreference(
  preference: UserProfile["custodyPreference"],
): number | undefined {
  if (preference === "provider_custody_ok") return 0;
  if (preference === "depends") return 1;
  if (preference === "prefer_self_custody") return 2;
  return undefined;
}

/**
 * The effective custody level for scoring/summary: prefer the explicit slider
 * level, falling back to the level implied by the legacy enum.
 */
export function effectiveCustodyLevel(profile: UserProfile): number | undefined {
  return profile.custodyPreferenceLevel ?? custodyLevelFromPreference(profile.custodyPreference);
}
