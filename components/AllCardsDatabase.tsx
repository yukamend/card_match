"use client";

import { useMemo } from "react";
import { Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AllCardsCard } from "@/components/AllCardsCard";
import { CardFilters, FILTER_GROUPS } from "@/components/CardFilters";
import { Button } from "@/components/ui";
import { catalogueView, EMPTY_FILTERS, filterCards, type CardFilterState, type FilterKey } from "@/lib/cardFilters";
import { sortCards, type CardSort } from "@/lib/cardSorting";
import type { CryptoCard } from "@/lib/types";

const SORTS: Array<[CardSort, string]> = [
  ["recommended", "Recommended"], ["cashback", "Highest cashback"], ["fee", "Lowest fee"],
  ["name", "Name A–Z"], ["verified", "Recently verified"],
];

const validOptions = new Map(FILTER_GROUPS.map((group) => [group.key, new Set(group.options.map(([value]) => value))]));
const labelMap = new Map(FILTER_GROUPS.flatMap((group) => group.options.map(([value, label]) => [`${group.key}:${value}`, label])));

export function AllCardsDatabase({ cards }: { cards: CryptoCard[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filters = useMemo<CardFilterState>(() => {
    const next = { ...EMPTY_FILTERS, search: searchParams.get("q") ?? "" } as CardFilterState;
    for (const group of FILTER_GROUPS) {
      next[group.key] = searchParams.getAll(group.key).filter((value) => validOptions.get(group.key)?.has(value));
    }
    return next;
  }, [searchParams]);
  const requestedSort = searchParams.get("sort") as CardSort | null;
  const sort: CardSort = SORTS.some(([value]) => value === requestedSort) ? requestedSort! : "recommended";
  const results = useMemo(() => sortCards(filterCards(cards, filters), sort), [cards, filters, sort]);
  const activeCount = FILTER_GROUPS.reduce((count, group) => count + filters[group.key].length, 0);
  const view = catalogueView(cards.length, results.length);

  function update(mutator: (params: URLSearchParams) => void) {
    const params = new URLSearchParams(searchParams.toString());
    mutator(params);
    router.replace(`${pathname}${params.size ? `?${params}` : ""}`, { scroll: false });
  }

  function toggle(key: FilterKey, value: string) {
    update((params) => {
      const values = params.getAll(key);
      params.delete(key);
      const next = values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
      next.forEach((item) => params.append(key, item));
    });
  }

  function clearFilters() {
    update((params) => {
      params.delete("q");
      FILTER_GROUPS.forEach((group) => params.delete(group.key));
    });
  }

  return (
    <div>
      <div className="grid gap-3 border-y border-line py-5 sm:grid-cols-[1fr_auto]">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input value={filters.search} onChange={(event) => update((params) => event.target.value ? params.set("q", event.target.value) : params.delete("q"))} placeholder="Search cards, issuers, assets, or chains" className="min-h-12 w-full rounded-full border-line bg-white pl-11 pr-4 text-sm shadow-sm placeholder:text-muted/75 focus:border-moss focus:ring-moss/20" />
        </label>
        <label className="flex min-h-12 items-center gap-3 rounded-full border border-line bg-white px-4 text-sm shadow-sm">
          <span className="font-semibold">Sort</span>
          <select value={sort} onChange={(event) => update((params) => event.target.value === "recommended" ? params.delete("sort") : params.set("sort", event.target.value))} className="min-w-0 border-0 bg-transparent py-0 pl-0 pr-8 text-sm text-muted focus:ring-0">
            {SORTS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start">
        <CardFilters filters={filters} onToggle={toggle} onClear={clearFilters} activeCount={activeCount} />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted"><span className="font-semibold text-ink">{results.length}</span> {results.length === 1 ? "card" : "cards"}</p>
            {(activeCount > 0 || filters.search) ? <button onClick={clearFilters} className="text-sm font-semibold text-muted underline decoration-line underline-offset-4 hover:text-ink">Clear filters</button> : null}
          </div>
          {activeCount ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {FILTER_GROUPS.flatMap((group) => filters[group.key].map((value) => (
                <button key={`${group.key}:${value}`} onClick={() => toggle(group.key, value)} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-white px-3 text-xs font-semibold transition hover:border-ink/30">
                  {labelMap.get(`${group.key}:${value}`) ?? value}<X className="h-3.5 w-3.5" />
                </button>
              )))}
            </div>
          ) : null}

          {view === "results" ? (
            <>
              <div className="mt-5 grid gap-5 xl:grid-cols-2">
                {results.map((card) => <AllCardsCard key={card.id} card={card} />)}
              </div>
              <p className="mt-6 text-xs text-muted">We may earn a referral fee. Rankings are not based on payout.</p>
            </>
          ) : view === "catalogue_empty" ? (
            <CatalogueUnavailable />
          ) : (
            <div className="mt-5 rounded-2xl border border-line bg-white px-6 py-16 text-center shadow-card">
              <h2 className="text-xl font-semibold">No cards match these filters.</h2>
              <p className="mt-2 text-sm text-muted">Try removing one or more filters to broaden the results.</p>
              <Button onClick={clearFilters} className="mt-6">Clear filters</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Shown when the catalogue itself has no published cards — not a filter result. */
export function CatalogueUnavailable() {
  return (
    <div className="mt-5 rounded-2xl border border-line bg-white px-6 py-16 text-center shadow-card">
      <h2 className="text-xl font-semibold">The card catalog is temporarily unavailable.</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">No published cards are available right now. This is on our side, not your search — please check back shortly.</p>
      <Button href="/" variant="secondary" className="mt-6">Return home</Button>
    </div>
  );
}
