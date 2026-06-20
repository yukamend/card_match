import type { CryptoCard } from "@/lib/types";

export interface CardRepository {
  getAllCards(): Promise<CryptoCard[]>;
  getPublishedCards(): Promise<CryptoCard[]>;
  getCardBySlug(slug: string): Promise<CryptoCard | undefined>;
  getCardsForRecommendation(): Promise<CryptoCard[]>;
}
