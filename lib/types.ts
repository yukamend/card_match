export type MonthlySpendBand =
  | "under_500"
  | "500_1000"
  | "1000_3000"
  | "3000_10000"
  | "10000_plus";

export type TopUpMethod =
  | "bank_transfer"
  | "stablecoins"
  | "crypto_assets"
  | "fiat_balance"
  | "card_transfer"
  | "other";

export type RewardCategory =
  | "general_cashback"
  | "ai_software"
  | "airlines_travel"
  | "dining"
  | "groceries"
  | "subscriptions"
  | "online_shopping"
  | "atm"
  | "other";

export type RewardPreference = RewardCategory | "no_rewards_needed";
export type BenefitPreference = "ai_tools";

export type PreferredTier = "entry" | "mid" | "premium" | "highest_available" | "no_preference";
export type TierTolerance = "free_only" | "paid_ok" | "lockup_ok" | "subscription_ok" | "no_preference";

export interface UserProfile {
  country?: string;
  region?: string;
  usPerson?: boolean | "unknown";
  monthlySpendBand?: MonthlySpendBand;
  useCases: string[];
  assets: string[];
  chains: string[];
  topUpMethods: TopUpMethod[];
  priorities: string[];
  rewardPreferences: RewardPreference[];
  benefitPreferences: BenefitPreference[];
  benefitPreferenceAnswer?: BenefitPreference | "none";
  rewardImportance?: number;
  preferredTier?: PreferredTier;
  tierTolerance?: TierTolerance;
  lockupTolerance?: "yes" | "maybe" | "no";
  custodyPreference?: "provider_custody_ok" | "prefer_self_custody" | "depends";
  custodyPreferenceLevel?: number;
  requiredFeatures: string[];
  skippedQuestions: string[];
}

export interface VerificationFlag {
  needsVerification: boolean;
}

export type CardStatus = "draft" | "published" | "stale" | "archived";

export interface CardPositioning extends VerificationFlag {
  tagline: string;
  shortDescription: string;
  bestFor: string | null;
  warnings?: string[];
}

export interface CardBasics extends VerificationFlag {
  issuer: string | null;
  network: string | null;
  type: "debit" | "credit" | "prepaid" | "hybrid" | "unknown";
  custodyModel: "self_custody" | "provider_custody" | "hybrid" | "unknown";
  fundingModel: "stablecoin" | "crypto_balance" | "credit_line" | "unknown";
}

export interface CardAvailability extends VerificationFlag {
  countries: string[];
  regions: string[];
  exclusions: string[];
  blocksUSPersons: boolean | null;
  sourceUrl?: string | null;
  lastVerified?: string | null;
  confidence?: number | null;
}

export interface CardCompatibility extends VerificationFlag {
  supportedAssets: string[];
  supportedChains: string[];
}

export interface CardFees extends VerificationFlag {
  monthly: string | null;
  issuance: string | null;
  annual: string | null;
  foreignExchange: string | null;
  cryptoConversion: string | null;
  spending: string | null;
  atm: string | null;
  atmNote: string | null;
}

export interface CardFeatures extends VerificationFlag {
  applePay: boolean | null;
  googlePay: boolean | null;
  physicalCard: boolean | null;
  virtualCard: boolean | null;
  atmWithdrawals: boolean | null;
  lockupRequired: boolean | null;
}

export interface CardRewards extends VerificationFlag {
  summary: string | null;
  rate: string | null;
  token: string | null;
  cap: string | null;
  notes: string[];
}

export interface CardLinks extends VerificationFlag {
  website: string;
  terms: string | null;
  fees: string | null;
  eligibility: string | null;
  rewards: string | null;
  referral: string | null;
}

export interface CardEditorial extends VerificationFlag {
  featured: boolean;
  /** Signature color as a hex string, e.g. "#5694ff". Legacy named values are still rendered by CardVisual. */
  color: string;
  reviewedAt: string | null;
  sourceQuality: string | null;
  sources: { label: string; url: string }[];
  notes: string[];
  criticalFieldsComplete?: boolean;
  publicNotes?: string[];
}

export interface CardTierReward extends VerificationFlag {
  category: RewardCategory;
  cashbackPercent: number | null;
  capNote: string | null;
  conditionsNote: string | null;
}

export type CashbackCategory =
  | "general" | "travel" | "airlines" | "hotels" | "ai_software"
  | "subscriptions" | "dining" | "groceries" | "online_shopping"
  | "atm" | "other";

export type CashbackPeriod =
  | "transaction" | "daily" | "weekly" | "monthly" | "annual"
  | "lifetime" | "unknown";

export type CashbackRewardAsset =
  | "fiat" | "stablecoin" | "card_token" | "platform_token" | "points"
  | "miles" | "crypto" | "other" | "unknown";

export type CashbackValueBasis =
  | "cash_equivalent"
  | "token_market_value"
  | "points_estimated"
  | "unknown";

export type CashbackCalculationMode = "marginal" | "whole_spend_tier";

export interface CashbackBand extends VerificationFlag {
  id: string;
  label: string;
  cashbackPercent: number | null;
  appliesFromSpend: number | null;
  appliesToSpend: number | null;
  spendCurrency: string | null;
  period: CashbackPeriod;
  capAmount: number | null;
  capCurrency: string | null;
  capPeriod: CashbackPeriod;
  conditionsNote: string | null;
}

