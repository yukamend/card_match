import type { Card } from "@/payload-types";

/**
 * TEMPLATE for a verified-fill draft. Copy to `data/import/<slug>.verified.ts`,
 * fill from OFFICIAL sources, then apply with:
 *   payload run scripts/apply-verified-card.ts -- <slug> [--dry-run]
 *
 * This file is intentionally generic — copy the STRUCTURE, never another card's
 * values. See the card-verified-fill-playbook memory for the full workflow.
 *
 * Conventions baked in below (the ones that bite):
 *  - Numeric fees: 0 = confirmed free (grid renders "Free"); null = unknown ("—").
 *    Never leave a confirmed-free fee at null. Keep prose `fees.monthly` in sync.
 *  - Array sub-fields (`tiers[].rewards`, `tiers[].cashbackPrograms`) MUST be `[]`
 *    when empty, NOT null — null throws "Cannot use 'in' operator ... $push in null".
 *  - Regions vocab is fixed: ["US","EU","UK","LATAM","APAC","MEA","Africa"]. Map
 *    EEA/CH->EU, Brazil/Mexico/Argentina->LATAM, Australia/Japan->APAC. Don't add a
 *    region the source doesn't support; unmappable locales go in internalNotes.
 *  - Reuse existing child-row ids (tier / source) from the snapshot so arrays
 *    update in place. internalNotes is admin-only — never echo it into a text path.
 *  - TIERS: author ONE `tiers[]` entry per real plan / membership / card variant
 *    (Free vs Metal, Standard/Premium/Elite, Orange/HYPE/Gold...). NEVER collapse a
 *    multi-tier product into one "default" tier with the rest buried in notes — model
 *    each tier with its own fees/rewards. If a tier is unlocked by locking tokens, set
 *    the structured `lockupAmount` + `lockupCurrency` (e.g. 100000 / "BASED"), not just
 *    prose. The two-tier example below shows the shape; a real single-tier card keeps one.
 */

const ENTRY_TIER_ID = "REUSE_EXISTING_TIER_ID"; // from scripts/card-snapshot.sql (or "<slug>-<tierKey>" for a new card)
const PREMIUM_TIER_ID = "REUSE_EXISTING_TIER_ID";

const internalNotes = [
  "VERIFIED-FILL <date> (official sources only). Override audit:",
  "- <field>: was <old> -> <new>; reason.",
].join("\n");

const card: Partial<Card> & {
  name: string;
  slug: string;
  lifecycleStatus: Card["lifecycleStatus"];
  positioning: Card["positioning"];
  _status: "draft";
} = {
  name: "TODO",
  slug: "TODO",
  lifecycleStatus: "active", // schema has no "draft" lifecycle; draft = _status below
  _status: "draft",

  positioning: {
    tagline: "TODO",
    shortDescription: "TODO",
    bestFor: null,
    warnings: [],
    needsVerification: true,
  },

  basics: {
    issuer: null,
    network: null,
    cardType: "unknown", // 'debit' | 'credit' | 'prepaid' | 'hybrid' | 'unknown'
    custodyModel: "unknown", // 'self_custody' | 'provider_custody' | 'hybrid' | 'unknown'
    fundingModel: "unknown", // 'stablecoin' | 'crypto_balance' | 'credit_line' | 'unknown'
    needsVerification: true,
  },

  availability: {
    regions: [], // canonical vocab only
    countries: [],
    excludedCountries: [],
    usPersonSupport: "unknown", // 'supported' | 'blocked' | 'unknown'
    sourceUrl: null,
    lastVerified: null,
    confidence: null,
    needsVerification: true,
  },

  topUp: {
    methods: [], // 'bank_transfer'|'stablecoins'|'crypto_assets'|'fiat_balance'|'card_transfer'|'other'
    currencies: [],
    stablecoins: [],
    chains: [],
    notes: null,
    sourceUrl: null,
    lastVerified: null,
    confidence: null,
    needsVerification: true,
  },

  compatibility: {
    supportedAssets: [],
    supportedChains: [],
    needsVerification: true,
  },

  fees: {
    monthly: null, // prose: use "Free" when the numeric tier.monthlyFee is 0
    issuance: null,
    annual: null,
    foreignExchange: null,
    cryptoConversion: null,
    spending: null,
    atm: null,
    atmNote: null,
    needsVerification: true,
  },

  features: {
    virtualCard: "unknown",
    physicalCard: "unknown",
    applePay: "unknown",
    googlePay: "unknown",
    atmWithdrawals: "unknown",
    lockupRequired: "unknown",
    needsVerification: true,
  },

  cardRewards: {
    summary: null,
    rate: null,
    token: null,
    cap: null,
    notes: [],
    needsVerification: true,
  },

  // One entry per real plan/tier. Add/remove entries to match the card (a
  // single-tier card keeps just the first). Keep `level` ordered entry->elite.
  tiers: [
    {
      id: ENTRY_TIER_ID,
      tierKey: "entry", // stable per-tier key, e.g. "free" | "standard" | "orange"
      name: "Entry",
      level: "entry", // 'entry' | 'mid' | 'premium' | 'elite'
      networkTier: "Unknown",
      monthlyFee: null, // 0 = free, null = unknown
      issuanceFee: null,
      requiresTokenLockup: "unknown",
      requiresSubscription: "unknown",
      lockupAmount: null, // structured lockup to ACCESS this tier, e.g. 100000
      lockupCurrency: null, // token symbol, e.g. "BASED" | "NEXO" | "GNO" | "USDC"
      lockupAmountNote: null, // optional prose nuance (e.g. "or 1% of portfolio")
      minBalanceNote: null,
      physicalCardMaterial: "unknown",
      metalCardAvailable: "unknown",
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: null,
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: null,
      cashbackCapNote: null,
      rewards: [], // [] not null
      cashbackPrograms: [], // [] not null
      sourceUrl: null,
      lastVerified: null,
      confidence: null,
      needsVerification: true,
    },
    // Second tier — DELETE for a genuinely single-tier card. Example: a premium
    // tier unlocked by a token lockup (set lockupAmount + lockupCurrency).
    {
      id: PREMIUM_TIER_ID,
      tierKey: "premium",
      name: "Premium",
      level: "premium",
      networkTier: "Unknown",
      monthlyFee: null,
      issuanceFee: null,
      requiresTokenLockup: "unknown", // -> true when a lockup unlocks the tier
      requiresSubscription: "unknown",
      lockupAmount: null, // e.g. 100000
      lockupCurrency: null, // e.g. "BASED"
      lockupAmountNote: null,
      minBalanceNote: null,
      physicalCardMaterial: "unknown",
      metalCardAvailable: "unknown",
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: null,
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: null,
      cashbackCapNote: null,
      rewards: [],
      cashbackPrograms: [],
      sourceUrl: null,
      lastVerified: null,
      confidence: null,
      needsVerification: true,
    },
  ],

  links: {
    official: null,
    referral: null,
    fees: null,
    eligibility: null,
    rewards: null,
    terms: null,
    needsVerification: true,
  },

  editorial: {
    sourceQuality: "weak", // -> "official" once verified
    lastFullReview: null,
    needsVerification: true,
    criticalFieldsComplete: false,
    featured: false,
    color: "#5694ff", // signature color as hex, e.g. "#5694ff"
    publicNotes: [],
    internalNotes,
    additionalSources: [],
  },
};

export default card;
