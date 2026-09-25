import type { Card } from "@/payload-types";

/**
 * Verified-fill draft for the Hyperbeat (Hyperbeat Pay) card.
 *
 * NEW CARD — no preexisting Payload record existed for this slug, so the apply
 * runner creates the base draft row from this fixture (see
 * scripts/apply-verified-card.ts create-on-missing path).
 *
 * Official sources: hyperbeat.org, docs.hyperbeat.org/liquid-banking,
 * hyperbeat.org/terms, app.hyperbeat.org/pay. Fee specifics (FX 1%, ATM
 * $1+0.65%, no monthly/annual/swipe, $100k default limit) and the promotional
 * "up to 5%" cashback are only corroborated by launch coverage (WeEx/KuCoin),
 * NOT yet confirmed from an official fee schedule — kept needsVerification.
 */

const TIER_ID = "hyperbeat-default";

const internalNotes = [
  "VERIFIED-FILL 2026-06-25 — NEW CARD (no preexisting record; created from this fixture).",
  "Official: hyperbeat.org, docs.hyperbeat.org/liquid-banking, hyperbeat.org/terms, app.hyperbeat.org/pay.",
  "Issuer: Third National; card infrastructure by Rain (a Visa Principal Member); Visa Signature tier with lounge access.",
  "Funding model: self-custodial smart wallet; on swipe the system borrows a stablecoin (e.g. via Morpho Blue) against on-chain collateral so deposited assets keep earning yield (Credit mode); a Cash mode also exists with a withdrawal cooldown.",
  "Fees (FX 1% at Visa rate, ATM $1+0.65%, no monthly/annual/swipe fee, $100k default monthly spend limit) come from secondary launch coverage (WeEx, KuCoin) — NOT yet confirmed from an official fee schedule. Marked needsVerification.",
  "Cashback: 'up to 5%' cited in launch coverage as a promotional-window perk only; no standing base rate confirmed, so cardRewards.rate left null.",
  "Collateral assets per docs: HYPE, wstHYPE, UBTC, UETH, sUSDe, mETH, hbUSDT, Pendle PT-hbUSDT, RLP; marketing also lists BTC, ETH, SOL, stocks and gold. Chain is Hyperliquid / HyperEVM — not in canonical CHAIN_OPTIONS, so mapped to 'Other'.",
  "Regions left empty: '100+ countries / spend anywhere Visa is accepted' describes acceptance, not eligibility, and has no clean map to the canonical vocab. usPersonSupport left 'unknown'.",
  "ELIGIBILITY-AUDIT 2026-09-25: usPersonSupport 'unknown' -> 'supported'. Official Terms of Use (https://hyperbeat.org/terms, last updated 2026-03-01): residents or citizens of the United States may use the Pay Service subject to the Hyperbeat Pay Cardholder Agreement (U.S.) eligibility requirements. Restricted jurisdictions are Ontario (Canada) and sanctioned countries, not the US. Regions/other availability fields untouched.",
].join("\n");

