"use client";

import { useEffect, useState } from "react";
import { ChevronDown, RotateCcw, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { ComparePanel } from "@/components/ComparePanel";
import { CompareTray } from "@/components/CompareTray";
import { ExcludedCard } from "@/components/ExcludedCard";
import { PageShell } from "@/components/PageShell";
import { ResultCard } from "@/components/ResultCard";
import { Badge, Button, Card } from "@/components/ui";
import { QUIZ_STORAGE_KEY } from "@/lib/quizStorage";
import { selectAwards, summarizeExclusions } from "@/lib/resultPresentation";
import {
  deriveResultsState,
  evaluationSummary,
  profileCompletenessLabel,
  readStoredQuizProfile,
  type ResultsState,
} from "@/lib/resultsState";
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
    `AI tools: ${profile.benefitPreferenceAnswer === "ai_tools" ? "Yes" : profile.benefitPreferenceAnswer === "none" ? "No" : "Not selected"}`,
    `Rewards: ${profile.rewardPreferences.length ? profile.rewardPreferences.map((preference) => preference === "no_rewards_needed" ? "No rewards needed" : rewardCategoryLabels[preference]).join(", ") : "Not selected"}`,
    `Tier: ${profile.preferredTier?.replaceAll("_", " ") ?? "Not selected"}`,
    `Custody: ${custodyLevel === undefined ? "Not selected" : custodyLabels[custodyLevel]}`,
  ];
}

type PageState = { kind: "loading" } | ResultsState;

const MAX_COMPARE = 3;

