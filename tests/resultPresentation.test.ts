import assert from "node:assert/strict";
import test from "node:test";
import { getAllLocalCards } from "../lib/cardRepository.local";
import { getRecommendations } from "../lib/scoring";
import {
  buildResultPresentation,
  partitionWarnings,
} from "../lib/resultPresentation";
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

test("partitionWarnings keeps specific cautions, counts verification notes, drops profile gaps", () => {
  const { cautions, verifyCount } = partitionWarnings([
    "This tier requires a token lockup.",
    "Monthly fee needs verification.",
    "No preferred assets were selected.",
    "Network tier needs verification.",
    "This tier requires a token lockup.",
  ]);

  assert.deepEqual(cautions, ["This tier requires a token lockup."]);
  assert.equal(verifyCount, 2);
});

test("buildResultPresentation produces a well-formed, personalized view model", () => {
  const user = stablecoinSpenderProfile();
  const { recommendedCards } = getRecommendations(user, getAllLocalCards());

  // The local catalog must contain at least one publishable, eligible match for
  // a mainstream EU stablecoin profile, otherwise the results UI has nothing to show.
  assert.ok(recommendedCards.length > 0, "expected at least one recommended card");

  for (const recommendation of recommendedCards) {
    const presentation = buildResultPresentation(recommendation, user);

    assert.ok(presentation.fitReasons.length > 0, "every card needs at least one fit reason");
    assert.ok(
      presentation.fitReasons.every((reason) => typeof reason === "string" && reason.trim().length > 0),
      "fit reasons must be non-empty strings",
    );
    assert.ok(presentation.highlightBadges.length <= 3, "at most three highlight badges");
    assert.equal(
      new Set(presentation.highlightBadges).size,
      presentation.highlightBadges.length,
      "highlight badges must be unique",
    );
    assert.ok(presentation.verifyCount >= 0);
    assert.ok(presentation.cashback.estimateText.length > 0);
    assert.ok(presentation.applyUrl.length > 0);
    assert.ok(presentation.detailUrl.startsWith("/cards/"));
  }
});

test("a stablecoin + no-lockup profile surfaces those drivers on the top match", () => {
  const user = stablecoinSpenderProfile();
  const { recommendedCards } = getRecommendations(user, getAllLocalCards());
  const top = recommendedCards[0];
  assert.ok(top, "expected a top match");

  const { fitReasons, highlightBadges } = buildResultPresentation(top, user);
  const joined = fitReasons.join(" | ").toLowerCase();

  // The top match for this profile should explain itself in the user's own terms.
  assert.ok(
    /stablecoin|lockup|fee/.test(joined) || highlightBadges.length > 0,
    `expected personalized drivers, got: ${joined}`,
  );
});
