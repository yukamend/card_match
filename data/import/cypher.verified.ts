import type { Card } from "@/payload-types";

/**
 * VERIFIED-FILL draft for Cypher (cypherhq.io).
 * Official sources only. Apply with:
 *   payload run scripts/apply-verified-card.ts -- cypher [--dry-run]
 */

const internalNotes = [
  "VERIFIED-FILL 2026-06-28 (official cypherhq.io sources only). New card; no prior snapshot.",
  "Brand color (editorial.color enum -> 'mint'); Cypher brand accent is a teal/green ~#00E0A0 per cypherhq.io.",
  "Two real plans: Standard (free) and Premium ($199/yr). No token-lockup model; Premium is a paid subscription.",
  "FX fee: Standard 2%, Premium 1% (help.cypherhq.io currency-conversion article).",
  "Physical PVC card $50 on Standard; Black Metal card free with Premium.",
  "usPersonSupport: 'supported' — company is Fremont, CA based and publishes US Card Terms (cypherhq.io/legal-card-terms).",
  "Networks/assets: '500+ tokens' across '15+ networks'; supportedChains lists the named ones only; assets left empty (not enumerable from official source).",
].join("\n");

const card: Partial<Card> & {
  name: string;
  slug: string;
  lifecycleStatus: Card["lifecycleStatus"];
  positioning: Card["positioning"];
  _status: "draft";
} = {
  name: "Cypher",
  slug: "cypher",
  lifecycleStatus: "active",
  _status: "draft",

  positioning: {
    tagline: "Self-custodial crypto Visa card with $CYPR rewards",
    shortDescription:
      "Cypher is a non-custodial crypto wallet and Visa card. Spend 500+ tokens across 15+ networks without giving up custody, with auto-load and $CYPR token rewards on every purchase. Offered as a free Standard plan or a paid Premium plan.",
    bestFor: "Self-custody users who want to spend many tokens directly from their own wallet",
    warnings: [],
    needsVerification: false,
  },

  basics: {
    issuer: null,
    network: "Visa",
    cardType: "prepaid",
    custodyModel: "self_custody",
    fundingModel: "crypto_balance",
    needsVerification: false,
  },

  availability: {
    regions: ["US"],
    countries: [],
    excludedCountries: [],
    usPersonSupport: "supported",
    sourceUrl: "https://cypherhq.io/legal-card-terms/",
    lastVerified: "2026-06-28",
    confidence: 70,
    needsVerification: true,
  },

  topUp: {
    methods: ["stablecoins", "crypto_assets"],
    currencies: [],
    stablecoins: ["USDC"],
    chains: [
      "Ethereum",
      "Solana",
      "Cosmos",
      "Tron",
      "Optimism",
      "Base",
      "Arbitrum",
      "Avalanche",
      "BNB Chain",
      "Polygon",
    ],
    notes:
      "Fund the card from 500+ tokens across 15+ networks; auto-load triggers below a user-set threshold. Premium loads USDC with zero fees.",
    sourceUrl: "https://cypherhq.io/",
    lastVerified: "2026-06-28",
    confidence: 70,
    needsVerification: true,
  },

  compatibility: {
    supportedAssets: [],
    supportedChains: [
      "Ethereum",
      "Solana",
      "Cosmos",
      "Tron",
      "Optimism",
      "Base",
      "Arbitrum",
      "Avalanche",
      "BNB Chain",
      "Polygon",
    ],
    needsVerification: true,
  },

  fees: {
    monthly: "Free",
    issuance: "Virtual card free; physical PVC card $50",
    annual: "Premium plan $199/year (Standard plan free)",
    foreignExchange: "Standard 2%, Premium 1%",
    cryptoConversion: null,
    spending: null,
    atm: null,
    atmNote:
      "ATM withdrawals up to $2,000/day (3/day) and $10,000/month (30/month); limits may vary by region and ATM operator.",
    needsVerification: true,
  },

  features: {
    virtualCard: "yes",
    physicalCard: "yes",
    applePay: "unknown",
    googlePay: "unknown",
    atmWithdrawals: "yes",
    lockupRequired: "no",
    needsVerification: true,
  },

  cardRewards: {
    summary: "Earn $CYPR tokens on every purchase, deposited to your wallet and claimable every 15 days.",
    rate: null,
    token: "CYPR",
    cap: null,
    notes: [
      "Premium plan earns 2x rewards on every spend.",
      "Partner brands can offer up to 80% crypto rewards.",
    ],
    needsVerification: true,
  },

  tiers: [
    {
      tierKey: "standard",
      name: "Standard",
      level: "entry",
      networkTier: "Other",
      monthlyFee: 0,
      issuanceFee: 0,
      requiresTokenLockup: "no",
      requiresSubscription: "no",
      lockupAmountNote: null,
      minBalanceNote: "Minimum $10 load to activate a virtual card.",
      physicalCardMaterial: "plastic",
      metalCardAvailable: "no",
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: null,
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: null,
      cashbackCapNote: "Earns $CYPR token rewards on every purchase (rate not published).",
      rewards: [],
      cashbackPrograms: [],
      sourceUrl: "https://cypherhq.io/plans/",
      lastVerified: "2026-06-28",
      confidence: 70,
      needsVerification: true,
    },
    {
      tierKey: "premium",
      name: "Premium",
      level: "premium",
      networkTier: "Other",
      monthlyFee: null,
      issuanceFee: 0,
      requiresTokenLockup: "no",
      requiresSubscription: "yes",
      lockupAmountNote: "Premium subscription billed at $199/year (approx. $17/month).",
      minBalanceNote: null,
      physicalCardMaterial: "metal",
      metalCardAvailable: "yes",
      metalCardIncluded: "yes",
      metalCardExtraIssuanceFee: 0,
      metalCardRequirementNote: "Free 16-gram black metal card included with Premium.",
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: null,
      cashbackCapNote:
        "2x $CYPR rewards on every spend; free USDC loads; 1% FX; spending limits up to $1M/day.",
      rewards: [],
      cashbackPrograms: [],
      sourceUrl: "https://cypherhq.io/plans/",
      lastVerified: "2026-06-28",
      confidence: 70,
      needsVerification: true,
    },
  ],

  links: {
    official: "https://cypherhq.io/",
    referral: null,
    fees: "https://cypherhq.io/plans/",
    eligibility: null,
    rewards: null,
    terms: "https://cypherhq.io/legal-card-terms/",
    needsVerification: false,
  },

  editorial: {
    sourceQuality: "official",
    lastFullReview: "2026-06-28",
    needsVerification: true,
    criticalFieldsComplete: false,
    featured: false,
    color: "mint",
    publicNotes: [],
    internalNotes,
    additionalSources: [],
  },
};

export default card;
