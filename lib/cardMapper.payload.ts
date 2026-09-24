import type {
  CardStatus,
  CardTier,
  CardTierReward,
  CashbackBand,
  CashbackCategory,
  CashbackProgram,
  CryptoCard,
  RewardCategory,
  TopUpMethod,
} from "@/lib/types";

type UnknownRecord = Record<string, unknown>;

const REWARD_CATEGORIES = ["general_cashback", "ai_software", "airlines_travel", "dining", "groceries", "subscriptions", "online_shopping", "atm", "other"] as const;
const CASHBACK_CATEGORIES = ["general", "travel", "airlines", "hotels", "ai_software", "subscriptions", "dining", "groceries", "online_shopping", "atm", "other"] as const;
const CASHBACK_PERIODS = ["transaction", "daily", "weekly", "monthly", "annual", "lifetime", "unknown"] as const;
const CASHBACK_ASSETS = ["fiat", "stablecoin", "card_token", "platform_token", "points", "miles", "crypto", "other", "unknown"] as const;
const CASHBACK_VALUE_BASES = ["cash_equivalent", "token_market_value", "points_estimated", "unknown"] as const;
const CASHBACK_CALCULATION_MODES = ["marginal", "whole_spend_tier"] as const;
const TIER_BENEFIT_CATEGORIES = ["ai_tools", "subscription_credit", "travel_credit", "other_credit"] as const;
const TIER_BENEFIT_PERIODS = ["monthly", "annual", "one_time", "unknown"] as const;
const TIER_BENEFIT_VALUE_BASES = ["cash_equivalent", "unknown"] as const;
const TOP_UP_METHODS = ["bank_transfer", "stablecoins", "crypto_assets", "fiat_balance", "card_transfer", "other"] as const;

function enumValue<const Values extends readonly string[]>(
  value: unknown,
  values: Values,
  fallback: Values[number],
): Values[number] {
  return typeof value === "string" && (values as readonly string[]).includes(value)
    ? value as Values[number]
    : fallback;
}

function record(value: unknown): UnknownRecord {
  return value && typeof value === "object" && !Array.isArray(value) ? value as UnknownRecord : {};
}

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function nullableString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}

function dateOnly(value: unknown): string | null {
  const valueString = nullableString(value);
  return valueString ? valueString.slice(0, 10) : null;
}

function confidence(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : null;
}

