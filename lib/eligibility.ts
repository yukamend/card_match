import {
  effectiveCustodyLevel,
  findCountry,
  normalizeCountry,
  normalizeRegion,
  REGION_LABELS,
  type Region,
} from "@/lib/profileMappings";
import type {
  CardTier,
  CryptoCard,
  EligibilityCategory,
  EligibilityEvaluation,
  EligibilityStatus,
  EligibilityWarning,
  ExclusionReason,
  UserProfile,
} from "@/lib/types";

/**
 * Eligibility rules. Pure functions, no scoring.
 *
 * Core principle: a hard exclusion needs affirmative evidence that the product
 * (or tier) conflicts with the user's answers. Missing, unknown, or unverified
 * data never becomes a confirmed "yes" or a confirmed "no" — it produces a
 * `needs_verification` status with an explanation.
 *
 * What counts as affirmative evidence:
 * - Explicit restriction lists (`availability.exclusions`, `blocksUSPersons: true`)
 *   are deliberate facts and exclude even when the availability section awaits
 *   re-verification.
 * - Absence from a coverage list only excludes when the availability section is
 *   verified (`needsVerification: false`); otherwise the list may be incomplete.
 * - Must-have values (physical card, wallets, stablecoin top-up, custody, metal)
 *   exclude only when the value is explicit *and* its section/tier is verified.
 *   An unverified "supported" still satisfies the requirement but is flagged.
 * - Tier conditions (token lockup, subscription, monthly fee) are published
 *   access terms: explicit values are evidence; "unknown"/null is not. The tier's
 *   `needsVerification` flag covers the whole tier (rewards, benefits…), so it is
 *   not used to discount these specific values.
 */

const CATEGORY_ORDER: EligibilityCategory[] = ["eligibility", "us_person", "custody", "features", "top_up", "lockup", "tier"];

type Tri = "yes" | "no" | "unknown";

function statusOf(exclusions: ExclusionReason[], warnings: EligibilityWarning[]): EligibilityStatus {
  if (exclusions.length) return "ineligible";
  return warnings.length ? "needs_verification" : "eligible";
}

class Findings {
  readonly exclusions: ExclusionReason[] = [];
  readonly warnings: EligibilityWarning[] = [];

  constructor(private readonly cardId: string, private readonly tier?: CardTier | null) {}

  private tierFields() {
    return this.tier ? { tierId: this.tier.id, tierName: this.tier.name } : {};
  }

  exclude(category: EligibilityCategory, code: string, requirement: string, fact: string, reason: string) {
    this.exclusions.push({ cardId: this.cardId, category, code, requirement, fact, reason, ...this.tierFields() });
  }

  warn(category: EligibilityCategory, code: string, message: string) {
    this.warnings.push({ category, code, message, ...this.tierFields() });
  }

  result(): EligibilityEvaluation {
    return { status: statusOf(this.exclusions, this.warnings), exclusions: this.exclusions, warnings: this.warnings };
  }
}

function tierPrefix(tier: CardTier | null | undefined): string {
  return tier ? `${tier.name}: ` : "";
}

// ---------------------------------------------------------------------------
// Location
// ---------------------------------------------------------------------------

export type LocationBasis =
  | "country_excluded"
  | "region_excluded"
  | "country_supported"
  | "region_supported"
  | "not_covered"
  | "partial_region_coverage"
  | "unmapped_country"
  | "unverified_coverage"
  | "no_card_data"
  | "no_user_location";

export interface LocationEvaluation extends EligibilityEvaluation {
  /** Which rule decided the outcome; scoring maps supported bases to full location credit. */
  basis: LocationBasis;
}

interface UserLocation {
  /** Canonical country key (see normalizeCountry). */
  country?: string;
  countryLabel?: string;
  region?: Region;
  /** False when the user's country only sits near its quiz region (see CountryOption.approximateRegion) or is unmapped. */
  regionApplies: boolean;
}

/** Region chips that are a single country ("United States", "United Kingdom") mean that country. */
const SINGLE_COUNTRY_REGIONS: Partial<Record<Region, string>> = { US: "United States", UK: "United Kingdom" };

