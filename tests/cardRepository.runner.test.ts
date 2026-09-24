import assert from "node:assert/strict";
import test from "node:test";
import type { CardRepository } from "../lib/cardRepository.contract";
import { createRepositoryRunner } from "../lib/cardRepository.runner";
import type { CryptoCard } from "../lib/types";
import { makeCard } from "./fixtures/cards";

function repository(cards: CryptoCard[] | Error): CardRepository {
  const read = async () => {
    if (cards instanceof Error) throw cards;
    return cards;
  };
  return {
    getAllCards: read,
    getPublishedCards: read,
    getCardsForRecommendation: read,
    getCardBySlug: async (slug) => (await read()).find((card) => card.slug === slug),
  };
}

const localCards = [makeCard({ id: "local-fixture" })];

test("an empty primary result is returned as empty and never triggers the fallback", async () => {
  const fallbacks: unknown[] = [];
  const run = createRepositoryRunner({
    primary: async () => repository([]),
    fallback: repository(localCards),
    fallbackEnabled: () => true,
    onFallback: (error) => fallbacks.push(error),
  });
  assert.deepEqual(await run((repo) => repo.getPublishedCards()), []);
  assert.equal(await run((repo) => repo.getCardBySlug("local-fixture")), undefined);
  assert.equal(fallbacks.length, 0);
});

test("a repository failure propagates instead of becoming an empty catalogue", async () => {
  const run = createRepositoryRunner({
    primary: async () => repository(new Error("connection refused")),
    fallback: repository(localCards),
    fallbackEnabled: () => false,
  });
  await assert.rejects(run((repo) => repo.getPublishedCards()), /connection refused/);
});

test("the local fallback is used only for thrown errors when explicitly enabled", async () => {
  const fallbacks: unknown[] = [];
  const run = createRepositoryRunner({
    primary: async () => repository(new Error("connection refused")),
    fallback: repository(localCards),
    fallbackEnabled: () => true,
    onFallback: (error) => fallbacks.push(error),
  });
  assert.deepEqual((await run((repo) => repo.getPublishedCards())).map(({ id }) => id), ["local-fixture"]);
  assert.equal(fallbacks.length, 1);
});

test("repository misconfiguration is never masked by the fallback", async () => {
  const run = createRepositoryRunner({
    primary: async () => { throw new Error("Unsupported CARD_REPOSITORY value: nope"); },
    fallback: repository(localCards),
    fallbackEnabled: () => true,
  });
  await assert.rejects(run((repo) => repo.getPublishedCards()), /Unsupported CARD_REPOSITORY/);
});
