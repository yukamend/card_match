import assert from "node:assert/strict";
import test from "node:test";
import { getAllLocalCards } from "../lib/cardRepository.local";
import { mapCryptoCardToPayloadData } from "../lib/cardMapper.local-to-payload";
import { mapPayloadCardToCryptoCard } from "../lib/cardMapper.payload";

test("local cards preserve recommendation-critical fields through the Payload mappers", () => {
  for (const source of getAllLocalCards()) {
    const payloadData = mapCryptoCardToPayloadData(source);
    const result = mapPayloadCardToCryptoCard({ ...payloadData, id: source.id });

    assert.equal(result.slug, source.slug);
    assert.equal(result.name, source.name);
    assert.deepEqual(result.availability.regions, source.availability.regions);
    assert.deepEqual(result.topUp.methods, source.topUp.methods);
    assert.deepEqual(result.tiers.map(({ id }) => id), source.tiers.map(({ id }) => id));
  }
});
