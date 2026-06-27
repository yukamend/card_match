import type { Card } from "@/payload-types";

/**
 * Verified-fill draft for the Ready Card (ready.co — formerly Argent, rebranded
 * late 2025). Apply with:
 *   payload run scripts/apply-verified-card.ts -- ready-card [--dry-run]
 *
 * OFFICIAL sources only (ready.co + help.ready.co). See internalNotes for the
 * source/evidence log. This fixture represents the flagship Ready Metal tier as
 * the default tier; the free Ready Lite tier is summarized in notes.
 */

const TIER_ID = "ready-card-default";

const internalNotes = [
  "VERIFIED-FILL 2026-06-27 (official sources only: ready.co + help.ready.co).",
  "Brand: Ready (formerly Argent; rebranded late 2025). Official domain CONFIRMED: ready.co.",
  "Brand color: Ready uses a deep purple/violet brand palette -> editorial.color enum 'purple'.",
  "",
  "Tiers (two): Ready Lite (free) and Ready Metal (120 USDC first year). Default tier modeled = Metal.",
  "- Metal: 3% cashback paid monthly in STRK (Starknet token); marketed up to $1,800/yr in STRK. 0% FX. Free ATM up to $800/mo.",
  "- Lite: free (physical card shipping $6.99 one-time). 0.5% cashback. 1% FX. ATM 2% fee on withdrawals.",
  "  NOTE: card landing page describes rewards generically as 'Ready Points'; the Metal launch blog states 3% paid in STRK.",
  "  Recorded reward token as STRK per the Metal launch post; 'Ready Points'/Rewards is the in-app program name. needsVerification kept where ambiguous.",
  "",
  "Funding/assets: Ready Card supports ONLY USDC for loading and spending. Self-custodial — funds stay in user's wallet until payment.",
  "Network/chain: Starknet smart-contract wallet (USDC on Starknet).",
  "Card network: Mastercard. Issuer/card partner: Kulipa (regulated, UK-based; handles ID verification).",
  "Digital wallets: Google Pay supported; Apple Pay integration in development (not live) -> applePay recorded 'no' (in development).",
  "",
  "ATM limits (overall): daily $500, 30-day rolling $2,500, annual $30,000. Metal free ATM up to $800/mo; Lite 2% fee.",
  "Top-up: bank deposit (auto->USDC, 150+ countries / 6 currencies), direct crypto buy (Ramp, Banxa), bridge from exchanges/wallets, Starknet wallet transfer, Ready gifts.",
  "",
  "Availability: card ordered in UK and EEA; usable globally wherever Mastercard accepted. 'Expanding to other countries soon.'",
  "  Mapped UK->UK, EEA->EU. US availability not stated by official sources -> usPersonSupport 'unknown', needsVerification.",
  "",
  "SOURCES:",
  "- https://www.ready.co/card",
  "- https://www.ready.co/blog/card-faqs",
  "- https://www.ready.co/blog/introducing-metal-card",
  "- https://www.ready.co/blog/introducing-lite-card",
].join("\n");

