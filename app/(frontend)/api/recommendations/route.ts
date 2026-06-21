import { NextResponse } from "next/server";
import { getCardsForRecommendation } from "@/lib/cardRepository";
import { buildUserProfileFromAnswers, getRecommendations } from "@/lib/scoring";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Computes recommendations on the server from the stored quiz answers.
 *
 * The scoring engine and the full card catalog stay server-side; the client
 * receives only the normalized profile and the ranked result it renders.
 */
export async function POST(request: Request) {
  try {
    const answers = await request.json().catch(() => ({}));
    const profile = buildUserProfileFromAnswers(answers);
    const cards = await getCardsForRecommendation();
    const result = getRecommendations(profile, cards);
    return NextResponse.json({ profile, result }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Unable to compute recommendations.", error);
    return NextResponse.json({ error: "Recommendations are unavailable." }, { status: 503 });
  }
}
