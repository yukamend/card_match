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
  /** ISO 3166-1 alpha-2 code; card data sometimes lists countries by code. */
  code?: string;
  /**
   * True when `region` is only the nearest quiz grouping, not membership of the
   * bloc a card's region availability refers to (e.g. Canada under "US",
   * Switzerland or Russia under "EU/EEA"). Region-level card support or
   * exclusion is never applied to these countries.
   */
  approximateRegion?: true;
}

/**
 * Country → region table. Deliberately broad (not fitted to the sample cards) and
 * includes every country that appears in card exclusion lists so a typed country
 * can be matched against `availability.exclusions`.
 */
export const COUNTRIES: CountryOption[] = [
  // North America (US person handled separately)
  { name: "United States", region: "US", code: "US" },
  { name: "Canada", region: "US", code: "CA", approximateRegion: true },
  // Europe (EU / EEA)
  { name: "Germany", region: "EU", code: "DE" },
  { name: "France", region: "EU", code: "FR" },
  { name: "Spain", region: "EU", code: "ES" },
  { name: "Italy", region: "EU", code: "IT" },
  { name: "Netherlands", region: "EU", code: "NL" },
  { name: "Belgium", region: "EU", code: "BE" },
  { name: "Austria", region: "EU", code: "AT" },
  { name: "Ireland", region: "EU", code: "IE" },
  { name: "Portugal", region: "EU", code: "PT" },
  { name: "Poland", region: "EU", code: "PL" },
  { name: "Sweden", region: "EU", code: "SE" },
  { name: "Denmark", region: "EU", code: "DK" },
  { name: "Finland", region: "EU", code: "FI" },
  { name: "Norway", region: "EU", code: "NO" },
  { name: "Switzerland", region: "EU", code: "CH", approximateRegion: true },
  { name: "Estonia", region: "EU", code: "EE" },
  { name: "Lithuania", region: "EU", code: "LT" },
  { name: "Latvia", region: "EU", code: "LV" },
  { name: "Czechia", region: "EU", code: "CZ" },
  { name: "Hungary", region: "EU", code: "HU" },
  { name: "Greece", region: "EU", code: "GR" },
  { name: "Romania", region: "EU", code: "RO" },
  { name: "Bulgaria", region: "EU", code: "BG" },
  { name: "Croatia", region: "EU", code: "HR" },
  { name: "Slovenia", region: "EU", code: "SI" },
  { name: "Slovakia", region: "EU", code: "SK" },
  { name: "Luxembourg", region: "EU", code: "LU" },
  { name: "Malta", region: "EU", code: "MT" },
  { name: "Cyprus", region: "EU", code: "CY" },
  // United Kingdom
  { name: "United Kingdom", region: "UK", code: "GB" },
  // Latin America
  { name: "Brazil", region: "LATAM", code: "BR" },
  { name: "Mexico", region: "LATAM", code: "MX" },
  { name: "Argentina", region: "LATAM", code: "AR" },
  { name: "Colombia", region: "LATAM", code: "CO" },
  { name: "Chile", region: "LATAM", code: "CL" },
  { name: "Peru", region: "LATAM", code: "PE" },
  { name: "Venezuela", region: "LATAM", code: "VE" },
  { name: "Uruguay", region: "LATAM", code: "UY" },
  { name: "Ecuador", region: "LATAM", code: "EC" },
  { name: "Bolivia", region: "LATAM", code: "BO" },
  { name: "Cuba", region: "LATAM", code: "CU" },
  // Asia-Pacific
  { name: "Singapore", region: "APAC", code: "SG" },
  { name: "Hong Kong", region: "APAC", code: "HK" },
  { name: "Japan", region: "APAC", code: "JP" },
  { name: "South Korea", region: "APAC", code: "KR" },
  { name: "Australia", region: "APAC", code: "AU" },
  { name: "New Zealand", region: "APAC", code: "NZ" },
  { name: "India", region: "APAC", code: "IN" },
  { name: "Indonesia", region: "APAC", code: "ID" },
  { name: "Malaysia", region: "APAC", code: "MY" },
  { name: "Thailand", region: "APAC", code: "TH" },
  { name: "Vietnam", region: "APAC", code: "VN" },
  { name: "Philippines", region: "APAC", code: "PH" },
  { name: "China", region: "APAC", code: "CN" },
  { name: "Taiwan", region: "APAC", code: "TW" },
  { name: "Bangladesh", region: "APAC", code: "BD" },
  { name: "Nepal", region: "APAC", code: "NP" },
  // Middle East
  { name: "United Arab Emirates", region: "MEA", code: "AE" },
  { name: "Saudi Arabia", region: "MEA", code: "SA" },
  { name: "Israel", region: "MEA", code: "IL" },
  { name: "Turkey", region: "MEA", code: "TR" },
  { name: "Qatar", region: "MEA", code: "QA" },
  { name: "Kuwait", region: "MEA", code: "KW" },
  { name: "Bahrain", region: "MEA", code: "BH" },
  { name: "Iraq", region: "MEA", code: "IQ" },
  { name: "Syria", region: "MEA", code: "SY" },
  // Africa
  { name: "Nigeria", region: "Africa", code: "NG" },
  { name: "South Africa", region: "Africa", code: "ZA" },
  { name: "Kenya", region: "Africa", code: "KE" },
  { name: "Egypt", region: "Africa", code: "EG" },
  { name: "Ghana", region: "Africa", code: "GH" },
  { name: "Morocco", region: "Africa", code: "MA" },
  // Other commonly-excluded jurisdictions
  { name: "Russia", region: "EU", code: "RU", approximateRegion: true },
  { name: "Belarus", region: "EU", code: "BY", approximateRegion: true },
  { name: "Ukraine", region: "EU", code: "UA", approximateRegion: true },
  { name: "North Korea", region: "APAC", code: "KP" },
];

