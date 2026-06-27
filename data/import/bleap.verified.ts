import type { Card } from "@/payload-types";

/**
 * Verified-fill draft for Bleap (self-custodial stablecoin Mastercard).
 * Researched 2026-06-27 from OFFICIAL sources only (bleap.finance).
 * Apply with: payload run scripts/apply-verified-card.ts -- bleap [--dry-run]
 */

const TIER_ID = "6a39469a25e8653fcf84ecbb"; // cards_tiers (default) — reuse from snapshot
const SOURCE_ID = "6a39469a25e8653fcf84ecbc"; // editorial additionalSources — reuse from snapshot

const internalNotes = [
  "VERIFIED-FILL 2026-06-27 (official sources only: bleap.finance). Override audit vs prior extraction draft:",
  "- basics.cardType: was 'unknown' -> 'debit' (self-custodial Mastercard debit; spends straight from on-chain balance).",
  "- basics.custodyModel: was 'unknown' -> 'self_custody' (non-custodial MPC / account abstraction; Bleap never holds keys/assets).",
  "- basics.fundingModel: was 'unknown' -> 'stablecoin' (funded from self-custodial Bleap wallet, spends USDC/USDT etc).",
  "- basics.network: was null -> 'Mastercard'.",
  "- availability.usPersonSupport: was 'unknown' -> 'blocked' (issuance limited to EEA + Switzerland residents; no US issuance).",
  "- fees.monthly: was '' -> 'Free' (€0 issuance / monthly / annual; no usage or exchange fees).",
  "- cardRewards.rate: was '' -> 'Up to 20% (2% base) in USDC'.",
  "- editorial.sourceQuality: was 'weak' -> 'official'.",
  "Evidence (official):",
  "- Fees: '€0 issuance, €0 monthly/annual; no usage or exchange fees' — https://www.bleap.finance/en-us/card",
  "- FX/conversion: 0% FX, 0% crypto-to-fiat conversion — https://www.bleap.finance/en-us/card/crypto-card",
  "- ATM: free ATM withdrawals up to ~€400/month (some pages say $400/month; recorded $400 with €400 caveat) — https://www.bleap.finance/en-us/card",
  "- Cashback: up to 20% in USDC, ~2% base rate elsewhere; paid in USDC to on-chain balance; higher rates on subscriptions/transport/delivery/restaurants/supermarkets/gaming/streaming — https://www.bleap.finance/en-us/card/cashback",
  "- Availability: issuance limited to EEA + Switzerland today; LATAM expansion planned Q1 2026, then APAC/rest of world — https://www.bleap.finance/en-us/blog/bleap-and-mastercard",
  "- Assets/chains: 5,000+ assets across Arbitrum, Solana, Base; spend USDC/USDT natively, cross-chain w/o manual bridging — https://www.bleap.finance/en-us/card/crypto-card",
  "- Custody: non-custodial MPC wallet / account abstraction; funded only from user-controlled Bleap wallet (Unlimit is card program partner) — https://www.bleap.finance/about/bleap-cardholder-terms-and-conditions",
  "- Features: virtual card (instant after KYC) + physical card; Apple Pay & Google Pay supported — https://www.bleap.finance/en-us/card/crypto-card",
  "Brand color: Bleap blue (approx #2F6BFF). editorial.color uses the enum vocab ('mint'|'blue'|'navy'|'orange'|'purple'), so set to 'blue' (live schema is enum, not hex).",
  "UNVERIFIED / needsVerification: exact base cashback %, per-category cashback bands, exact ATM cap currency (€ vs $), FX/spending fee prose specifics, country-level lists beyond EEA+CH. No official per-tier band table located; cashback left as prose only.",
].join("\n");

