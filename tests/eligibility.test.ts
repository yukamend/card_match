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
  ["missing location data", { country: "Singapore" }, makeCard({ availability: { ...verified } }), "needs_verification"],
  ["unverified coverage that omits the country", { country: "Singapore" }, makeCard({ availability: { regions: ["EU"], ...unverified } }), "needs_verification"],
  ["case-insensitive region", { country: "Singapore" }, makeCard({ availability: { regions: ["apac"], ...verified } }), "eligible"],
  ["region alias in card data", { country: "Singapore" }, makeCard({ availability: { regions: ["Asia Pacific"], ...verified } }), "eligible"],
  ["ISO country code in card data", { country: "Singapore" }, makeCard({ availability: { countries: ["SG"], ...verified } }), "eligible"],
  ["country alias in exclusions", { country: "China" }, makeCard({ availability: { regions: ["APAC"], exclusions: ["Mainland China"], ...verified } }), "excluded"],
  ["region derived from an exact country", { country: "Japan" }, makeCard({ availability: { regions: ["APAC"], ...verified } }), "eligible"],
  ["region-only user in a supported region", { region: "APAC" }, makeCard({ availability: { regions: ["APAC"], ...verified } }), "eligible"],
  ["country omitted from a country list that narrows its region", { country: "France" }, makeCard({ availability: { regions: ["EU"], countries: ["Germany", "Austria"], ...verified } }), "excluded"],
  ["country grouped under a region it does not belong to (Russia/EU)", { country: "Russia" }, makeCard({ availability: { regions: ["EU"], ...verified } }), "excluded"],
  ["Canada against a US-only card", { country: "Canada" }, makeCard({ availability: { regions: ["US"], ...verified } }), "excluded"],
  ["Canada against unverified US-only coverage", { country: "Canada" }, makeCard({ availability: { regions: ["US"], ...unverified } }), "needs_verification"],
  ["explicit exclusion overrides unverified coverage", { country: "China" }, makeCard({ availability: { regions: ["APAC"], exclusions: ["China"], ...unverified } }), "excluded"],
  ["excluded region for a member country", { country: "Germany" }, makeCard({ availability: { regions: ["EU", "UK"], exclusions: ["EU"], ...verified } }), "excluded"],
  ["country supported while regions are absent", { country: "Japan" }, makeCard({ availability: { countries: ["Japan"], ...verified } }), "eligible"],
  ["country omitted from a verified country-only list", { country: "Japan" }, makeCard({ availability: { countries: ["Singapore"], ...verified } }), "excluded"],
  ["country listed although its region is excluded", { country: "Germany" }, makeCard({ availability: { countries: ["Germany"], exclusions: ["EU"], ...verified } }), "excluded"],
  ["case-insensitive country and exclusion matching", { country: "singapore" }, makeCard({ availability: { countries: ["SINGAPORE"], exclusions: ["china"], ...verified } }), "eligible"],
  ["region-only user where the card lists some countries in that region", { region: "EU" }, makeCard({ availability: { regions: ["EU"], countries: ["Germany"], ...verified } }), "needs_verification"],
  ["region-only user with an excluded country in that region", { region: "APAC" }, makeCard({ availability: { regions: ["APAC"], exclusions: ["China"], ...verified } }), "needs_verification"],
  ["region-only user outside verified coverage", { region: "LATAM" }, makeCard({ availability: { regions: ["EU"], ...verified } }), "excluded"],
  ["US region chip means the United States", { region: "US" }, makeCard({ availability: { countries: ["United States"], ...verified } }), "eligible"],
  ["no location answer", { usPerson: false }, makeCard({ availability: { regions: ["EU"], ...verified } }), "needs_verification"],
  ["typed country we cannot place, region-based coverage", { country: "Atlantis" }, makeCard({ availability: { regions: ["EU"], ...verified } }), "needs_verification"],
]);

