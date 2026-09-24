import type {
  CardTier,
  CryptoCard,
  ExclusionReason,
  MonthlySpendBand,
  RewardCategory,
  ScoreBreakdown,
  TierRequirements,
  TopUpMethod,
  UserProfile,
} from "@/lib/types";
import { createEmptyUserProfile } from "@/lib/userProfile";
import { getTierRequirements } from "@/lib/tierRequirements";
import { estimateCashbackForMonthlySpend, getMatchingCashbackPrograms, monthlySpendFromBand, selectedCashbackCategories } from "@/lib/cashback";
import { canonicalChain, cashbackCategoriesForUseCases, effectiveCustodyLevel, regionForCountry, TIER_PREFERENCE_MAP } from "@/lib/profileMappings";

const PRIORITY_VALUES: Record<string, string> = {
  "lowest fees": "lowest_fees", "highest cashback": "highest_cashback",
  "apple pay / google pay": "mobile_wallet", "apple pay": "apple_pay", "google pay": "google_pay",
  "no token lockup": "no_lockup", "stablecoin support": "stablecoin_support",
  "self-custody": "self_custody", "travel-friendly": "travel_friendly",
  "atm withdrawals": "atm_withdrawals", "physical card": "physical_card", "fast setup": "fast_setup",
};

const USE_CASE_VALUES: Record<string, string> = {
  "daily spending": "daily_spending", travel: "travel", "online subscriptions": "online_subscriptions",
  "atm withdrawals": "atm_withdrawals", "business expenses": "business_expenses",
  "stablecoin spending": "stablecoin_spending",
};

const TOP_UP_VALUES: Record<string, string> = {
  "bank transfer": "bank_transfer", stablecoins: "stablecoins", "crypto assets": "crypto_assets",
  "fiat currency balance": "fiat_balance", "card transfer": "card_transfer", other: "other",
};

const REWARD_VALUES: Record<string, string> = {
  "general cashback": "general_cashback", "ai/software spend": "ai_software",
  "airlines/travel": "airlines_travel", dining: "dining", groceries: "groceries",
  subscriptions: "subscriptions", "online shopping": "online_shopping",
  "atm-related benefits": "atm", "i do not care about rewards": "no_rewards_needed",
};

