"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { ComparisonTable } from "@/components/ComparisonTable";
import { ExcludedCard } from "@/components/ExcludedCard";
import { PageShell } from "@/components/PageShell";
import { ResultCard } from "@/components/ResultCard";
import { Badge, Button, Card } from "@/components/ui";
import { QUIZ_STORAGE_KEY } from "@/lib/quizStorage";
import { buildUserProfileFromAnswers, getRecommendations, type ScoredRecommendation } from "@/lib/scoring";
import { rewardCategoryLabels, topUpLabels } from "@/lib/cardMatchDisplay";
import type { CryptoCard, UserProfile } from "@/lib/types";

const priorityLabels: Record<string, string> = {
  lowest_fees: "Lowest fees",
  highest_cashback: "Highest cashback",
  mobile_wallet: "Apple Pay / Google Pay",
  no_lockup: "No token lockup",
  stablecoin_support: "Stablecoin support",
  self_custody: "Self-custody",
  travel_friendly: "Travel-friendly",
  atm_withdrawals: "ATM withdrawals",
  physical_card: "Physical card",
  fast_setup: "Fast setup",
};

function profileSummary(profile: UserProfile) {
  const usPerson = profile.usPerson === true ? "Yes" : profile.usPerson === false ? "No" : "Unsure";
  return [
    `Location: ${profile.country ?? profile.region ?? "Not selected"}`,
    `US person: ${usPerson}`,
    `Assets: ${profile.assets.length ? profile.assets.join(", ") : "Not selected"}`,
    `Chains: ${profile.chains.length ? profile.chains.join(", ") : "Not selected"}`,
    `Top-up: ${profile.topUpMethods.length ? profile.topUpMethods.map((method) => topUpLabels[method]).join(", ") : "Not selected"}`,
    `Priorities: ${profile.priorities.length ? profile.priorities.map((priority) => priorityLabels[priority] ?? priority).join(", ") : "Not selected"}`,
    `Rewards: ${profile.rewardPreferences.length ? profile.rewardPreferences.map((preference) => preference === "no_rewards_needed" ? "No rewards needed" : rewardCategoryLabels[preference]).join(", ") : "Not selected"}`,
    `Tier: ${profile.preferredTier?.replaceAll("_", " ") ?? "Not selected"}`,
  ];
}

function CategoryWinner({ label, winner }: { label: string; winner: ScoredRecommendation | null }) {
  const detailUrl = winner?.selectedTier
    ? `/cards/${winner.card.slug}?tier=${encodeURIComponent(winner.selectedTier.id)}`
    : winner ? `/cards/${winner.card.slug}` : "#";
  return (
    <Card className="flex min-h-40 flex-col justify-between border-line/80 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-ink/15">
      <p className="font-accent text-xl font-semibold text-moss">{label}</p>
      {winner ? (
        <div className="mt-5">
          <div className="flex items-end justify-between gap-3">
            <div><p className="font-semibold">{winner.card.name}</p><p className="mt-1 text-xs text-muted">{winner.selectedTier?.name ?? "Tier data unknown / needs verification"}</p></div>
            <p className="text-xl font-semibold">{Math.round(winner.score.total)}%</p>
          </div>
          <Link href={detailUrl} className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-ink">View tier <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>
      ) : <p className="mt-5 text-sm text-muted">No eligible card in this category.</p>}
    </Card>
  );
}

