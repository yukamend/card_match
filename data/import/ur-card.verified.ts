import type { Card } from "@/payload-types";

/**
 * VERIFIED-FILL draft for UR (crypto neobank by Mantle).
 * Official sources only. Apply with:
 *   payload run scripts/apply-verified-card.ts -- ur-card [--dry-run]
 */

const TIER_ID = "ur-card-default";

const internalNotes = [
  "VERIFIED-FILL 2026-06-27 (official sources only). NEW card.",
  "Official domain confirmed: ur.app (UR neobank, banking pillar of Mantle Network).",
  "Sources:",
  "- https://ur.app/ (landing)",
  "- https://docs.ur.app/concepts/ur-account (account, fiat currencies, Mastercard debit, networks)",
  "- https://docs.ur.app/getting-started/supported-regions.md (US explicitly NOT supported; US nationals blocked in KYC)",
  "- https://ur.app/blog/announcements/go-to-unified-crypto-and-fiat-account-zero-off-ramp-fees-and-multi-fx (0 off-ramp fees, Pro tier, USDe 5% APY, Apple/Google Pay)",
  "- https://group.mantle.xyz/blog/announcements/mantle-launches-crypto-first-neobank-ur (Mastercard debit, SWIFT/SEPA/SIC, Ethereum/Arbitrum, launch)",
  "Notes:",
  "- No card-SPEND cashback advertised. Rewards = up to 5% APY for holding Ethena USDe (savings yield, not card spend) + flat referral bonus. Left tier rewards/cashbackPrograms empty.",
  "- Two membership tiers (Basic free, Pro paid; Pro complimentary 3 months). Modeled only the default/Basic tier; Pro fee amount not publicly disclosed -> not added.",
  "- Card issuance / monthly / ATM fee amounts not disclosed -> null + needsVerification, prose kept conservative.",
  "- Regions: Swiss-regulated (FINMA), eurozone focus -> EU. 45+ countries claimed but no full supported-country list published; only US confirmed excluded. usPersonSupport=blocked.",
  "- editorial.color: brand is blue/gradient on ur.app; could not extract exact hex from official assets -> default #5694ff (needsVerification).",
].join("\n");

const card: Partial<Card> & {
  name: string;
  slug: string;
  lifecycleStatus: Card["lifecycleStatus"];
  positioning: Card["positioning"];
  _status: "draft";
} = {
  name: "UR",
  slug: "ur-card",
  lifecycleStatus: "active",
  _status: "draft",

  positioning: {
    tagline: "Swiss-regulated crypto neobank with a Mastercard debit card",
    shortDescription:
      "UR (by Mantle) is a crypto-first neobank offering Swiss IBAN accounts and a Mastercard debit card spanning fiat and stablecoins. Not available to US persons.",
    bestFor: "Non-US users wanting a multi-currency crypto/fiat account with a Mastercard debit card",
    warnings: ["Not available to US persons (US nationality blocked at KYC)."],
    needsVerification: true,
  },

  basics: {
    issuer: "UR (Swiss FINMA-supervised entity; banking pillar of Mantle Network)",
    network: "Mastercard",
    cardType: "debit",
    custodyModel: "hybrid",
    fundingModel: "crypto_balance",
    needsVerification: true,
  },

  availability: {
    regions: ["EU"],
    countries: [],
    excludedCountries: ["US"],
    usPersonSupport: "blocked",
    sourceUrl: "https://docs.ur.app/getting-started/supported-regions.md",
    lastVerified: "2026-06-27",
    confidence: 60,
    needsVerification: true,
  },

  topUp: {
    methods: ["bank_transfer", "stablecoins", "crypto_assets", "fiat_balance"],
    currencies: ["USD", "EUR", "CHF", "CNH", "SGD", "JPY", "HKD"],
    stablecoins: ["USDe"],
    chains: ["Ethereum", "Arbitrum", "Mantle"],
    notes:
      "Fiat rails: SWIFT, SEPA, SIC. Crypto rails at launch: Ethereum and Arbitrum (Base and Mantle Network announced). Personal Swiss IBAN.",
    sourceUrl: "https://docs.ur.app/concepts/ur-account",
    lastVerified: "2026-06-27",
    confidence: 60,
    needsVerification: true,
  },

  compatibility: {
    supportedAssets: ["USDe"],
    supportedChains: ["Ethereum", "Arbitrum", "Mantle"],
    needsVerification: true,
  },

  fees: {
    monthly: "Free (Basic); Pro membership available (fee not disclosed)",
    issuance: null,
    annual: null,
    foreignExchange: "Low-fee multi-currency conversion (exact rate not disclosed)",
    cryptoConversion: "Low fees on crypto-to-fiat conversion (exact rate not disclosed)",
    spending: null,
    atm: null,
    atmNote: null,
    needsVerification: true,
  },

  features: {
    virtualCard: "unknown",
    physicalCard: "yes",
    applePay: "yes",
    googlePay: "yes",
    atmWithdrawals: "unknown",
    lockupRequired: "no",
    needsVerification: true,
  },

  cardRewards: {
    summary:
      "No card-spend cashback advertised. Holders of Ethena USDe earn up to 5% APY (savings yield); referral bonus available.",
    rate: null,
    token: "USDe",
    cap: null,
    notes: [
      "Up to 5% APY on USDe held in the UR wallet (Ethena partnership) — savings yield, not card-spend cashback.",
      "Referral: referrer and referee each earn $5 after KYC + a $5+ transaction (no cap).",
    ],
    needsVerification: true,
  },

  tiers: [
    {
      id: TIER_ID,
      tierKey: "default",
      name: "Basic",
      level: "entry",
      networkTier: "Mastercard Standard",
      monthlyFee: 0,
      issuanceFee: null,
      requiresTokenLockup: "no",
      requiresSubscription: "no",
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
      sourceUrl: "https://ur.app/blog/announcements/go-to-unified-crypto-and-fiat-account-zero-off-ramp-fees-and-multi-fx",
      lastVerified: "2026-06-27",
      confidence: 50,
      needsVerification: true,
    },
    {
      id: "ur-card-pro",
      tierKey: "pro",
      name: "Pro",
      level: "premium",
      networkTier: "Mastercard Standard",
      monthlyFee: null, // paid membership; price not disclosed officially
      issuanceFee: null,
      requiresTokenLockup: "unknown", // access mechanism (fee/subscription/lock) not disclosed
      requiresSubscription: "unknown",
      lockupAmount: null,
      lockupCurrency: null,
      lockupAmountNote:
        "UR Pro is a paid membership with an exclusive card design; the access mechanism (fee vs subscription vs token lock) and price are not disclosed on official sources.",
      minBalanceNote: null,
      physicalCardMaterial: "unknown",
      metalCardAvailable: "unknown",
      metalCardIncluded: "unknown",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: null,
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: null,
      cashbackCapNote: null,
      rewards: [],
      cashbackPrograms: [],
      sourceUrl: "https://ur.app",
      lastVerified: "2026-06-27",
      confidence: 35,
      needsVerification: true,
    },
  ],

  links: {
    official: "https://ur.app",
    referral: null,
    fees: null,
    eligibility: "https://docs.ur.app/getting-started/supported-regions.md",
    rewards: null,
    terms: null,
    needsVerification: true,
  },

  editorial: {
    sourceQuality: "official",
    lastFullReview: "2026-06-27",
    needsVerification: true,
    criticalFieldsComplete: false,
    featured: false,
    color: "#2f6bff",
    publicNotes: [],
    internalNotes,
    additionalSources: [],
  },
};

export default card;