function userLocation(user: UserProfile): UserLocation {
  const regionOnly = !user.country ? normalizeRegion(user.region) : undefined;
  const countryInput = user.country ?? (regionOnly ? SINGLE_COUNTRY_REGIONS[regionOnly] : undefined);
  const known = findCountry(countryInput);
  const country = normalizeCountry(countryInput);
  if (country) {
    // An exact country decides the region; a separately stored region cannot override it.
    return {
      country,
      countryLabel: known?.name ?? countryInput?.trim(),
      region: known?.region,
      regionApplies: Boolean(known && !known.approximateRegion),
    };
  }
  const region = normalizeRegion(user.region);
  return { region, regionApplies: Boolean(region) };
}

function regionLabel(region: Region): string {
  return REGION_LABELS[region] ?? region;
}

/**
 * Location precedence:
 * 1. explicit country exclusion → ineligible
 * 2. explicit region exclusion → ineligible
 * 3. explicit country support → eligible
 * 4. explicit region support → eligible, unless the card lists specific countries
 *    in that region (then the list is the coverage for that region)
 * 5. otherwise: no data / unverified list / unmappable input → needs verification;
 *    a verified list that omits the user → ineligible.
 */
export function evaluateLocation(user: UserProfile, card: CryptoCard): LocationEvaluation {
  const findings = new Findings(card.id);
  const done = (basis: LocationBasis): LocationEvaluation => ({ ...findings.result(), basis });
  const location = userLocation(user);
  const { availability } = card;

  if (!location.country && !location.region) {
    findings.warn("eligibility", "location.user_location_missing", "No country or region was provided, so availability wasn't checked.");
    return done("no_user_location");
  }

  const coverageCountries = new Set(availability.countries.map(normalizeCountry).filter(Boolean));
  const coverageRegions = new Set(availability.regions.map(normalizeRegion).filter((region): region is Region => Boolean(region)));
  const excludedCountries = new Set(availability.exclusions.map(normalizeCountry).filter(Boolean));
  const excludedRegions = new Set(availability.exclusions.map(normalizeRegion).filter((region): region is Region => Boolean(region)));
  const place = location.countryLabel ?? (location.region ? regionLabel(location.region) : "your location");
  const requirement = `You live in ${place}`;

  if (location.country && excludedCountries.has(location.country)) {
    findings.exclude("eligibility", "location.country_excluded", requirement, `Availability excludes ${place}`,
      `Not available in ${place} — the provider explicitly excludes it.`);
    return done("country_excluded");
  }
  if (location.region && location.regionApplies && excludedRegions.has(location.region)) {
    const label = regionLabel(location.region);
    findings.exclude("eligibility", "location.region_excluded", requirement, `Availability excludes ${label}`,
      `Not available in ${label} — the provider explicitly excludes this region.`);
    return done("region_excluded");
  }
  if (location.country && coverageCountries.has(location.country)) return done("country_supported");

  // Countries the card lists inside the user's region (only countries we can place).
  const listedInRegion = location.region
    ? [...coverageCountries].filter((country) => findCountry(country)?.region === location.region)
    : [];

  if (location.region && location.regionApplies && coverageRegions.has(location.region) && !listedInRegion.length) {
    if (!location.country) {
      const excludedHere = availability.exclusions.filter((entry) => findCountry(entry)?.region === location.region);
      if (excludedHere.length) {
        findings.warn("eligibility", "location.region_partial_exclusions",
          `Available in ${regionLabel(location.region)} except ${excludedHere.map((entry) => findCountry(entry)?.name ?? entry).join(", ")} — check your country.`);
      }
    }
    return done("region_supported");
  }

  if (!location.country && listedInRegion.length) {
    findings.warn("eligibility", "location.partial_region_coverage",
      `Only available in ${listedInRegion.length} listed ${location.region ? regionLabel(location.region) : ""} countr${listedInRegion.length === 1 ? "y" : "ies"} — check that yours is one of them.`);
    return done("partial_region_coverage");
  }

  if (!coverageCountries.size && !coverageRegions.size) {
    findings.warn("eligibility", "location.no_card_data", "The provider's supported countries aren't recorded — check availability before applying.");
    return done("no_card_data");
  }

  if (location.country && !location.region && coverageRegions.size) {
    findings.warn("eligibility", "location.unmapped_country", `We couldn't match ${place} to a region we track — check availability with the provider.`);
    return done("unmapped_country");
  }

  if (availability.needsVerification) {
    findings.warn("eligibility", "location.unverified_coverage",
      `${place} isn't in the provider's listed coverage, but that list hasn't been verified — check availability before applying.`);
    return done("unverified_coverage");
  }

  const approximate = Boolean(location.country && location.region && !location.regionApplies && coverageRegions.has(location.region));
  const coverage = approximate && location.region
    ? `the provider's coverage lists ${regionLabel(location.region)}, which doesn't include ${place}`
    : "it isn't in the provider's verified list of supported countries and regions";
  findings.exclude("eligibility", "location.not_covered", requirement,
    approximate && location.region ? `Coverage lists ${regionLabel(location.region)}, which doesn't include ${place}` : `${place} isn't in the verified coverage list`,
    `Not available in ${place} — ${coverage}.`);
  return done("not_covered");
}