export interface CashbackProgram extends VerificationFlag {
  id: string;
  name: string;
  category: CashbackCategory;
  rewardAsset: CashbackRewardAsset;
  rewardAssetSymbol: string | null;
  valueBasis: CashbackValueBasis;
  calculationMode: CashbackCalculationMode;
  isDefault: boolean;
  merchantCategoryNote: string | null;
  eligibleSpendNote: string | null;
  exclusionNote: string | null;
  bands: CashbackBand[];
  capNote: string | null;
  conditionsNote: string | null;
  sourceUrl: string | null;
  lastVerified: string | null;
  confidence: "high" | "medium" | "low" | "unknown";
}

export type TierBenefitCategory =
  | "ai_tools"
  | "subscription_credit"
  | "travel_credit"
  | "other_credit";

export type TierBenefitPeriod = "monthly" | "annual" | "one_time" | "unknown";

export interface TierBenefit extends VerificationFlag {
  id: string;
  name: string;
  category: TierBenefitCategory;
  amount: number | null;
  currency: string | null;
  period: TierBenefitPeriod;
  valueBasis: "cash_equivalent" | "unknown";
  conditionsNote: string | null;
  sourceUrl: string | null;
  lastVerified: string | null;
  confidence: "high" | "medium" | "low" | "unknown";
}

export interface CardTier extends VerificationFlag {
  id: string;
  name: string;
  level: "entry" | "mid" | "premium" | "elite";
  networkTier?:
    | "Visa Classic"
    | "Visa Platinum"
    | "Visa Signature"
    | "Visa Infinite"
    | "Mastercard Standard"
    | "Mastercard World"
    | "Mastercard World Elite"
    | "Other"
    | "Unknown";
  monthlyFee: number | null;
  issuanceFee: number | null;
  requiresTokenLockup: boolean | "unknown";
  requiresSubscription: boolean | "unknown";
  /** Structured token-lockup requirement to access this tier (amount). */
  lockupAmount: number | null;
  /** Token symbol the lockup is denominated in, e.g. "BASED", "NEXO", "GNO". */
  lockupCurrency: string | null;
  lockupAmountNote: string | null;
  minBalanceNote: string | null;
  physicalCardMaterial?: "plastic" | "metal" | "virtual_only" | "unknown";
  metalCardAvailable?: boolean | "unknown";
  metalCardIncluded?: boolean | "unknown";
  metalCardExtraIssuanceFee?: number | null;
  metalCardRequirementNote?: string | null;
  metalCardReplacementFeeNote?: string | null;
  /** @legacy Prefer cashbackPrograms. */
  cashbackBasePercent: number | null;
  /** @legacy Prefer cashbackPrograms. */
  cashbackCapNote: string | null;
  /** @legacy Prefer cashbackPrograms. */
  rewards: CardTierReward[];
  cashbackPrograms: CashbackProgram[];
  benefits: TierBenefit[];
  sourceUrl?: string | null;
  lastVerified?: string | null;
  confidence?: number | null;
}

export interface CardTopUp extends VerificationFlag {
  methods: TopUpMethod[];
  supportedCurrencies: string[];
  supportedStablecoins: string[];
  supportedTopUpChains: string[];
  notes: string | null;
  sourceUrl?: string | null;
  lastVerified?: string | null;
  confidence?: number | null;
}

export interface TierRequirements {
  monthlyFee: number | null;
  issuanceFee: number | null;
  requiresTokenLockup: boolean | "unknown";
  requiresSubscription: boolean | "unknown";
  lockupAmount: number | null;
  lockupCurrency: string | null;
  lockupAmountNote: string | null;
  minBalanceNote: string | null;
  requirementSummary: string;
}

export interface CryptoCard {
  id: string;
  slug: string;
  name: string;
  status: CardStatus;
  positioning: CardPositioning;
  basics: CardBasics;
  availability: CardAvailability;
  compatibility: CardCompatibility;
  fees: CardFees;
  features: CardFeatures;
  rewards: CardRewards;
  links: CardLinks;
  editorial: CardEditorial;
  tiers: CardTier[];
  topUp: CardTopUp;
}

export interface ScoreBreakdown {
  total: number;
  eligibility: number;
  cost: number;
  topUpFit: number;
  assetChain: number;
  features: number;
  rewards: number;
  dataQuality: number;
  reasons: string[];
  warnings: string[];
}

export type EligibilityCategory =
  | "eligibility" // location
  | "us_person"
  | "custody"
  | "features"
  | "top_up"
  | "lockup"
  | "tier";

/** A confirmed conflict between a verified product (or tier) fact and a user requirement. */
export interface ExclusionReason {
  cardId: string;
  category: EligibilityCategory | string;
  /** User-facing sentence. */
  reason: string;
  /** Stable identifier for the rule, e.g. "location.country_excluded"; used for de-duplication. */
  code: string;
  /** The user's requirement involved, e.g. "You live in Russia". */
  requirement: string;
  /** The verified product fact that conflicts, e.g. "Availability excludes Russia". */
  fact: string;
  /** Set when the conflict is specific to one tier. */
  tierId?: string;
  tierName?: string;
}

export type EligibilityStatus = "eligible" | "ineligible" | "needs_verification";

/** Eligibility that could not be confirmed either way because data is missing, unknown, or unverified. */
export interface EligibilityWarning {
  code: string;
  category: EligibilityCategory;
  message: string;
  tierId?: string;
  tierName?: string;
}

export interface EligibilityEvaluation {
  status: EligibilityStatus;
  exclusions: ExclusionReason[];
  warnings: EligibilityWarning[];
}
