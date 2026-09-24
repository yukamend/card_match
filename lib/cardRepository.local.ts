import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import rawCards from "@/data/cards.json";
import type { CardStatus, CryptoCard } from "@/lib/types";
import type { CardRepository } from "@/lib/cardRepository.contract";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const CARD_STATUSES: CardStatus[] = ["draft", "published", "stale", "archived"];
const REQUIRED_SECTIONS = [
  "positioning",
  "basics",
  "availability",
  "compatibility",
  "fees",
  "features",
  "rewards",
  "links",
  "editorial",
  "topUp",
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function assertString(record: Record<string, unknown>, key: string, index: number) {
  if (typeof record[key] !== "string" || record[key] === "") {
    throw new Error(`Invalid card at index ${index}: ${key} must be a non-empty string`);
  }
}

function assertStringArray(record: Record<string, unknown>, key: string, index: number) {
  const value = record[key];
  if (!Array.isArray(value) || !value.every((item) => typeof item === "string")) {
    throw new Error(`Invalid card at index ${index}: ${key} must be a string array`);
  }
}

export function validateCard(value: unknown, index: number): CryptoCard {
  if (!isRecord(value)) throw new Error(`Invalid card at index ${index}: expected an object`);

  for (const key of ["id", "slug", "name"]) assertString(value, key, index);
  if (!CARD_STATUSES.includes(value.status as CardStatus)) {
    throw new Error(`Invalid card at index ${index}: unsupported status`);
  }

  for (const sectionName of REQUIRED_SECTIONS) {
    const section = value[sectionName];
    if (!isRecord(section) || typeof section.needsVerification !== "boolean") {
      throw new Error(`Invalid card at index ${index}: ${sectionName}.needsVerification must be a boolean`);
    }
  }

  const availability = value.availability as Record<string, unknown>;
  assertStringArray(availability, "countries", index);
  assertStringArray(availability, "regions", index);
  assertStringArray(availability, "exclusions", index);
  if (availability.blocksUSPersons !== null && typeof availability.blocksUSPersons !== "boolean") {
    throw new Error(`Invalid card at index ${index}: blocksUSPersons must be boolean or null`);
  }

  const compatibility = value.compatibility as Record<string, unknown>;
  assertStringArray(compatibility, "supportedAssets", index);
  assertStringArray(compatibility, "supportedChains", index);

  const links = value.links as Record<string, unknown>;
  assertString(links, "website", index);

  const topUp = value.topUp as Record<string, unknown>;
  assertStringArray(topUp, "methods", index);
  assertStringArray(topUp, "supportedCurrencies", index);
  assertStringArray(topUp, "supportedStablecoins", index);
  assertStringArray(topUp, "supportedTopUpChains", index);

  // Tier data is optional at the repository boundary so partially migrated CMS
  // records degrade to the explicit unknown-tier UI instead of crashing pages.
  const tiers = Array.isArray(value.tiers)
    ? value.tiers.filter((tier) => (
      isRecord(tier)
      && typeof tier.id === "string"
      && tier.id.length > 0
      && typeof tier.name === "string"
      && tier.name.length > 0
      && typeof tier.needsVerification === "boolean"
      && Array.isArray(tier.rewards)
    )).map((tier) => ({
      ...tier,
      physicalCardMaterial: tier.physicalCardMaterial ?? "unknown",
      metalCardAvailable: tier.metalCardAvailable ?? "unknown",
      metalCardIncluded: tier.metalCardIncluded ?? "unknown",
      metalCardExtraIssuanceFee: tier.metalCardExtraIssuanceFee ?? null,
      metalCardRequirementNote: tier.metalCardRequirementNote ?? null,
      metalCardReplacementFeeNote: tier.metalCardReplacementFeeNote ?? null,
      lockupAmount: tier.lockupAmount ?? null,
      lockupCurrency: tier.lockupCurrency ?? null,
      // Scoring (lib/cashback, lib/scoring) treats these as guaranteed arrays/values;
      // default them here so seed-shaped tiers that predate the field don't crash.
      cashbackPrograms: Array.isArray(tier.cashbackPrograms)
        ? tier.cashbackPrograms
          .filter(isRecord)
          .map((program: Record<string, unknown>) => ({
            ...program,
            valueBasis: program.valueBasis ?? "unknown",
            calculationMode: program.calculationMode ?? "marginal",
          }))
        : [],
      benefits: Array.isArray(tier.benefits) ? tier.benefits : [],
      cashbackBasePercent: tier.cashbackBasePercent ?? null,
      cashbackCapNote: tier.cashbackCapNote ?? null,
      sourceUrl: tier.sourceUrl ?? null,
      lastVerified: tier.lastVerified ?? null,
      confidence: tier.confidence ?? null,
    }))
    : [];

  return { ...value, tiers } as unknown as CryptoCard;
}

export function loadLocalCardsFromFile(relativePath: string): CryptoCard[] {
  const absolutePath = path.resolve(projectRoot, "..", relativePath);
  const parsed = JSON.parse(readFileSync(absolutePath, "utf8")) as unknown;
  if (!Array.isArray(parsed)) throw new Error(`${relativePath} must contain a JSON array of cards`);
  return parsed.map(validateCard);
}

const localCards: readonly CryptoCard[] = Object.freeze(
  (rawCards as unknown[]).map(validateCard),
);

export function getAllLocalCards(): CryptoCard[] {
  return [...localCards];
}

export function getLocalCardBySlug(slug: string): CryptoCard | undefined {
  return localCards.find((card) => card.slug === slug);
}

export const localCardRepository: CardRepository = {
  async getAllCards() { return getAllLocalCards(); },
  async getPublishedCards() { return getAllLocalCards().filter((card) => card.status === "published"); },
  async getCardBySlug(slug) { return getAllLocalCards().find((card) => card.slug === slug && card.status === "published"); },
  async getCardsForRecommendation() { return getAllLocalCards().filter((card) => card.status === "published"); },
};