function lowerFirst(value: string): string {
  return value.charAt(0).toLowerCase() + value.slice(1);
}

// ---------------------------------------------------------------------------
// US persons
// ---------------------------------------------------------------------------

/**
 * US-person status is never inferred from geography. A confirmed US person is
 * excluded only by an explicit provider block; unknown answers or unknown
 * provider policy produce a verification requirement instead.
 */
export function evaluateUsPerson(user: UserProfile, card: CryptoCard): EligibilityEvaluation {
  const findings = new Findings(card.id);
  const blocks = card.availability.blocksUSPersons;
  const livesInUs = normalizeCountry(user.country) === "united states";

  if (user.usPerson === true) {
    if (blocks === true) {
      findings.exclude("us_person", "us_person.blocked", "You're a US person for tax purposes", "The provider doesn't accept US persons",
        "Not open to US persons.");
    } else if (blocks !== false) {
      findings.warn("us_person", "us_person.provider_unknown", "Whether the provider accepts US persons isn't recorded — check before applying.");
    }
  } else if (user.usPerson === false) {
    if (livesInUs && blocks !== false) {
      findings.warn("us_person", "us_person.answer_contradiction",
        "You live in the United States but answered that you aren't a US person. Providers usually treat US residents as US persons, so confirm your status before applying.");
    }
  } else if (blocks === true) {
    findings.warn("us_person", "us_person.answer_unknown", livesInUs
      ? "This card isn't open to US persons, and you live in the United States but didn't confirm your US tax status — check whether this applies to you."
      : "This card isn't open to US persons. You didn't confirm your US tax status — check whether this applies to you.");
  }
  return findings.result();
}

// ---------------------------------------------------------------------------
// Must-haves, custody, top-up (product level)
// ---------------------------------------------------------------------------

function requires(user: UserProfile, ...aliases: string[]): boolean {
  const required = new Set(user.requiredFeatures.map((feature) => feature.toLowerCase()));
  return aliases.some((alias) => required.has(alias));
}

function tri(value: boolean | "unknown" | null | undefined): Tri {
  if (value === true) return "yes";
  if (value === false) return "no";
  return "unknown";
}

/** Any wallet supported → yes; every wallet explicitly unsupported → no; otherwise unknown. */
function anyOf(values: Tri[]): Tri {
  if (values.includes("yes")) return "yes";
  return values.every((value) => value === "no") ? "no" : "unknown";
}

function applyMustHave(
  findings: Findings,
  category: EligibilityCategory,
  key: string,
  label: string,
  value: Tri,
  verified: boolean,
  tier?: CardTier | null,
) {
  const prefix = tierPrefix(tier);
  if (value === "yes") {
    if (!verified) findings.warn(category, `${key}.unverified_support`, `${prefix}${label} is listed as supported, but that hasn't been verified.`);
    return;
  }
  if (value === "no") {
    if (verified) {
      findings.exclude(category, `${key}.not_supported`, `${label} is a must-have`, `${label} isn't offered`,
        `${prefix}${label} isn't offered — you marked it as a must-have.`);
    } else {
      findings.warn(category, `${key}.unverified_conflict`, `${prefix}${label} is listed as unsupported, but that hasn't been verified — check before ruling it out.`);
    }
    return;
  }
  findings.warn(category, `${key}.unknown`, `${prefix}Whether ${lowerFirst(label)} is offered isn't recorded — check before applying.`);
}