runTable("US person", [
  ["confirmed US person, provider blocks", { country: "United States", usPerson: true }, makeCard({ availability: { regions: ["US"], blocksUSPersons: true, ...verified } }), "excluded"],
  ["confirmed US person, provider accepts", { country: "United States", usPerson: true }, makeCard({ availability: { regions: ["US"], blocksUSPersons: false, ...verified } }), "eligible"],
  ["confirmed US person, provider unknown", { country: "United States", usPerson: true }, makeCard({ availability: { regions: ["US"], blocksUSPersons: null, ...verified } }), "needs_verification"],
  ["non-US person, provider blocks", { country: "Germany", usPerson: false }, makeCard({ availability: { regions: ["EU"], blocksUSPersons: true, ...verified } }), "eligible"],
  ["non-US person, provider unknown", { country: "Germany", usPerson: false }, makeCard({ availability: { regions: ["EU"], blocksUSPersons: null, ...verified } }), "eligible"],
  ["answer unknown, provider blocks", { country: "Germany", usPerson: "unknown" }, makeCard({ availability: { regions: ["EU"], blocksUSPersons: true, ...verified } }), "needs_verification"],
  ["answer unknown, provider accepts", { country: "Germany", usPerson: "unknown" }, makeCard({ availability: { regions: ["EU"], blocksUSPersons: false, ...verified } }), "eligible"],
  ["US person living abroad, provider blocks", { country: "Germany", usPerson: true }, makeCard({ availability: { regions: ["EU"], blocksUSPersons: true, ...verified } }), "excluded"],
  ["confirmed block with unverified availability section", { country: "United States", usPerson: true }, makeCard({ availability: { regions: ["US"], blocksUSPersons: true, ...unverified } }), "excluded"],
  ["lives in the US, tax answer missing, provider blocks", { country: "United States" }, makeCard({ availability: { regions: ["US"], blocksUSPersons: true, ...verified } }), "needs_verification"],
  ["lives in the US but answered non-US person, provider blocks", { country: "United States", usPerson: false }, makeCard({ availability: { regions: ["US"], blocksUSPersons: true, ...verified } }), "needs_verification"],
  ["lives in the US but answered non-US person, provider accepts", { country: "United States", usPerson: false }, makeCard({ availability: { regions: ["US"], blocksUSPersons: false, ...verified } }), "eligible"],
  ["Canada, tax answer missing, provider blocks", { country: "Canada" }, makeCard({ availability: { countries: ["Canada"], blocksUSPersons: true, ...verified } }), "needs_verification"],
  ["Canada, non-US person, provider blocks (no inference from the US region grouping)", { country: "Canada", usPerson: false }, makeCard({ availability: { countries: ["Canada"], blocksUSPersons: true, ...verified } }), "eligible"],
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
  ["unknown support", { ...de, requiredFeatures: ["physical_card"] }, physical(null, false), "needs_verification"],
  ["unverified support", { ...de, requiredFeatures: ["physical_card"] }, physical(true, true), "needs_verification"],
  ["unverified non-support", { ...de, requiredFeatures: ["physical_card"] }, physical(false, true), "needs_verification"],
]);

runTable("must-have Apple Pay / Google Pay", [
  ["verified Apple Pay", { ...de, requiredFeatures: ["apple_pay"] }, wallets(true, false), "eligible"],
  ["verified Google Pay only (the option is either wallet)", { ...de, requiredFeatures: ["apple_pay"] }, wallets(false, true), "eligible"],
  ["Apple Pay unsupported, Google Pay unknown", { ...de, requiredFeatures: ["apple_pay"] }, wallets(false, null), "needs_verification"],
  ["legacy Google Pay requirement, Apple Pay only", { ...de, requiredFeatures: ["google_pay"] }, wallets(true, false), "excluded"],
  ["verified neither wallet", { ...de, requiredFeatures: ["apple_pay"] }, wallets(false, false), "excluded"],
  ["unknown support", { ...de, requiredFeatures: ["apple_pay"] }, wallets(null, null), "needs_verification"],
  ["unverified support", { ...de, requiredFeatures: ["apple_pay"] }, wallets(true, true, true), "needs_verification"],
  ["unverified non-support", { ...de, requiredFeatures: ["apple_pay"] }, wallets(false, false, true), "needs_verification"],
]);

