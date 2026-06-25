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
  const picks = recommendedCards.slice(0, 3);
  assert.ok(picks.length >= 2, "need at least two cards to compare");

  const model = buildComparison(picks, user);

  assert.equal(model.heads.length, picks.length);
  assert.ok(model.rows.length > 0, "expected at least one differing row");

  // Fit score differs across ranked cards, so it must be a differing row, not collapsed.
  assert.ok(
    model.rows.some((row) => row.key === "score"),
    "fit score should be a differing row",
  );
  assert.ok(
    !model.identical.some((item) => item.label === "Fit score"),
    "fit score must never be collapsed as identical",
  );

  // Every differing row has exactly one cell per card.
  for (const row of model.rows) {
    assert.equal(row.cells.length, picks.length, `${row.key} must have one cell per card`);
  }

  // The relevance gate hides "Apple Pay" when the user never asked about it.
  const userKeys = [...model.rows, ...model.identical.map((item) => ({ label: item.label }))];
  assert.ok(!userKeys.some((row) => "label" in row && row.label === "Apple Pay"));
});

test("the highest fit score is marked as the best cell", () => {
  const user = stablecoinSpenderProfile();
  const { recommendedCards } = getRecommendations(user, getAllLocalCards());
  const picks = recommendedCards.slice(0, 3);
  const model = buildComparison(picks, user);

  const scoreRow = model.rows.find((row) => row.key === "score");
  assert.ok(scoreRow, "expected a fit score row");

  const bestCount = scoreRow!.cells.filter((cell) => cell.best).length;
  assert.ok(bestCount >= 1, "at least one card should be marked best on fit score");
  // Recommendations are rank-ordered, so the first (highest) card wins the row.
  assert.equal(scoreRow!.cells[0].best, true);
});