const SPEND_VALUES: Record<string, MonthlySpendBand> = {
  "under $500": "under_500", "$500–$1,000": "500_1000", "$1,000–$3,000": "1000_3000",
  "$3,000–$10,000": "3000_10000", "$10,000+": "10000_plus",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function mapValues(values: string[], aliases: Record<string, string>): string[] {
  return values.map((value) => aliases[value.toLowerCase()] ?? value);
}

function normalizedChoice(value: unknown): string | undefined {
  return typeof value === "string" ? value.trim().toLowerCase() : undefined;
}

export function buildUserProfileFromAnswers(answers: unknown): UserProfile {
  const profile = createEmptyUserProfile();
  if (!isRecord(answers)) return profile;

  if (typeof answers.country === "string") profile.country = answers.country;
  if (typeof answers.region === "string") profile.region = answers.region;
  else if (profile.country) profile.region = regionForCountry(profile.country);

  if (typeof answers.usPerson === "boolean" || answers.usPerson === "unknown") profile.usPerson = answers.usPerson;
  else {
    const usPerson = normalizedChoice(answers.usPerson);
    if (usPerson === "yes") profile.usPerson = true;
    if (usPerson === "no") profile.usPerson = false;
    if (usPerson === "unsure" || usPerson === "unknown") profile.usPerson = "unknown";
  }

  const spend = typeof answers.monthlySpendBand === "string" ? answers.monthlySpendBand : answers.monthlySpend;
  if (typeof spend === "string") {
    const normalizedSpend = SPEND_VALUES[spend.toLowerCase()] ?? spend;
    if (["under_500", "500_1000", "1000_3000", "3000_10000", "10000_plus"].includes(normalizedSpend)) {
      profile.monthlySpendBand = normalizedSpend as MonthlySpendBand;
    }
  }

  profile.useCases = mapValues(stringArray(answers.useCases ?? answers.mainUseCase), USE_CASE_VALUES);
  profile.assets = stringArray(answers.assets);
  profile.chains = stringArray(answers.chains);
  profile.topUpMethods = mapValues(stringArray(answers.topUpMethods), TOP_UP_VALUES) as UserProfile["topUpMethods"];
  profile.priorities = mapValues(stringArray(answers.priorities), PRIORITY_VALUES);
  profile.rewardPreferences = mapValues(stringArray(answers.rewardPreferences), REWARD_VALUES) as UserProfile["rewardPreferences"];
  profile.benefitPreferences = stringArray(answers.benefitPreferences)
    .filter((value): value is UserProfile["benefitPreferences"][number] => value === "ai_tools");
  if (answers.benefitPreferenceAnswer === "ai_tools" || answers.benefitPreferenceAnswer === "none") {
    profile.benefitPreferenceAnswer = answers.benefitPreferenceAnswer;
    profile.benefitPreferences = answers.benefitPreferenceAnswer === "ai_tools" ? ["ai_tools"] : [];
  }
  if (typeof answers.rewardImportance === "number") profile.rewardImportance = clamp(answers.rewardImportance, 0, 5);
  profile.requiredFeatures = mapValues(stringArray(answers.requiredFeatures), PRIORITY_VALUES);
  profile.skippedQuestions = stringArray(answers.skippedQuestions);

  const lockup = normalizedChoice(answers.lockupTolerance);
  if (lockup === "yes" || lockup === "maybe" || lockup === "no") profile.lockupTolerance = lockup;
  const custody = normalizedChoice(answers.custodyPreference);
  if (custody === "yes" || custody === "provider_custody_ok") profile.custodyPreference = "provider_custody_ok";
  if (custody === "prefer self-custody" || custody === "prefer_self_custody") profile.custodyPreference = "prefer_self_custody";
  if (custody === "depends") profile.custodyPreference = "depends";
  if (typeof answers.custodyPreferenceLevel === "number") {
    profile.custodyPreferenceLevel = clamp(Math.round(answers.custodyPreferenceLevel), 0, 4);
  } else if (profile.custodyPreference === "provider_custody_ok") profile.custodyPreferenceLevel = 0;
  else if (profile.custodyPreference === "depends") profile.custodyPreferenceLevel = 1;
  else if (profile.custodyPreference === "prefer_self_custody") profile.custodyPreferenceLevel = 2;

  const tierChoice = normalizedChoice(answers.tierPreference);
  const preferredTier = normalizedChoice(answers.preferredTier);
  const tolerance = normalizedChoice(answers.tierTolerance);
  if (["entry", "mid", "premium", "highest_available", "no_preference"].includes(preferredTier ?? "")) {
    profile.preferredTier = preferredTier as UserProfile["preferredTier"];
  }
  if (["free_only", "paid_ok", "lockup_ok", "subscription_ok", "no_preference"].includes(tolerance ?? "")) {
    profile.tierTolerance = tolerance as UserProfile["tierTolerance"];
  }
  if (tierChoice && TIER_PREFERENCE_MAP[tierChoice]) {
    [profile.preferredTier, profile.tierTolerance] = TIER_PREFERENCE_MAP[tierChoice];
  }

  return profile;
}

function includesIgnoreCase(values: string[], target: string | undefined): boolean {
  if (!target) return false;
  return values.some((value) => value.toLowerCase() === target.toLowerCase());
}

type LocationFit = { hasLocationData: boolean; blocked: boolean; supported: boolean };

/** Single source of truth for whether a card is available to the user's location. */
function evaluateLocation(user: UserProfile, card: CryptoCard): LocationFit {
  const hasLocationData = card.availability.countries.length > 0 || card.availability.regions.length > 0;
  const blocked = includesIgnoreCase(card.availability.exclusions, user.country)
    || includesIgnoreCase(card.availability.exclusions, user.region);
  const supported = !blocked && (
    includesIgnoreCase(card.availability.countries, user.country)
    || includesIgnoreCase(card.availability.regions, user.region)
  );
  return { hasLocationData, blocked, supported };
}

function requiresFeature(user: UserProfile, ...aliases: string[]): boolean {
  const required = new Set(user.requiredFeatures.map((feature) => feature.toLowerCase()));
  return aliases.some((alias) => required.has(alias.toLowerCase()));
}

/**
 * Metal availability is reported per-tier. Mirror the conservative `physical_card`
 * check: only exclude when at least one tier reports metal status and none of them
 * offer it. "unknown" tiers are treated as inconclusive, never as a hard no.
 */
function metalCardKnownUnavailable(card: CryptoCard): boolean {
  const reported = card.tiers.filter(
    (tier) => tier.metalCardAvailable !== undefined || tier.physicalCardMaterial !== undefined,
  );
  if (!reported.length) return false;
  return reported.every(
    (tier) =>
      tier.metalCardAvailable === false ||
      tier.physicalCardMaterial === "plastic" ||
      tier.physicalCardMaterial === "virtual_only",
  );
}

function baseExclusions(user: UserProfile, card: CryptoCard): ExclusionReason[] {
  const reasons: ExclusionReason[] = [];
  const { hasLocationData, blocked: locationBlocked, supported: locationSupported } = evaluateLocation(user, card);
  if ((user.country || user.region) && (locationBlocked || hasLocationData) && !locationSupported) {
    reasons.push({ cardId: card.id, category: "eligibility", reason: "Card is not listed as available in the selected country or region." });
  }
  if (user.usPerson === true && card.availability.blocksUSPersons === true) {
    reasons.push({ cardId: card.id, category: "eligibility", reason: "Card does not accept US persons." });
  }
  if (user.custodyPreferenceLevel === 4 && card.basics.custodyModel === "provider_custody") {
    reasons.push({ cardId: card.id, category: "custody", reason: "Excluded because you selected self-custody only." });
  }
  if (requiresFeature(user, "physical_card") && card.features.physicalCard === false) {
    reasons.push({ cardId: card.id, category: "features", reason: "A physical card is required but not supported." });
  }
  if (requiresFeature(user, "apple_pay", "mobile_wallet") && card.features.applePay === false) {
    reasons.push({ cardId: card.id, category: "features", reason: "Apple Pay is required but not supported." });
  }
  if (requiresFeature(user, "metal_card") && metalCardKnownUnavailable(card)) {
    reasons.push({ cardId: card.id, category: "features", reason: "A metal card is required but not offered." });
  }

  if (user.topUpMethods.length) {
    const matches = user.topUpMethods.some((method) => card.topUp.methods.includes(method));
    if (!matches && !card.topUp.needsVerification) {
      reasons.push({ cardId: card.id, category: "top_up", reason: "Card supports none of the selected top-up methods." });
    }
  }
  if (requiresFeature(user, "stablecoin_top_up") && !card.topUp.methods.includes("stablecoins") && !card.topUp.needsVerification) {
    reasons.push({ cardId: card.id, category: "top_up", reason: "Stablecoin top-up is required but not supported." });
  }
  return reasons;
}

function tierExclusions(user: UserProfile, card: CryptoCard, tier: CardTier | null): ExclusionReason[] {
  const reasons: ExclusionReason[] = [];
  const lockupRequired = tier ? tier.requiresTokenLockup : card.features.lockupRequired;
  if ((user.lockupTolerance === "no" || user.priorities.includes("no_lockup")) && lockupRequired === true) {
    reasons.push({ cardId: card.id, category: "lockup", reason: `${tier?.name ?? "Card"} requires a token lockup.` });
  }
  if (user.tierTolerance === "free_only" && tier) {
    if ((tier.monthlyFee !== null && tier.monthlyFee > 0) || tier.requiresTokenLockup === true || tier.requiresSubscription === true) {
      reasons.push({ cardId: card.id, category: "tier", reason: `${tier.name} is not compatible with a free-only tier preference.` });
    }
  }
  return reasons;
}

function tierCandidates(card: CryptoCard): Array<CardTier | null> {
  const tiers = Array.isArray(card.tiers) ? card.tiers.filter((tier): tier is CardTier => Boolean(tier && typeof tier.id === "string")) : [];
  return tiers.length ? tiers : [null];
}

export function getExclusionReasons(user: UserProfile, card: CryptoCard): ExclusionReason[] {
  const base = baseExclusions(user, card);
  if (base.length) return base;
  const exclusionsByTier = tierCandidates(card).map((tier) => tierExclusions(user, card, tier));
  if (exclusionsByTier.some((reasons) => reasons.length === 0)) return [];
  const unique = new Map<string, ExclusionReason>();
  exclusionsByTier.flat().forEach((reason) => unique.set(`${reason.category}-${reason.reason}`, reason));
  return Array.from(unique.values());
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

function roundScore(value: number): number {
  return Math.round(value * 10) / 10;
}

function textFeeFactor(value: string | null): number {
  if (value === null) return 0.35;
  const normalized = value.toLowerCase();
  if (/\b(0|zero|free|none)\b/.test(normalized) || normalized.includes("0%")) return 1;
  if (normalized.includes("low")) return 0.8;
  if (normalized.includes("unknown") || normalized.includes("varies")) return 0.35;
  return 0.55;
}

function numericFeeFactor(value: number | null): number {
  if (value === null) return 0.35;
  if (value === 0) return 1;
  return clamp(1 / (1 + value / 10), 0.1, 0.85);
}

function scoreBoolean(value: boolean | null, points: number, warnings: Set<string>, label: string): number {
  if (value === true) return points;
  if (value === null) { warnings.add(`${label} support needs verification.`); return points * 0.35; }
  return 0;
}

export function getBestRewardCategory(user: UserProfile, tier: CardTier | null): RewardCategory | null {
  const program = getMatchingCashbackPrograms(tier, user)[0];
  if (program) {
    if (["travel", "airlines", "hotels"].includes(program.category)) return "airlines_travel";
    return program.category === "general" ? "general_cashback" : program.category as RewardCategory;
  }
  if (!tier?.rewards.length) return null;
  const specific = user.rewardPreferences.filter((value): value is RewardCategory => value !== "no_rewards_needed");
  const matched = specific.find((category) => tier.rewards.some((reward) => reward.category === category));
  if (matched) return matched;
  return tier.rewards.some((reward) => reward.category === "general_cashback") ? "general_cashback" : tier.rewards[0].category;
}

export function getTopUpMatch(user: UserProfile, card: CryptoCard): TopUpMethod | null {
  return user.topUpMethods.find((method) => card.topUp.methods.includes(method)) ?? null;
}

export type TierUserScore = {
  tierScore: number;
  reasons: string[];
  warnings: string[];
  requirements: TierRequirements;
};

export function scoreTierForUser(user: UserProfile, card: CryptoCard, tier: CardTier): TierUserScore {
  let tierScore = 0;
  const reasons: string[] = [];
  const warnings = new Set<string>();
  const rewardPreferences = user.rewardPreferences.filter((preference): preference is RewardCategory => preference !== "no_rewards_needed");
  const rewardsDeprioritized = user.rewardPreferences.includes("no_rewards_needed") || user.rewardImportance === 0;
  const matchingPrograms = getMatchingCashbackPrograms(tier, user);
  const matchedRewards = rewardPreferences.filter((preference) => matchingPrograms.some((program) =>
    preference === "airlines_travel" ? ["travel", "airlines", "hotels"].includes(program.category)
      : program.category === (preference === "general_cashback" ? "general" : preference),
  ));

  if (tier.monthlyFee === 0) {
    tierScore += 18;
    reasons.push("No monthly fee is listed");
  } else if (tier.monthlyFee === null) {
    tierScore += 6;
    warnings.add("Monthly fee needs verification.");
  } else {
    tierScore += clamp(14 - tier.monthlyFee, 2, 12);
    warnings.add("This tier has a monthly fee.");
  }

  if (tier.issuanceFee === 0) tierScore += 8;
  else if (tier.issuanceFee === null) { tierScore += 3; warnings.add("Issuance fee needs verification."); }
  else tierScore += clamp(7 - tier.issuanceFee / 5, 1, 6);

  if (tier.requiresTokenLockup === false) {
    tierScore += 14;
    if (user.lockupTolerance === "no" || user.priorities.includes("no_lockup")) reasons.push("No token lockup is listed");
  } else if (tier.requiresTokenLockup === "unknown") {
    tierScore += 4;
    warnings.add("Token lockup requirement needs verification.");
  } else if (user.lockupTolerance === "yes" || user.lockupTolerance === "maybe") {
    tierScore += 9;
    reasons.push("Its token lockup is within your selected tolerance");
  } else {
    tierScore += 1;
    warnings.add("This tier requires a token lockup.");
  }

  if (tier.requiresSubscription === false) tierScore += 10;
  else if (tier.requiresSubscription === "unknown") { tierScore += 3; warnings.add("Subscription requirement needs verification."); }
  else if (user.tierTolerance === "subscription_ok" || user.tierTolerance === "paid_ok") {
    tierScore += 7;
    reasons.push("Its subscription is within your selected tolerance");
  } else {
    tierScore += 1;
    warnings.add("This tier requires a subscription.");
  }

  if (tier.networkTier && tier.networkTier !== "Unknown") {
    const premiumNetwork = ["Visa Platinum", "Visa Signature", "Visa Infinite", "Mastercard World", "Mastercard World Elite"].includes(tier.networkTier);
    tierScore += premiumNetwork ? 10 : 6;
    if (premiumNetwork && (user.preferredTier === "premium" || user.preferredTier === "highest_available")) {
      reasons.push(`Matches your preference for a higher card tier with ${tier.networkTier}`);
    }
  } else {
    tierScore += 2;
    warnings.add("Network tier needs verification.");
  }

  if (matchingPrograms.length && !rewardsDeprioritized) {
    tierScore += Math.min(24, 14 + matchedRewards.length * 5);
    if (matchedRewards.includes("airlines_travel")) reasons.push("This tier matches your airline/travel cashback preference.");
    if (matchedRewards.includes("ai_software")) reasons.push("This tier has category cashback for AI/software spend.");
    if (matchedRewards.includes("subscriptions")) reasons.push("Matches your subscription cashback preference");
    if (matchedRewards.length && !matchedRewards.some((category) => ["airlines_travel", "ai_software", "subscriptions"].includes(category))) {
      reasons.push(`Matches ${matchedRewards[0].replaceAll("_", " ")} rewards`);
    }
    if (matchingPrograms.some((program) => program.bands.some((band) => band.appliesToSpend !== null))) reasons.push("Cashback appears to reduce after a monthly spend threshold.");
    if (matchingPrograms.some((program) => program.capNote || program.bands.some((band) => band.capAmount !== null))) warnings.add("This tier’s cashback cap may limit value at higher spend.");
    if (matchingPrograms.some((program) => program.needsVerification || program.confidence === "unknown")) warnings.add("Cashback details need verification.");
    const estimate = estimateCashbackForMonthlySpend({ monthlySpend: monthlySpendFromBand(user.monthlySpendBand), spendCurrency: null, programs: matchingPrograms, selectedCategories: selectedCashbackCategories(user) });
    if (estimate.effectiveCashbackPercent !== null) tierScore += Math.min(6, estimate.effectiveCashbackPercent * 2);
    estimate.warnings.forEach((warning) => warnings.add(warning));
  } else if (!rewardPreferences.length || rewardsDeprioritized) {
    tierScore += tier.cashbackPrograms.some((program) => program.category === "general" && program.isDefault) ? 10 : 5;
  } else {
    const hasStrongRewards = tier.cashbackBasePercent !== null
      || tier.rewards.some((reward) => reward.cashbackPercent !== null)
      || tier.rewards.length > 1;
    tierScore += hasStrongRewards ? 3 : 1;
    if (hasStrongRewards) warnings.add("This tier has rewards, but they are a weak match for your selected categories.");
  }

  const capsUnclear = Boolean(tier.cashbackPrograms.length) && tier.cashbackPrograms.some((program) => program.capNote === null && program.bands.every((band) => band.capAmount === null));
  if (capsUnclear) warnings.add("Cashback cap needs verification.");
  else if (tier.cashbackPrograms.length) tierScore += 5;

  if (user.preferredTier === "entry" && tier.level === "entry") {
    tierScore += 12;
    reasons.push("Matches your preference for a basic tier");
  }
  if (user.preferredTier === "mid" && (tier.level === "entry" || tier.level === "mid")) tierScore += 8;
  if (user.preferredTier === "premium" && (tier.level === "premium" || tier.level === "elite")) {
    tierScore += 12;
    reasons.push("Matches your premium-tier preference");
  }
  if (user.preferredTier === "highest_available" && (tier.level === "premium" || tier.level === "elite")) {
    tierScore += 14;
    reasons.push("Matches your request for the best available tier");
  }

  const hasPremiumConditions = tier.monthlyFee !== null && tier.monthlyFee > 0
    || tier.requiresTokenLockup === true
    || tier.requiresSubscription === true;
  if ((user.preferredTier === "no_preference" || user.preferredTier === undefined) && hasPremiumConditions) {
    tierScore -= 8;
    warnings.add("Premium access conditions may not add enough value for your preferences.");
  }
  if (tier.needsVerification || card.availability.needsVerification) {
    warnings.add("Tier benefits or requirements may vary by region and need verification.");
  }

  return {
    tierScore: roundScore(clamp(tierScore, 0, 100)),
    reasons: Array.from(new Set(reasons)),
    warnings: Array.from(warnings),
    requirements: getTierRequirements(tier),
  };
}

function scoreCardTier(user: UserProfile, card: CryptoCard, tier: CardTier | null): ScoreBreakdown {
  const priorities = new Set(user.priorities);
  const useCases = new Set(user.useCases);
  const wantsTravel = priorities.has("travel_friendly") || user.rewardPreferences.includes("airlines_travel") || useCases.has("travel");
  const reasons: string[] = [];
  const warnings = new Set<string>();
  const custodyLevel = effectiveCustodyLevel(user);
  let custodyAdjustment = 0;
  if (custodyLevel === 0) {
    reasons.push("Provider custody is fine for your profile, so custody model did not reduce the score.");
  } else if (custodyLevel !== undefined && custodyLevel > 0) {
    if (card.basics.custodyModel === "self_custody") {
      custodyAdjustment = custodyLevel === 1 ? 0.5 : custodyLevel === 2 ? 2 : 4;
      reasons.push("You selected self-custody as a preference, so this card received a custody-model boost.");
    } else if (card.basics.custodyModel === "hybrid") {
      custodyAdjustment = custodyLevel === 1 ? 0.25 : custodyLevel === 2 ? 1 : 2;
      reasons.push("This card uses a hybrid custody model, which partially matches your custody preference.");
    } else if (card.basics.custodyModel === "provider_custody") {
      custodyAdjustment = custodyLevel === 2 ? -1 : custodyLevel >= 3 ? -3 : 0;
      if (custodyLevel === 3) warnings.add("This card uses provider custody, while you strongly prefer self-custody.");
    } else if (custodyLevel === 4) {
      custodyAdjustment = -2;
      warnings.add("Custody model needs verification.");
    }
  }

  let eligibility = 0;
  const { hasLocationData, supported: locationSupported } = evaluateLocation(user, card);
  if (user.country || user.region) {
    if (locationSupported) { eligibility += 17; reasons.push("Available in the selected region"); }
    else if (!hasLocationData) { eligibility += 7; warnings.add("Regional availability needs verification."); }
  } else { eligibility += 7; warnings.add("No country or region was provided."); }
  if (user.usPerson === false || card.availability.blocksUSPersons === false) eligibility += 8;
  else if (user.usPerson === true && card.availability.blocksUSPersons === true) eligibility += 0;
  else { eligibility += 4; warnings.add("US-person eligibility needs verification."); }
  eligibility = clamp(eligibility, 0, 25);

  const noRewardsNeeded = user.rewardPreferences.includes("no_rewards_needed") || user.rewardImportance === 0;
  const costFactors = [
    tier ? numericFeeFactor(tier.monthlyFee) : textFeeFactor(card.fees.monthly),
    tier ? numericFeeFactor(tier.issuanceFee) : textFeeFactor(card.fees.issuance),
    textFeeFactor(card.fees.foreignExchange),
    textFeeFactor(card.fees.cryptoConversion),
  ];
  let cost = costFactors.reduce((sum, factor) => sum + factor, 0) / costFactors.length * 20;
  if (costFactors.some((factor) => factor === 0.35)) warnings.add("Tier or fee details need verification.");
  if (priorities.has("lowest_fees")) cost *= 1.25;
  if (wantsTravel) cost += textFeeFactor(card.fees.foreignExchange) * 2;
  if (useCases.has("atm_withdrawals")) cost += textFeeFactor(card.fees.atm) * 1.5;
  if (useCases.has("stablecoin_spending")) cost += textFeeFactor(card.fees.cryptoConversion) * 1.5;
  if (noRewardsNeeded) cost *= 1.15;
  if (user.preferredTier === "entry" && tier?.level === "entry") cost += 2;
  cost = clamp(cost, 0, 20);

  let topUpFit = 0;
  const topUpMatch = getTopUpMatch(user, card);
  if (!user.topUpMethods.length) { topUpFit = 7; warnings.add("No top-up preference was selected."); }
  else if (topUpMatch) {
    const matchCount = user.topUpMethods.filter((method) => card.topUp.methods.includes(method)).length;
    topUpFit = 9 + Math.min(3, matchCount * 1.5);
    const topUpReason = topUpMatch === "stablecoins" ? "stablecoin" : topUpMatch.replaceAll("_", " ");
    reasons.push(`Supports ${topUpReason} top-up`);
    if (topUpMatch === "stablecoins") {
      const stableMatches = user.assets.filter((asset) => includesIgnoreCase(card.topUp.supportedStablecoins, asset)).length;
      const chainMatches = user.chains.filter((chain) => card.topUp.supportedTopUpChains.some((supported) => canonicalChain(supported) === canonicalChain(chain))).length;
      topUpFit += Math.min(3, stableMatches + chainMatches);
    }
  } else if (card.topUp.needsVerification) {
    topUpFit = 4;
    warnings.add("Selected top-up methods need compatibility verification.");
  } else {
    topUpFit = 0;
    warnings.add("Only non-preferred top-up methods are available.");
  }
  if (useCases.has("stablecoin_spending") && card.topUp.methods.includes("stablecoins")) topUpFit += 1.5;
  topUpFit = clamp(topUpFit, 0, 15);

  let assetChain = 0;
  const assetMatches = user.assets.filter((asset) => includesIgnoreCase(card.compatibility.supportedAssets, asset));
  const chainMatches = user.chains.filter((chain) => card.compatibility.supportedChains.some((supported) => canonicalChain(supported) === canonicalChain(chain)));
  if (user.assets.length) { assetChain += assetMatches.length / user.assets.length * 7; if (assetMatches.length) reasons.push(`Supports ${assetMatches.slice(0, 2).join(" and ")}`); }
  else { assetChain += 3.5; warnings.add("No preferred assets were selected."); }
  if (user.chains.length) { assetChain += chainMatches.length / user.chains.length * 3; }
  else { assetChain += 1.5; warnings.add("No preferred chains were selected."); }
  if (priorities.has("stablecoin_support") || useCases.has("stablecoin_spending")) assetChain += ["USDT", "USDC"].filter((asset) => includesIgnoreCase(card.compatibility.supportedAssets, asset)).length;
  assetChain = clamp(assetChain, 0, 10);

  // Hyperliquid is a strong signal: when selected, heavily favor cards that support it.
  let chainPriorityBoost = 0;
  if (user.chains.some((chain) => canonicalChain(chain) === "hyperliquid")) {
    if (card.compatibility.supportedChains.some((supported) => canonicalChain(supported) === "hyperliquid")) {
      chainPriorityBoost = 12;
      reasons.push("Supports Hyperliquid, which you selected");
    } else {
      warnings.add("Does not list Hyperliquid support, which you selected.");
    }
  }

  let features = 0;
  features += scoreBoolean(card.features.applePay, 2, warnings, "Apple Pay");
  features += scoreBoolean(card.features.googlePay, 1, warnings, "Google Pay");
  features += scoreBoolean(card.features.physicalCard, 2, warnings, "Physical card");
  features += scoreBoolean(card.features.virtualCard, 1, warnings, "Virtual card");
  if (wantsTravel) {
    if (card.features.applePay === true) features += 1;
    if (card.features.physicalCard === true) features += 1;
    if (card.features.atmWithdrawals === true) features += 1;
    if (card.features.atmWithdrawals === null) warnings.add("ATM support needs verification for travel use.");
  }
  if (useCases.has("atm_withdrawals")) {
    if (card.features.atmWithdrawals === true) features += 2;
    else if (card.features.atmWithdrawals === null) warnings.add("ATM support needs verification.");
  }
  if ((useCases.has("online_subscriptions") || useCases.has("business_expenses")) && card.features.virtualCard === true) features += 1;
  if (priorities.has("self_custody") && card.basics.custodyModel === "self_custody") { features += 2; reasons.push("Matches the self-custody priority"); }
  if (priorities.has("no_lockup") && (tier?.requiresTokenLockup === false || (!tier && card.features.lockupRequired === false))) features += 1;
  if (user.preferredTier === "premium" && tier && (tier.level === "premium" || tier.level === "elite")) features += 2;
  if (user.preferredTier === "highest_available" && tier && (tier.level === "premium" || tier.level === "elite")) features += 2;
  if (tier?.requiresTokenLockup === true && user.lockupTolerance !== "yes" && user.lockupTolerance !== "maybe") { features -= 2; warnings.add(`${tier.name} requires a token lockup.`); }
  if (tier?.requiresTokenLockup === "unknown") warnings.add(`${tier.name} lockup requirement needs verification.`);
  if (tier?.requiresSubscription === true && user.tierTolerance !== "subscription_ok" && user.tierTolerance !== "paid_ok") { features -= 2; warnings.add(`${tier.name} requires a subscription.`); }
  if (tier?.requiresSubscription === "unknown") warnings.add(`${tier.name} subscription requirement needs verification.`);
  features = clamp(features, 0, 10);

  let rewards = 0;
  const bestReward = getBestRewardCategory(user, tier);
  const rewardPrefs = user.rewardPreferences.filter((value): value is RewardCategory => value !== "no_rewards_needed");
  const matchingPrograms = getMatchingCashbackPrograms(tier, user);
  if (noRewardsNeeded) rewards = 2;
  else if (tier?.cashbackPrograms.length) {
    if (rewardPrefs.length) {
      rewards = matchingPrograms.length ? Math.min(12, 8 + matchingPrograms.length * 2) : 2;
      if (matchingPrograms.some((program) => ["travel", "airlines", "hotels"].includes(program.category))) rewards += 3;
      if (matchingPrograms.some((program) => ["ai_software", "subscriptions"].includes(program.category))) rewards += 2;
      if (matchingPrograms.length) reasons.push(`Reward match: ${matchingPrograms[0].category.replaceAll("_", " ")}`);
    } else if (tier.cashbackPrograms.some((program) => program.category === "general" && program.isDefault)) rewards = 8;
    else rewards = 4;
    const estimate = estimateCashbackForMonthlySpend({ monthlySpend: monthlySpendFromBand(user.monthlySpendBand), spendCurrency: null, programs: matchingPrograms.length ? matchingPrograms : tier.cashbackPrograms, selectedCategories: selectedCashbackCategories(user) });
    if (estimate.effectiveCashbackPercent !== null) rewards += Math.min(3, estimate.effectiveCashbackPercent);
    estimate.warnings.forEach((warning) => warnings.add(warning));
    if (tier.cashbackPrograms.some((program) => program.needsVerification)) warnings.add("Cashback details need verification.");
  } else if (card.rewards.summary) {
    rewards = rewardPrefs.length ? 3 : 6;
    warnings.add("Tier-level reward categories are unavailable.");
  } else warnings.add("Reward details need verification.");
  if (!noRewardsNeeded && tier?.cashbackPrograms.length) {
    const useCaseCategories = cashbackCategoriesForUseCases(user.useCases);
    const impliedMatches = tier.cashbackPrograms.filter((program) => useCaseCategories.includes(program.category)).length;
    if (impliedMatches) { rewards += Math.min(3, impliedMatches); reasons.push("Cashback lines up with your use cases"); }
  }
  if (priorities.has("highest_cashback")) rewards *= 1.3;
  if (typeof user.rewardImportance === "number") rewards *= user.rewardImportance === 0 ? 0.2 : 0.75 + user.rewardImportance * 0.1;
  rewards = clamp(rewards, 0, 15);

  const sections = [card.positioning, card.basics, card.availability, card.compatibility, card.fees, card.features, card.rewards, card.links, card.editorial, card.topUp];
  const verifiedSections = sections.filter((section) => !section.needsVerification).length;
  let dataQuality = verifiedSections / sections.length * 3;
  if (card.editorial.reviewedAt) dataQuality += 1;
  if (card.editorial.sources.length) dataQuality += 0.5;
  if (tier && !tier.needsVerification) dataQuality += 0.5;
  if (card.editorial.needsVerification || card.topUp.needsVerification || tier?.needsVerification) warnings.add("Card, tier, or top-up data needs verification.");
  dataQuality = clamp(dataQuality, 0, 5);

  if (tier) reasons.unshift(`Best matching tier: ${tier.name}`);
  if (bestReward && !reasons.some((reason) => reason.startsWith("Reward match"))) reasons.push(`Best reward category: ${bestReward.replaceAll("_", " ")}`);

  const rounded = {
    eligibility: roundScore(eligibility), cost: roundScore(cost), topUpFit: roundScore(topUpFit),
    assetChain: roundScore(assetChain), features: roundScore(features), rewards: roundScore(rewards), dataQuality: roundScore(dataQuality),
  };
  return {
    total: roundScore(clamp(Object.values(rounded).reduce((sum, value) => sum + value, 0) + custodyAdjustment + chainPriorityBoost, 0, 100)),
    ...rounded, reasons: Array.from(new Set(reasons)).slice(0, 6), warnings: Array.from(warnings),
  };
}

export function scoreCard(user: UserProfile, card: CryptoCard): ScoreBreakdown {
  const base = baseExclusions(user, card);
  const compatible = tierCandidates(card).filter((tier) => base.length === 0 && tierExclusions(user, card, tier).length === 0);
  const candidates = compatible.length ? compatible : tierCandidates(card);
  return candidates.map((tier) => scoreCardTier(user, card, tier)).sort((a, b) => b.total - a.total)[0];
}

export function getConfidence(user: UserProfile): number {
  let confidence = 100;
  if (!user.country && !user.region) confidence -= 20;
  if (user.usPerson === undefined || user.usPerson === "unknown") confidence -= 10;
  if (!user.assets.length) confidence -= 10;
  if (!user.priorities.length) confidence -= 15;
  if (!user.monthlySpendBand) confidence -= 10;
  if (!user.topUpMethods.length) confidence -= 15;
  if (!user.rewardPreferences.length) confidence -= 10;
  if (!user.tierTolerance) confidence -= 10;
  return clamp(confidence, 0, 100);
}

export type RecommendedCardTier = {
  card: CryptoCard;
  selectedTier: CardTier | null;
  score: ScoreBreakdown;
  tierReasons: string[];
  tierWarnings: string[];
  tierRequirements: TierRequirements;
};

export type CardTierMatch = RecommendedCardTier;
export type ScoredRecommendation = RecommendedCardTier;
export interface ExcludedRecommendation { card: CryptoCard; reasons: ExclusionReason[] }

/** How much of the catalogue was actually scored; lets callers tell "nothing fit" from "nothing to evaluate". */
export interface RecommendationEvaluation {
  /** Published cards that went through eligibility checks. */
  productsEvaluated: number;
  /** Tier options checked for cards that passed card-level eligibility (a tierless card counts as one). */
  tiersEvaluated: number;
  /** Tier options that passed every tier-level exclusion. */
  eligibleTiers: number;
}

export interface RecommendationResult {
  recommendedCards: RecommendedCardTier[];
  excludedCards: ExcludedRecommendation[];
  /** Answer completeness (0–100), derived only from the profile — not a measure of match quality. */
  confidenceScore: number;
  evaluation: RecommendationEvaluation;
  categoryWinners: {
    bestOverall: RecommendedCardTier | null;
    lowestFee: RecommendedCardTier | null;
    bestStablecoinTopUp: RecommendedCardTier | null;
    bestBankTransferTopUp: RecommendedCardTier | null;
    bestRewards: RecommendedCardTier | null;
    bestAiSoftwareCashback: RecommendedCardTier | null;
    bestAirlineTravelCashback: RecommendedCardTier | null;
    bestFreeTier: RecommendedCardTier | null;
    bestPremiumTier: RecommendedCardTier | null;
  };
}

function maxBy(items: RecommendedCardTier[], score: (item: RecommendedCardTier) => number): RecommendedCardTier | null {
  return items.reduce<RecommendedCardTier | null>((best, item) => !best || score(item) > score(best) ? item : best, null);
}

function hasReward(match: RecommendedCardTier, category: RewardCategory): boolean {
  if (!match.selectedTier) return false;
  if (category === "airlines_travel") return match.selectedTier.cashbackPrograms.some((program) => ["travel", "airlines", "hotels"].includes(program.category));
  return match.selectedTier.cashbackPrograms.some((program) => program.category === (category === "general_cashback" ? "general" : category));
}

function buildTierRecommendation(user: UserProfile, card: CryptoCard, tier: CardTier | null): RecommendedCardTier {
  const score = scoreCardTier(user, card, tier);
  const tierEvaluation = tier ? scoreTierForUser(user, card, tier) : null;
  return {
    card,
    selectedTier: tier,
    score,
    tierReasons: tierEvaluation?.reasons ?? ["Tier-level information is not available for this card."],
    tierWarnings: tierEvaluation?.warnings ?? ["Tier data unknown / needs verification"],
    tierRequirements: tierEvaluation?.requirements ?? getTierRequirements(null),
  };
}

export function getRecommendations(user: UserProfile, cards: CryptoCard[]): RecommendationResult {
  const recommendedCards: RecommendedCardTier[] = [];
  const compatibleTierMatches: RecommendedCardTier[] = [];
  const excludedCards: ExcludedRecommendation[] = [];
  const publishedCards = cards.filter((candidate) => candidate.status === "published");
  let tiersEvaluated = 0;

  for (const card of publishedCards) {
    const base = baseExclusions(user, card);
    if (base.length) { excludedCards.push({ card, reasons: base }); continue; }
    const candidates = tierCandidates(card);
    tiersEvaluated += candidates.length;
    const compatible = candidates.filter((tier) => tierExclusions(user, card, tier).length === 0);
    if (!compatible.length) {
      const unique = new Map<string, ExclusionReason>();
      candidates.flatMap((tier) => tierExclusions(user, card, tier)).forEach((reason) => unique.set(`${reason.category}-${reason.reason}`, reason));
      excludedCards.push({ card, reasons: Array.from(unique.values()) });
      continue;
    }
    const scoredTiers = compatible.map((tier) => buildTierRecommendation(user, card, tier));
    compatibleTierMatches.push(...scoredTiers);
    const best = scoredTiers.sort((a, b) => {
      const scoreDifference = b.score.total - a.score.total;
      if (scoreDifference !== 0) return scoreDifference;
      const bTierScore = b.selectedTier ? scoreTierForUser(user, card, b.selectedTier).tierScore : 0;
      const aTierScore = a.selectedTier ? scoreTierForUser(user, card, a.selectedTier).tierScore : 0;
      return bTierScore - aTierScore;
    })[0];
    recommendedCards.push(best);
  }

  recommendedCards.sort((a, b) => b.score.total - a.score.total);
  const stablecoin = compatibleTierMatches.filter((match) => match.card.topUp.methods.includes("stablecoins"));
  const bank = compatibleTierMatches.filter((match) => match.card.topUp.methods.includes("bank_transfer"));
  const ai = compatibleTierMatches.filter((match) => hasReward(match, "ai_software"));
  const travel = compatibleTierMatches.filter((match) => hasReward(match, "airlines_travel"));
  const free = compatibleTierMatches.filter((match) => match.selectedTier && match.selectedTier.monthlyFee === 0 && match.selectedTier.requiresTokenLockup === false && match.selectedTier.requiresSubscription === false);
  const premium = compatibleTierMatches.filter((match) => match.selectedTier && (match.selectedTier.level === "premium" || match.selectedTier.level === "elite"));

  return {
    recommendedCards, excludedCards, confidenceScore: getConfidence(user),
    evaluation: {
      productsEvaluated: publishedCards.length,
      tiersEvaluated,
      eligibleTiers: compatibleTierMatches.length,
    },
    categoryWinners: {
      bestOverall: recommendedCards[0] ?? null,
      lowestFee: maxBy(compatibleTierMatches, (match) => match.score.cost),
      bestStablecoinTopUp: maxBy(stablecoin, (match) => match.score.topUpFit),
      bestBankTransferTopUp: maxBy(bank, (match) => match.score.topUpFit),
      bestRewards: maxBy(compatibleTierMatches, (match) => match.score.rewards),
      bestAiSoftwareCashback: maxBy(ai, (match) => match.score.rewards),
      bestAirlineTravelCashback: maxBy(travel, (match) => match.score.rewards),
      bestFreeTier: maxBy(free, (match) => match.score.total),
      bestPremiumTier: maxBy(premium, (match) => match.score.total),
    },
  };
}
