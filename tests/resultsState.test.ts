import assert from "node:assert/strict";
import test from "node:test";
import { buildRecommendationResponse, recommendationError } from "../lib/recommendationContract";
import { deriveResultsState, evaluationSummary, profileCompletenessLabel, readStoredQuizProfile } from "../lib/resultsState";
import { buildUserProfileFromAnswers } from "../lib/scoring";
import { createEmptyUserProfile } from "../lib/userProfile";
import { makeCard } from "./fixtures/cards";

const profile = buildUserProfileFromAnswers({ country: "Germany", usPerson: false, assets: ["USDC"] });

/** Round-trips through JSON exactly like the browser does. */
function wire(value: unknown): unknown {
  return JSON.parse(JSON.stringify(value));
}

test("missing, unreadable, or blank quiz state has no usable profile", () => {
  assert.equal(readStoredQuizProfile(null), null);
  assert.equal(readStoredQuizProfile(""), null);
  assert.equal(readStoredQuizProfile("{not json"), null);
  assert.equal(readStoredQuizProfile("[]"), null);
  assert.equal(readStoredQuizProfile("null"), null);
  assert.equal(readStoredQuizProfile("42"), null);
  // The quiz writes a blank profile as soon as it is opened.
  assert.equal(readStoredQuizProfile(JSON.stringify(createEmptyUserProfile())), null);
});

test("answered or explicitly skipped quiz state is usable", () => {
  assert.equal(readStoredQuizProfile(JSON.stringify({ ...createEmptyUserProfile(), country: "Singapore" }))?.country, "Singapore");
  assert.ok(readStoredQuizProfile(JSON.stringify({ ...createEmptyUserProfile(), skippedQuestions: ["region"] })));
});

test("eligible recommendations derive the matches state", () => {
  const body = wire(buildRecommendationResponse(profile, [makeCard({ availability: { regions: ["EU"] } })]));
  const state = deriveResultsState(200, body);
  assert.equal(state.kind, "matches");
  assert.equal(profileCompletenessLabel(state), `Profile ${Math.round((body as { profileCompleteness: number }).profileCompleteness)}% complete`);
});

test("evaluated-but-all-excluded derives the no-match state with exclusions available", () => {
  const body = wire(buildRecommendationResponse(profile, [makeCard({ availability: { regions: ["US"] } })]));
  const state = deriveResultsState(200, body);
  assert.equal(state.kind, "no_eligible_matches");
  if (state.kind === "no_eligible_matches") {
    assert.equal(state.data.result.excludedCards.length, 1);
    assert.equal(evaluationSummary(state.data.counts), "We checked 1 published card and it was excluded by your answers.");
  }
  assert.match(profileCompletenessLabel(state) ?? "", /^Profile \d+% complete$/);
});

test("an empty catalogue derives catalogue_empty and never a personalised no-match", () => {
  const state = deriveResultsState(200, wire(buildRecommendationResponse(profile, [])));
  assert.equal(state.kind, "catalogue_empty");
});

test("no completeness or confidence claim is shown when zero products were evaluated", () => {
  const complete = buildUserProfileFromAnswers({
    country: "Germany", usPerson: false, assets: ["USDC"], priorities: ["lowest_fees"], monthlySpendBand: "1000_3000",
    topUpMethods: ["stablecoins"], rewardPreferences: ["general_cashback"], tierPreference: "paid_ok",
  });
  const response = buildRecommendationResponse(complete, []);
  assert.equal(response.profileCompleteness, 100);
  assert.equal(profileCompletenessLabel(deriveResultsState(200, wire(response))), null);
  assert.equal(evaluationSummary(response.counts), "No published cards were available to evaluate.");
});

test("repository failures and unusable responses derive the retryable unavailable state", () => {
  const failure = recommendationError("catalogue_unavailable", "Recommendations are temporarily unavailable.");
  assert.equal(deriveResultsState(503, failure).kind, "unavailable");
  assert.equal(deriveResultsState(500, failure).kind, "unavailable");
  assert.equal(deriveResultsState(502, undefined).kind, "unavailable");
  // A 200 that does not match the contract (e.g. an HTML error page or an old deployment).
  assert.equal(deriveResultsState(200, undefined).kind, "unavailable");
  assert.equal(deriveResultsState(200, { profile: {}, result: { recommendedCards: [], excludedCards: [] } }).kind, "unavailable");
  assert.equal(profileCompletenessLabel({ kind: "unavailable" }), null);
});

test("counts that disagree with the lists are not rendered", () => {
  const body = wire(buildRecommendationResponse(profile, [makeCard({ availability: { regions: ["EU"] } })])) as {
    counts: { productsEvaluated: number };
  };
  body.counts.productsEvaluated = 5;
  assert.equal(deriveResultsState(200, body).kind, "unavailable");
});

test("rejected requests send the user back to the quiz", () => {
  assert.equal(deriveResultsState(400, recommendationError("invalid_request", "bad")).kind, "missing_profile");
  assert.equal(deriveResultsState(400, recommendationError("missing_profile", "none")).kind, "missing_profile");
  assert.equal(deriveResultsState(413, undefined).kind, "missing_profile");
});

test("evaluation summaries use accurate counts", () => {
  const cards = [
    makeCard({ id: "a", availability: { regions: ["EU"] } }),
    makeCard({ id: "b", availability: { regions: ["EU"] } }),
    makeCard({ id: "c", availability: { regions: ["US"] } }),
  ];
  assert.equal(evaluationSummary(buildRecommendationResponse(profile, cards).counts), "2 of 3 published cards fit your answers.");
  const allExcluded = buildRecommendationResponse(profile, [cards[2], { ...cards[2], id: "d" }]);
  assert.equal(evaluationSummary(allExcluded.counts), "We checked 2 published cards and all 2 were excluded by your answers.");
});

test("evaluation summaries say how many listed cards still need an eligibility check", () => {
  const counts = { productsLoaded: 5, productsEvaluated: 5, eligible: 3, excluded: 2, tiersEvaluated: 3, eligibleTiers: 3, needsVerification: 2 };
  assert.equal(evaluationSummary(counts), "3 of 5 published cards fit your answers; 2 need an eligibility check.");
  assert.equal(evaluationSummary({ ...counts, needsVerification: 3 }), "3 of 5 published cards fit your answers; all need an eligibility check.");
  assert.equal(evaluationSummary({ ...counts, eligible: 1, excluded: 4, needsVerification: 1 }), "1 of 5 published cards fit your answers; it needs an eligibility check.");
});
