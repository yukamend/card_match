import type { Card } from "@/payload-types";

/**
 * VERIFIED-FILL draft for the PEXX Card.
 * Official sources only:
 *   - https://pexx.com/card     (card features + FAQ fees)
 *   - https://pexx.com/         (home: networks, assets, custody, acceptance)
 *   - https://pexx.com/pricing  (fees / transfers)
 *   - https://pexx.com/about-us (operating entity + regulatory registrations)
 *
 * Single-tier product: PEXX offers ONE card (Visa or Mastercard) that the user
 * can take as virtual, physical, or both. No membership/plan tiers, no token
 * lockup, no subscription. Hence a single `tiers[]` entry.
 *
 * Apply with: payload run scripts/apply-verified-card.ts -- pexx [--dry-run]
 */

const ENTRY_TIER_ID = "pexx-standard";

const internalNotes = [
  "VERIFIED-FILL 2026-06-28 (official pexx.com sources only).",
  "Operator: PEXX Technology Pty Ltd (Australia). AUSTRAC DCE100851583-001;",
  "AUSTRAC Remittance IND100851583-001; FinCEN MSB 31000288010318.",
  "Card fees per pexx.com/card FAQ verbatim: 0.6% platform fee per card txn;",
  "1.2% FX markup on non-USD purchases. (pexx.com/pricing shows a '2.6% flat'",
  "card transaction line which conflicts with the card-page FAQ; deferred to the",
  "card-specific FAQ for cryptoConversion/foreignExchange — flagged needsVerification.)",
  "Issuing bank / BIN sponsor for the Visa & Mastercard not disclosed on official",
  "pages -> basics.issuer left null, needsVerification.",
  "Card 'accepted in 180+ countries' (global Visa/MC acceptance). Account/transfer",
  "rails listed for 17+ countries incl. India, Vietnam, Philippines, China, US.",
  "editorial.color 'mint' chosen (brand uses a teal/green accent on pexx.com).",
  "No cashback/rewards advertised on the card; PEXX Earn (yield via tokenized US",
  "Treasuries) is a separate balance product, not card spend reward.",
].join("\n");

const card: Partial<Card> & {
  name: string;
  slug: string;
  lifecycleStatus: Card["lifecycleStatus"];
  positioning: Card["positioning"];
  _status: "draft";
} = {
  name: "Pexx",
  slug: "pexx",
  lifecycleStatus: "active",
  _status: "draft",

  positioning: {
    tagline: "Spend USD, USDT and USDC globally on a Visa or Mastercard",
    shortDescription:
      "PEXX is a stablecoin neobank card (Visa or Mastercard) that lets you load USD, USDT or USDC and spend worldwide with no spending limits. Flat 0.6% platform fee per card transaction plus a 1.2% FX markup on non-USD purchases. Operated by PEXX Technology Pty Ltd (Australia).",
    bestFor: null,
    warnings: [],
    needsVerification: false,
  },

  basics: {
    issuer: null, // BIN sponsor / issuing bank not disclosed on official pages
    network: "Visa / Mastercard", // both schemes offered (matches revolut-card convention)
    cardType: "prepaid", // load funds then spend; no credit line, no on-chain self-custody spend
    custodyModel: "provider_custody", // funds "held with licensed partners"
    fundingModel: "stablecoin", // load USD / USDT / USDC
    needsVerification: false,
  },

  availability: {
    regions: ["US", "APAC"], // US explicitly supported; AU/India/Vietnam/Philippines/China -> APAC
    countries: ["US", "AU", "IN", "VN", "PH", "CN"],
    excludedCountries: [],
    usPersonSupport: "supported", // US listed among supported markets
    sourceUrl: "https://pexx.com/card",
    lastVerified: "2026-06-28T00:00:00.000Z",
    confidence: 60, // full country list not enumerated on official pages
    needsVerification: true,
  },

  topUp: {
    methods: ["stablecoins", "fiat_balance"], // load USD, USDT or USDC
    currencies: ["USD"],
    stablecoins: ["USDT", "USDC"],
    chains: [], // "multiple blockchains" claimed but specific chains not enumerated
    notes:
      "Fund the account with USD, USDT or USDC; virtual card issued within ~1 minute after deposit confirmation.",
    sourceUrl: "https://pexx.com/card",
    lastVerified: "2026-06-28T00:00:00.000Z",
    confidence: 90,
    needsVerification: false,
  },

  compatibility: {
    supportedAssets: ["USD", "USDT", "USDC"],
    supportedChains: [], // "multiple blockchains" — not specifically named officially
    needsVerification: true,
  },

  fees: {
    monthly: "Free", // no monthly account fee
    issuance: null, // card issuance fee not disclosed
    annual: "Free", // "Card Annual Fee: None"
    foreignExchange: "1.2% FX markup on non-USD purchases",
    cryptoConversion: null, // not separately disclosed on the card page
    spending: "0.6% platform fee per card transaction",
    atm: null, // ATM withdrawal fee not disclosed
    atmNote: null,
    needsVerification: true,
  },

  features: {
    virtualCard: "yes",
    physicalCard: "yes",
    applePay: "unknown", // not stated on official pages
    googlePay: "unknown",
    atmWithdrawals: "unknown",
    lockupRequired: "no",
    needsVerification: true,
  },

  cardRewards: {
    summary: null, // no card-spend cashback/rewards advertised
    rate: null,
    token: null,
    cap: null,
    notes: [],
    needsVerification: false,
  },

  tiers: [
    {
      id: ENTRY_TIER_ID,
      tierKey: "standard",
      name: "PEXX Card",
      level: "entry",
      networkTier: "Other", // Visa or Mastercard; specific scheme tier not stated
      monthlyFee: 0, // confirmed free
      issuanceFee: null, // not disclosed
      requiresTokenLockup: "no",
      requiresSubscription: "no",
      lockupAmount: null,
      lockupCurrency: null,
      lockupAmountNote: null,
      minBalanceNote: null,
      physicalCardMaterial: "plastic", // physical card available; material not specified, assume plastic
      metalCardAvailable: "no",
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: null,
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: null, // no card-spend cashback
      cashbackCapNote: null,
      rewards: [],
      cashbackPrograms: [],
      sourceUrl: "https://pexx.com/card",
      lastVerified: "2026-06-28T00:00:00.000Z",
      confidence: 85,
      needsVerification: true, // physical card material + scheme tier unverified
    },
  ],

  links: {
    official: "https://pexx.com/card",
    referral: null,
    fees: "https://pexx.com/pricing",
    eligibility: null,
    rewards: null,
    terms: null,
    needsVerification: false,
  },

  editorial: {
    sourceQuality: "official",
    lastFullReview: "2026-06-28T00:00:00.000Z",
    needsVerification: true,
    criticalFieldsComplete: false, // issuer, full country list, ATM fee unknown
    featured: false,
    color: "mint",
    publicNotes: [],
    internalNotes,
    additionalSources: [
      { label: "PEXX home", url: "https://pexx.com/" },
      { label: "PEXX pricing", url: "https://pexx.com/pricing" },
      { label: "PEXX about / regulatory", url: "https://pexx.com/about-us" },
    ],
  },
};

export default card;