export default function ResultsPage() {
  const [state, setState] = useState<PageState>({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [showAllAnswers, setShowAllAnswers] = useState(false);
  const [showAllMatches, setShowAllMatches] = useState(false);
  const [openMatchId, setOpenMatchId] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showExcluded, setShowExcluded] = useState(false);

  useEffect(() => {
    let active = true;

    let saved: string | null = null;
    try {
      saved = sessionStorage.getItem(QUIZ_STORAGE_KEY);
    } catch {
      saved = null;
    }
    const storedProfile = readStoredQuizProfile(saved);
    if (!storedProfile) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setState({ kind: "missing_profile" });
      return;
    }

    // Scoring runs on the server: we send only the stored answers and receive
    // the normalized profile, the ranked result, and the evaluation counts.
    fetch("/api/recommendations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify(storedProfile),
    })
      .then(async (response) => deriveResultsState(response.status, await response.json().catch(() => undefined)))
      .then((next) => { if (active) setState(next); })
      .catch(() => { if (active) setState({ kind: "unavailable" }); });

    return () => { active = false; };
  }, [attempt]);

  const retry = () => {
    setState({ kind: "loading" });
    setAttempt((count) => count + 1);
  };

  if (state.kind === "loading") {
    return (
      <PageShell>
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <div className="h-8 w-72 animate-pulse rounded-full bg-black/10" />
          <div className="mt-8 h-72 animate-pulse rounded-2xl bg-white" />
        </div>
      </PageShell>
    );
  }

  if (state.kind === "unavailable") {
    return (
      <PageShell>
        <section className="mx-auto max-w-2xl px-5 py-32 text-center sm:px-8">
          <p className="font-accent text-2xl font-semibold text-moss">Card data is temporarily unavailable</p>
          <h1 className="mt-3 text-balance text-4xl font-semibold tracking-[-0.05em]">We could not load the current card catalog.</h1>
          <p className="mx-auto mt-5 max-w-lg leading-7 text-muted">Your quiz answers remain stored for this session. Try loading the results again shortly.</p>
          <Button onClick={retry} className="mt-8">Retry</Button>
        </section>
      </PageShell>
    );
  }

  if (state.kind === "missing_profile") {
    return (
      <PageShell>
        <section className="mx-auto max-w-2xl px-5 py-32 text-center sm:px-8">
          <p className="font-accent text-2xl font-semibold text-moss">Your shortlist starts here</p>
          <h1 className="mt-3 text-balance text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">Start the card match to get recommendations.</h1>
          <p className="mx-auto mt-5 max-w-lg leading-7 text-muted">Answer a short guided questionnaire so we can check eligibility and rank published cards against your preferences. Answers are kept only for this browser session, so you may need to start again after closing the tab.</p>
          <Button href="/quiz" showArrow className="mt-8">Start card match</Button>
        </section>
      </PageShell>
    );
  }

  const { profile, result: results, counts } = state.data;
  const completenessLabel = profileCompletenessLabel(state);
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
    profile.benefitPreferenceAnswer === "ai_tools" ? "Uses AI tools" : null,
    profile.requiredFeatures.length ? profile.requiredFeatures.map((feature) => mustHaveLabels[feature] ?? feature).join(", ") : null,
  ].filter((item): item is string => Boolean(item));
  const summaryItems = profileSummary(profile);
  const awardsByCard = selectAwards(results, profile).reduce<Map<string, string[]>>((map, award) => {
    map.set(award.cardId, [...(map.get(award.cardId) ?? []), award.label]);
    return map;
  }, new Map());

  return (
    <PageShell>
      <section className="mx-auto max-w-6xl px-5 pb-28 pt-12 sm:px-8 sm:pt-16 lg:px-10">
        <div className="rounded-2xl border border-line/80 bg-white/55 p-6 shadow-card backdrop-blur-sm sm:p-8">
          <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <p className="font-accent text-2xl font-semibold text-moss">{state.kind === "catalogue_empty" ? "Your answers are saved" : "Your personalized shortlist"}</p>
              <h1 className="mt-2 text-balance text-4xl font-semibold tracking-[-0.05em] sm:text-6xl">
                {state.kind === "matches" ? "Your best crypto card matches"
                  : state.kind === "no_eligible_matches" ? "No cards fit all of your answers"
                    : "Your shortlist is temporarily unavailable"}
              </h1>
              {state.kind === "catalogue_empty" ? (
                <p className="mt-5 max-w-2xl leading-7 text-muted">Recommendations are temporarily unavailable because no published cards were available to evaluate. This is a problem with our card catalog, not with your answers — they stay saved for this session.</p>
              ) : (
                <p className="mt-5 max-w-2xl leading-7 text-muted">Eligibility filters are applied first, then cards are ranked across cost, compatibility, features, rewards, and data quality. <span className="font-semibold text-ink">{evaluationSummary(counts)}</span></p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {completenessLabel ? (
                <span
                  className="inline-flex min-h-11 items-center rounded-full border border-ink bg-ink px-4 text-sm font-semibold text-white"
                  title="How much of the quiz you answered. More answers make the ranking more specific; it is not a measure of how well the cards fit."
                ><ShieldCheck className="mr-2 h-4 w-4 text-lime" /> {completenessLabel}</span>
              ) : null}
              {state.kind === "catalogue_empty" ? <Button onClick={retry}>Retry</Button> : null}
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
              <span className="text-sm font-semibold text-muted">{state.kind === "matches" ? "Matches for" : "Your answers"}</span>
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

        {state.kind === "no_eligible_matches" ? (
          <section className="mt-16">
            <Card className="p-8 text-center">
              <h2 className="text-xl font-semibold">No eligible matches</h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-muted">Each card below has a confirmed conflict with your location, US-person status, or a requirement you marked as non-negotiable. Adjusting those answers is the quickest way to broaden the shortlist.</p>
              <Button href="/quiz" variant="secondary" className="mt-6"><SlidersHorizontal className="h-4 w-4" /> Adjust answers</Button>
            </Card>
          </section>
        ) : null}

        {topMatch ? (
          <section className="mt-16">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div><p className="font-accent text-xl font-semibold text-moss">ranked for you</p><h2 className="text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">Your top match</h2></div>
              <p className="hidden text-xs text-muted sm:block">Provider terms should be verified before applying.</p>
            </div>
            <ResultCard
              recommendation={topMatch}
              rank={1}
              user={profile}
              variant="hero"
              selectedForCompare={compareIds.includes(topMatch.card.id)}
              onToggleCompare={() => toggleCompare(topMatch.card.id)}
              awards={awardsByCard.get(topMatch.card.id)}
            />
          </section>
        ) : null}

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
                  awards={awardsByCard.get(recommendation.card.id)}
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
                      awards={awardsByCard.get(recommendation.card.id)}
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

        {results.recommendedCards.length >= 2 ? (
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
        ) : null}

        {results.excludedCards.length && state.kind === "no_eligible_matches" ? (
          <section className="mt-12">
            <h2 className="text-xl font-semibold tracking-[-0.035em] sm:text-2xl">Why each card was excluded</h2>
            <p className="mt-1 text-sm text-muted">{summarizeExclusions(results.excludedCards)}</p>
            <div id="excluded-cards" className="mt-4 grid gap-3">
              {results.excludedCards.map((excluded) => <ExcludedCard key={excluded.card.id} excluded={excluded} />)}
            </div>
          </section>
        ) : results.excludedCards.length ? (
          <section className="mt-20">
            <button
              type="button"
              onClick={() => setShowExcluded((expanded) => !expanded)}
              aria-expanded={showExcluded}
              aria-controls="excluded-cards"
              className="flex w-full items-center justify-between gap-4 rounded-2xl border border-line/80 bg-white/55 p-5 text-left transition hover:border-ink/15"
            >
              <div>
                <h2 className="text-xl font-semibold tracking-[-0.035em] sm:text-2xl">
                  {`${results.excludedCards.length} card${results.excludedCards.length === 1 ? "" : "s"} didn't fit`}
                </h2>
                <p className="mt-1 text-sm text-muted">{summarizeExclusions(results.excludedCards)}</p>
              </div>
              <ChevronDown
                aria-hidden
                className={`h-5 w-5 shrink-0 text-muted transition-transform duration-200 ${showExcluded ? "rotate-180" : ""}`}
              />
            </button>
            {showExcluded ? (
              <div id="excluded-cards" className="mt-4 grid gap-3">
                {results.excludedCards.map((excluded) => <ExcludedCard key={excluded.card.id} excluded={excluded} />)}
              </div>
            ) : null}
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
