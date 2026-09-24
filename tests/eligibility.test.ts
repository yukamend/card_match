import assert from "node:assert/strict";
import test from "node:test";
import { buildUserProfileFromAnswers, getExclusionReasons, getRecommendations } from "../lib/scoring";
import type { CardTier, CryptoCard } from "../lib/types";
import { makeCard, makeTier } from "./fixtures/cards";

/**
 * Eligibility behaviour table. Each row states the outcome for one scenario:
 * "eligible", "excluded", or "needs_verification" (listed, but flagged).
 */
type Outcome = "eligible" | "excluded" | "needs_verification";

function outcome(answers: Record<string, unknown>, card: CryptoCard): Outcome {
  const user = buildUserProfileFromAnswers(answers);
  if (getExclusionReasons(user, card).length) return "excluded";
  const [match] = getRecommendations(user, [card]).recommendedCards;
  assert.ok(match, "a card without exclusions is recommended");
  const status = (match as { eligibility?: { status: string } }).eligibility?.status;
  return status === "needs_verification" ? "needs_verification" : "eligible";
}

function selectedTierId(answers: Record<string, unknown>, card: CryptoCard): string | null | undefined {
  const [match] = getRecommendations(buildUserProfileFromAnswers(answers), [card]).recommendedCards;
  return match ? match.selectedTier?.id ?? null : undefined;
}

type Row = [label: string, answers: Record<string, unknown>, card: CryptoCard, expected: Outcome];

function runTable(group: string, rows: Row[]) {
  for (const [label, answers, card, expected] of rows) {
    test(`${group}: ${label}`, () => assert.equal(outcome(answers, card), expected));
  }
}

const verified = { needsVerification: false };
const unverified = { needsVerification: true };

runTable("location", [
  ["explicitly supported country", { country: "Singapore" }, makeCard({ availability: { countries: ["Singapore"], ...verified } }), "eligible"],
  ["explicitly supported region", { country: "Singapore" }, makeCard({ availability: { regions: ["APAC"], ...verified } }), "eligible"],
  ["excluded country inside a supported region", { country: "China" }, makeCard({ availability: { regions: ["APAC"], exclusions: ["China"], ...verified } }), "excluded"],
  ["unsupported country with verified complete coverage", { country: "Singapore" }, makeCard({ availability: { regions: ["EU"], ...verified } }), "excluded"],
  ["missing location data", { country: "Singapore" }, makeCard({ availability: { ...verified } }), "eligible"],
  ["unverified coverage that omits the country", { country: "Singapore" }, makeCard({ availability: { regions: ["EU"], ...unverified } }), "excluded"],
  ["case-insensitive region", { country: "Singapore" }, makeCard({ availability: { regions: ["apac"], ...verified } }), "eligible"],
  ["region alias in card data", { country: "Singapore" }, makeCard({ availability: { regions: ["Asia Pacific"], ...verified } }), "excluded"],
  ["ISO country code in card data", { country: "Singapore" }, makeCard({ availability: { countries: ["SG"], ...verified } }), "excluded"],
  ["country alias in exclusions", { country: "China" }, makeCard({ availability: { regions: ["APAC"], exclusions: ["Mainland China"], ...verified } }), "eligible"],
  ["region derived from an exact country", { country: "Japan" }, makeCard({ availability: { regions: ["APAC"], ...verified } }), "eligible"],
  ["region-only user in a supported region", { region: "APAC" }, makeCard({ availability: { regions: ["APAC"], ...verified } }), "eligible"],
  ["country omitted from a country list that narrows its region", { country: "France" }, makeCard({ availability: { regions: ["EU"], countries: ["Germany", "Austria"], ...verified } }), "eligible"],
  ["country grouped under a region it does not belong to (Russia/EU)", { country: "Russia" }, makeCard({ availability: { regions: ["EU"], ...verified } }), "eligible"],
  ["Canada against a US-only card", { country: "Canada" }, makeCard({ availability: { regions: ["US"], ...verified } }), "eligible"],
]);

