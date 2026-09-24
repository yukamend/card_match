import type { CardTier, CryptoCard } from "../../lib/types";

/** Minimal, fully-specified fixtures so contract tests never depend on catalogue data. */
export function makeTier(overrides: Partial<CardTier> = {}): CardTier {
  return {
    id: "standard", name: "Standard", level: "entry", networkTier: "Unknown",
    monthlyFee: 0, issuanceFee: 0, requiresTokenLockup: false, requiresSubscription: false,
    lockupAmount: null, lockupCurrency: null, lockupAmountNote: null, minBalanceNote: null, cashbackBasePercent: null, cashbackCapNote: null,
    rewards: [], cashbackPrograms: [], benefits: [], needsVerification: false, ...overrides,
  };
}

type CardOverrides = {
  id?: string;
  name?: string;
  status?: CryptoCard["status"];
  availability?: Partial<CryptoCard["availability"]>;
  basics?: Partial<CryptoCard["basics"]>;
  features?: Partial<CryptoCard["features"]>;
  topUp?: Partial<CryptoCard["topUp"]>;
  tiers?: CardTier[];
};

export function makeCard(o: CardOverrides = {}): CryptoCard {
  const id = o.id ?? "card-1";
  return {
    id, slug: id, name: o.name ?? `Card ${id}`, status: o.status ?? "published",
    positioning: { tagline: "", shortDescription: "", bestFor: null, needsVerification: false },
    basics: { issuer: "Issuer", network: "Visa", type: "debit", custodyModel: "provider_custody", fundingModel: "stablecoin", needsVerification: false, ...o.basics },
    availability: { countries: [], regions: [], exclusions: [], blocksUSPersons: false, needsVerification: false, ...o.availability },
    compatibility: { supportedAssets: ["USDC"], supportedChains: ["Ethereum"], needsVerification: false },
    fees: { monthly: "0", issuance: "0", annual: "0", foreignExchange: "0%", cryptoConversion: "0%", spending: "0%", atm: "0%", atmNote: null, needsVerification: false },
    features: { applePay: true, googlePay: true, physicalCard: true, virtualCard: true, atmWithdrawals: true, lockupRequired: false, needsVerification: false, ...o.features },
    rewards: { summary: null, rate: null, token: null, cap: null, notes: [], needsVerification: false },
    links: { website: "https://example.com", terms: null, fees: null, eligibility: null, rewards: null, referral: null, needsVerification: false },
    editorial: { featured: false, color: "mint", reviewedAt: "2026-06-21", sourceQuality: null, sources: [{ label: "Site", url: "https://example.com" }], notes: [], needsVerification: false },
    tiers: o.tiers ?? [makeTier()],
    topUp: { methods: ["stablecoins"], supportedCurrencies: [], supportedStablecoins: ["USDC"], supportedTopUpChains: [], notes: null, needsVerification: false, ...o.topUp },
  };
}
