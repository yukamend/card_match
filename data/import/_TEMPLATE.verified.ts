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
 */

const TIER_ID = "REUSE_EXISTING_TIER_ID"; // from scripts/card-snapshot.sql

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

  tiers: [
    {
      id: TIER_ID,
      tierKey: "default",
      name: "Default",
      level: "entry", // 'entry' | 'mid' | 'premium' | 'elite'
      networkTier: "Unknown",
      monthlyFee: null, // 0 = free, null = unknown
      issuanceFee: null,
      requiresTokenLockup: "unknown",
      requiresSubscription: "unknown",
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
      rewards: [], // [] not null
      cashbackPrograms: [], // [] not null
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
