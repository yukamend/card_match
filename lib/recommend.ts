import { getCardsForRecommendation } from "@/lib/cardRepository";
import { getRecommendations } from "@/lib/scoring";
import type { MatchResult, UserProfile } from "@/lib/types";

// Compatibility adapter for the current results UI. The scoring engine owns
// exclusions, category scoring, confidence, and recommendation ordering.
export async function getMatches(profile: UserProfile): Promise<MatchResult[]> {
  const recommendations = getRecommendations(profile, await getCardsForRecommendation());

  return [
    ...recommendations.recommendedCards.map(({ card, score }) => ({
      card,
      score: Math.round(score.total),
      reasons: score.reasons.slice(0, 3),
    })),
    ...recommendations.excludedCards.map(({ card, reasons }) => ({
      card,
      score: 0,
      reasons: [],
      excludedReason: reasons.map((reason) => reason.reason).join(" "),
    })),
  ];
}