runTable("US person", [
  ["confirmed US person, provider blocks", { country: "United States", usPerson: true }, makeCard({ availability: { regions: ["US"], blocksUSPersons: true, ...verified } }), "excluded"],
  ["confirmed US person, provider accepts", { country: "United States", usPerson: true }, makeCard({ availability: { regions: ["US"], blocksUSPersons: false, ...verified } }), "eligible"],
  ["confirmed US person, provider unknown", { country: "United States", usPerson: true }, makeCard({ availability: { regions: ["US"], blocksUSPersons: null, ...verified } }), "eligible"],
  ["non-US person, provider blocks", { country: "Germany", usPerson: false }, makeCard({ availability: { regions: ["EU"], blocksUSPersons: true, ...verified } }), "eligible"],
  ["non-US person, provider unknown", { country: "Germany", usPerson: false }, makeCard({ availability: { regions: ["EU"], blocksUSPersons: null, ...verified } }), "eligible"],
  ["answer unknown, provider blocks", { country: "Germany", usPerson: "unknown" }, makeCard({ availability: { regions: ["EU"], blocksUSPersons: true, ...verified } }), "eligible"],
  ["lives in the US, tax answer missing, provider blocks", { country: "United States" }, makeCard({ availability: { regions: ["US"], blocksUSPersons: true, ...verified } }), "eligible"],
  ["lives in the US but answered non-US person, provider blocks", { country: "United States", usPerson: false }, makeCard({ availability: { regions: ["US"], blocksUSPersons: true, ...verified } }), "eligible"],
  ["Canada (region US), tax answer missing, provider blocks", { country: "Canada" }, makeCard({ availability: { regions: ["US"], blocksUSPersons: true, ...verified } }), "eligible"],
]);

const eu = { regions: ["EU"], ...verified };
const physical = (physicalCard: boolean | null, needsVerification: boolean) =>
  makeCard({ availability: eu, features: { physicalCard, needsVerification } });
const wallets = (applePay: boolean | null, googlePay: boolean | null, needsVerification = false) =>
  makeCard({ availability: eu, features: { applePay, googlePay, needsVerification } });
const topUp = (methods: CryptoCard["topUp"]["methods"], needsVerification: boolean) =>
  makeCard({ availability: eu, topUp: { methods, needsVerification } });
const metalTiers = (...tiers: Partial<CardTier>[]) =>
  makeCard({ availability: eu, tiers: tiers.map((tier, index) => makeTier({ id: `t${index}`, name: `Tier ${index}`, ...tier })) });
const custody = (custodyModel: CryptoCard["basics"]["custodyModel"], needsVerification: boolean) =>
  makeCard({ availability: eu, basics: { custodyModel, needsVerification } });

const de = { country: "Germany", usPerson: false };
runTable("must-have physical card", [
  ["verified support", { ...de, requiredFeatures: ["physical_card"] }, physical(true, false), "eligible"],
  ["verified non-support", { ...de, requiredFeatures: ["physical_card"] }, physical(false, false), "excluded"],
  ["unknown support", { ...de, requiredFeatures: ["physical_card"] }, physical(null, false), "eligible"],
  ["unverified support", { ...de, requiredFeatures: ["physical_card"] }, physical(true, true), "eligible"],
  ["unverified non-support", { ...de, requiredFeatures: ["physical_card"] }, physical(false, true), "excluded"],
]);

runTable("must-have Apple Pay / Google Pay", [
  ["verified Apple Pay", { ...de, requiredFeatures: ["apple_pay"] }, wallets(true, false), "eligible"],
  ["verified Google Pay only", { ...de, requiredFeatures: ["apple_pay"] }, wallets(false, true), "excluded"],
  ["verified neither wallet", { ...de, requiredFeatures: ["apple_pay"] }, wallets(false, false), "excluded"],
  ["unknown support", { ...de, requiredFeatures: ["apple_pay"] }, wallets(null, null), "eligible"],
  ["unverified support", { ...de, requiredFeatures: ["apple_pay"] }, wallets(true, true, true), "eligible"],
]);

runTable("must-have stablecoin top-up", [
  ["verified support", { ...de, requiredFeatures: ["stablecoin_top_up"] }, topUp(["stablecoins"], false), "eligible"],
  ["verified non-support", { ...de, requiredFeatures: ["stablecoin_top_up"] }, topUp(["bank_transfer"], false), "excluded"],
  ["unknown support (no methods recorded)", { ...de, requiredFeatures: ["stablecoin_top_up"] }, topUp([], false), "excluded"],
  ["unverified support", { ...de, requiredFeatures: ["stablecoin_top_up"] }, topUp(["stablecoins"], true), "eligible"],
  ["unverified non-support", { ...de, requiredFeatures: ["stablecoin_top_up"] }, topUp(["bank_transfer"], true), "eligible"],
]);

