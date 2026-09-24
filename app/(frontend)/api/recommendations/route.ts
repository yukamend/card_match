import { NextResponse } from "next/server";
import { getCardsForRecommendation } from "@/lib/cardRepository";
import {
  buildRecommendationResponse,
  MAX_RECOMMENDATION_BODY_BYTES,
  parseRecommendationRequest,
  recommendationError,
} from "@/lib/recommendationContract";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Responses are personalised: never let a browser or CDN reuse one.
const NO_STORE = { "Cache-Control": "no-store" };

/**
 * Computes recommendations on the server from the stored quiz answers.
 *
 * The scoring engine and the full card catalog stay server-side; the client
 * receives the normalized profile, the ranked result, and the counts it needs
 * to tell "nothing fit" apart from "nothing to evaluate". See
 * lib/recommendationContract.ts for the response shape.
 */
export async function POST(request: Request) {
  const declaredLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_RECOMMENDATION_BODY_BYTES) {
    return NextResponse.json(recommendationError("invalid_request", "Request body is too large."), { status: 413, headers: NO_STORE });
  }

  const parsed = parseRecommendationRequest(await request.text());
  if (!parsed.ok) {
    return NextResponse.json(recommendationError(parsed.code, parsed.message), { status: 400, headers: NO_STORE });
  }

  let cards;
  try {
    cards = await getCardsForRecommendation();
  } catch (error) {
    // Log the cause server-side only; the client gets a stable, detail-free code.
    console.error("Unable to load the card catalogue for recommendations.", error);
    return NextResponse.json(
      recommendationError("catalogue_unavailable", "Recommendations are temporarily unavailable."),
      { status: 503, headers: { ...NO_STORE, "Retry-After": "30" } },
    );
  }

  try {
    return NextResponse.json(buildRecommendationResponse(parsed.profile, cards), { headers: NO_STORE });
  } catch (error) {
    console.error("Unable to compute recommendations.", error);
    return NextResponse.json(
      recommendationError("catalogue_unavailable", "Recommendations are temporarily unavailable."),
      { status: 500, headers: NO_STORE },
    );
  }
}
