import type { CardTier, CryptoCard } from "@/lib/types";

function triState(value: boolean | null | "unknown" | undefined): "yes" | "no" | "unknown" {
  if (value === true) return "yes";
  if (value === false) return "no";
  return "unknown";
}

function lifecycleStatus(status: CryptoCard["status"]): "active" | "stale" | "archived" {
  if (status === "stale" || status === "archived") return status;
  return "active";
}

function tierToPayload(tier: CardTier) {
  return {
    tierKey: tier.id,
    name: tier.name,
    level: tier.level,
    networkTier: tier.networkTier ?? "Unknown",
    monthlyFee: tier.monthlyFee,
    issuanceFee: tier.issuanceFee,
    requiresTokenLockup: triState(tier.requiresTokenLockup),
    requiresSubscription: triState(tier.requiresSubscription),
    lockupAmount: tier.lockupAmount,
    lockupCurrency: tier.lockupCurrency,
    lockupAmountNote: tier.lockupAmountNote,
    minBalanceNote: tier.minBalanceNote,
    physicalCardMaterial: tier.physicalCardMaterial ?? "unknown",
    metalCardAvailable: triState(tier.metalCardAvailable),
    metalCardIncluded: triState(tier.metalCardIncluded),
    metalCardExtraIssuanceFee: tier.metalCardExtraIssuanceFee ?? null,
    metalCardRequirementNote: tier.metalCardRequirementNote ?? null,
    metalCardReplacementFeeNote: tier.metalCardReplacementFeeNote ?? null,
    cashbackBasePercent: tier.cashbackBasePercent,
    cashbackCapNote: tier.cashbackCapNote,
    rewards: (tier.rewards ?? []).map((reward) => ({
      category: reward.category,
      cashbackPercent: reward.cashbackPercent,
      capNote: reward.capNote,
      conditionsNote: reward.conditionsNote,
      needsVerification: reward.needsVerification,
    })),
    cashbackPrograms: (tier.cashbackPrograms ?? []).map((program) => ({
      programKey: program.id,
      name: program.name,
      category: program.category,
      rewardAsset: program.rewardAsset,
      rewardAssetSymbol: program.rewardAssetSymbol,
      valueBasis: program.valueBasis,
      calculationMode: program.calculationMode,
      isDefault: program.isDefault,
      merchantCategoryNote: program.merchantCategoryNote,
      eligibleSpendNote: program.eligibleSpendNote,
      exclusionNote: program.exclusionNote,
      bands: (program.bands ?? []).map((band) => ({
        bandKey: band.id,
        label: band.label,
        cashbackPercent: band.cashbackPercent,
        appliesFromSpend: band.appliesFromSpend,
        appliesToSpend: band.appliesToSpend,
        spendCurrency: band.spendCurrency,
        period: band.period,
        capAmount: band.capAmount,
        capCurrency: band.capCurrency,
        capPeriod: band.capPeriod,
        conditionsNote: band.conditionsNote,
        needsVerification: band.needsVerification,
      })),
      capNote: program.capNote,
      conditionsNote: program.conditionsNote,
      sourceUrl: program.sourceUrl,
      lastVerified: program.lastVerified,
      confidence: program.confidence,
      needsVerification: program.needsVerification,
    })),
    benefits: (tier.benefits ?? []).map((benefit) => ({
      benefitKey: benefit.id,
      name: benefit.name,
      category: benefit.category,
      amount: benefit.amount,
      currency: benefit.currency,
      period: benefit.period,
      valueBasis: benefit.valueBasis,
      conditionsNote: benefit.conditionsNote,
      sourceUrl: benefit.sourceUrl,
      lastVerified: benefit.lastVerified,
      confidence: benefit.confidence,
      needsVerification: benefit.needsVerification,
    })),
    sourceUrl: tier.sourceUrl ?? null,
    lastVerified: tier.lastVerified ?? null,
    confidence: tier.confidence ?? null,
    needsVerification: tier.needsVerification,
  };
}

/** Converts the normalized local model into the editable Payload schema. */
export function mapCryptoCardToPayloadData(card: CryptoCard) {
  const fallbackSource = card.editorial.sources[0]?.url ?? card.links.website;
  const payloadStatus: "draft" | "published" = card.status === "published" ? "published" : "draft";
  const usPersonSupport: "supported" | "blocked" | "unknown" = card.availability.blocksUSPersons === true
    ? "blocked"
    : card.availability.blocksUSPersons === false ? "supported" : "unknown";

  return {
    externalId: card.id,
    name: card.name,
    slug: card.slug,
    lifecycleStatus: lifecycleStatus(card.status),
    _status: payloadStatus,
    positioning: {
      tagline: card.positioning.tagline,
      shortDescription: card.positioning.shortDescription,
      bestFor: card.positioning.bestFor,
      warnings: card.positioning.warnings ?? [],
      needsVerification: card.positioning.needsVerification,
    },
    basics: {
      issuer: card.basics.issuer,
      network: card.basics.network,
      cardType: card.basics.type,
      custodyModel: card.basics.custodyModel,
      fundingModel: card.basics.fundingModel,
      needsVerification: card.basics.needsVerification,
    },
    availability: {
      regions: card.availability.regions,
      countries: card.availability.countries,
      excludedCountries: card.availability.exclusions,
      usPersonSupport,
      sourceUrl: card.availability.sourceUrl ?? card.links.eligibility ?? fallbackSource,
      lastVerified: card.availability.lastVerified ?? null,
      confidence: card.availability.confidence ?? null,
      needsVerification: card.availability.needsVerification,
    },
    topUp: {
      methods: card.topUp.methods,
      currencies: card.topUp.supportedCurrencies,
      stablecoins: card.topUp.supportedStablecoins,
      chains: card.topUp.supportedTopUpChains,
      notes: card.topUp.notes,
      sourceUrl: card.topUp.sourceUrl ?? fallbackSource,
      lastVerified: card.topUp.lastVerified ?? null,
      confidence: card.topUp.confidence ?? null,
      needsVerification: card.topUp.needsVerification,
    },
    compatibility: {
      supportedAssets: card.compatibility.supportedAssets,
      supportedChains: card.compatibility.supportedChains,
      needsVerification: card.compatibility.needsVerification,
    },
    fees: { ...card.fees },
    features: {
      virtualCard: triState(card.features.virtualCard),
      physicalCard: triState(card.features.physicalCard),
      applePay: triState(card.features.applePay),
      googlePay: triState(card.features.googlePay),
      atmWithdrawals: triState(card.features.atmWithdrawals),
      lockupRequired: triState(card.features.lockupRequired),
      needsVerification: card.features.needsVerification,
    },
    cardRewards: { ...card.rewards },
    tiers: card.tiers.map(tierToPayload),
    links: {
      official: card.links.website,
      referral: card.links.referral,
      fees: card.links.fees,
      eligibility: card.links.eligibility,
      rewards: card.links.rewards,
      terms: card.links.terms,
      needsVerification: card.links.needsVerification,
    },
    editorial: {
      sourceQuality: card.editorial.sourceQuality,
      lastFullReview: card.editorial.reviewedAt,
      needsVerification: card.editorial.needsVerification,
      criticalFieldsComplete: card.editorial.criticalFieldsComplete ?? false,
      featured: card.editorial.featured,
      color: card.editorial.color,
      publicNotes: card.editorial.publicNotes ?? card.editorial.notes,
      internalNotes: null,
      additionalSources: card.editorial.sources,
    },
  };
}
