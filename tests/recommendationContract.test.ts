import assert from "node:assert/strict";
import test from "node:test";
import { mapCryptoCardToPayloadData } from "../lib/cardMapper.local-to-payload";
import { mapPayloadCardToCryptoCard } from "../lib/cardMapper.payload";
import { getAllLocalCards } from "../lib/cardRepository.local";
import {
  buildRecommendationResponse,
  MAX_RECOMMENDATION_BODY_BYTES,
  parseRecommendationRequest,
  type RecommendationSuccessResponse,
} from "../lib/recommendationContract";
import { buildUserProfileFromAnswers, getRecommendations } from "../lib/scoring";
import { makeCard, makeTier } from "./fixtures/cards";

const germany = buildUserProfileFromAnswers({ country: "Germany", usPerson: false });

function assertCountsAreConsistent(response: RecommendationSuccessResponse) {
  const { counts, result } = response;
  assert.equal(counts.eligible, result.recommendedCards.length);
  assert.equal(counts.excluded, result.excludedCards.length);
  assert.equal(counts.eligible + counts.excluded, counts.productsEvaluated);
  assert.ok(counts.productsEvaluated <= counts.productsLoaded);
  assert.ok(counts.eligibleTiers <= counts.tiersEvaluated);
}

test("populated catalogue with eligible products reports matches and accurate counts", () => {
  const cards = [
    makeCard({ id: "eu-a", availability: { regions: ["EU"] }, tiers: [makeTier({ id: "free" }), makeTier({ id: "paid", monthlyFee: 10 })] }),
    makeCard({ id: "eu-b", availability: { regions: ["EU"] } }),
    makeCard({ id: "us-only", availability: { regions: ["US"] } }),
  ];
  const response = buildRecommendationResponse(germany, cards);

  assert.equal(response.version, 1);
  assert.equal(response.outcome, "matches");
  assert.deepEqual(response.counts, {
    productsLoaded: 3,
    productsEvaluated: 3,
    eligible: 2,
    excluded: 1,
    // us-only is excluded at card level, so only eu-a (2 tiers) and eu-b (1 tier) reach tier checks.
    tiersEvaluated: 3,
    eligibleTiers: 3,
    needsVerification: 0,
  });
  assertCountsAreConsistent(response);
  assert.deepEqual(response.result.excludedCards.map(({ card }) => card.id), ["us-only"]);
});

test("the contract does not change recommendation ordering", () => {
  const cards = getAllLocalCards();
  const response = buildRecommendationResponse(germany, cards);
  const direct = getRecommendations(germany, cards);
  assert.deepEqual(
    response.result.recommendedCards.map(({ card, selectedTier, score }) => [card.id, selectedTier?.id, score.total]),
    direct.recommendedCards.map(({ card, selectedTier, score }) => [card.id, selectedTier?.id, score.total]),
  );
});

test("a populated catalogue where every product is excluded is a no-match, not an empty catalogue", () => {
  const cards = [
    makeCard({ id: "us-only", availability: { regions: ["US"] } }),
    makeCard({ id: "no-physical", availability: { regions: ["EU"] }, features: { physicalCard: false } }),
    makeCard({ id: "lockup", availability: { regions: ["EU"] }, tiers: [makeTier({ requiresTokenLockup: true })] }),
  ];
  const profile = buildUserProfileFromAnswers({ country: "Germany", requiredFeatures: ["physical_card"], lockupTolerance: "no" });
  const response = buildRecommendationResponse(profile, cards);

  assert.equal(response.outcome, "no_eligible_matches");
  assert.equal(response.counts.productsEvaluated, 3);
  assert.equal(response.counts.eligible, 0);
  assert.equal(response.counts.excluded, 3);
  assert.equal(response.counts.eligibleTiers, 0);
  assertCountsAreConsistent(response);
  for (const excluded of response.result.excludedCards) assert.ok(excluded.reasons.length > 0, `${excluded.card.id} has a reason`);
});

test("an empty published catalogue is reported as catalogue_empty", () => {
  const response = buildRecommendationResponse(germany, []);
  assert.equal(response.outcome, "catalogue_empty");
  assert.deepEqual(response.counts, {
    productsLoaded: 0, productsEvaluated: 0, eligible: 0, excluded: 0, tiersEvaluated: 0, eligibleTiers: 0, needsVerification: 0,
  });
  assert.equal(response.result.categoryWinners.bestOverall, null);
});

test("loaded products that are not published are not evaluated", () => {
  const cards = [makeCard({ id: "draft", status: "draft" }), makeCard({ id: "stale", status: "stale" })];
  const response = buildRecommendationResponse(germany, cards);
  assert.equal(response.outcome, "catalogue_empty");
  assert.equal(response.counts.productsLoaded, 2);
  assert.equal(response.counts.productsEvaluated, 0);
  assertCountsAreConsistent(response);
});

