import type { Card } from "@/payload-types";

/**
 * VERIFIED-FILL draft for "Based" (BasedApp Visa Card).
 * Official sources only. See card-verified-fill-playbook memory.
 *
 * Confirmed official domain: basedapp.io (docs: basedapp.gitbook.io,
 * help: help.basedapp.io). Note: basedapp.io banner states the app has
 * "shifted to based.one" — based.one not independently confirmed for card
 * details, so all sourcing below uses the still-live basedapp.* docs.
 */

const TIER_ID = "based-default"; // new card; stable id chosen by playbook

const internalNotes = [
  "VERIFIED-FILL 2026-06-27 (official sources only). NEW card, no prior draft.",
  "Confirmed official domain: basedapp.io (super app 'Based' for trading + spending crypto).",
  "Card distribution: Visa card obtained ONLY by staking/locking $BASED; no signup or annual fees; no direct purchase.",
  "Tiers (from basedapp.gitbook.io/docs/card/card-types):",
  "  - Based Orange: 0 $BASED lockup, virtual-only plastic, 2.5% FX markup, no cashback. Status: NOT YET AVAILABLE (TBA).",
  "  - HYPE: 10,000 $BASED lockup, virtual+physical plastic, 1.5% FX markup, 2% cashback (cap $20/mo), AI rebates up to $10/mo (Claude/ChatGPT), $50 shipping. Available now.",
  "  - Based Gold: 100,000 $BASED lockup, virtual+physical metal (mirror finish), 0% FX markup, 4% cashback (cap $100/mo), AI rebates up to $100/mo, entertainment rebates up to $20/mo (Netflix/Spotify/YouTube), 4 lounge visits/yr, free shipping. Available now.",
  "Default tier modeled here = Based Orange (entry). HYPE/Gold not modeled as separate tiers in this draft pending fuller verification.",
  "Cashback & rebates paid in $BASED at start of each month for prior cycle.",
  "Funding chains: Solana, Arbitrum, Polygon, Hyperliquid. Assets: USDT, USDC, XSGD + 'major tokens' across those networks.",
  "Apple Pay / Google Pay: supported (tap-to-pay on phones, watches, tablets).",
  "Acceptance: 150M+ Visa merchants across 160+ countries; unavailable in 90+ countries incl. United States, China, India, Iran, North Korea, Russia, Syria, Cuba, Afghanistan.",
  "US persons: BLOCKED (US is on the restricted list).",
  "Brand color real hex: enum 'orange' chosen for Based Orange brand accent (no exact hex published in docs).",
  "UNVERIFIED / needsVerification: issuer identity (BIN sponsor), custody model (docs do not state custodial vs self-custody), ATM withdrawal support, top-up methods beyond on-chain crypto, exact monthly fee (none stated => left null, prose unknown).",
  "Sources:",
  "  https://basedapp.io/",
  "  https://basedapp.gitbook.io/docs",
  "  https://basedapp.gitbook.io/docs/card/card-types",
  "  https://basedapp.gitbook.io/docs/based/staking",
].join("\n");

