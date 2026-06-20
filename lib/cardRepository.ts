import "server-only";
import type { CardRepository } from "@/lib/cardRepository.contract";
import { localCardRepository } from "@/lib/cardRepository.local";
import type { CryptoCard } from "@/lib/types";

type RepositoryOperation<T> = (repository: CardRepository) => Promise<T>;

function shouldUseLocalFallback(): boolean {
  return process.env.CARD_REPOSITORY_FALLBACK === "local";
}

async function selectedRepository(): Promise<CardRepository> {
  const mode = process.env.CARD_REPOSITORY ?? "payload";
  if (mode === "local") return localCardRepository;
  if (mode !== "payload") {
    throw new Error(`Unsupported CARD_REPOSITORY value: ${mode}`);
  }
  const { payloadCardRepository } = await import("@/lib/cardRepository.payload");
  return payloadCardRepository;
}

async function run<T>(operation: RepositoryOperation<T>): Promise<T> {
  const repository = await selectedRepository();
  if (repository === localCardRepository) return operation(repository);

  try {
    // Empty arrays and undefined records are valid Payload results. Fallback is
    // limited to thrown operational errors, never content absence.
    return await operation(repository);
  } catch (error) {
    if (!shouldUseLocalFallback()) throw error;
    console.warn("Payload card read failed; using the configured local development fallback.", error);
    return operation(localCardRepository);
  }
}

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