const card: Partial<Card> & {
  name: string;
  slug: string;
  lifecycleStatus: Card["lifecycleStatus"];
  positioning: Card["positioning"];
  _status: "draft";
} = {
  name: "Bleap",
  slug: "bleap",
  lifecycleStatus: "active",
  _status: "draft",

  positioning: {
    tagline: "Self-custodial stablecoin Mastercard with 0% FX and up to 20% USDC cashback",
    shortDescription:
      "Bleap is a self-custodial Mastercard that spends stablecoins directly from a user-controlled MPC wallet, with no monthly fees, 0% FX, and cashback paid in USDC. Card issuance is currently limited to the EEA and Switzerland.",
    bestFor: "Web3-native EEA users who want to spend stablecoins self-custodially with no FX fees and USDC cashback",
    warnings: [
      "Card issuance is limited to EEA and Switzerland residents; not available to US persons.",
      "Top cashback rates (up to 20%) apply only to select categories/merchants; base rate is much lower.",
    ],
    needsVerification: false,
  },

  basics: {
    issuer: "Bleap (card program via Unlimit)",
    network: "Mastercard",
    cardType: "debit",
    custodyModel: "self_custody",
    fundingModel: "stablecoin",
    needsVerification: false,
  },

  availability: {
    regions: ["EU"], // EEA + Switzerland -> EU (canonical vocab). LATAM/APAC planned but not yet live.
    countries: [],
    excludedCountries: [],
    usPersonSupport: "blocked",
    sourceUrl: "https://www.bleap.finance/en-us/blog/bleap-and-mastercard",
    lastVerified: "2026-06-27",
    confidence: 80,
    needsVerification: false,
  },

  topUp: {
    methods: ["stablecoins", "crypto_assets"],
    currencies: [],
    stablecoins: ["USDC", "USDT"],
    chains: ["Arbitrum", "Solana", "Base"],
    notes:
      "Funded from the user-controlled self-custodial Bleap wallet. Supports 5,000+ assets across Arbitrum, Solana, and Base; spends USDC/USDT natively with cross-chain spending and no manual bridging.",
    sourceUrl: "https://www.bleap.finance/en-us/card/crypto-card",
    lastVerified: "2026-06-27",
    confidence: 75,
    needsVerification: true,
  },

  compatibility: {
    supportedAssets: ["USDC", "USDT"],
    supportedChains: ["Arbitrum", "Solana", "Base"],
    needsVerification: true,
  },

  fees: {
    monthly: "Free",
    issuance: "Free",
    annual: "Free",
    foreignExchange: "0%",
    cryptoConversion: "0%",
    spending: "No usage or exchange fees",
    atm: "Free up to ~$400/month",
    atmNote:
      "Free ATM withdrawals up to ~€400/month per official card page (some pages state $400/month); cap currency unverified.",
    needsVerification: true,
  },

  features: {
    virtualCard: "yes",
    physicalCard: "yes",
    applePay: "yes",
    googlePay: "yes",
    atmWithdrawals: "yes",
    lockupRequired: "no",
    needsVerification: false,
  },

  cardRewards: {
    summary:
      "Up to 20% cashback paid in USDC, credited directly to the on-chain balance. A base rate applies to everyday spending, with higher rates on select categories (subscriptions, transport, delivery, restaurants, supermarkets, gaming, streaming) and popular merchants.",
    rate: "Up to 20% (2% base) in USDC",
    token: "USDC",
    cap: null,
    notes: [
      "Cashback paid in USDC to on-chain balance — no points, vouchers, opt-ins, or promo windows.",
      "Rates adapt automatically to spending patterns; top categories/merchants earn more, everything else earns a base rate.",
    ],
    needsVerification: true,
  },

  tiers: [
    {
      id: TIER_ID,
      tierKey: "default",
      name: "Default",
      level: "entry",
      networkTier: "Mastercard Standard",
      monthlyFee: 0,
      issuanceFee: 0,
      requiresTokenLockup: "no",
      requiresSubscription: "no",
      lockupAmountNote: null,
      minBalanceNote: null,
      physicalCardMaterial: "plastic",
      metalCardAvailable: "no",
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: null,
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: null,
      cashbackCapNote: "Up to 20% on select categories/merchants; base rate lower (advertised ~2%).",
      rewards: [],
      cashbackPrograms: [],
      sourceUrl: "https://www.bleap.finance/en-us/card/cashback",
      lastVerified: "2026-06-27",
      confidence: 70,
      needsVerification: true,
    },
  ],

  links: {
    official: "https://www.bleap.finance",
    referral: null,
    fees: "https://www.bleap.finance/en-us/card",
    eligibility: "https://www.bleap.finance/en-us/blog/bleap-and-mastercard",
    rewards: "https://www.bleap.finance/en-us/card/cashback",
    terms: "https://www.bleap.finance/about/bleap-cardholder-terms-and-conditions",
    needsVerification: false,
  },

  editorial: {
    sourceQuality: "official",
    lastFullReview: "2026-06-27",
    needsVerification: false,
    criticalFieldsComplete: true,
    featured: false,
    color: "blue", // enum vocab; Bleap brand blue (~#2F6BFF) — see internalNotes
    publicNotes: [],
    internalNotes,
    additionalSources: [
      {
        id: SOURCE_ID,
        label: "Bleap card (official)",
        url: "https://www.bleap.finance/en-us/card",
      },
    ],
  },
};

export default card;
