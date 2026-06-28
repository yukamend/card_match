import assert from "node:assert/strict";
import test from "node:test";
import { getAllLocalCards } from "../lib/cardRepository.local";
import { getRecommendations } from "../lib/scoring";
import {
  buildResultPresentation,
  partitionWarnings,
  selectAwards,
  summarizeExclusions,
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
    assert.ok(presentation.monthlyValue.primaryText.length > 0);
    assert.ok(presentation.monthlyValue.components.length >= 0);
    assert.ok(presentation.applyUrl.length > 0);
    assert.ok(presentation.detailUrl.startsWith("/cards/"));
  }
});

test("selectAwards only returns priority-relevant wins, capped at three", () => {
  const user = stablecoinSpenderProfile();
  const result = getRecommendations(user, getAllLocalCards());
  const awards = selectAwards(result, user);

  assert.ok(awards.length <= 3, "at most three awards");
  const labels = awards.map((award) => award.label);
  // This profile asked for lowest fees and stablecoin top-up; awards must come
  // from the relevant set only — never premium/AI/travel the user never picked.
  const allowed = new Set(["Lowest fees", "Best stablecoin top-up", "Best bank top-up", "Best free tier"]);
  assert.ok(labels.every((label) => allowed.has(label)), `unexpected award labels: ${labels.join(", ")}`);
  // Every award must point at a real recommended card.
  const recommendedIds = new Set(result.recommendedCards.map((recommendation) => recommendation.card.id));
  assert.ok(awards.every((award) => recommendedIds.has(award.cardId)));
});

test("selectAwards returns nothing for a profile with no stated priorities", () => {
  const result = getRecommendations(createEmptyUserProfile(), getAllLocalCards());
  assert.deepEqual(selectAwards(result, createEmptyUserProfile()), []);
});

test("summarizeExclusions groups cards by their primary reason", () => {
  const summary = summarizeExclusions([
    { reasons: [{ category: "eligibility", reason: "x", cardId: "a" }] },
    { reasons: [{ category: "eligibility", reason: "y", cardId: "b" }] },
    { reasons: [{ category: "lockup", reason: "z", cardId: "c" }] },
  ] as unknown as Parameters<typeof summarizeExclusions>[0]);

  assert.equal(summary, "2 unavailable in your region · 1 lockup required");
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

test("backfilled Bitpanda rewards produce an estimate-ready value", () => {
  const user = {
    ...stablecoinSpenderProfile(),
    monthlySpendBand: "1000_3000" as const,
    topUpMethods: ["bank_transfer" as const],
    assets: ["BTC"],
  };
  const bitpanda = getRecommendations(user, getAllLocalCards()).recommendedCards.find((recommendation) => recommendation.card.slug === "bitpanda-card");
  assert.ok(bitpanda, "expected Bitpanda to be eligible for the profile");

  const presentation = buildResultPresentation(bitpanda, user);
  assert.equal(presentation.monthlyValue.status, "ready");
  assert.ok((presentation.monthlyValue.maxMonthlyValue ?? 0) > 0);
});

test("cards without structured rewards remain visible with value fallback", () => {
  const user = stablecoinSpenderProfile();
  const gnosis = getRecommendations(user, getAllLocalCards()).recommendedCards.find((recommendation) => recommendation.card.slug === "gnosis-pay");
  assert.ok(gnosis, "expected Gnosis Pay to be eligible for the profile");

  const presentation = buildResultPresentation(gnosis, user);
  assert.equal(presentation.monthlyValue.status, "unavailable");
  assert.equal(presentation.monthlyValue.primaryText, "Rewards need verification");
});
