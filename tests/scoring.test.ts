import assert from "node:assert/strict";
import test from "node:test";
import { buildUserProfileFromAnswers, getExclusionReasons, getRecommendations, scoreCard } from "../lib/scoring";
import type { CardTier, CryptoCard } from "../lib/types";

function makeTier(overrides: Partial<CardTier> = {}): CardTier {
  return {
    id: "standard", name: "Standard", level: "entry", networkTier: "Unknown",
    monthlyFee: 0, issuanceFee: 0, requiresTokenLockup: false, requiresSubscription: false,
    lockupAmount: null, lockupCurrency: null, lockupAmountNote: null, minBalanceNote: null, cashbackBasePercent: null, cashbackCapNote: null,
    rewards: [], cashbackPrograms: [], benefits: [], needsVerification: false, ...overrides,
  };
}

type SectionOverrides = {
  status?: CryptoCard["status"];
  availability?: Partial<CryptoCard["availability"]>;
  compatibility?: Partial<CryptoCard["compatibility"]>;
  features?: Partial<CryptoCard["features"]>;
  fees?: Partial<CryptoCard["fees"]>;
  basics?: Partial<CryptoCard["basics"]>;
  topUp?: Partial<CryptoCard["topUp"]>;
  tiers?: CardTier[];
};

function makeCard(o: SectionOverrides = {}): CryptoCard {
  return {
    id: "card-1", slug: "card-1", name: "Test Card", status: o.status ?? "published",
    positioning: { tagline: "", shortDescription: "", bestFor: null, needsVerification: false },
    basics: { issuer: "Issuer", network: "Visa", type: "debit", custodyModel: "provider_custody", fundingModel: "stablecoin", needsVerification: false, ...o.basics },
    availability: { countries: [], regions: [], exclusions: [], blocksUSPersons: false, needsVerification: false, ...o.availability },
    compatibility: { supportedAssets: [], supportedChains: [], needsVerification: false, ...o.compatibility },
    fees: { monthly: "0", issuance: "0", annual: "0", foreignExchange: "0%", cryptoConversion: "0%", spending: "0%", atm: "0%", atmNote: null, needsVerification: false, ...o.fees },
    features: { applePay: true, googlePay: true, physicalCard: true, virtualCard: true, atmWithdrawals: true, lockupRequired: false, needsVerification: false, ...o.features },
    rewards: { summary: null, rate: null, token: null, cap: null, notes: [], needsVerification: false },
    links: { website: "https://example.com", terms: null, fees: null, eligibility: null, rewards: null, referral: null, needsVerification: false },
    editorial: { featured: false, color: "mint", reviewedAt: "2026-06-21", sourceQuality: null, sources: [{ label: "Site", url: "https://example.com" }], notes: [], needsVerification: false },
    tiers: o.tiers ?? [makeTier()],
    topUp: { methods: [], supportedCurrencies: [], supportedStablecoins: [], supportedTopUpChains: [], notes: null, needsVerification: false, ...o.topUp },
  };
}

test("a must-have feature becomes a hard exclusion", () => {
  const card = makeCard({ availability: { regions: ["EU"] }, features: { physicalCard: false } });
  const user = buildUserProfileFromAnswers({ country: "Germany", requiredFeatures: ["physical_card"] });
  assert.deepEqual(user.requiredFeatures, ["physical_card"]);
  assert.ok(getExclusionReasons(user, card).some((reason) => reason.category === "features"));
});

test("a typed country is matched against card exclusion lists", () => {
  const card = makeCard({ availability: { regions: ["APAC"], exclusions: ["China"] } });
  const blocked = buildUserProfileFromAnswers({ country: "China" });
  assert.ok(getExclusionReasons(blocked, card).some((reason) => reason.category === "eligibility"));
  const allowed = buildUserProfileFromAnswers({ country: "Singapore" });
  assert.equal(getExclusionReasons(allowed, card).length, 0);
});

test("token lockup is driven by lockupTolerance only", () => {
  const card = makeCard({ availability: { regions: ["EU"] }, tiers: [makeTier({ requiresTokenLockup: true })] });
  const refuses = buildUserProfileFromAnswers({ country: "Germany", lockupTolerance: "no" });
  assert.ok(getExclusionReasons(refuses, card).some((reason) => reason.category === "lockup"));
  const accepts = buildUserProfileFromAnswers({ country: "Germany", lockupTolerance: "yes" });
  assert.equal(getExclusionReasons(accepts, card).length, 0);
});

test("the ATM use case rewards cards with ATM support", () => {
  const card = makeCard({ availability: { regions: ["EU"] }, features: { atmWithdrawals: true } });
  const base = buildUserProfileFromAnswers({ country: "Germany" });
  const atm = buildUserProfileFromAnswers({ country: "Germany", useCases: ["atm_withdrawals"] });
  assert.ok(scoreCard(atm, card).features > scoreCard(base, card).features);
});

test("chain matching is robust to naming variants", () => {
  const card = makeCard({ availability: { regions: ["EU"] }, compatibility: { supportedChains: ["BNB Smart Chain"] } });
  const matches = buildUserProfileFromAnswers({ country: "Germany", chains: ["BNB Chain"] });
  const misses = buildUserProfileFromAnswers({ country: "Germany", chains: ["Solana"] });
  assert.ok(scoreCard(matches, card).assetChain > scoreCard(misses, card).assetChain);
});

test("skipping every question is safe and lowers confidence", () => {
  const card = makeCard({ availability: { regions: ["EU"] } });
  const empty = buildUserProfileFromAnswers({});
  const result = getRecommendations(empty, [card]);
  assert.equal(result.recommendedCards.length, 1);
  assert.ok(result.confidenceScore < 100);
});