export default function ResultsPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [hasQuizData, setHasQuizData] = useState(false);
  const [ready, setReady] = useState(false);
  const [cards, setCards] = useState<CryptoCard[]>([]);
  const [cardsReady, setCardsReady] = useState(false);
  const [cardsError, setCardsError] = useState(false);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(QUIZ_STORAGE_KEY);
      if (saved) {
        // Client-only session storage is intentionally hydrated after mount.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setProfile(buildUserProfileFromAnswers(JSON.parse(saved)));
        setHasQuizData(true);
      }
    } catch {
      sessionStorage.removeItem(QUIZ_STORAGE_KEY);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/cards", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Card data request failed");
        return response.json() as Promise<CryptoCard[]>;
      })
      .then((data) => { if (active) setCards(Array.isArray(data) ? data : []); })
      .catch(() => { if (active) setCardsError(true); })
      .finally(() => { if (active) setCardsReady(true); });
    return () => { active = false; };
  }, []);

  const results = useMemo(
    () => profile ? getRecommendations(profile, cards) : null,
    [cards, profile],
  );

  if (!ready || !cardsReady) {
    return (
      <PageShell>
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <div className="h-8 w-72 animate-pulse rounded-full bg-black/10" />
          <div className="mt-8 h-72 animate-pulse rounded-2xl bg-white" />
        </div>
      </PageShell>
    );
  }

  if (cardsError) {
    return (
      <PageShell>
        <section className="mx-auto max-w-2xl px-5 py-32 text-center sm:px-8">
          <p className="font-accent text-2xl font-semibold text-moss">Card data is temporarily unavailable</p>
          <h1 className="mt-3 text-balance text-4xl font-semibold tracking-[-0.05em]">We could not load the current card catalog.</h1>
          <p className="mx-auto mt-5 max-w-lg leading-7 text-muted">Your quiz answers remain stored for this session. Try loading the results again shortly.</p>
          <Button onClick={() => window.location.reload()} className="mt-8">Retry</Button>
        </section>
      </PageShell>
    );
  }

  if (!hasQuizData || !profile || !results) {
    return (
      <PageShell>
        <section className="mx-auto max-w-2xl px-5 py-32 text-center sm:px-8">
          <p className="font-accent text-2xl font-semibold text-moss">Your shortlist starts here</p>
          <h1 className="mt-3 text-balance text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">Start the card match to get recommendations.</h1>
          <p className="mx-auto mt-5 max-w-lg leading-7 text-muted">Answer a short guided questionnaire so we can check eligibility and rank published cards against your preferences.</p>
          <Button href="/quiz" showArrow className="mt-8">Start card match</Button>
        </section>
      </PageShell>
    );
  }

  const topRecommendations = results.recommendedCards.slice(0, 3);
  const winners = [
    ["Best Overall", results.categoryWinners.bestOverall],
    ["Lowest Fee", results.categoryWinners.lowestFee],
    ["Best Stablecoin Top-Up", results.categoryWinners.bestStablecoinTopUp],
    ["Best Bank Transfer Top-Up", results.categoryWinners.bestBankTransferTopUp],
    ["Best Rewards", results.categoryWinners.bestRewards],
    ["Best AI/Software Cashback", results.categoryWinners.bestAiSoftwareCashback],
    ["Best Airline/Travel Cashback", results.categoryWinners.bestAirlineTravelCashback],
    ["Best Free Tier", results.categoryWinners.bestFreeTier],
    ["Best Premium Tier", results.categoryWinners.bestPremiumTier],
  ] as const;

  return (
    <PageShell>
      <section className="mx-auto max-w-6xl px-5 pb-28 pt-12 sm:px-8 sm:pt-16 lg:px-10">
        <div className="rounded-2xl border border-line/80 bg-white/55 p-6 shadow-card backdrop-blur-sm sm:p-8">
        <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="font-accent text-2xl font-semibold text-moss">Your personalized shortlist</p>
            <h1 className="mt-2 text-balance text-4xl font-semibold tracking-[-0.05em] sm:text-6xl">Your best crypto card matches</h1>
            <p className="mt-5 max-w-2xl leading-7 text-muted">Eligibility filters are applied first, then cards are ranked across cost, compatibility, features, rewards, and data quality.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="min-h-11 border-ink bg-ink px-4 text-sm text-white"><ShieldCheck className="mr-2 h-4 w-4 text-lime" /> {results.confidenceScore}% match confidence</Badge>
            <Button href="/quiz" variant="secondary"><SlidersHorizontal className="h-4 w-4" /> Adjust</Button>
            <Button
              variant="ghost"
              onClick={() => {
                sessionStorage.removeItem(QUIZ_STORAGE_KEY);
                window.location.href = "/quiz";
              }}
              aria-label="Clear answers and retake quiz"
            ><RotateCcw className="h-4 w-4" /></Button>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-2 border-t border-line/80 pt-5">
          {profileSummary(profile).map((summary) => <Badge key={summary} className="border-line/80 bg-canvas/70 px-3.5 py-2 font-medium">{summary}</Badge>)}
        </div>
        </div>

        <section className="mt-16">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div><p className="font-accent text-xl font-semibold text-moss">ranked for you</p><h2 className="text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">Top recommendations</h2></div>
            <p className="hidden text-xs text-muted sm:block">Provider terms should be verified before applying.</p>
          </div>
          {topRecommendations.length ? (
            <div className="grid gap-6">{topRecommendations.map((recommendation, index) => <ResultCard key={recommendation.card.id} recommendation={recommendation} rank={index + 1} user={profile} />)}</div>
          ) : (
            <Card className="p-8 text-center"><h2 className="text-xl font-semibold">No eligible matches</h2><p className="mt-2 text-sm text-muted">Adjust your requirements to broaden the shortlist.</p></Card>
          )}
        </section>

        <section className="mt-20">
          <div className="mb-6"><p className="font-accent text-xl font-semibold text-moss">standout picks</p><h2 className="text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">Category winners</h2></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {winners.map(([label, winner]) => <CategoryWinner key={label} label={label} winner={winner} />)}
          </div>
        </section>

        {topRecommendations.length ? (
          <section className="mt-20">
            <div className="mb-6 flex items-end justify-between gap-4"><div><p className="font-accent text-xl font-semibold text-moss">side by side</p><h2 className="text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">Compare your top matches</h2></div><p className="hidden text-xs text-muted sm:block">Scroll horizontally to see every field.</p></div>
            <ComparisonTable recommendations={topRecommendations} user={profile} />
          </section>
        ) : null}

        {results.excludedCards.length ? (
          <section className="mt-20">
            <h2 className="text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">Excluded cards</h2>
            <p className="mt-2 text-sm text-muted">These cards conflict with eligibility or a requirement you marked as non-negotiable.</p>
            <div className="mt-6 grid gap-3">{results.excludedCards.map((excluded) => <ExcludedCard key={excluded.card.id} excluded={excluded} />)}</div>
          </section>
        ) : null}
      </section>
    </PageShell>
  );
}
