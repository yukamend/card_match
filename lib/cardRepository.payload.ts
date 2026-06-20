import "server-only";
import config from "@payload-config";
import { getPayload, type Where } from "payload";
import { mapPayloadCardToCryptoCard } from "@/lib/cardMapper.payload";
import type { CardRepository } from "@/lib/cardRepository.contract";
import type { CryptoCard } from "@/lib/types";

const PUBLIC_FILTERS: Where[] = [
  { _status: { equals: "published" } },
  { lifecycleStatus: { equals: "published" } },
];
const PUBLIC_WHERE: Where = { and: PUBLIC_FILTERS };

async function findCards(where?: Where, overrideAccess = false): Promise<CryptoCard[]> {
  const payload = await getPayload({ config });
  const result = await payload.find({
    collection: "cards",
    where,
    draft: false,
    depth: 0,
    limit: 500,
    pagination: false,
    overrideAccess,
  });
  return result.docs.map(mapPayloadCardToCryptoCard);
}

export const payloadCardRepository: CardRepository = {
  async getAllCards() {
    return findCards(undefined, true);
  },
  async getPublishedCards() {
    return findCards(PUBLIC_WHERE);
  },
  async getCardBySlug(slug) {
    const cards = await findCards({ and: [...PUBLIC_FILTERS, { slug: { equals: slug } }] });
    return cards[0];
  },
  async getCardsForRecommendation() {
    return findCards(PUBLIC_WHERE);
  },
};
