import type { RecommendationCounts, RecommendationSuccessResponse } from "@/lib/recommendationContract";
import type { UserProfile } from "@/lib/types";
import { hasUsableQuizProfile, normalizeUserProfile } from "@/lib/userProfile";

/**
 * Every state the results page can be in. Each has its own UI; none of them is
 * inferred from an empty list alone.
 */
export type ResultsState =
  /** No stored quiz, unreadable quiz state, or answers the server rejected: send the user to the quiz. */
  | { kind: "missing_profile" }
  /** The catalogue could not be read, or the response was unusable: retryable error. */
  | { kind: "unavailable" }
  /** The catalogue loaded but had no published products to evaluate. */
  | { kind: "catalogue_empty"; data: RecommendationSuccessResponse }
  /** Products were evaluated and every one was excluded for this profile. */
  | { kind: "no_eligible_matches"; data: RecommendationSuccessResponse }
  | { kind: "matches"; data: RecommendationSuccessResponse };

/**
 * Parses the quiz state stored in sessionStorage. Returns null when there is
 * nothing usable to personalise with, so the page can route back to the quiz
 * instead of scoring an empty profile.
 */
export function readStoredQuizProfile(raw: string | null): UserProfile | null {
  if (!raw) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return null;
  const profile = normalizeUserProfile(parsed);
  return hasUsableQuizProfile(profile) ? profile : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const COUNT_KEYS: (keyof RecommendationCounts)[] = [
  "productsLoaded", "productsEvaluated", "eligible", "excluded", "tiersEvaluated", "eligibleTiers",
];

function isSuccessResponse(body: unknown): body is RecommendationSuccessResponse {
  if (!isRecord(body) || body.version !== 1) return false;
  if (body.outcome !== "matches" && body.outcome !== "no_eligible_matches" && body.outcome !== "catalogue_empty") return false;
  if (!isRecord(body.profile) || typeof body.profileCompleteness !== "number") return false;
  const { counts, result } = body;
  if (!isRecord(counts) || !COUNT_KEYS.every((key) => typeof counts[key] === "number")) return false;
  return isRecord(result) && Array.isArray(result.recommendedCards) && Array.isArray(result.excludedCards);
}

/**
 * Maps an /api/recommendations response to a page state.
 *
 * `body` is the parsed JSON, or undefined when the response was not JSON.
 * The counts — not the list lengths — decide between the empty-catalogue and
 * no-match states, and a response whose counts disagree with its lists is
 * treated as unusable rather than rendered.
 */
export function deriveResultsState(httpStatus: number, body: unknown): ResultsState {
  if (httpStatus === 400 || httpStatus === 413) {
    // The stored answers were rejected; retrying would fail the same way, so
    // the only way forward is the quiz.
    return { kind: "missing_profile" };
  }
  if (httpStatus < 200 || httpStatus >= 300 || !isSuccessResponse(body)) return { kind: "unavailable" };

  const { counts, outcome, result } = body;
  const consistent = counts.eligible === result.recommendedCards.length
    && counts.excluded === result.excludedCards.length
    && counts.eligible + counts.excluded === counts.productsEvaluated;
  if (!consistent) return { kind: "unavailable" };

  if (outcome === "catalogue_empty" || counts.productsEvaluated === 0) return { kind: "catalogue_empty", data: body };
  if (outcome === "no_eligible_matches" || counts.eligible === 0) return { kind: "no_eligible_matches", data: body };
  return { kind: "matches", data: body };
}

/**
 * Label for the profile-completeness pill. The score measures how much of the
 * quiz was answered, so it is never shown when no products were evaluated —
 * a "100%" next to an empty catalogue would read as a confident result.
 */
export function profileCompletenessLabel(state: ResultsState): string | null {
  if (state.kind !== "matches" && state.kind !== "no_eligible_matches") return null;
  if (state.data.counts.productsEvaluated === 0) return null;
  return `Profile ${Math.round(state.data.profileCompleteness)}% complete`;
}

/** One-line description of what was evaluated, e.g. "13 of 25 published cards fit your answers." */
export function evaluationSummary(counts: RecommendationCounts): string {
  const cards = (count: number) => `${count} published card${count === 1 ? "" : "s"}`;
  if (counts.productsEvaluated === 0) return "No published cards were available to evaluate.";
  if (counts.eligible === 0) {
    return counts.productsEvaluated === 1
      ? "We checked 1 published card and it was excluded by your answers."
      : `We checked ${cards(counts.productsEvaluated)} and all ${counts.productsEvaluated} were excluded by your answers.`;
  }
  const summary = `${counts.eligible} of ${cards(counts.productsEvaluated)} fit your answers`;
  const unconfirmed = counts.needsVerification ?? 0;
  if (!unconfirmed) return `${summary}.`;
  return `${summary}; ${unconfirmed === counts.eligible ? (unconfirmed === 1 ? "it needs" : "all need") : `${unconfirmed} need`} an eligibility check.`;
}
