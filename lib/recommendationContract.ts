import { buildUserProfileFromAnswers, getRecommendations, type RecommendationResult } from "@/lib/scoring";
import type { CryptoCard, UserProfile } from "@/lib/types";
import { hasUsableQuizProfile } from "@/lib/userProfile";

/**
 * Wire contract for POST /api/recommendations.
 *
 * The client never has to infer meaning from an empty list: every successful
 * response states its outcome and how much of the catalogue was evaluated, and
 * every failure carries a stable error code.
 */
export const RECOMMENDATION_CONTRACT_VERSION = 1;

/** Upper bound for the JSON body; a full quiz profile is well under 2 KB. */
export const MAX_RECOMMENDATION_BODY_BYTES = 16_384;
const MAX_STRING_LENGTH = 200;
const MAX_ARRAY_LENGTH = 50;

export type RecommendationOutcome =
  /** At least one published product is eligible. */
  | "matches"
  /** Published products were evaluated and every one was excluded for this profile. */
  | "no_eligible_matches"
  /** The catalogue loaded but held no published, active products to evaluate. */
  | "catalogue_empty";

export interface RecommendationCounts {
  /** Products returned by the card repository. */
  productsLoaded: number;
  /** Published products that went through eligibility checks. */
  productsEvaluated: number;
  /** Products with at least one eligible tier (one recommendation each). */
  eligible: number;
  /** Products excluded by card- or tier-level eligibility. */
  excluded: number;
  /** Tier options checked for products that passed card-level eligibility. */
  tiersEvaluated: number;
  /** Tier options that were scored (verified-compatible, or needing verification when no verified option exists). */
  eligibleTiers: number;
  /** Eligible products whose eligibility still needs verification (a subset of `eligible`). */
  needsVerification: number;
}

export interface RecommendationSuccessResponse {
  version: typeof RECOMMENDATION_CONTRACT_VERSION;
  outcome: RecommendationOutcome;
  profile: UserProfile;
  /** Share of the quiz answered (0–100). Describes the profile, not match quality. */
  profileCompleteness: number;
  counts: RecommendationCounts;
  result: RecommendationResult;
}

export type RecommendationErrorCode =
  /** The body is not a well-formed quiz profile. */
  | "invalid_request"
  /** The body is well-formed but carries no quiz answers. */
  | "missing_profile"
  /** The card repository could not be read. */
  | "catalogue_unavailable";

export interface RecommendationErrorResponse {
  version: typeof RECOMMENDATION_CONTRACT_VERSION;
  error: { code: RecommendationErrorCode; message: string };
}

export function recommendationError(code: RecommendationErrorCode, message: string): RecommendationErrorResponse {
  return { version: RECOMMENDATION_CONTRACT_VERSION, error: { code, message } };
}

type FieldKind = "string" | "stringArray" | "number" | "usPerson";

/**
 * Quiz-answer fields understood by buildUserProfileFromAnswers, including the
 * legacy aliases it still accepts. Unknown keys are ignored so older stored
 * sessions keep working; known keys must have the right shape.
 */
const ANSWER_FIELDS: Record<string, FieldKind> = {
  country: "string",
  region: "string",
  usPerson: "usPerson",
  monthlySpendBand: "string",
  monthlySpend: "string",
  useCases: "stringArray",
  mainUseCase: "stringArray",
  assets: "stringArray",
  chains: "stringArray",
  topUpMethods: "stringArray",
  priorities: "stringArray",
  rewardPreferences: "stringArray",
  benefitPreferences: "stringArray",
  benefitPreferenceAnswer: "string",
  rewardImportance: "number",
  requiredFeatures: "stringArray",
  skippedQuestions: "stringArray",
  lockupTolerance: "string",
  custodyPreference: "string",
  custodyPreferenceLevel: "number",
  tierPreference: "string",
  preferredTier: "string",
  tierTolerance: "string",
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isBoundedString(value: unknown): value is string {
  return typeof value === "string" && value.length <= MAX_STRING_LENGTH;
}

function fieldProblem(kind: FieldKind, value: unknown): string | null {
  switch (kind) {
    case "string":
      return isBoundedString(value) ? null : `must be a string of at most ${MAX_STRING_LENGTH} characters`;
    case "number":
      return typeof value === "number" && Number.isFinite(value) ? null : "must be a finite number";
    case "usPerson":
      return typeof value === "boolean" || isBoundedString(value) ? null : "must be a boolean or a string";
    case "stringArray":
      return Array.isArray(value) && value.length <= MAX_ARRAY_LENGTH && value.every(isBoundedString)
        ? null
        : `must be an array of at most ${MAX_ARRAY_LENGTH} strings`;
  }
}

export type RecommendationRequestParseResult =
  | { ok: true; profile: UserProfile }
  | { ok: false; code: "invalid_request" | "missing_profile"; message: string };

/**
 * Validates the raw request body and normalises it into a UserProfile.
 * `null` values are treated as absent so partially saved sessions still parse.
 */
export function parseRecommendationRequest(rawBody: string): RecommendationRequestParseResult {
  if (new TextEncoder().encode(rawBody).length > MAX_RECOMMENDATION_BODY_BYTES) {
    return { ok: false, code: "invalid_request", message: "Request body is too large." };
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return { ok: false, code: "invalid_request", message: "Request body must be valid JSON." };
  }
  if (!isPlainObject(body)) {
    return { ok: false, code: "invalid_request", message: "Request body must be a JSON object of quiz answers." };
  }

  for (const [key, kind] of Object.entries(ANSWER_FIELDS)) {
    const value = body[key];
    if (value === undefined || value === null) continue;
    const problem = fieldProblem(kind, value);
    if (problem) return { ok: false, code: "invalid_request", message: `Field "${key}" ${problem}.` };
  }

  const profile = buildUserProfileFromAnswers(
    Object.fromEntries(Object.entries(body).filter(([, value]) => value !== null)),
  );
  if (!hasUsableQuizProfile(profile)) {
    return { ok: false, code: "missing_profile", message: "No quiz answers were provided." };
  }
  return { ok: true, profile };
}

export function recommendationOutcome(counts: Pick<RecommendationCounts, "productsEvaluated" | "eligible">): RecommendationOutcome {
  if (counts.productsEvaluated === 0) return "catalogue_empty";
  return counts.eligible > 0 ? "matches" : "no_eligible_matches";
}

/** Scores the loaded catalogue for a profile and wraps it in the response contract. */
export function buildRecommendationResponse(profile: UserProfile, cards: CryptoCard[]): RecommendationSuccessResponse {
  const result = getRecommendations(profile, cards);
  const counts: RecommendationCounts = {
    productsLoaded: cards.length,
    productsEvaluated: result.evaluation.productsEvaluated,
    eligible: result.recommendedCards.length,
    excluded: result.excludedCards.length,
    tiersEvaluated: result.evaluation.tiersEvaluated,
    eligibleTiers: result.evaluation.eligibleTiers,
    needsVerification: result.evaluation.needsVerification,
  };
  return {
    version: RECOMMENDATION_CONTRACT_VERSION,
    outcome: recommendationOutcome(counts),
    profile,
    profileCompleteness: result.confidenceScore,
    counts,
    result,
  };
}