const card: Partial<Card> & {
  name: string;
  slug: string;
  lifecycleStatus: Card["lifecycleStatus"];
  positioning: Card["positioning"];
  _status: "draft";
} = {
  name: "Ready",
  slug: "ready-card",
  lifecycleStatus: "active",
  _status: "draft",

  positioning: {
    tagline: "Self-custody Mastercard for spending USDC on Starknet",
    shortDescription:
      "Ready (formerly Argent) is a self-custodial crypto debit card on Starknet. Funds stay in your own wallet until a payment, when USDC is converted to fiat. Two tiers: free Ready Lite and Ready Metal (120 USDC/yr) with 3% STRK cashback and 0% FX.",
    bestFor: "Self-custody users who want to spend USDC held on Starknet",
    warnings: [
      "Only USDC is supported for loading and spending.",
      "Apple Pay is not yet live (in development); Google Pay is supported.",
    ],
    needsVerification: false,
  },

  basics: {
    issuer: "Kulipa",
    network: "Mastercard",
    cardType: "debit",
    custodyModel: "self_custody",
    fundingModel: "stablecoin",
    needsVerification: false,
  },

  availability: {
    regions: ["UK", "EU"],
    countries: [],
    excludedCountries: [],
    usPersonSupport: "unknown",
    sourceUrl: "https://www.ready.co/blog/card-faqs",
    lastVerified: "2026-06-27",
    confidence: 60,
    needsVerification: true,
  },

  topUp: {
    methods: ["bank_transfer", "stablecoins", "crypto_assets"],
    currencies: ["USDC"],
    stablecoins: ["USDC"],
    chains: ["Starknet"],
    notes:
      "Bank deposits (auto-converted to USDC, 150+ countries / 6 currencies), direct crypto purchase (Ramp, Banxa), bridge from exchanges/wallets, Starknet wallet transfers, and Ready gifts from existing users.",
    sourceUrl: "https://www.ready.co/blog/card-faqs",
    lastVerified: "2026-06-27",
    confidence: 70,
    needsVerification: false,
  },

  compatibility: {
    supportedAssets: ["USDC"],
    supportedChains: ["Starknet"],
    needsVerification: false,
  },

  fees: {
    monthly: "Free",
    issuance:
      "Free (Lite); Metal 120 USDC for the first year. Lite physical card shipping $6.99 one-time.",
    annual: "Metal: 120 USDC first year. Lite: Free.",
    foreignExchange: "Metal: 0%. Lite: 1%.",
    cryptoConversion: "Free",
    spending: null,
    atm: "Metal: free up to $800/month. Lite: 2% per withdrawal.",
    atmNote: "Overall ATM limits: $500/day, $2,500 per 30 days, $30,000/year.",
    needsVerification: false,
  },

  features: {
    virtualCard: "yes",
    physicalCard: "yes",
    applePay: "no",
    googlePay: "yes",
    atmWithdrawals: "yes",
    lockupRequired: "no",
    needsVerification: false,
  },

  cardRewards: {
    summary:
      "Ready Metal earns up to 3% cashback paid monthly in STRK (Starknet token); Ready Lite earns 0.5%. Rewards run through the in-app Ready Rewards/Points program.",
    rate: "3% (Metal); 0.5% (Lite)",
    token: "STRK",
    cap: "Metal marketed up to $1,800/year in STRK rewards",
    notes: [
      "Card landing page describes rewards generically as Ready Points; the Metal launch post states 3% paid in STRK.",
      "Points can refund card purchases and (coming soon) discount subscriptions such as Claude, Netflix, and Spotify.",
    ],
    needsVerification: true,
  },

  tiers: [
    {
      id: TIER_ID,
      tierKey: "default",
      name: "Ready Metal",
      level: "premium",
      networkTier: "Mastercard Standard",
      monthlyFee: 0,
      issuanceFee: null,
      requiresTokenLockup: "no",
      requiresSubscription: "no",
      lockupAmountNote: null,
      minBalanceNote: null,
      physicalCardMaterial: "metal",
      metalCardAvailable: "yes",
      metalCardIncluded: "yes",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: "Ready Metal costs 120 USDC for the first year.",
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: 3,
      cashbackCapNote: "Marketed up to $1,800/year in STRK rewards.",
      rewards: [
        {
          category: "general_cashback",
          cashbackPercent: 3,
          capNote: "Up to ~$1,800/year in STRK (marketing figure).",
          conditionsNote: "Paid monthly in STRK on the Ready Metal tier.",
          needsVerification: true,
        },
      ],
      cashbackPrograms: [],
      sourceUrl: "https://www.ready.co/blog/introducing-metal-card",
      lastVerified: "2026-06-27",
      confidence: 70,
      needsVerification: true,
    },
  ],

  links: {
    official: "https://www.ready.co/card",
    referral: null,
    fees: "https://www.ready.co/blog/card-faqs",
    eligibility: null,
    rewards: "https://www.ready.co/blog/introducing-metal-card",
    terms: null,
    needsVerification: false,
  },

  editorial: {
    sourceQuality: "official",
    lastFullReview: "2026-06-27",
    needsVerification: false,
    criticalFieldsComplete: true,
    featured: false,
    color: "purple",
    publicNotes: [],
    internalNotes,
    additionalSources: [
      { label: "Ready Card", url: "https://www.ready.co/card" },
      { label: "Ready Card FAQs", url: "https://www.ready.co/blog/card-faqs" },
      { label: "Introducing Ready Metal Card", url: "https://www.ready.co/blog/introducing-metal-card" },
      { label: "Introducing Ready Lite Card", url: "https://www.ready.co/blog/introducing-lite-card" },
    ],
  },
};

export default card;