runTable("must-have stablecoin top-up", [
  ["verified support", { ...de, requiredFeatures: ["stablecoin_top_up"] }, topUp(["stablecoins"], false), "eligible"],
  ["verified non-support", { ...de, requiredFeatures: ["stablecoin_top_up"] }, topUp(["bank_transfer"], false), "excluded"],
  ["unknown support (no methods recorded)", { ...de, requiredFeatures: ["stablecoin_top_up"] }, topUp([], false), "needs_verification"],
  ["unverified support", { ...de, requiredFeatures: ["stablecoin_top_up"] }, topUp(["stablecoins"], true), "needs_verification"],
  ["unverified non-support", { ...de, requiredFeatures: ["stablecoin_top_up"] }, topUp(["bank_transfer"], true), "needs_verification"],
]);

runTable("must-have metal card", [
  ["verified support", { ...de, requiredFeatures: ["metal_card"] }, metalTiers({ metalCardAvailable: true, physicalCardMaterial: "metal" }), "eligible"],
  ["verified non-support", { ...de, requiredFeatures: ["metal_card"] }, metalTiers({ metalCardAvailable: false, physicalCardMaterial: "plastic" }), "excluded"],
  ["unknown support", { ...de, requiredFeatures: ["metal_card"] }, metalTiers({ metalCardAvailable: "unknown", physicalCardMaterial: "unknown" }), "needs_verification"],
  ["unverified support", { ...de, requiredFeatures: ["metal_card"] }, metalTiers({ metalCardAvailable: true, physicalCardMaterial: "metal", needsVerification: true }), "needs_verification"],
  ["unverified non-support", { ...de, requiredFeatures: ["metal_card"] }, metalTiers({ metalCardAvailable: false, physicalCardMaterial: "plastic", needsVerification: true }), "needs_verification"],
  ["plastic card with unknown metal option", { ...de, requiredFeatures: ["metal_card"] }, metalTiers({ metalCardAvailable: "unknown", physicalCardMaterial: "plastic" }), "needs_verification"],
  ["unknown tier does not hide a verified metal tier", { ...de, requiredFeatures: ["metal_card"] }, metalTiers({ metalCardAvailable: "unknown" }, { metalCardAvailable: true }), "eligible"],
  ["unknown tier does not turn verified non-support into eligibility", { ...de, requiredFeatures: ["metal_card"] }, metalTiers({ metalCardAvailable: false }, { metalCardAvailable: "unknown" }), "needs_verification"],
]);

runTable("must-have self-custody only", [
  ["verified self-custody", { ...de, custodyPreferenceLevel: 4 }, custody("self_custody", false), "eligible"],
  ["verified provider custody", { ...de, custodyPreferenceLevel: 4 }, custody("provider_custody", false), "excluded"],
  ["unknown custody model", { ...de, custodyPreferenceLevel: 4 }, custody("unknown", false), "needs_verification"],
  ["unverified self-custody", { ...de, custodyPreferenceLevel: 4 }, custody("self_custody", true), "needs_verification"],
  ["unverified provider custody", { ...de, custodyPreferenceLevel: 4 }, custody("provider_custody", true), "needs_verification"],
  ["hybrid custody (unchanged: partial match)", { ...de, custodyPreferenceLevel: 4 }, custody("hybrid", false), "eligible"],
]);

const noLockup = { ...de, lockupTolerance: "no" };
const freeOnly = { ...de, tierPreference: "free_only" };
const tiered = (...tiers: Partial<CardTier>[]) =>
  makeCard({ availability: eu, tiers: tiers.map((tier, index) => makeTier({ id: `t${index}`, name: `Tier ${index}`, ...tier })) });