/**
 * "apple_pay" is the quiz's "Apple Pay / Google Pay" must-have (and "mobile_wallet"
 * its legacy alias): either wallet satisfies it. "google_pay" only exists in legacy
 * answers and requires Google Pay specifically.
 */
function walletRequirement(user: UserProfile, card: CryptoCard): { label: string; value: Tri } | null {
  if (requires(user, "apple_pay", "mobile_wallet")) {
    return { label: "Apple Pay or Google Pay", value: anyOf([tri(card.features.applePay), tri(card.features.googlePay)]) };
  }
  if (requires(user, "google_pay")) return { label: "Google Pay", value: tri(card.features.googlePay) };
  return null;
}

function evaluateCustody(user: UserProfile, card: CryptoCard, findings: Findings) {
  if (effectiveCustodyLevel(user) !== 4) return;
  const model = card.basics.custodyModel;
  const verified = !card.basics.needsVerification;
  if (model === "provider_custody") {
    if (verified) {
      findings.exclude("custody", "custody.provider_custody", "You want self-custody only", "The provider holds customer funds",
        "Provider-custodied — you selected self-custody only.");
    } else {
      findings.warn("custody", "custody.unverified_conflict", "Listed as provider-custodied, but that hasn't been verified — you selected self-custody only.");
    }
  } else if (model === "unknown") {
    findings.warn("custody", "custody.unknown", "The custody model isn't recorded — you selected self-custody only.");
  } else if (model === "self_custody" && !verified) {
    findings.warn("custody", "custody.unverified_support", "Listed as self-custody, but that hasn't been verified.");
  }
  // "hybrid" partially satisfies a self-custody preference and is not excluded (unchanged behaviour).
}

function evaluateTopUp(user: UserProfile, card: CryptoCard, findings: Findings) {
  const { methods, needsVerification } = card.topUp;
  const verified = !needsVerification;

  if (user.topUpMethods.length) {
    if (!methods.length) {
      findings.warn("top_up", "top_up.methods_unknown", "Top-up methods aren't recorded — check that your preferred method works.");
    } else if (!user.topUpMethods.some((method) => methods.includes(method))) {
      if (verified) {
        findings.exclude("top_up", "top_up.no_selected_method", "Top up with one of your selected methods", "None of your selected top-up methods are supported",
          "Supports none of your selected top-up methods.");
      } else {
        findings.warn("top_up", "top_up.unverified_conflict", "None of your top-up methods are listed, but the top-up data hasn't been verified — check before ruling it out.");
      }
    }
  }

  if (requires(user, "stablecoin_top_up")) {
    const value: Tri = !methods.length ? "unknown" : methods.includes("stablecoins") ? "yes" : "no";
    // Skip a second, identical "unknown methods" note when the preference check already raised it.
    if (value === "unknown" && findings.warnings.some((warning) => warning.code === "top_up.methods_unknown")) return;
    applyMustHave(findings, "top_up", "top_up.stablecoin", "Stablecoin top-up", value, verified);
  }
}

/** Card-level rules: location, US persons, custody, card features, top-up. Evaluated once per product. */
export function evaluateProductEligibility(user: UserProfile, card: CryptoCard): EligibilityEvaluation & { location: LocationEvaluation } {
  const location = evaluateLocation(user, card);
  const usPerson = evaluateUsPerson(user, card);
  const findings = new Findings(card.id);
  evaluateCustody(user, card, findings);

  const featuresVerified = !card.features.needsVerification;
  if (requires(user, "physical_card")) {
    applyMustHave(findings, "features", "features.physical_card", "A physical card", tri(card.features.physicalCard), featuresVerified);
  }
  const wallet = walletRequirement(user, card);
  if (wallet) applyMustHave(findings, "features", "features.mobile_wallet", wallet.label, wallet.value, featuresVerified);
  evaluateTopUp(user, card, findings);

  const exclusions = sortReasons([...location.exclusions, ...usPerson.exclusions, ...findings.exclusions], card);
  const warnings = sortWarnings([...location.warnings, ...usPerson.warnings, ...findings.warnings], card);
  return { status: statusOf(exclusions, warnings), exclusions, warnings, location };
}