const card: Partial<Card> & {
  name: string;
  slug: string;
  lifecycleStatus: Card["lifecycleStatus"];
  positioning: Card["positioning"];
  _status: "draft";
} = {
  name: "Based",
  slug: "based",
  lifecycleStatus: "active",
  _status: "draft",

  positioning: {
    tagline: "Spend on-chain crypto with a Visa card, earn cashback in $BASED.",
    shortDescription:
      "Based is a crypto super app whose Visa card auto-converts your on-chain balance to fiat at the point of sale. Cards are unlocked by staking $BASED; cashback and rebates are paid in $BASED. Not available to US persons.",
    bestFor: "Non-US web3 users who hold $BASED and want to spend across Solana, Arbitrum, Polygon, or Hyperliquid balances.",
    warnings: [
      "Card access requires staking/locking $BASED; no direct purchase.",
      "Not available to US persons and 90+ other restricted countries.",
    ],
    needsVerification: true,
  },

  basics: {
    issuer: null, // BIN sponsor not published
    network: "Visa",
    cardType: "debit",
    custodyModel: "unknown", // docs do not state custodial vs self-custody
    fundingModel: "crypto_balance", // on-chain balance auto-converted at POS
    needsVerification: true,
  },

  availability: {
    regions: ["EU", "UK", "LATAM", "APAC", "MEA", "Africa"],
    countries: [],
    excludedCountries: [
      "United States",
      "China",
      "India",
      "Iran",
      "North Korea",
      "Russia",
      "Syria",
      "Cuba",
      "Afghanistan",
    ],
    usPersonSupport: "blocked",
    sourceUrl: "https://basedapp.gitbook.io/docs/card/card-types",
    lastVerified: "2026-06-27",
    confidence: 70,
    needsVerification: true,
  },

  topUp: {
    methods: ["crypto_assets", "stablecoins"],
    currencies: [],
    stablecoins: ["USDT", "USDC", "XSGD"],
    chains: ["Solana", "Arbitrum", "Polygon", "Hyperliquid"],
    notes:
      "Fund the card from Solana, Arbitrum, Polygon, or Hyperliquid. On-chain balance auto-converts to local fiat at point of sale.",
    sourceUrl: "https://basedapp.gitbook.io/docs/card/card-types",
    lastVerified: "2026-06-27",
    confidence: 75,
    needsVerification: true,
  },

  compatibility: {
    supportedAssets: ["USDT", "USDC", "XSGD"],
    supportedChains: ["Solana", "Arbitrum", "Polygon", "Hyperliquid"],
    needsVerification: true,
  },

  fees: {
    monthly: null, // no monthly fee stated; not confirmed as free
    issuance: null, // no signup fee; shipping varies by tier ($50 HYPE / free Gold)
    annual: "Free", // docs: "no annual fees"
    foreignExchange: "2.5% (Based Orange); 1.5% (HYPE); 0% (Based Gold)",
    cryptoConversion: null,
    spending: null,
    atm: null,
    atmNote: null,
    needsVerification: true,
  },

  features: {
    virtualCard: "yes",
    physicalCard: "yes", // HYPE and Based Gold tiers
    applePay: "yes",
    googlePay: "yes",
    atmWithdrawals: "unknown",
    lockupRequired: "yes", // card unlocked by staking $BASED
    needsVerification: true,
  },

  cardRewards: {
    summary:
      "Cashback paid in $BASED, varying by tier: none (Orange), 2% (HYPE, $20/mo cap), 4% (Based Gold, $100/mo cap). Plus AI/entertainment rebates on higher tiers.",
    rate: "0%–4% (tier dependent)",
    token: "$BASED",
    cap: "Up to $20/mo (HYPE); up to $100/mo (Based Gold)",
    notes: [
      "Cashback and rebates paid in $BASED at the start of each month for the prior cycle.",
      "HYPE: AI rebates up to $10/mo (Claude, ChatGPT).",
      "Based Gold: AI rebates up to $100/mo; entertainment rebates up to $20/mo (Netflix, Spotify, YouTube); 4 airport lounge visits/year.",
    ],
    needsVerification: true,
  },

  tiers: [
    {
      id: TIER_ID,
      tierKey: "default",
      name: "Based Orange",
      level: "entry",
      networkTier: "Other",
      monthlyFee: null,
      issuanceFee: null,
      requiresTokenLockup: "no", // Orange requires no $BASED lockup
      requiresSubscription: "no",
      lockupAmountNote: "Based Orange requires no $BASED lockup. HYPE: 10,000 $BASED. Based Gold: 100,000 $BASED.",
      minBalanceNote: null,
      physicalCardMaterial: "virtual_only", // Orange is virtual-only
      metalCardAvailable: "yes", // via Based Gold tier
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: "Metal (mirror-finish) card available on the Based Gold tier (100,000 $BASED lockup).",
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: 0, // Based Orange has no cashback
      cashbackCapNote: "Based Orange: no cashback. HYPE: 2% up to $20/mo. Based Gold: 4% up to $100/mo.",
      rewards: [],
      cashbackPrograms: [],
      sourceUrl: "https://basedapp.gitbook.io/docs/card/card-types",
      lastVerified: "2026-06-27",
      confidence: 70,
      needsVerification: true,
    },
  ],

  links: {
    official: "https://basedapp.io/",
    referral: null,
    fees: "https://basedapp.gitbook.io/docs/card/card-types",
    eligibility: "https://basedapp.gitbook.io/docs/card/card-types",
    rewards: "https://basedapp.gitbook.io/docs/card/card-types",
    terms: null,
    needsVerification: true,
  },

  editorial: {
    sourceQuality: "official",
    lastFullReview: null,
    needsVerification: true,
    criticalFieldsComplete: false,
    featured: false,
    color: "orange",
    publicNotes: [],
    internalNotes,
    additionalSources: [
      { label: "BasedApp Docs — Card Types", url: "https://basedapp.gitbook.io/docs/card/card-types" },
      { label: "BasedApp Docs — Staking $BASED", url: "https://basedapp.gitbook.io/docs/based/staking" },
      { label: "BasedApp official site", url: "https://basedapp.io/" },
    ],
  },
};

export default card;
