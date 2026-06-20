import { NextResponse } from "next/server";
import { getCardsForRecommendation } from "@/lib/cardRepository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const cards = await getCardsForRecommendation();
    return NextResponse.json(cards, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Unable to load public card data.", error);
    return NextResponse.json({ error: "Card data is unavailable." }, { status: 503 });
  }
}
