"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { ComparePanel } from "@/components/ComparePanel";
import { CompareTray } from "@/components/CompareTray";
import { ExcludedCard } from "@/components/ExcludedCard";
import { PageShell } from "@/components/PageShell";
import { ResultCard } from "@/components/ResultCard";
import { Badge, Button, Card } from "@/components/ui";
import { QUIZ_STORAGE_KEY } from "@/lib/quizStorage";
import type { RecommendationResult, ScoredRecommendation } from "@/lib/scoring";
import { rewardCategoryLabels, topUpLabels } from "@/lib/cardMatchDisplay";
import { effectiveCustodyLevel, MUST_HAVE_OPTIONS } from "@/lib/profileMappings";
import type { UserProfile } from "@/lib/types";

const priorityLabels: Record<string, string> = {
  lowest_fees: "Lowest fees",
  highest_cashback: "Highest cashback",
  travel_friendly: "Travel-friendly",
};

const mustHaveLabels: Record<string, string> = Object.fromEntries(MUST_HAVE_OPTIONS.map((option) => [option.value, option.label]));

function profileSummary(profile: UserProfile) {
  const usPerson = profile.usPerson === true ? "Yes" : profile.usPerson === false ? "No" : "Not selected";
  const custodyLevel = effectiveCustodyLevel(profile);
  const custodyLabels = ["provider okay", "flexible", "prefer self-custody", "strongly prefer self-custody", "self-custody only"];
  const location = profile.country && profile.region && profile.country !== profile.region
    ? `${profile.country} (${profile.region})`
    : profile.country ?? profile.region ?? "Not selected";
  return [
    `Location: ${location}`,
    `US person: ${usPerson}`,
    `Must-haves: ${profile.requiredFeatures.length ? profile.requiredFeatures.map((feature) => mustHaveLabels[feature] ?? feature).join(", ") : "None"}`,
    `Assets: ${profile.assets.length ? profile.assets.join(", ") : "Not selected"}`,
    `Chains: ${profile.chains.length ? profile.chains.join(", ") : "Not selected"}`,
    `Top-up: ${profile.topUpMethods.length ? profile.topUpMethods.map((method) => topUpLabels[method]).join(", ") : "Not selected"}`,
    `Priorities: ${profile.priorities.length ? profile.priorities.map((priority) => priorityLabels[priority] ?? priority).join(", ") : "Not selected"}`,
    `Rewards: ${profile.rewardPreferences.length ? profile.rewardPreferences.map((preference) => preference === "no_rewards_needed" ? "No rewards needed" : rewardCategoryLabels[preference]).join(", ") : "Not selected"}`,
    `Tier: ${profile.preferredTier?.replaceAll("_", " ") ?? "Not selected"}`,
    `Custody: ${custodyLevel === undefined ? "Not selected" : custodyLabels[custodyLevel]}`,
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

type LoadStatus = "loading" | "empty" | "ready" | "error";

const MAX_COMPARE = 3;

export default function ResultsPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [results, setResults] = useState<RecommendationResult | null>(null);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [showAllAnswers, setShowAllAnswers] = useState(false);
  const [showAllMatches, setShowAllMatches] = useState(false);
  const [openMatchId, setOpenMatchId] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  useEffect(() => {
    let active = true;

    let saved: string | null = null;
    try {
      saved = sessionStorage.getItem(QUIZ_STORAGE_KEY);
    } catch {
      saved = null;
    }
    if (!saved) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStatus("empty");
      return;
    }

    let answers: unknown;
    try {
      answers = JSON.parse(saved);
    } catch {
      sessionStorage.removeItem(QUIZ_STORAGE_KEY);
      setStatus("empty");
      return;
    }

    // Scoring runs on the server: we send only the stored answers and receive
    // the normalized profile plus the ranked result to render.
    fetch("/api/recommendations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify(answers),
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Recommendation request failed");
        return response.json() as Promise<{ profile: UserProfile; result: RecommendationResult }>;
      })
      .then((data) => {
        if (!active) return;
        setProfile(data.profile);
        setResults(data.result);
        setCompareIds(data.result.recommendedCards.slice(0, 2).map((recommendation) => recommendation.card.id));
        setStatus("ready");
      })
      .catch(() => { if (active) setStatus("error"); });

    return () => { active = false; };
  }, []);

  if (status === "loading") {
    return (
      <PageShell>
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <div className="h-8 w-72 animate-pulse rounded-full bg-black/10" />
          <div className="mt-8 h-72 animate-pulse rounded-2xl bg-white" />
        </div>
      </PageShell>
    );
  }

  if (status === "error") {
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

  if (status === "empty" || !profile || !results) {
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

  const [topMatch] = results.recommendedCards;
  const strongMatches = results.recommendedCards.slice(1, 3);
  const additionalMatches = results.recommendedCards.slice(3);
  const compareRecs = results.recommendedCards.filter((recommendation) => compareIds.includes(recommendation.card.id));
  const toggleCompare = (cardId: string) =>
    setCompareIds((current) =>
      current.includes(cardId) ? current.filter((id) => id !== cardId) : [...current, cardId].slice(-MAX_COMPARE),
    );
  const location = profile.country && profile.region && profile.country !== profile.region
    ? `${profile.country} (${profile.region})`
    : profile.country ?? profile.region;
  const contextItems = [
    location,
    profile.topUpMethods.length ? profile.topUpMethods.map((method) => topUpLabels[method]).join(", ") : null,
    profile.priorities[0] ? priorityLabels[profile.priorities[0]] ?? profile.priorities[0] : null,
    profile.requiredFeatures.length ? profile.requiredFeatures.map((feature) => mustHaveLabels[feature] ?? feature).join(", ") : null,
  ].filter((item): item is string => Boolean(item));
  const summaryItems = profileSummary(profile);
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

          <div className="mt-8 border-t border-line/80 pt-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-muted">Matches for</span>
              {contextItems.length ? (
                contextItems.map((item) => (
                  <Badge key={item} className="border-line/80 bg-canvas/70 px-3.5 py-2 font-medium">{item}</Badge>
                ))
              ) : (
                <span className="text-sm text-muted">your saved answers</span>
              )}
              <button
                type="button"
                className="inline-flex min-h-9 items-center rounded-full border border-line bg-white/80 px-3.5 py-2 text-xs font-semibold text-ink transition duration-200 hover:border-ink/25 hover:bg-white"
                aria-expanded={showAllAnswers}
                aria-controls="profile-answer-summary"
                onClick={() => setShowAllAnswers((expanded) => !expanded)}
              >
                {showAllAnswers ? "Hide your answers" : "See all your answers"}
              </button>
            </div>
            <div id="profile-answer-summary" className={showAllAnswers ? "mt-4 flex flex-wrap gap-2" : "hidden"}>
              {summaryItems.map((summary) => <Badge key={summary} className="border-line/80 bg-canvas/70 px-3.5 py-2 font-medium">{summary}</Badge>)}
            </div>
          </div>
        </div>

        <section className="mt-16">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div><p className="font-accent text-xl font-semibold text-moss">ranked for you</p><h2 className="text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">Your top match</h2></div>
            <p className="hidden text-xs text-muted sm:block">Provider terms should be verified before applying.</p>
          </div>
          {topMatch ? (
            <ResultCard
              recommendation={topMatch}
              rank={1}
              user={profile}
              variant="hero"
              selectedForCompare={compareIds.includes(topMatch.card.id)}
              onToggleCompare={() => toggleCompare(topMatch.card.id)}
            />
          ) : (
            <Card className="p-8 text-center"><h2 className="text-xl font-semibold">No eligible matches</h2><p className="mt-2 text-sm text-muted">Adjust your requirements to broaden the shortlist.</p></Card>
          )}
        </section>

        {topMatch && (strongMatches.length || additionalMatches.length) ? (
          <section className="mt-20">
            <div className="mb-6"><p className="font-accent text-xl font-semibold text-moss">next best fits</p><h2 className="text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">More strong matches</h2></div>
            <div className="grid gap-3">
              {strongMatches.map((recommendation, index) => (
                <ResultCard
                  key={recommendation.card.id}
                  recommendation={recommendation}
                  rank={index + 2}
                  user={profile}
                  variant="row"
                  expanded={openMatchId === recommendation.card.id}
                  onToggle={() => setOpenMatchId((current) => (current === recommendation.card.id ? null : recommendation.card.id))}
                  selectedForCompare={compareIds.includes(recommendation.card.id)}
                  onToggleCompare={() => toggleCompare(recommendation.card.id)}
                />
              ))}
              {additionalMatches.length ? (
                <div id="additional-matches" className={showAllMatches ? "contents" : "hidden"}>
                  {additionalMatches.map((recommendation, index) => (
                    <ResultCard
                      key={recommendation.card.id}
                      recommendation={recommendation}
                      rank={index + 4}
                      user={profile}
                      variant="row"
                      expanded={openMatchId === recommendation.card.id}
                      onToggle={() => setOpenMatchId((current) => (current === recommendation.card.id ? null : recommendation.card.id))}
                      selectedForCompare={compareIds.includes(recommendation.card.id)}
                      onToggleCompare={() => toggleCompare(recommendation.card.id)}
                    />
                  ))}
                </div>
              ) : null}
            </div>
            {results.recommendedCards.length > 3 ? (
              <Button
                variant="secondary"
                className="mt-6"
                aria-expanded={showAllMatches}
                aria-controls="additional-matches"
                onClick={() => setShowAllMatches((expanded) => !expanded)}
              >
                {showAllMatches ? "Show fewer matches" : `Show all matches (${results.recommendedCards.length})`}
              </Button>
            ) : null}
          </section>
        ) : null}

        <section className="mt-20">
          <div className="mb-6"><p className="font-accent text-xl font-semibold text-moss">standout picks</p><h2 className="text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">Category winners</h2></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {winners.map(([label, winner]) => <CategoryWinner key={label} label={label} winner={winner} />)}
          </div>
        </section>

        <section id="compare-section" className="mt-20 scroll-mt-8">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="font-accent text-xl font-semibold text-moss">side by side</p>
              <h2 className="text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">Compare your matches</h2>
            </div>
            <p className="hidden text-xs text-muted sm:block">Only the fields that matter to you, differences highlighted.</p>
          </div>
          {compareRecs.length >= 2 ? (
            <ComparePanel recommendations={compareRecs} user={profile} onRemove={toggleCompare} />
          ) : (
            <Card className="p-8 text-center">
              <p className="text-sm text-muted">
                Tap <span className="font-semibold text-ink">Compare</span> on at least two cards to see them side by side.
              </p>
            </Card>
          )}
        </section>

        {results.excludedCards.length ? (
          <section className="mt-20">
            <h2 className="text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">Excluded cards</h2>
            <p className="mt-2 text-sm text-muted">These cards conflict with eligibility or a requirement you marked as non-negotiable.</p>
            <div className="mt-6 grid gap-3">{results.excludedCards.map((excluded) => <ExcludedCard key={excluded.card.id} excluded={excluded} />)}</div>
          </section>
        ) : null}
      </section>
      <CompareTray
        items={compareRecs.map((recommendation) => ({ id: recommendation.card.id, name: recommendation.card.name }))}
        max={MAX_COMPARE}
        canCompare={compareRecs.length >= 2}
        onRemove={toggleCompare}
        onClear={() => setCompareIds([])}
        onOpen={() => document.getElementById("compare-section")?.scrollIntoView({ behavior: "smooth", block: "start" })}
      />
    </PageShell>
  );
}
