import assert from "node:assert/strict";
import test from "node:test";
import { estimateCashbackForMonthlySpend, getMatchingCashbackPrograms } from "../lib/cashback";
import type { CardTier, CashbackProgram, UserProfile } from "../lib/types";

const program: CashbackProgram = {
  id: "threshold", name: "Threshold cashback", category: "general", rewardAsset: "fiat",
  rewardAssetSymbol: "USD", isDefault: true, merchantCategoryNote: null, eligibleSpendNote: null,
  exclusionNote: null, capNote: null, conditionsNote: null, sourceUrl: "https://example.com",
  lastVerified: "2026-06-21", confidence: "high", needsVerification: false,
  bands: [
    { id: "first", label: "First band", cashbackPercent: 2, appliesFromSpend: 0, appliesToSpend: 1000, spendCurrency: "USD", period: "monthly", capAmount: null, capCurrency: null, capPeriod: "unknown", conditionsNote: null, needsVerification: false },
    { id: "after", label: "After threshold", cashbackPercent: 1, appliesFromSpend: 1000, appliesToSpend: null, spendCurrency: "USD", period: "monthly", capAmount: null, capCurrency: null, capPeriod: "unknown", conditionsNote: null, needsVerification: false },
  ],
};

test("estimates blended cashback across monthly spend bands", () => {
  const estimate = estimateCashbackForMonthlySpend({ monthlySpend: 2000, spendCurrency: "USD", programs: [program], selectedCategories: ["general"] });
  assert.equal(estimate.estimatedRewardValue, 30);
  assert.equal(estimate.effectiveCashbackPercent, 1.5);
});

test("returns null rather than inventing a missing cashback rate", () => {
  const unknown = structuredClone(program);
  unknown.bands.forEach((band) => { band.cashbackPercent = null; });
  const estimate = estimateCashbackForMonthlySpend({ monthlySpend: 2000, spendCurrency: "USD", programs: [unknown], selectedCategories: ["general"] });
  assert.equal(estimate.estimatedRewardValue, null);
  assert.equal(estimate.effectiveCashbackPercent, null);
  assert.ok(estimate.warnings.length);
});

test("airlines/travel preference matches travel, airline, and hotel programs", () => {
  const tier = { cashbackPrograms: [program, { ...program, id: "hotel", category: "hotels" }] } as CardTier;
  const user = { rewardPreferences: ["airlines_travel"] } as UserProfile;
  assert.deepEqual(getMatchingCashbackPrograms(tier, user).map(({ id }) => id), ["hotel"]);
});
