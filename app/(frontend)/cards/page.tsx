import type { Metadata } from "next";
import { Suspense } from "react";
import { AllCardsDatabase, CatalogueUnavailable } from "@/components/AllCardsDatabase";
import { PageShell } from "@/components/PageShell";
import { getPublishedCards } from "@/lib/cardRepository";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "All crypto cards", description: "Browse and filter the Card Match crypto card database." };

export default async function AllCardsPage() {
  // A repository failure throws here and is handled by ./error.tsx; an empty
  // result is a real (if unexpected) catalogue state and is rendered as such.
  const cards = await getPublishedCards();
  return (
    <PageShell>
      <section className="mx-auto max-w-7xl px-5 pb-20 pt-10 sm:px-8 sm:pt-14 lg:px-10">
        <div className="max-w-3xl">
          <h1 className="text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">All crypto cards</h1>
          <p className="mt-4 text-base leading-7 text-muted sm:text-lg">Browse the card database by fees, custody model, rewards, top-up methods, tiers, and card features.</p>
          {cards.length ? <p className="mt-3 text-sm font-semibold text-moss">{cards.length} {cards.length === 1 ? "card" : "cards"} listed</p> : null}
        </div>
        <div className="mt-8">
          {cards.length ? (
            <Suspense fallback={<div className="min-h-96 rounded-2xl border border-line bg-white shadow-card" />}>
              <AllCardsDatabase cards={cards} />
            </Suspense>
          ) : <CatalogueUnavailable />}
        </div>
      </section>
    </PageShell>
  );
}