function numberOrNull(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function booleanOrNull(value: unknown): boolean | null {
  if (value === true || value === "yes") return true;
  if (value === false || value === "no") return false;
  return null;
}

function booleanOrUnknown(value: unknown): boolean | "unknown" {
  return booleanOrNull(value) ?? "unknown";
}

function verificationFlag(value: unknown): boolean {
  return typeof value === "boolean" ? value : true;
}

function mapLifecycleStatus(doc: UnknownRecord): CardStatus {
  if (doc._status !== "published") return "draft";
  if (doc.lifecycleStatus === "stale" || doc.lifecycleStatus === "archived") {
    return doc.lifecycleStatus;
  }
  return "published";
}

function mapRewards(value: unknown): CardTierReward[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((candidate) => {
    const reward = record(candidate);
    if (typeof reward.category !== "string" || !REWARD_CATEGORIES.includes(reward.category as RewardCategory)) return [];
    return [{
      category: reward.category as RewardCategory,
      cashbackPercent: numberOrNull(reward.cashbackPercent),
      capNote: nullableString(reward.capNote),
      conditionsNote: nullableString(reward.conditionsNote),
      needsVerification: verificationFlag(reward.needsVerification),
    }];
  });
}

function mapCashbackBands(value: unknown): CashbackBand[] {
  if (!Array.isArray(value)) return [];
  return value.map((candidate, index) => {
    const band = record(candidate);
    return {
      id: nullableString(band.bandKey) ?? nullableString(band.id) ?? `band-${index + 1}`,
      label: nullableString(band.label) ?? "Unknown / needs verification",
      cashbackPercent: numberOrNull(band.cashbackPercent),
      appliesFromSpend: numberOrNull(band.appliesFromSpend), appliesToSpend: numberOrNull(band.appliesToSpend),
      spendCurrency: nullableString(band.spendCurrency),
      period: enumValue(band.period, CASHBACK_PERIODS, "unknown"),
      capAmount: numberOrNull(band.capAmount), capCurrency: nullableString(band.capCurrency),
      capPeriod: enumValue(band.capPeriod, CASHBACK_PERIODS, "unknown"),
      conditionsNote: nullableString(band.conditionsNote),
      needsVerification: verificationFlag(band.needsVerification),
    };
  });
}

function legacyCategory(category: RewardCategory): CashbackCategory {
  if (category === "general_cashback") return "general";
  if (category === "airlines_travel") return "travel";
  return category;
}

function legacyCashbackPrograms(rewards: CardTierReward[], tier: UnknownRecord): CashbackProgram[] {
  const source = nullableString(tier.sourceUrl);
  return rewards.map((reward, index) => ({
    id: `legacy-${reward.category}-${index + 1}`,
    name: reward.category === "general_cashback" ? "General cashback" : `${reward.category.replaceAll("_", " ")} cashback`,
    category: legacyCategory(reward.category), rewardAsset: "unknown", rewardAssetSymbol: null,
    valueBasis: "unknown", calculationMode: "marginal",
    isDefault: reward.category === "general_cashback", merchantCategoryNote: null, eligibleSpendNote: null,
    exclusionNote: null,
    bands: [{ id: "legacy-rate", label: "Legacy rate", cashbackPercent: reward.cashbackPercent,
      appliesFromSpend: null, appliesToSpend: null, spendCurrency: null, period: "unknown",
      capAmount: null, capCurrency: null, capPeriod: "unknown", conditionsNote: reward.conditionsNote,
      needsVerification: true }],
    capNote: reward.capNote ?? nullableString(tier.cashbackCapNote), conditionsNote: reward.conditionsNote,
    sourceUrl: source, lastVerified: dateOnly(tier.lastVerified), confidence: "unknown", needsVerification: true,
  }));
}

function mapCashbackPrograms(value: unknown, legacyRewards: CardTierReward[], tier: UnknownRecord): CashbackProgram[] {
  if (!Array.isArray(value) || !value.length) return legacyCashbackPrograms(legacyRewards, tier);
  return value.map((candidate, index) => {
    const program = record(candidate);
    return {
      id: nullableString(program.programKey) ?? nullableString(program.id) ?? `program-${index + 1}`,
      name: nullableString(program.name) ?? "Unknown / needs verification",
      category: enumValue(program.category, CASHBACK_CATEGORIES, "other"),
      rewardAsset: enumValue(program.rewardAsset, CASHBACK_ASSETS, "unknown"),
      rewardAssetSymbol: nullableString(program.rewardAssetSymbol),
      valueBasis: enumValue(program.valueBasis, CASHBACK_VALUE_BASES, "unknown"),
      calculationMode: enumValue(program.calculationMode, CASHBACK_CALCULATION_MODES, "marginal"),
      isDefault: Boolean(program.isDefault),
      merchantCategoryNote: nullableString(program.merchantCategoryNote), eligibleSpendNote: nullableString(program.eligibleSpendNote),
      exclusionNote: nullableString(program.exclusionNote), bands: mapCashbackBands(program.bands),
      capNote: nullableString(program.capNote), conditionsNote: nullableString(program.conditionsNote),
      sourceUrl: nullableString(program.sourceUrl), lastVerified: dateOnly(program.lastVerified),
      confidence: enumValue(program.confidence, ["high", "medium", "low", "unknown"] as const, "unknown"),
      needsVerification: verificationFlag(program.needsVerification),
    };
  });
}

function mapTierBenefits(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.map((candidate, index) => {
    const benefit = record(candidate);
    return {
      id: nullableString(benefit.benefitKey) ?? nullableString(benefit.id) ?? `benefit-${index + 1}`,
      name: nullableString(benefit.name) ?? "Unknown / needs verification",
      category: enumValue(benefit.category, TIER_BENEFIT_CATEGORIES, "other_credit"),
      amount: numberOrNull(benefit.amount),
      currency: nullableString(benefit.currency),
      period: enumValue(benefit.period, TIER_BENEFIT_PERIODS, "unknown"),
      valueBasis: enumValue(benefit.valueBasis, TIER_BENEFIT_VALUE_BASES, "unknown"),
      conditionsNote: nullableString(benefit.conditionsNote),
      sourceUrl: nullableString(benefit.sourceUrl),
      lastVerified: dateOnly(benefit.lastVerified),
      confidence: enumValue(benefit.confidence, ["high", "medium", "low", "unknown"] as const, "unknown"),
      needsVerification: verificationFlag(benefit.needsVerification),
    };
  });
}

function mapTiers(value: unknown): CardTier[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((candidate) => {
    const tier = record(candidate);
    if (!nullableString(tier.tierKey) || !nullableString(tier.name)) return [];
    const rewards = mapRewards(tier.rewards);
    return [{
      id: String(tier.tierKey),
      name: String(tier.name),
      level: enumValue(tier.level, ["entry", "mid", "premium", "elite"] as const, "entry"),
      networkTier: (nullableString(tier.networkTier) ?? "Unknown") as CardTier["networkTier"],
      monthlyFee: numberOrNull(tier.monthlyFee),
      issuanceFee: numberOrNull(tier.issuanceFee),
      requiresTokenLockup: booleanOrUnknown(tier.requiresTokenLockup),
      requiresSubscription: booleanOrUnknown(tier.requiresSubscription),
      lockupAmount: numberOrNull(tier.lockupAmount),
      lockupCurrency: nullableString(tier.lockupCurrency),
      lockupAmountNote: nullableString(tier.lockupAmountNote),
      minBalanceNote: nullableString(tier.minBalanceNote),
      physicalCardMaterial: enumValue(tier.physicalCardMaterial, ["plastic", "metal", "virtual_only", "unknown"] as const, "unknown"),
      metalCardAvailable: booleanOrUnknown(tier.metalCardAvailable),
      metalCardIncluded: booleanOrUnknown(tier.metalCardIncluded),
      metalCardExtraIssuanceFee: numberOrNull(tier.metalCardExtraIssuanceFee),
      metalCardRequirementNote: nullableString(tier.metalCardRequirementNote),
      metalCardReplacementFeeNote: nullableString(tier.metalCardReplacementFeeNote),
      cashbackBasePercent: numberOrNull(tier.cashbackBasePercent),
      cashbackCapNote: nullableString(tier.cashbackCapNote),
      rewards,
      cashbackPrograms: mapCashbackPrograms(tier.cashbackPrograms, rewards, tier),
      benefits: mapTierBenefits(tier.benefits),
      sourceUrl: nullableString(tier.sourceUrl),
      lastVerified: dateOnly(tier.lastVerified),
      confidence: confidence(tier.confidence),
      needsVerification: verificationFlag(tier.needsVerification),
    }];
  });
}

function source(label: string, url: unknown): { label: string; url: string } | null {
  const normalized = nullableString(url);
  return normalized ? { label, url: normalized } : null;
}

function uniqueSources(sources: Array<{ label: string; url: string }>): Array<{ label: string; url: string }> {
  const byUrl = new Map<string, { label: string; url: string }>();
  for (const item of sources) {
    if (!byUrl.has(item.url)) byUrl.set(item.url, item);
  }
  return [...byUrl.values()];
}

export function mapPayloadCardToCryptoCard(input: unknown): CryptoCard {
  const doc = record(input);
  const positioning = record(doc.positioning);
  const basics = record(doc.basics);
  const availability = record(doc.availability);
  const topUp = record(doc.topUp);
  const compatibility = record(doc.compatibility);
  const fees = record(doc.fees);
  const features = record(doc.features);
  const links = record(doc.links);
  const editorial = record(doc.editorial);
  const cardRewards = record(doc.cardRewards);

  const derivedSources = uniqueSources([
    source("Official site", links.official),
    source("Availability source", availability.sourceUrl),
    source("Top-up source", topUp.sourceUrl),
    ...(Array.isArray(doc.tiers) ? doc.tiers.map((tier: unknown) => {
      const tierRecord = record(tier);
      return source(`${nullableString(tierRecord.name) ?? "Tier"} source`, tierRecord.sourceUrl);
    }) : []),
    ...(Array.isArray(editorial.additionalSources) ? editorial.additionalSources.map((item: unknown) => {
      const itemRecord = record(item);
      const url = nullableString(itemRecord.url);
      return url ? { label: nullableString(itemRecord.label) ?? "Additional source", url } : null;
    }) : []),
  ].filter((item): item is { label: string; url: string } => Boolean(item)));

  return {
    id: nullableString(doc.externalId) ?? String(doc.id ?? doc.slug ?? "unknown-card"),
    slug: nullableString(doc.slug) ?? "unknown-card",
    name: nullableString(doc.name) ?? "Unknown card",
    status: mapLifecycleStatus(doc),
    positioning: {
      tagline: nullableString(positioning.tagline) ?? "Unknown / needs verification",
      shortDescription: nullableString(positioning.shortDescription) ?? "Unknown / needs verification",
      bestFor: nullableString(positioning.bestFor),
      warnings: strings(positioning.warnings),
      needsVerification: verificationFlag(positioning.needsVerification),
    },
    basics: {
      issuer: nullableString(basics.issuer),
      network: nullableString(basics.network),
      type: enumValue(basics.cardType, ["debit", "credit", "prepaid", "hybrid", "unknown"] as const, "unknown"),
      custodyModel: enumValue(basics.custodyModel, ["self_custody", "provider_custody", "hybrid", "unknown"] as const, "unknown"),
      fundingModel: enumValue(basics.fundingModel, ["stablecoin", "crypto_balance", "credit_line", "unknown"] as const, "unknown"),
      needsVerification: verificationFlag(basics.needsVerification),
    },
    availability: {
      regions: strings(availability.regions),
      countries: strings(availability.countries),
      exclusions: strings(availability.excludedCountries),
      blocksUSPersons: availability.usPersonSupport === "blocked" ? true : availability.usPersonSupport === "supported" ? false : null,
      sourceUrl: nullableString(availability.sourceUrl),
      lastVerified: dateOnly(availability.lastVerified),
      confidence: confidence(availability.confidence),
      needsVerification: verificationFlag(availability.needsVerification),
    },
    topUp: {
      methods: strings(topUp.methods).filter((method): method is TopUpMethod => TOP_UP_METHODS.includes(method as TopUpMethod)),
      supportedCurrencies: strings(topUp.currencies),
      supportedStablecoins: strings(topUp.stablecoins),
      supportedTopUpChains: strings(topUp.chains),
      notes: nullableString(topUp.notes),
      sourceUrl: nullableString(topUp.sourceUrl),
      lastVerified: dateOnly(topUp.lastVerified),
      confidence: confidence(topUp.confidence),
      needsVerification: verificationFlag(topUp.needsVerification),
    },
    compatibility: {
      supportedAssets: strings(compatibility.supportedAssets),
      supportedChains: strings(compatibility.supportedChains),
      needsVerification: verificationFlag(compatibility.needsVerification),
    },
    fees: {
      monthly: nullableString(fees.monthly), issuance: nullableString(fees.issuance), annual: nullableString(fees.annual),
      foreignExchange: nullableString(fees.foreignExchange), cryptoConversion: nullableString(fees.cryptoConversion),
      spending: nullableString(fees.spending), atm: nullableString(fees.atm), atmNote: nullableString(fees.atmNote),
      needsVerification: verificationFlag(fees.needsVerification),
    },
    features: {
      virtualCard: booleanOrNull(features.virtualCard), physicalCard: booleanOrNull(features.physicalCard),
      applePay: booleanOrNull(features.applePay), googlePay: booleanOrNull(features.googlePay),
      atmWithdrawals: booleanOrNull(features.atmWithdrawals), lockupRequired: booleanOrNull(features.lockupRequired),
      needsVerification: verificationFlag(features.needsVerification),
    },
    rewards: {
      summary: nullableString(cardRewards.summary), rate: nullableString(cardRewards.rate), token: nullableString(cardRewards.token),
      cap: nullableString(cardRewards.cap), notes: strings(cardRewards.notes), needsVerification: verificationFlag(cardRewards.needsVerification),
    },
    tiers: mapTiers(doc.tiers),
    links: {
      website: nullableString(links.official) ?? "#",
      referral: nullableString(links.referral), fees: nullableString(links.fees), eligibility: nullableString(links.eligibility),
      rewards: nullableString(links.rewards), terms: nullableString(links.terms), needsVerification: verificationFlag(links.needsVerification),
    },
    editorial: {
      sourceQuality: nullableString(editorial.sourceQuality),
      reviewedAt: dateOnly(editorial.lastFullReview),
      needsVerification: verificationFlag(editorial.needsVerification),
      criticalFieldsComplete: Boolean(editorial.criticalFieldsComplete),
      featured: Boolean(editorial.featured),
      color: nullableString(editorial.color) ?? "#5694ff",
      sources: derivedSources,
      notes: strings(editorial.publicNotes),
      publicNotes: strings(editorial.publicNotes),
    },
  };
}