runTable("must-have metal card", [
  ["verified support", { ...de, requiredFeatures: ["metal_card"] }, metalTiers({ metalCardAvailable: true, physicalCardMaterial: "metal" }), "eligible"],
  ["verified non-support", { ...de, requiredFeatures: ["metal_card"] }, metalTiers({ metalCardAvailable: false, physicalCardMaterial: "plastic" }), "excluded"],
  ["unknown support", { ...de, requiredFeatures: ["metal_card"] }, metalTiers({ metalCardAvailable: "unknown", physicalCardMaterial: "unknown" }), "eligible"],
  ["unverified support", { ...de, requiredFeatures: ["metal_card"] }, metalTiers({ metalCardAvailable: true, physicalCardMaterial: "metal", needsVerification: true }), "eligible"],
  ["unverified non-support", { ...de, requiredFeatures: ["metal_card"] }, metalTiers({ metalCardAvailable: false, physicalCardMaterial: "plastic", needsVerification: true }), "excluded"],
]);

runTable("must-have self-custody only", [
  ["verified self-custody", { ...de, custodyPreferenceLevel: 4 }, custody("self_custody", false), "eligible"],
  ["verified provider custody", { ...de, custodyPreferenceLevel: 4 }, custody("provider_custody", false), "excluded"],
  ["unknown custody model", { ...de, custodyPreferenceLevel: 4 }, custody("unknown", false), "eligible"],
  ["unverified self-custody", { ...de, custodyPreferenceLevel: 4 }, custody("self_custody", true), "eligible"],
  ["unverified provider custody", { ...de, custodyPreferenceLevel: 4 }, custody("provider_custody", true), "excluded"],
]);

const noLockup = { ...de, lockupTolerance: "no" };
const freeOnly = { ...de, tierPreference: "free_only" };
const tiered = (...tiers: Partial<CardTier>[]) =>
  makeCard({ availability: eu, tiers: tiers.map((tier, index) => makeTier({ id: `t${index}`, name: `Tier ${index}`, ...tier })) });

runTable("tiers", [
  ["one compatible tier among incompatible ones", noLockup, tiered({ requiresTokenLockup: true }, { requiresTokenLockup: false }, { requiresTokenLockup: true }), "eligible"],
  ["every tier incompatible", noLockup, tiered({ requiresTokenLockup: true }, { requiresTokenLockup: true }), "excluded"],
  ["free and paid alternatives for a free-only user", freeOnly, tiered({ monthlyFee: 9 }, { monthlyFee: 0 }), "eligible"],
  ["unknown lockup requirement for a lockup-refusing user", noLockup, tiered({ requiresTokenLockup: "unknown" }), "eligible"],
  ["unknown subscription for a free-only user", freeOnly, tiered({ requiresSubscription: "unknown" }), "eligible"],
  ["unknown monthly fee for a free-only user", freeOnly, tiered({ monthlyFee: null }), "eligible"],
  ["product with no tier data, free-only user", freeOnly, makeCard({ availability: eu, tiers: [] }), "eligible"],
  ["product with no tier data, lockup unknown", noLockup, makeCard({ availability: eu, tiers: [], features: { lockupRequired: null } }), "eligible"],
]);

test("tiers: only a compatible tier is selected when alternatives exist", () => {
  assert.equal(selectedTierId(noLockup, tiered({ requiresTokenLockup: true, monthlyFee: 0 }, { requiresTokenLockup: false, monthlyFee: 5 })), "t1");
  assert.equal(selectedTierId(freeOnly, tiered({ monthlyFee: 9 }, { monthlyFee: 0 })), "t1");
});

test("tiers: compatible-tier selection is deterministic for identical tiers", () => {
  const card = tiered({}, {}, {});
  const picks = new Set(Array.from({ length: 5 }, () => selectedTierId(de, card)));
  assert.deepEqual([...picks], ["t0"]);
});

test("tiers: a metal must-have does not steer selection to the metal tier", () => {
  // Characterization: metal is checked at product level only, so the plastic tier can still be picked.
  const card = tiered(
    { metalCardAvailable: false, physicalCardMaterial: "plastic", monthlyFee: 0 },
    { metalCardAvailable: true, physicalCardMaterial: "metal", monthlyFee: 20 },
  );
  assert.equal(selectedTierId({ ...de, requiredFeatures: ["metal_card"] }, card), "t0");
});

test("tiers: every-tier exclusions keep one reason per tier", () => {
  const user = buildUserProfileFromAnswers(noLockup);
  const reasons = getExclusionReasons(user, tiered({ requiresTokenLockup: true }, { requiresTokenLockup: true }));
  assert.deepEqual(reasons.map((reason) => reason.reason), ["Tier 0 requires a token lockup.", "Tier 1 requires a token lockup."]);
});
