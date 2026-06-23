import type { Card } from "@/payload-types";

/**
 * Verified-fill draft for the Avici card (slug: avici, db id 18).
 *
 * Authored from OFFICIAL Avici sources only (avici.money landing page and the
 * docs.avici.money documentation), researched 2026-06-23. Per the
 * card-verified-fill playbook the researched/official value WINS on conflict and
 * overrides the prior (Telegram-extraction seed) value; each override is logged
 * in `editorial.internalNotes` (admin-only) as an audit trail. Fields that
 * remain genuinely unverified keep null / "Unknown" rather than a guess.
 *
 * Sources:
 *  - https://avici.money/
 *  - https://docs.avici.money/getting-started/intro
 *  - https://docs.avici.money/getting-started/secured-credit-cards/fees-and-limits
 *  - https://docs.avici.money/getting-started/secured-credit-cards/regions-and-prohibitions-for-avici-card
 *  - https://docs.avici.money/getting-started/secured-credit-cards/spending-and-transactions
 *  - https://docs.avici.money/getting-started/secured-credit-cards/virtual-and-physical-cards
 *  - https://docs.avici.money/getting-started/secured-credit-cards/faqs
 *
 * Apply with: payload run scripts/apply-verified-card.ts -- avici
 */

// Re-used existing row ids so arrays update in place rather than churn:
const TIER_PLATINUM_ID = "6a39469a25e8653fcf84ecc4"; // was the placeholder "default" tier
const TIER_SIGNATURE_ID = "429e6df5076c5aba9ea279ff"; // new tier row
const EDITORIAL_SOURCE_ID = "6a39469a25e8653fcf84ecc5"; // was "Extraction source" (x.com)

const internalNotes = [
  "VERIFIED-FILL 2026-06-23 (official Avici sources only: avici.money + docs.avici.money). Override audit:",
  "",
  "PRIOR STATE was a Telegram-extraction seed (source quality 'weak'); all facts below now sourced from official docs and OVERRIDE the seed.",
  "",
  "- basics: was issuer 'Avici' / network 'Visa' / card_type 'unknown' / custody 'self_custody' / funding 'unknown'. Now verified: Visa SECURED CREDIT card (cardType 'credit'); self-custodial smart-contract wallet (custodyModel 'self_custody' confirmed). fundingModel set to 'stablecoin': credit is created ONLY from USDC top-ups and spend auto-deducts from the USDC balance, so it is functionally stablecoin-funded even though the product is structured as a secured credit line. Card contract is on EVM; Solana deposits are auto-bridged in the background.",
  "- availability: was usPersonSupport 'unknown', no regions/countries. Now: available in ~47 countries plus the USA. Mapped to canonical regions [US, LATAM, APAC, MEA, Africa]. No EU and no UK in Avici's official list — NOT added. usPersonSupport = 'supported' but PARTIAL by state.",
  "  US SUPPORTED STATES (official, ~31): Alabama, Alaska, Arkansas, California, Colorado, Connecticut, Florida, Hawaii, Illinois, Indiana, Iowa, Kansas, Kentucky, Maine, Massachusetts, Michigan, Minnesota, Montana, Nebraska, New Hampshire, New Jersey, New York, North Carolina, Oklahoma, Pennsylvania, South Carolina, Texas, Utah, Virginia, West Virginia, Wyoming. Other US states are NOT supported (check official non-supported list before publishing per-state claims).",
  "  PROHIBITED countries (official): Belarus, China (Mainland), Cuba, India, Iran, Iraq, Israel, Myanmar, Nepal, Nicaragua, North Korea, Russia, Sri Lanka, Syria, Turkey, Ukraine, Venezuela, Vietnam.",
  "- fees: were all empty. Verified per official fees-and-limits doc. Transaction fees $0; forex markup 0% from Avici but Visa charges ~1% FX on non-USD plus a ~0.4-1% cross-border fee. ATM daily limit $250 / 3 withdrawals per day on both tiers; Platinum ATM fee $1 + 0.65% per withdrawal, Signature ATM fee $0. No top-up/withdrawal fees; no gas on EVM L2s; min top-up $1. No separate crypto-conversion fee documented (spend deducts from USDC). monthlyFee = 0 (no recurring monthly fee) on both tiers.",
  "- tiers: was a single placeholder 'default' tier (reused its id for Platinum). Now two ACTIVE tiers: Platinum (entry, Visa Platinum) and Signature (premium, Visa Signature with lounge access / airport pickup-drop / travel insurance / complimentary movie tickets). 'Infinite' tier is 'coming soon' per docs — NOT modelled.",
  "  Platinum card cost: first virtual card free for new customers, then $10 one-time; physical $50 one-time (issuanceFee=0 reflects the free new-customer virtual card; later/physical fees in prose).",
  "  Signature card cost: virtual $30 first year then $20/year; physical $75 then $20/year (issuanceFee=30 = first-year card fee; recurring $20/year noted in fees.annual).",
  "  Card material (plastic/metal) not stated in docs -> physicalCardMaterial/metalCardAvailable left 'unknown'.",
  "- cardRewards: NO cashback / rewards-token program. Marketing page references airline miles / luxury travel perks; docs frame travel perks as Visa SIGNATURE benefits, so they are attributed to the Signature tier, not a cashback program. cashbackBasePercent left null on both tiers.",
  "- topUp: confirmed methods stablecoins + crypto_assets (any token accepted for top-up) + bank_transfer/fiat_balance via virtual bank accounts that auto-convert incoming fiat to USDC. Only USDC creates credit.",
  "- links/sources: official avici.money + docs.avici.money replace the prior x.com extraction link. Reused the 'Extraction source' source row id, relabelled to official docs.",
  "",
  "ORIGINAL TELEGRAM SEED (retained for provenance): messages2.html#message1814 (24 Oct 2025), https://x.com/green_but_red/status/1980976611873673722 — described Avici as a self-custody crypto neobank processing $1.2M+ Visa card spend, $800K-1M on-ramp GMV, 4K MAUs, 70% MoM retention. These growth metrics are NOT publicly verifiable from official sources and were dropped from public copy.",
].join("\n");