// ---------------------------------------------------------------------------
// Tiers
// ---------------------------------------------------------------------------

function metalValue(tier: CardTier): Tri {
  if (tier.metalCardAvailable === true || tier.physicalCardMaterial === "metal") return "yes";
  if (tier.metalCardAvailable === false || tier.physicalCardMaterial === "virtual_only") return "no";
  return "unknown";
}

/**
 * Tier-level rules, evaluated independently per tier. `tier` is null for a
 * product without tier data; its card-level fields are used where they exist.
 */
export function evaluateTierEligibility(user: UserProfile, card: CryptoCard, tier: CardTier | null): EligibilityEvaluation {
  const findings = new Findings(card.id, tier);
  const prefix = tierPrefix(tier);
  const subject = tier ? tier.name : "This card";

  const refusesLockup = user.lockupTolerance === "no" || user.priorities.includes("no_lockup");
  const lockup = tri(tier ? tier.requiresTokenLockup : card.features.lockupRequired);
  if (refusesLockup) {
    if (lockup === "yes") {
      findings.exclude("lockup", "lockup.required", "No token lockup", `${subject} requires a token lockup`,
        `${subject} requires a token lockup — you said no to lockups.`);
    } else if (lockup === "unknown") {
      findings.warn("lockup", "lockup.unknown", `${prefix}Whether a token lockup is required isn't recorded.`);
    }
  }

  if (user.tierTolerance === "free_only") {
    if (!tier) {
      findings.warn("tier", "tier.no_tier_data", "Tier fees aren't recorded, so a free option can't be confirmed.");
    } else {
      if (tier.monthlyFee !== null && tier.monthlyFee > 0) {
        findings.exclude("tier", "tier.monthly_fee", "Free tiers only", `${tier.name} has a monthly fee`,
          `${tier.name} has a monthly fee — you chose free tiers only.`);
      } else if (tier.monthlyFee === null) {
        findings.warn("tier", "tier.fee_unknown", `${prefix}The monthly fee isn't recorded, so it can't be confirmed as free.`);
      }
      if (tier.requiresSubscription === true) {
        findings.exclude("tier", "tier.subscription", "Free tiers only", `${tier.name} requires a subscription`,
          `${tier.name} requires a subscription — you chose free tiers only.`);
      } else if (tier.requiresSubscription === "unknown") {
        findings.warn("tier", "tier.subscription_unknown", `${prefix}Whether a subscription is required isn't recorded.`);
      }
      // A lockup is also a cost; don't repeat it when the lockup refusal already excluded this tier.
      if (!(refusesLockup && lockup === "yes")) {
        if (lockup === "yes") {
          findings.exclude("tier", "tier.lockup_not_free", "Free tiers only", `${tier.name} requires a token lockup`,
            `${tier.name} requires a token lockup — you chose free tiers only.`);
        } else if (lockup === "unknown" && !refusesLockup) {
          findings.warn("tier", "tier.lockup_unknown", `${prefix}Whether a token lockup is required isn't recorded.`);
        }
      }
    }
  }

  if (requires(user, "metal_card")) {
    if (!tier) findings.warn("features", "features.metal_card.unknown", "Whether a metal card is offered isn't recorded — check before applying.");
    else applyMustHave(findings, "features", "features.metal_card", "A metal card", metalValue(tier), !tier.needsVerification, tier);
  }

  return findings.result();
}

// ---------------------------------------------------------------------------
// Product + tiers
// ---------------------------------------------------------------------------

export interface TierEligibility {
  tier: CardTier | null;
  evaluation: EligibilityEvaluation;
}