const card: Partial<Card> & {
  name: string;
  slug: string;
  lifecycleStatus: Card["lifecycleStatus"];
  positioning: Card["positioning"];
  _status: "draft";
} = {
  name: "Hyperbeat",
  slug: "hyperbeat",
  lifecycleStatus: "active",
  _status: "draft",

  positioning: {
    tagline: "Spend crypto collateral on Hyperliquid without selling",
    shortDescription:
      "Self-custodial Visa card from Hyperbeat's liquid bank on Hyperliquid: deposit BTC, ETH, HYPE, stocks or gold as collateral and spend against a stablecoin loan while your assets keep earning yield.",
    bestFor: "Hyperliquid users who want to spend against on-chain collateral without selling",
    warnings: [
      "Newly launched (2026); fees, rewards, and country/US eligibility are not yet confirmed from official fee/terms schedules.",
    ],
    needsVerification: true,
  },

  basics: {
    issuer: "Third National (infrastructure by Rain)",
    network: "Visa",
    cardType: "credit",
    custodyModel: "self_custody",
    fundingModel: "credit_line",
    needsVerification: true,
  },

  availability: {
    regions: [],
    countries: [],
    excludedCountries: [],
    usPersonSupport: "supported",
    sourceUrl: "https://docs.hyperbeat.org/liquid-banking",
    lastVerified: "2026-06-25",
    confidence: 40,
    needsVerification: true,
  },

  topUp: {
    methods: ["crypto_assets", "stablecoins", "bank_transfer"],
    currencies: [],
    stablecoins: ["USDT", "USDC", "USDhl"],
    chains: ["HyperEVM", "Ethereum", "Bitcoin", "Solana"],
    notes:
      "Deposit native BTC, ETH or SOL, or stablecoins, into the Hyperbeat liquid-bank smart wallet; a fiat on/off-ramp is also offered.",
    sourceUrl: "https://docs.hyperbeat.org/liquid-banking",
    lastVerified: "2026-06-25",
    confidence: 40,
    needsVerification: true,
  },

  compatibility: {
    supportedAssets: ["BTC", "ETH", "SOL", "USDT", "USDC", "Other"],
    supportedChains: ["Ethereum", "Solana", "Other"],
    needsVerification: true,
  },

  fees: {
    monthly: "Free",
    issuance: null,
    annual: "Free",
    foreignExchange: "1% (Visa exchange rate)",
    cryptoConversion: null,
    spending: "No swipe / transaction fee",
    atm: "$1 + 0.65%",
    atmNote: "ATM cash withdrawals via Cash mode.",
    needsVerification: true,
  },

  features: {
    virtualCard: "yes",
    physicalCard: "yes",
    applePay: "unknown",
    googlePay: "unknown",
    atmWithdrawals: "yes",
    lockupRequired: "unknown",
    needsVerification: true,
  },

  cardRewards: {
    summary:
      "Promotional cashback (reported up to 5%) for cardholders during launch promotional windows; no confirmed standing base rate.",
    rate: null,
    token: null,
    cap: null,
    notes: [
      "Up to 5% cashback cited in launch coverage during promotional windows — not confirmed as a standing rate from an official rewards schedule.",
    ],
    needsVerification: true,
  },

  tiers: [
    {
      id: TIER_ID,
      tierKey: "default",
      name: "Hyperbeat Pay",
      level: "premium",
      networkTier: "Visa Signature",
      monthlyFee: 0,
      issuanceFee: null,
      requiresTokenLockup: "no",
      requiresSubscription: "no",
      lockupAmountNote: null,
      minBalanceNote:
        "Spending is collateral-backed: requires deposited crypto, stocks or gold as collateral. Default monthly spending limit $100,000.",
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
      sourceUrl: "https://docs.hyperbeat.org/liquid-banking",
      lastVerified: "2026-06-25",
      confidence: 40,
      needsVerification: true,
    },
  ],

  links: {
    official: "https://hyperbeat.org/",
    referral: null,
    fees: null,
    eligibility: null,
    rewards: null,
    terms: "https://hyperbeat.org/terms",
    needsVerification: true,
  },

  editorial: {
    sourceQuality: "weak",
    lastFullReview: "2026-06-25",
    needsVerification: true,
    criticalFieldsComplete: false,
    featured: false,
    color: "purple",
    publicNotes: [
      "Newly launched (2026). Spending works by borrowing a stablecoin against on-chain collateral (e.g. via Morpho) so deposited assets keep earning yield while you spend.",
      "Reported global acceptance across 100+ countries; specific eligibility and US support are not yet verified from official terms.",
    ],
    internalNotes,
    additionalSources: [
      { label: "Hyperbeat docs — Liquid Banking", url: "https://docs.hyperbeat.org/liquid-banking" },
      { label: "Hyperbeat Terms of Use", url: "https://hyperbeat.org/terms" },
      { label: "Hyperbeat Pay app", url: "https://app.hyperbeat.org/pay" },
    ],
  },
};

export default card;