const avici: Partial<Card> & {
  name: string;
  slug: string;
  lifecycleStatus: Card["lifecycleStatus"];
  positioning: Card["positioning"];
  _status: "draft";
} = {
  name: "Avici",
  slug: "avici",
  lifecycleStatus: "active",
  _status: "draft",

  positioning: {
    tagline: "Self-custodial USDC-secured Visa card.",
    shortDescription:
      "A self-custodial crypto neobank: hold USDC in a smart-contract wallet and spend through a Visa secured credit card, with purchases auto-deducted from your USDC balance and funds withdrawable anytime.",
    bestFor: "Self-custody users who want USDC spending power",
    warnings: [
      "Not available in all US states — check Avici's supported-states list.",
      "Credit is created only from USDC; non-USDC top-ups are accepted but do not create spending credit directly.",
    ],
    needsVerification: false,
  },

  basics: {
    issuer: "Avici",
    network: "Visa",
    cardType: "credit",
    custodyModel: "self_custody",
    fundingModel: "stablecoin",
    needsVerification: false,
  },

  availability: {
    regions: ["US", "LATAM", "APAC", "MEA", "Africa"],
    countries: [
      "United States",
      "Antigua & Barbuda",
      "Argentina",
      "Australia",
      "Bahamas",
      "Barbados",
      "Bangladesh",
      "Belize",
      "Bolivia",
      "Brazil",
      "Cayman Islands",
      "Colombia",
      "Costa Rica",
      "Côte d'Ivoire",
      "Dominican Republic",
      "Ecuador",
      "Egypt",
      "El Salvador",
      "Ghana",
      "Grenada",
      "Guatemala",
      "Guyana",
      "Honduras",
      "Hong Kong",
      "Japan",
      "Kenya",
      "Malaysia",
      "Mexico",
      "Morocco",
      "New Zealand",
      "Pakistan",
      "Panama",
      "Paraguay",
      "Peru",
      "Philippines",
      "Saint Kitts and Nevis",
      "Saint Lucia",
      "Saint Vincent and the Grenadines",
      "Senegal",
      "Singapore",
      "South Africa",
      "Suriname",
      "Thailand",
      "Trinidad and Tobago",
      "Turks & Caicos Islands",
      "United Arab Emirates",
      "Uganda",
      "Uruguay",
      "Zambia",
    ],
    excludedCountries: [
      "Belarus",
      "China (Mainland)",
      "Cuba",
      "India",
      "Iran",
      "Iraq",
      "Israel",
      "Myanmar",
      "Nepal",
      "Nicaragua",
      "North Korea",
      "Russia",
      "Sri Lanka",
      "Syria",
      "Turkey",
      "Ukraine",
      "Venezuela",
      "Vietnam",
    ],
    usPersonSupport: "supported",
    sourceUrl:
      "https://docs.avici.money/getting-started/secured-credit-cards/regions-and-prohibitions-for-avici-card",
    lastVerified: "2026-06-23",
    confidence: 85,
    needsVerification: false,
  },

  topUp: {
    methods: ["bank_transfer", "stablecoins", "crypto_assets", "fiat_balance"],
    currencies: [],
    stablecoins: ["USDC"],
    chains: ["Ethereum (EVM)", "EVM L2s", "Solana"],
    notes:
      "Credit is created by topping up USDC (minimum $1). The card contract is on EVM; Solana deposits are auto-bridged in the background. Any token is accepted for top-up, but only USDC creates spending credit. Virtual bank accounts auto-convert incoming fiat to USDC. No top-up fees; no gas costs on EVM L2s.",
    sourceUrl:
      "https://docs.avici.money/getting-started/secured-credit-cards/spending-and-transactions",
    lastVerified: "2026-06-23",
    confidence: 75,
    needsVerification: false,
  },

  compatibility: {
    supportedAssets: ["USDC"],
    supportedChains: ["Ethereum (EVM)", "EVM L2s", "Solana"],
    needsVerification: false,
  },

  fees: {
    monthly: "Free",
    annual:
      "Platinum: none. Signature: $30 for the first year, then $20 billed annually.",
    issuance:
      "Platinum: first virtual card free for new customers (then $10 one-time); physical $50 one-time. Signature: virtual $30 first year then $20/year; physical $75 then $20/year.",
    foreignExchange:
      "0% Avici markup; Visa charges ~1% FX on non-USD transactions plus a ~0.4-1% cross-border fee.",
    cryptoConversion: "None documented; spend is auto-deducted from your USDC balance.",
    spending: "No transaction limits; $0 transaction fees.",
    atm:
      "Daily limit $250, up to 3 withdrawals/day. Platinum: $1 + 0.65% per withdrawal. Signature: no ATM fee.",
    atmNote: "ATM limits apply to both tiers; declined/balance-inquiry fees apply on Platinum only ($0.60 each).",
    needsVerification: false,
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
      "No cashback or rewards-token program. The Signature tier carries Visa Signature benefits (lounge access, airport pickup/drop, travel insurance, complimentary movie tickets).",
    rate: null,
    token: null,
    cap: null,
    notes: [
      "No cashback / rewards-token program.",
      "Signature tier provides Visa Signature perks (lounge access, airport pickup/drop, travel insurance, complimentary movie tickets).",
    ],
    needsVerification: false,
  },

  tiers: [
    {
      id: TIER_PLATINUM_ID,
      tierKey: "platinum",
      name: "Platinum",
      level: "entry",
      networkTier: "Visa Platinum",
      monthlyFee: 0, // 0 = explicitly no monthly fee (renders "Free"); null would mean "unknown".
      issuanceFee: 0, // first virtual card free for new customers ($10 after first; physical $50 one-time).
      requiresTokenLockup: "no",
      requiresSubscription: "no",
      lockupAmountNote: null,
      minBalanceNote: "Minimum top-up $1 (USDC) to create spending credit.",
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
      sourceUrl:
        "https://docs.avici.money/getting-started/secured-credit-cards/fees-and-limits",
      lastVerified: "2026-06-23",
      confidence: 80,
      needsVerification: false,
    },
    {
      id: TIER_SIGNATURE_ID,
      tierKey: "signature",
      name: "Signature",
      level: "premium",
      networkTier: "Visa Signature",
      monthlyFee: 0, // billed annually, no monthly fee.
      issuanceFee: 30, // first-year card fee; $20/year thereafter (see fees.annual).
      requiresTokenLockup: "no",
      requiresSubscription: "no",
      lockupAmountNote: null,
      minBalanceNote: "Minimum top-up $1 (USDC) to create spending credit.",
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
      sourceUrl:
        "https://docs.avici.money/getting-started/secured-credit-cards/virtual-and-physical-cards",
      lastVerified: "2026-06-23",
      confidence: 75,
      needsVerification: false,
    },
  ],

  links: {
    official: "https://avici.money/",
    referral: null,
    fees: "https://docs.avici.money/getting-started/secured-credit-cards/fees-and-limits",
    eligibility:
      "https://docs.avici.money/getting-started/secured-credit-cards/regions-and-prohibitions-for-avici-card",
    rewards: null,
    terms: "https://docs.avici.money/getting-started/legal/terms-of-service-avici-card",
    needsVerification: false,
  },

  editorial: {
    sourceQuality: "official",
    lastFullReview: "2026-06-23",
    needsVerification: false,
    criticalFieldsComplete: true,
    featured: false,
    color: "blue",
    publicNotes: [
      "Self-custodial USDC-secured Visa credit card; purchases auto-deduct from your topped-up USDC balance.",
      "Two tiers: Platinum (low-cost) and Signature (Visa Signature perks). An Infinite tier is coming soon.",
      "Not available in all US states — check Avici's supported-states list.",
    ],
    internalNotes,
    additionalSources: [
      {
        id: EDITORIAL_SOURCE_ID,
        label: "Avici website",
        url: "https://avici.money/",
      },
      {
        label: "Avici Docs — Fees and Limits",
        url: "https://docs.avici.money/getting-started/secured-credit-cards/fees-and-limits",
      },
      {
        label: "Avici Docs — Regions and Prohibitions",
        url: "https://docs.avici.money/getting-started/secured-credit-cards/regions-and-prohibitions-for-avici-card",
      },
    ],
  },
};

export default avici;
