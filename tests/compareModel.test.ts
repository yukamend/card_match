import assert from "node:assert/strict";
import test from "node:test";
import { getAllLocalCards } from "../lib/cardRepository.local";
import { getRecommendations } from "../lib/scoring";
import { buildComparison } from "../lib/compareModel";
import { createEmptyUserProfile } from "../lib/userProfile";
import type { UserProfile } from "../lib/types";

function stablecoinSpenderProfile(): UserProfile {
  return {
    ...createEmptyUserProfile(),
    country: "Germany",
    region: "EU",
    usPerson: false,
    monthlySpendBand: "1000_3000",
    assets: ["USDC"],
    topUpMethods: ["stablecoins"],
    priorities: ["lowest_fees", "no_lockup"],
    lockupTolerance: "no",
    tierTolerance: "free_only",
    preferredTier: "entry",
  };
}

test("buildComparison separates differing rows from identical specs", () => {
  const user = stablecoinSpenderProfile();
  const { recommendedCards } = getRecommendations(user, getAllLocalCards());
  const picks = recommendedCards.slice(0, 3).map((recommendation, index) => ({
    ...recommendation,
    tierRequirements: {
      ...recommendation.tierRequirements,
      issuanceFee: index === 0 ? 0 : 5,
    },
  }));
  assert.ok(picks.length >= 2, "need at least two cards to compare");

  const model = buildComparison(picks, user);

  assert.equal(model.heads.length, picks.length);
  assert.ok(model.rows.length > 0, "expected at least one differing row");

  // Match score is shown in each comparison header, so it should not repeat as a row.
  assert.ok(model.heads.every((head) => typeof head.score === "number"), "headers should carry match scores");
  assert.ok(!model.rows.some((row) => row.key === "score"), "match score should not repeat as a row");
  assert.ok(
    !model.identical.some((item) => item.label === "Match score"),
    "match score must not be collapsed as identical",
  );

  // Every differing row has exactly one cell per card.
  for (const row of model.rows) {
    assert.equal(row.cells.length, picks.length, `${row.key} must have one cell per card`);
  }

  // The relevance gate hides "Apple Pay" when the user never asked about it.
  const userKeys = [
    ...model.rows,
    ...model.identical.map((item) => ({ label: item.label })),
    ...model.missing.map((item) => ({ label: item.label })),
  ];
  assert.ok(!userKeys.some((row) => "label" in row && row.label === "Apple Pay"));
});

test("buildComparison keeps known identical specs collapsed", () => {
  const user = stablecoinSpenderProfile();
  const { recommendedCards } = getRecommendations(user, getAllLocalCards());
  const picks = recommendedCards.slice(0, 2).map((recommendation) => ({
    ...recommendation,
    tierRequirements: {
      ...recommendation.tierRequirements,
      monthlyFee: 0,
    },
  }));

  const model = buildComparison(picks, user);

  assert.ok(
    model.identical.some((item) => item.label === "Monthly fee" && item.value === "None"),
    "known shared values should remain collapsed as identical specs",
  );
  assert.ok(
    !model.missing.some((item) => item.label === "Monthly fee"),
    "known shared values must not be treated as missing data",
  );
});

test("buildComparison separates shared unknown specs from identical specs", () => {
  const user = stablecoinSpenderProfile();
  const { recommendedCards } = getRecommendations(user, getAllLocalCards());
  const picks = recommendedCards.slice(0, 2).map((recommendation) => ({
    ...recommendation,
    selectedTier: recommendation.selectedTier
      ? { ...recommendation.selectedTier, networkTier: "Unknown" as const }
      : null,
  }));

  const model = buildComparison(picks, user);

  assert.ok(
    model.missing.some((item) => item.label === "Network tier"),
    "shared unknown values should be reported as missing data",
  );
  assert.ok(
    !model.identical.some((item) => item.label === "Network tier"),
    "shared unknown values must not inflate identical specs",
  );
});

test("match scores are exposed in comparison headers only", () => {
  const user = stablecoinSpenderProfile();
  const { recommendedCards } = getRecommendations(user, getAllLocalCards());
  const picks = recommendedCards.slice(0, 3);
  const model = buildComparison(picks, user);

  assert.deepEqual(model.heads.map((head) => head.score), picks.map((pick) => Math.round(pick.score.total)));
  assert.ok(!model.rows.some((row) => row.key === "score"));
});
