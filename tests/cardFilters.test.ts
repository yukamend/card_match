import assert from "node:assert/strict";
import test from "node:test";
import { catalogueView, EMPTY_FILTERS, filterCards } from "../lib/cardFilters";
import { getAllLocalCards } from "../lib/cardRepository.local";

test("an empty catalogue is an availability problem, not a filter result", () => {
  assert.equal(catalogueView(0, 0), "catalogue_empty");
});

test("filters that hide every card in a non-empty catalogue report no filter matches", () => {
  const cards = getAllLocalCards();
  assert.ok(cards.length > 0);
  const visible = filterCards(cards, { ...EMPTY_FILTERS, search: "zz-no-card-has-this-name" });
  assert.equal(visible.length, 0);
  assert.equal(catalogueView(cards.length, visible.length), "no_filter_matches");
});

test("unfiltered and matching searches keep the populated catalogue behaviour", () => {
  const cards = getAllLocalCards();
  assert.equal(filterCards(cards, EMPTY_FILTERS).length, cards.length);
  const [first] = cards;
  const bySearch = filterCards(cards, { ...EMPTY_FILTERS, search: first.name.toUpperCase() });
  assert.ok(bySearch.some((card) => card.id === first.id));
  assert.equal(catalogueView(cards.length, bySearch.length), "results");
});
