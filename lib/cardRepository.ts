import "server-only";
import type { CardRepository } from "@/lib/cardRepository.contract";
import { localCardRepository } from "@/lib/cardRepository.local";
import { createRepositoryRunner } from "@/lib/cardRepository.runner";
import type { CryptoCard } from "@/lib/types";

async function selectedRepository(): Promise<CardRepository> {
  const mode = process.env.CARD_REPOSITORY ?? "payload";
  if (mode === "local") return localCardRepository;
  if (mode !== "payload") {
    throw new Error(`Unsupported CARD_REPOSITORY value: ${mode}`);
  }
  const { payloadCardRepository } = await import("@/lib/cardRepository.payload");
  return payloadCardRepository;
}

const run = createRepositoryRunner({
  primary: selectedRepository,
  fallback: localCardRepository,
  fallbackEnabled: () => process.env.CARD_REPOSITORY_FALLBACK === "local",
  onFallback: (error) => console.warn("Payload card read failed; using the configured local development fallback.", error),
});

export function getAllCards(): Promise<CryptoCard[]> {
  return run((repository) => repository.getAllCards());
}

export function getPublishedCards(): Promise<CryptoCard[]> {
  return run((repository) => repository.getPublishedCards());
}

export function getCardBySlug(slug: string): Promise<CryptoCard | undefined> {
  return run((repository) => repository.getCardBySlug(slug));
}

export function getCardsForRecommendation(): Promise<CryptoCard[]> {
  return run((repository) => repository.getCardsForRecommendation());
}
