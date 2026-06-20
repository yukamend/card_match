import assert from "node:assert/strict";
import test from "node:test";
import { getAllLocalCards } from "../lib/cardRepository.local";
import { mapCryptoCardToPayloadData } from "../lib/cardMapper.local-to-payload";
import { criticalFieldsComplete, mergeCardData } from "../payload/cardPublishing";

test("current local cards remain drafts until verification is complete", () => {
  const eligible = getAllLocalCards()
    .map(mapCryptoCardToPayloadData)
    .filter(criticalFieldsComplete);

  assert.equal(eligible.length, 0);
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
