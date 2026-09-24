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
    assert.deepEqual(result.tiers.map(({ cashbackPrograms }) => cashbackPrograms), source.tiers.map(({ cashbackPrograms }) => cashbackPrograms));
    assert.deepEqual(result.tiers.map(({ benefits }) => benefits), source.tiers.map(({ benefits }) => benefits));
    assert.equal(
      new Set(result.editorial.sources.map(({ url }) => url)).size,
      result.editorial.sources.length,
    );
  }
});

test("Payload mapper creates a verification-marked cashback fallback from legacy rewards", () => {
  const source = getAllLocalCards()[0];
  const payloadData = mapCryptoCardToPayloadData(source);
  payloadData.tiers[0].cashbackPrograms = [];
  const result = mapPayloadCardToCryptoCard({ ...payloadData, id: source.id });

  assert.ok(result.tiers[0].cashbackPrograms.length > 0);
  assert.equal(result.tiers[0].cashbackPrograms[0].needsVerification, true);
});

test("Payload publication status is independent from lifecycle state", () => {
  const source = getAllLocalCards()[0];
  const payloadData = mapCryptoCardToPayloadData(source);

  assert.equal(payloadData.lifecycleStatus, "active");
  assert.equal(mapPayloadCardToCryptoCard({ ...payloadData, _status: "draft" }).status, "draft");
  assert.equal(mapPayloadCardToCryptoCard({ ...payloadData, _status: "published" }).status, "published");
  assert.equal(mapPayloadCardToCryptoCard({ ...payloadData, _status: "published", lifecycleStatus: "stale" }).status, "stale");
  assert.equal(mapPayloadCardToCryptoCard({ ...payloadData, _status: "published", lifecycleStatus: "archived" }).status, "archived");
});