export interface CardEligibility {
  /** Status before a tier is chosen: ineligible, or the best the candidates allow. */
  status: EligibilityStatus;
  product: EligibilityEvaluation & { location: LocationEvaluation };
  tiers: TierEligibility[];
  /**
   * Tiers to score. Verified-compatible tiers when any exist; otherwise the
   * tiers whose compatibility needs verification. Empty when excluded.
   */
  candidates: TierEligibility[];
  /** Why the product is excluded (product rules, or every tier's conflicts). Empty when not excluded. */
  exclusions: ExclusionReason[];
  /** Conflicts of tiers that were rejected while the product stays eligible. */
  rejectedTierReasons: ExclusionReason[];
}

export function tierCandidates(card: CryptoCard): Array<CardTier | null> {
  const tiers = Array.isArray(card.tiers) ? card.tiers.filter((tier): tier is CardTier => Boolean(tier && typeof tier.id === "string")) : [];
  return tiers.length ? tiers : [null];
}

export function evaluateCardEligibility(user: UserProfile, card: CryptoCard): CardEligibility {
  const product = evaluateProductEligibility(user, card);
  if (product.status === "ineligible") {
    // Product-level conflicts are decisive; tiers are not evaluated.
    return { status: "ineligible", product, tiers: [], candidates: [], exclusions: product.exclusions, rejectedTierReasons: [] };
  }

  const tiers = tierCandidates(card).map((tier) => ({ tier, evaluation: evaluateTierEligibility(user, card, tier) }));
  const compatible = tiers.filter(({ evaluation }) => evaluation.status === "eligible");
  const uncertain = tiers.filter(({ evaluation }) => evaluation.status === "needs_verification");
  const candidates = compatible.length ? compatible : uncertain;
  const tierReasons = sortReasons(tiers.flatMap(({ evaluation }) => evaluation.exclusions), card);

  if (!candidates.length) {
    return { status: "ineligible", product, tiers, candidates, exclusions: tierReasons, rejectedTierReasons: [] };
  }
  const status: EligibilityStatus = product.status === "needs_verification" || !compatible.length ? "needs_verification" : "eligible";
  return { status, product, tiers, candidates, exclusions: [], rejectedTierReasons: tierReasons };
}

/** Final status and warnings once a candidate tier has been selected. */
export function selectedTierEligibility(eligibility: CardEligibility, tier: CardTier | null): {
  status: Exclude<EligibilityStatus, "ineligible">;
  warnings: EligibilityWarning[];
} {
  const candidate = eligibility.candidates.find((entry) => entry.tier === tier);
  const warnings = [...eligibility.product.warnings, ...(candidate?.evaluation.warnings ?? [])];
  return { status: warnings.length ? "needs_verification" : "eligible", warnings };
}

// ---------------------------------------------------------------------------
// Ordering and de-duplication
// ---------------------------------------------------------------------------

function tierIndex(card: CryptoCard, tierId: string | undefined): number {
  if (!tierId) return -1;
  const index = card.tiers.findIndex((tier) => tier.id === tierId);
  return index === -1 ? Number.MAX_SAFE_INTEGER : index;
}

function ordered<T extends { category: string; code: string; tierId?: string }>(items: T[], card: CryptoCard): T[] {
  const unique = new Map<string, T>();
  for (const item of items) {
    const key = `${item.code}|${item.tierId ?? ""}`;
    if (!unique.has(key)) unique.set(key, item);
  }
  const categoryRank = (category: string) => {
    const index = CATEGORY_ORDER.indexOf(category as EligibilityCategory);
    return index === -1 ? CATEGORY_ORDER.length : index;
  };
  return [...unique.values()].sort((a, b) =>
    categoryRank(a.category) - categoryRank(b.category)
    || tierIndex(card, a.tierId) - tierIndex(card, b.tierId)
    || a.code.localeCompare(b.code));
}

/** De-duplicates by stable code (+ tier) and orders by category, then tier order, then code. */
export function sortReasons(reasons: ExclusionReason[], card: CryptoCard): ExclusionReason[] {
  return ordered(reasons, card);
}

export function sortWarnings(warnings: EligibilityWarning[], card: CryptoCard): EligibilityWarning[] {
  return ordered(warnings, card);
}