const COUNTRY_REGION_LOOKUP: Record<string, Region> = Object.fromEntries(
  COUNTRIES.map((country) => [country.name.toLowerCase(), country.region]),
);

/** Spelling variants seen in card data and user input, keyed by lower-case alias. */
const COUNTRY_ALIASES: Record<string, string> = {
  usa: "United States", "u.s.": "United States", "u.s.a.": "United States", "united states of america": "United States",
  uk: "United Kingdom", "great britain": "United Kingdom", britain: "United Kingdom",
  "czech republic": "Czechia",
  "mainland china": "China", "china (mainland)": "China", prc: "China", "people's republic of china": "China",
  uae: "United Arab Emirates",
  korea: "South Korea", "republic of korea": "South Korea", "korea, republic of": "South Korea",
  dprk: "North Korea", "korea, democratic people's republic of": "North Korea",
  "türkiye": "Turkey", turkiye: "Turkey",
  "viet nam": "Vietnam",
  "russian federation": "Russia",
};

const COUNTRY_BY_KEY: Map<string, CountryOption> = new Map(
  COUNTRIES.flatMap((country) => [
    [country.name.toLowerCase(), country] as const,
    ...(country.code ? [[country.code.toLowerCase(), country] as const] : []),
  ]),
);

/**
 * Canonical key for a country string from card data or the quiz: resolves ISO
 * codes and common aliases, case-insensitively. Unknown names fall back to their
 * trimmed lower-case form so exact spellings still match each other.
 */
export function normalizeCountry(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const key = value.trim().toLowerCase();
  if (!key) return undefined;
  const alias = COUNTRY_ALIASES[key];
  if (alias) return alias.toLowerCase();
  const known = COUNTRY_BY_KEY.get(key);
  return known ? known.name.toLowerCase() : key;
}

/** The known country option for a string (name, ISO code, or alias), if any. */
export function findCountry(value: string | undefined): CountryOption | undefined {
  const key = normalizeCountry(value);
  return key ? COUNTRY_BY_KEY.get(key) : undefined;
}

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
