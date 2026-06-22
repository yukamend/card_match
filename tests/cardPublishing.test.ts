import assert from "node:assert/strict";
import test from "node:test";
import { getAllLocalCards } from "../lib/cardRepository.local";
import { mapCryptoCardToPayloadData } from "../lib/cardMapper.local-to-payload";
import { criticalFieldsComplete, feeConsistencyError, freeFeeProse, mergeCardData } from "../payload/cardPublishing";

test("only fully-populated local cards are publication-complete", () => {
  // etherfi-cash is filled in completely (all four tiers, cashback bands,
  // availability sourceUrl/lastVerified); every other card stays a draft until verified.
  const completeSlugs = getAllLocalCards()
    .filter((card) => criticalFieldsComplete(mapCryptoCardToPayloadData(card)))
    .map((card) => card.slug);

  assert.deepEqual(completeSlugs, ["etherfi-cash"]);
});

test("critical field validation accepts a complete record", () => {
  const data = mapCryptoCardToPayloadData(getAllLocalCards()[0]);
  data.availability.lastVerified = "2026-06-20";

  assert.equal(criticalFieldsComplete(data), true);
});

test("partial group updates are merged before publication validation", () => {
  const original = mapCryptoCardToPayloadData(getAllLocalCards()[0]);
  original.availability.lastVerified = "2026-06-20";
  const merged = mergeCardData(original, { basics: { issuer: "Updated issuer" } });

  assert.equal(criticalFieldsComplete(merged), true);
  assert.equal((merged.basics as Record<string, unknown>).network, original.basics.network);
});

test("freeFeeProse recognises zero-fee text but not real fees", () => {
  for (const text of ["Free", "None", "$0", "0", "No monthly fee", "$0 — no annual fee"]) {
    assert.equal(freeFeeProse(text), true, `expected free: ${text}`);
  }
  for (const text of ["$9.99/mo", "2% FX", "5 USD/EUR one-time", "", null, undefined]) {
    assert.equal(freeFeeProse(text), false, `expected not free: ${String(text)}`);
  }
});

test("feeConsistencyError flags free prose with a null numeric monthly fee", () => {
  // The Bybit bug: prose says free, numeric grid value is null → grid shows "—".
  const bad = { fees: { monthly: "Free" }, tiers: [{ tierKey: "standard", monthlyFee: null }] };
  assert.match(feeConsistencyError(bad) ?? "", /tier\.monthlyFee = 0/);

  // Fixed: numeric 0 makes the grid render "Free".
  const fixed = { fees: { monthly: "Free" }, tiers: [{ tierKey: "standard", monthlyFee: 0 }] };
  assert.equal(feeConsistencyError(fixed), null);

  // No claim of free in prose → nothing to enforce (e.g. unknown/blank).
  const unknown = { fees: { monthly: null }, tiers: [{ tierKey: "standard", monthlyFee: null }] };
  assert.equal(feeConsistencyError(unknown), null);
});