test("a representative APAC profile gets eligible matches from the local catalogue", () => {
  const parsed = parseRecommendationRequest(JSON.stringify({
    country: "Singapore",
    usPerson: false,
    monthlySpendBand: "1000_3000",
    useCases: ["daily_spending", "travel"],
    assets: ["USDC", "USDT"],
    chains: ["Ethereum", "Solana"],
    topUpMethods: ["stablecoins"],
    requiredFeatures: ["apple_pay"],
    priorities: ["lowest_fees"],
    benefitPreferenceAnswer: "none",
    rewardPreferences: ["general_cashback", "airlines_travel"],
    tierPreference: "paid_ok",
    lockupTolerance: "no",
    custodyPreferenceLevel: 1,
  }));
  assert.ok(parsed.ok);
  assert.equal(parsed.profile.region, "APAC");

  const response = buildRecommendationResponse(parsed.profile, getAllLocalCards());
  assert.equal(response.outcome, "matches");
  assert.ok(response.counts.eligible > 0);
  assertCountsAreConsistent(response);
  for (const { card, eligibility } of response.result.recommendedCards) {
    // A listed card either covers Singapore or says its availability needs verification.
    const covers = card.availability.regions.includes("APAC") || card.availability.countries.includes("Singapore");
    const flagged = eligibility.warnings.some(({ category }) => category === "eligibility");
    assert.ok(covers || flagged, `${card.slug} covers Singapore or flags availability`);
  }
});

test("profile completeness is reported separately from match quality", () => {
  const response = buildRecommendationResponse(germany, []);
  assert.equal(response.profileCompleteness, response.result.confidenceScore);
  assert.ok(response.profileCompleteness < 100, "a two-answer profile is not complete");
});

test("responses carry mapped public card data, never raw Payload documents or internal notes", () => {
  const source = getAllLocalCards()[0];
  const document = {
    ...mapCryptoCardToPayloadData(source),
    id: source.id,
    _status: "published",
    editorial: { ...mapCryptoCardToPayloadData(source).editorial, internalNotes: "INTERNAL-ONLY reviewer note" },
  };
  const card = { ...mapPayloadCardToCryptoCard(document), availability: { ...source.availability, regions: ["EU"], countries: [], exclusions: [] } };
  const serialized = JSON.stringify(buildRecommendationResponse(germany, [card]));

  assert.ok(!serialized.includes("INTERNAL-ONLY"));
  assert.ok(!serialized.includes("internalNotes"));
  assert.ok(!serialized.includes("\"_status\""));
  assert.ok(!serialized.includes("\"lifecycleStatus\""));
});

test("malformed recommendation requests are rejected with invalid_request", () => {
  const cases: Array<[string, string]> = [
    ["not json", "{country:"],
    ["array body", "[]"],
    ["null body", "null"],
    ["string body", "\"Singapore\""],
    ["non-string country", JSON.stringify({ country: 42 })],
    ["non-array assets", JSON.stringify({ country: "Singapore", assets: "USDC" })],
    ["non-string array items", JSON.stringify({ country: "Singapore", assets: ["USDC", 7] })],
    ["non-finite number", "{\"country\":\"Singapore\",\"custodyPreferenceLevel\":\"high\"}"],
    ["overlong string", JSON.stringify({ country: "x".repeat(500) })],
    ["too many array items", JSON.stringify({ country: "Singapore", chains: Array.from({ length: 60 }, (_, index) => `c${index}`) })],
    ["oversized body", JSON.stringify({ country: "Singapore", note: "x".repeat(MAX_RECOMMENDATION_BODY_BYTES) })],
  ];
  for (const [label, body] of cases) {
    const parsed = parseRecommendationRequest(body);
    assert.equal(parsed.ok, false, label);
    if (!parsed.ok) {
      assert.equal(parsed.code, "invalid_request", label);
      assert.ok(parsed.message.length > 0, label);
    }
  }
});

test("a well-formed request without quiz answers is missing_profile", () => {
  for (const body of ["{}", JSON.stringify({ assets: [], unrelated: "value" }), JSON.stringify({ country: null })]) {
    const parsed = parseRecommendationRequest(body);
    assert.equal(parsed.ok, false, body);
    if (!parsed.ok) assert.equal(parsed.code, "missing_profile", body);
  }
});

test("stored quiz profiles, legacy aliases, nulls and all-skipped quizzes are accepted", () => {
  const accepted = [
    { country: "Singapore", usPerson: false, assets: ["USDC"], custodyPreferenceLevel: 2 },
    { country: "Germany", usPerson: "no", monthlySpend: "$1,000–$3,000", mainUseCase: ["Travel"] },
    { country: "Japan", region: null, extraKeyFromOlderSession: { nested: true } },
    { skippedQuestions: ["region", "usPerson", "useCases"] },
  ];
  for (const body of accepted) {
    const parsed = parseRecommendationRequest(JSON.stringify(body));
    assert.ok(parsed.ok, JSON.stringify(body));
  }
});