runTable("tiers", [
  ["one compatible tier among incompatible ones", noLockup, tiered({ requiresTokenLockup: true }, { requiresTokenLockup: false }, { requiresTokenLockup: true }), "eligible"],
  ["every tier incompatible", noLockup, tiered({ requiresTokenLockup: true }, { requiresTokenLockup: true }), "excluded"],
  ["free and paid alternatives for a free-only user", freeOnly, tiered({ monthlyFee: 9 }, { monthlyFee: 0 }), "eligible"],
  ["lockup and non-lockup alternatives", noLockup, tiered({ requiresTokenLockup: true }, { requiresTokenLockup: false }), "eligible"],
  ["unknown lockup requirement for a lockup-refusing user", noLockup, tiered({ requiresTokenLockup: "unknown" }), "needs_verification"],
  ["unknown lockup beside a verified lockup tier", noLockup, tiered({ requiresTokenLockup: true }, { requiresTokenLockup: "unknown" }), "needs_verification"],
  ["unknown lockup does not hide a verified no-lockup tier", noLockup, tiered({ requiresTokenLockup: "unknown" }, { requiresTokenLockup: false }), "eligible"],
  ["unknown subscription for a free-only user", freeOnly, tiered({ requiresSubscription: "unknown" }), "needs_verification"],
  ["subscription tier for a free-only user", freeOnly, tiered({ requiresSubscription: true }), "excluded"],
  ["subscription tier when paid tiers are fine", { ...de, tierPreference: "paid_ok" }, tiered({ requiresSubscription: true, monthlyFee: 10 }), "eligible"],
  ["unknown monthly fee for a free-only user", freeOnly, tiered({ monthlyFee: null }), "needs_verification"],
  ["product with no tier data, free-only user", freeOnly, makeCard({ availability: eu, tiers: [] }), "needs_verification"],
  ["product with no tier data, lockup unknown", noLockup, makeCard({ availability: eu, tiers: [], features: { lockupRequired: null } }), "needs_verification"],
  ["product with no tier data, lockup required", noLockup, makeCard({ availability: eu, tiers: [], features: { lockupRequired: true } }), "excluded"],
  ["product with no tier data, no tier preferences", de, makeCard({ availability: eu, tiers: [] }), "eligible"],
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

test("tiers: a metal must-have selects a tier that offers metal", () => {
  const card = tiered(
    { metalCardAvailable: false, physicalCardMaterial: "plastic", monthlyFee: 0 },
    { metalCardAvailable: true, physicalCardMaterial: "metal", monthlyFee: 20 },
  );
  assert.equal(selectedTierId({ ...de, requiredFeatures: ["metal_card"] }, card), "t1");
});

test("tiers: every-tier exclusions keep one tier-specific reason per tier, in tier order", () => {
  const user = buildUserProfileFromAnswers(noLockup);
  const reasons = getExclusionReasons(user, tiered({ requiresTokenLockup: true }, { requiresTokenLockup: true }));
  assert.deepEqual(reasons.map(({ code, tierId }) => [code, tierId]), [["lockup.required", "t0"], ["lockup.required", "t1"]]);
  assert.deepEqual(reasons.map((reason) => reason.reason), [
    "Tier 0 requires a token lockup — you said no to lockups.",
    "Tier 1 requires a token lockup — you said no to lockups.",
  ]);
});

test("tiers: a lockup tier refused twice (no-lockup and free-only) yields one reason", () => {
  const user = buildUserProfileFromAnswers({ ...noLockup, tierPreference: "free_only" });
  const reasons = getExclusionReasons(user, tiered({ requiresTokenLockup: true }));
  assert.deepEqual(reasons.map(({ code }) => code), ["lockup.required"]);
});

test("tiers: rejected tiers of an eligible product keep their reasons", () => {
  const [match] = getRecommendations(buildUserProfileFromAnswers(noLockup), [tiered({ requiresTokenLockup: true }, {})]).recommendedCards;
  assert.equal(match.selectedTier?.id, "t1");
  assert.deepEqual(match.eligibility.rejectedTiers.map(({ code, tierName }) => [code, tierName]), [["lockup.required", "Tier 0"]]);
});

test("tiers: verified-compatible tiers are preferred over tiers needing verification", () => {
  // The unknown-lockup tier would score higher (no fee) but cannot be confirmed.
  const card = tiered({ requiresTokenLockup: "unknown", monthlyFee: 0 }, { requiresTokenLockup: false, monthlyFee: 15 });
  const [match] = getRecommendations(buildUserProfileFromAnswers(noLockup), [card]).recommendedCards;
  assert.equal(match.selectedTier?.id, "t1");
  assert.equal(match.eligibility.status, "eligible");
});

test("exclusion reasons identify product, category, requirement, verified fact, and tier", () => {
  const card = makeCard({ id: "gold-card", availability: { regions: ["APAC"], exclusions: ["China"], ...verified } });
  const [reason] = getExclusionReasons(buildUserProfileFromAnswers({ country: "China" }), card);
  assert.deepEqual(reason, {
    cardId: "gold-card",
    category: "eligibility",
    code: "location.country_excluded",
    requirement: "You live in China",
    fact: "Availability excludes China",
    reason: "Not available in China — the provider explicitly excludes it.",
  });

  const tierReason = getExclusionReasons(buildUserProfileFromAnswers(freeOnly), tiered({ monthlyFee: 9 }))[0];
  assert.equal(tierReason.tierId, "t0");
  assert.equal(tierReason.tierName, "Tier 0");
  assert.equal(tierReason.code, "tier.monthly_fee");
});

test("product-level reasons are deterministic, de-duplicated, and ordered by category", () => {
  const card = makeCard({
    availability: { regions: ["US"], blocksUSPersons: true, ...verified },
    features: { physicalCard: false, applePay: false, googlePay: false },
    basics: { custodyModel: "provider_custody" },
  });
  const answers = { country: "Germany", usPerson: true, requiredFeatures: ["apple_pay", "physical_card", "apple_pay"], custodyPreferenceLevel: 4 };
  const first = getExclusionReasons(buildUserProfileFromAnswers(answers), card).map(({ code }) => code);
  assert.deepEqual(first, [
    "location.not_covered",
    "us_person.blocked",
    "custody.provider_custody",
    "features.mobile_wallet.not_supported",
    "features.physical_card.not_supported",
  ]);
  assert.deepEqual(getExclusionReasons(buildUserProfileFromAnswers({ ...answers, requiredFeatures: ["physical_card", "apple_pay"] }), card).map(({ code }) => code), first);
});

test("needs-verification cards explain what could not be confirmed", () => {
  const card = makeCard({ availability: { regions: ["EU"], blocksUSPersons: null, ...unverified }, features: { applePay: null, googlePay: null } });
  const [match] = getRecommendations(buildUserProfileFromAnswers({ country: "Singapore", usPerson: true, requiredFeatures: ["apple_pay"] }), [card]).recommendedCards;
  assert.equal(match.eligibility.status, "needs_verification");
  assert.deepEqual(match.eligibility.warnings.map(({ code }) => code), [
    "location.unverified_coverage",
    "us_person.provider_unknown",
    "features.mobile_wallet.unknown",
  ]);
  assert.match(match.eligibility.warnings[0].message, /Singapore isn't in the provider's listed coverage/);
});

test("contradictory US answers are surfaced rather than guessed", () => {
  const card = makeCard({ availability: { regions: ["US"], blocksUSPersons: true, ...verified } });
  const [match] = getRecommendations(buildUserProfileFromAnswers({ country: "United States", usPerson: false }), [card]).recommendedCards;
  assert.equal(match.eligibility.warnings[0].code, "us_person.answer_contradiction");
});

test("needs-verification cards keep the same score and rank as before", () => {
  // Status is a flag, not a penalty: an unknown wallet must-have leaves the score untouched.
  const known = makeCard({ id: "known", availability: eu, features: { applePay: true } });
  const unknown = makeCard({ id: "unknown", availability: eu, features: { applePay: null } });
  const withMustHave = getRecommendations(buildUserProfileFromAnswers({ ...de, requiredFeatures: ["apple_pay"] }), [known, unknown]);
  const withoutMustHave = getRecommendations(buildUserProfileFromAnswers(de), [known, unknown]);
  assert.deepEqual(
    withMustHave.recommendedCards.map(({ card, score }) => [card.id, score.total]),
    withoutMustHave.recommendedCards.map(({ card, score }) => [card.id, score.total]),
  );
});

test("not-covered reasons keep proper nouns and explain approximate regions", () => {
  const [plain] = getExclusionReasons(buildUserProfileFromAnswers({ country: "United States" }), makeCard({ availability: { regions: ["EU"], ...verified } }));
  assert.equal(plain.reason, "Not available in United States — it isn't in the provider's verified list of supported countries and regions.");
  const [approximate] = getExclusionReasons(buildUserProfileFromAnswers({ country: "Switzerland" }), makeCard({ availability: { regions: ["EU"], ...verified } }));
  assert.equal(approximate.reason, "Not available in Switzerland — the provider's coverage lists Europe (EU/EEA), which doesn't include Switzerland.");
});
