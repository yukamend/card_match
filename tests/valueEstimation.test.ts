import assert from "node:assert/strict";
import test from "node:test";
import { estimateMonthlyCardValue } from "../lib/valueEstimation";
import { createEmptyUserProfile } from "../lib/userProfile";
import type { ScoredRecommendation } from "../lib/scoring";
import type { CardTier, CashbackProgram, TierBenefit, UserProfile } from "../lib/types";

function program(overrides: Partial<CashbackProgram> = {}): CashbackProgram {
  return {
    id: "program",
    name: "Cashback",
    category: "general",
    rewardAsset: "fiat",
    rewardAssetSymbol: "USD",
    valueBasis: "cash_equivalent",
    calculationMode: "marginal",
    isDefault: true,
    merchantCategoryNote: null,
    eligibleSpendNote: null,
    exclusionNote: null,
    bands: [{
      id: "base",
      label: "Base",
      cashbackPercent: 2,
      appliesFromSpend: 0,
      appliesToSpend: null,
      spendCurrency: "USD",
      period: "monthly",
      capAmount: null,
      capCurrency: null,
      capPeriod: "unknown",
      conditionsNote: null,
      needsVerification: false,
    }],
    capNote: null,
    conditionsNote: null,
    sourceUrl: "https://example.com/rewards",
    lastVerified: "2026-06-23",
    confidence: "high",
    needsVerification: false,
    ...overrides,
  };
}

function benefit(overrides: Partial<TierBenefit> = {}): TierBenefit {
  return {
    id: "ai",
    name: "AI tools credit",
    category: "ai_tools",
    amount: 20,
    currency: "USD",
    period: "monthly",
    valueBasis: "cash_equivalent",
    conditionsNote: null,
    sourceUrl: "https://example.com/benefits",
    lastVerified: "2026-06-23",
    confidence: "high",
    needsVerification: false,
    ...overrides,
  };
}

function recommendation(tierOverrides: Partial<CardTier> = {}): ScoredRecommendation {
  return {
    selectedTier: {
      id: "tier",
      name: "Tier",
      level: "entry",
      networkTier: "Unknown",
      monthlyFee: 0,
      issuanceFee: 0,
      requiresTokenLockup: false,
      requiresSubscription: false,
      lockupAmountNote: null,
      minBalanceNote: null,
      cashbackBasePercent: null,
      cashbackCapNote: null,
      rewards: [],
      cashbackPrograms: [],
      benefits: [],
      needsVerification: false,
      ...tierOverrides,
    },
  } as ScoredRecommendation;
}

function profile(overrides: Partial<UserProfile> = {}): UserProfile {
  return { ...createEmptyUserProfile(), ...overrides };
}

test("missing monthly spend returns verification fallback when no benefit value matches", () => {
  const estimate = estimateMonthlyCardValue(recommendation({ cashbackPrograms: [program()] }), profile());
  assert.equal(estimate.status, "unavailable");
  assert.equal(estimate.primaryText, "Rewards need verification");
});

test("placeholder cashback rows never produce a dollar estimate", () => {
  const unknown = program({
    valueBasis: "unknown",
    sourceUrl: null,
    bands: [{ ...program().bands[0], cashbackPercent: null, needsVerification: true }],
    needsVerification: true,
  });
  const estimate = estimateMonthlyCardValue(
    recommendation({ cashbackPrograms: [unknown] }),
    profile({ monthlySpendBand: "1000_3000" }),
  );
  assert.equal(estimate.status, "unavailable");
});

test("annual caps normalize to monthly limits", () => {
  const capped = program({
    bands: [{ ...program().bands[0], cashbackPercent: 10, capAmount: 120, capPeriod: "annual" }],
  });
  const estimate = estimateMonthlyCardValue(
    recommendation({ cashbackPrograms: [capped] }),
    profile({ monthlySpendBand: "1000_3000" }),
  );
  assert.equal(estimate.status, "ready");
  assert.equal(estimate.maxMonthlyValue, 10);
});

test("whole-spend reward tiers choose one applicable tier", () => {
  const tiered = program({
    calculationMode: "whole_spend_tier",
    bands: [
      { ...program().bands[0], id: "base", cashbackPercent: 2, appliesFromSpend: 0 },
      { ...program().bands[0], id: "higher", cashbackPercent: 4, appliesFromSpend: 3000 },
    ],
  });
  const estimate = estimateMonthlyCardValue(
    recommendation({ cashbackPrograms: [tiered] }),
    profile({ monthlySpendBand: "3000_10000" }),
  );
  assert.equal(estimate.status, "ready");
  assert.equal(estimate.maxMonthlyValue, 400);
});

test("AI benefits match broad AI usage and show bounded value", () => {
  const estimate = estimateMonthlyCardValue(
    recommendation({ benefits: [benefit()] }),
    profile({ benefitPreferences: ["ai_tools"], benefitPreferenceAnswer: "ai_tools" }),
  );
  assert.equal(estimate.status, "ready");
  assert.equal(estimate.primaryText, "Up to $20/mo");
});

test("travel perks without explicit credits are excluded from dollar totals", () => {
  const estimate = estimateMonthlyCardValue(
    recommendation({ benefits: [benefit({ category: "travel_credit", amount: null, name: "Lounge access" })] }),
    profile({ useCases: ["travel"], rewardPreferences: ["airlines_travel"] }),
  );
  assert.equal(estimate.status, "unavailable");
});
