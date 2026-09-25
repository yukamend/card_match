import assert from "node:assert/strict";
import test from "node:test";
import {
  canonicalChain, cashbackCategoriesForUseCases, MUST_HAVE_OPTIONS, normalizeRegion, regionForCountry,
  TIER_PREFERENCE_MAP, TOP_UP_OPTIONS,
} from "../lib/profileMappings";

test("regionForCountry derives the region from a country name", () => {
  assert.equal(regionForCountry("Germany"), "EU");
  assert.equal(regionForCountry("United States"), "US");
  assert.equal(regionForCountry("Brazil"), "LATAM");
  assert.equal(regionForCountry("Singapore"), "APAC");
  assert.equal(regionForCountry("Nigeria"), "Africa");
  assert.equal(regionForCountry("United Arab Emirates"), "MEA");
});

test("regionForCountry accepts a region string and is case-insensitive", () => {
  assert.equal(regionForCountry("eu"), "EU");
  assert.equal(regionForCountry("germany"), "EU");
  assert.equal(regionForCountry("Atlantis"), undefined);
});

test("normalizeRegion folds noisy region labels onto the canonical set", () => {
  assert.equal(normalizeRegion("EEA"), "EU");
  assert.equal(normalizeRegion("Asia"), "APAC");
  assert.equal(normalizeRegion("Oceania"), "APAC");
  assert.equal(normalizeRegion("Middle East"), "MEA");
  assert.equal(normalizeRegion("US"), "US");
  assert.equal(normalizeRegion("nonsense"), undefined);
});

test("canonicalChain matches naming variants for the same network", () => {
  assert.equal(canonicalChain("BNB Smart Chain"), canonicalChain("BNB Chain"));
  assert.equal(canonicalChain("Binance Smart Chain"), canonicalChain("BSC"));
  assert.equal(canonicalChain("Gnosis Chain"), canonicalChain("xDai"));
  assert.notEqual(canonicalChain("Ethereum"), canonicalChain("Solana"));
});

test("TIER_PREFERENCE_MAP keeps lockup separate from fee tolerance", () => {
  assert.deepEqual(TIER_PREFERENCE_MAP.free_only, ["entry", "free_only"]);
  assert.deepEqual(TIER_PREFERENCE_MAP.paid_ok, ["mid", "paid_ok"]);
  assert.deepEqual(TIER_PREFERENCE_MAP.highest_available, ["highest_available", "paid_ok"]);
  assert.equal(TIER_PREFERENCE_MAP.lockup_ok, undefined);
});

test("the bank top-up option dedupes bank transfer and fiat balance", () => {
  const bank = TOP_UP_OPTIONS.find((option) => option.value === "bank");
  assert.deepEqual(bank?.methods, ["bank_transfer", "fiat_balance"]);
  // Stablecoins and bank transfer stay distinct so the results "best top-up" winners work.
  assert.deepEqual(TOP_UP_OPTIONS.find((option) => option.value === "stablecoins")?.methods, ["stablecoins"]);
});

test("must-have option values map onto the scoring exclusion checks", () => {
  assert.deepEqual(MUST_HAVE_OPTIONS.map((option) => option.value), ["physical_card", "apple_pay", "stablecoin_top_up", "metal_card"]);
});

test("useCaseCashbackCategories maps use cases to cashback categories", () => {
  assert.deepEqual(cashbackCategoriesForUseCases(["travel"]).sort(), ["airlines", "hotels", "travel"]);
  assert.deepEqual(cashbackCategoriesForUseCases(["daily_spending"]).sort(), ["dining", "general", "groceries"]);
  assert.deepEqual(cashbackCategoriesForUseCases(["stablecoin_spending"]), []);
  // De-duplicates overlapping categories across multiple use cases.
  assert.deepEqual(cashbackCategoriesForUseCases(["online_subscriptions", "business_expenses"]).sort(), ["ai_software", "subscriptions"]);
});

test("country normalisation resolves ISO codes, aliases and case", async () => {
  const { findCountry, normalizeCountry } = await import("../lib/profileMappings");
  assert.equal(normalizeCountry("SG"), "singapore");
  assert.equal(normalizeCountry(" singapore "), "singapore");
  assert.equal(normalizeCountry("Czech Republic"), "czechia");
  assert.equal(normalizeCountry("Mainland China"), "china");
  assert.equal(normalizeCountry("China (Mainland)"), "china");
  assert.equal(normalizeCountry("USA"), "united states");
  assert.equal(normalizeCountry("Antigua & Barbuda"), "antigua & barbuda");
  assert.equal(findCountry("DE")?.name, "Germany");
  assert.equal(findCountry("Canada")?.approximateRegion, true);
  assert.equal(findCountry("Russia")?.approximateRegion, true);
  assert.equal(findCountry("Norway")?.approximateRegion, undefined);
});
