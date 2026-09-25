import type { Card } from "@/payload-types";

/**
 * KAST verified-fill draft (official sources only).
 * Tiers modeled per real subscription tier on https://www.kast.xyz/crypto-cards:
 *   Standard (free), Premium ($1,000/yr), Private ($10,000/yr).
 * Each tier has multiple cosmetic card variants (K/Solana/Bitcoin/Pengu, etc.)
 * — those are not separate pricing/reward tiers, so they are NOT modeled as
 * distinct `tiers[]` entries. KAST tiers are fee/subscription-gated, not
 * token-lockup gated -> requiresSubscription set, lockup fields null.
 */

const STANDARD_TIER_ID = "kast-standard";
const PREMIUM_TIER_ID = "kast-premium";
const PRIVATE_TIER_ID = "kast-private";

const internalNotes = [
  "VERIFIED-FILL 2026-06-28 (official kast.xyz sources only). New card, no prior DB record.",
  "Tier lineup + fees + cashback from https://www.kast.xyz/crypto-cards.",
  "Fees (ATM $3+2%, FX 0.5%-1.75%, 2% FX on non-USD) from KAST concierge help center (concierge.kast.xyz fees article; surfaced via search, page itself 403s WebFetch).",
  "Stablecoins/networks from concierge.kast.xyz 'Which Stablecoins / What Tokens and Blockchains' articles.",
  "editorial.color: chosen 'navy' as closest enum; KAST brand is black. No real hex confirmed from official source.",
  "Standard tier confirmed $0 annual fee + free physical card (~$40 shipping) per kast.xyz/blog 'All Standard Physical KAST Cards Are Now Free'. A third-party '$20 waived' figure was outdated and rejected.",
  "US-person support: KAST advertises 170+ countries and 'US or EU account from anywhere' but does NOT publish a country list or explicitly confirm card eligibility for US persons -> usPersonSupport 'unknown'.",
  "ELIGIBILITY-AUDIT 2026-09-25: usPersonSupport 'unknown' -> 'supported'. KAST publishes a separate 'KAST Cardholder Agreement (US)' (https://www.kast.xyz/legal/ra-card-terms-us, issuer Third National, last updated 2025-03-20) for US-resident cardholders — permanently residing outside the US is a listed default condition — alongside the Non-US agreement (https://www.kast.xyz/legal/ra-card-terms-non-us) that requires attesting non-US citizenship. Availability stays needsVerification (no public country list).",
  "regions: 'global / 170+ countries' with no public list -> all canonical regions asserted broadly; needsVerification true on availability.",
].join("\n");

const card: Partial<Card> & {
  name: string;
  slug: string;
  lifecycleStatus: Card["lifecycleStatus"];
  positioning: Card["positioning"];
  _status: "draft";
} = {
  name: "KAST",
  slug: "kast",
  lifecycleStatus: "active",
  _status: "draft",

  positioning: {
    tagline: "Global stablecoin spending on Visa",
    shortDescription:
      "KAST is a stablecoin money app and Visa card. Deposit USDC/USDT (and select stablecoins) across multiple chains and spend at Visa merchants in 170+ countries, with tiered cashback and KAST Points.",
    bestFor: "Stablecoin holders who want to spend USDC/USDT worldwide on Visa",
    warnings: [
      "ATM withdrawals cost $3 + 2% per withdrawal; non-USD spend adds a 0.5%-1.75% FX fee plus a 2% FX fee.",
      "Premium and Private tiers carry steep annual subscription fees ($1,000 and $10,000).",
      "No public list of supported countries; US-person card eligibility not confirmed by official sources.",
    ],
    needsVerification: true,
  },

  basics: {
    issuer: "KAST",
    network: "Visa",
    cardType: "prepaid",
    custodyModel: "provider_custody",
    fundingModel: "stablecoin",
    needsVerification: true,
  },

  availability: {
    regions: ["US", "EU", "UK", "LATAM", "APAC", "MEA", "Africa"],
    countries: [],
    excludedCountries: [],
    usPersonSupport: "supported",
    sourceUrl: "https://concierge.kast.xyz/hc/en-us/articles/13939999566095-Is-the-KAST-Card-Available-in-My-Country",
    lastVerified: "2026-06-28",
    confidence: 40,
    needsVerification: true,
  },

  topUp: {
    methods: ["stablecoins", "crypto_assets"],
    currencies: [],
    stablecoins: ["USDC", "USDT", "PYUSD", "USDe", "RLUSD"],
    chains: ["Ethereum", "Solana", "Tron", "Polygon", "BSC", "Arbitrum", "Avalanche", "TON"],
    notes: "Deposit supported stablecoins from any supported network; converted to USD balance at 1:1.",
    sourceUrl: "https://concierge.kast.xyz/hc/en-us/articles/11784729022863-Which-Stablecoins-Are-Supported-on-the-KAST-App",
    lastVerified: "2026-06-28",
    confidence: 60,
    needsVerification: true,
  },

  compatibility: {
    supportedAssets: ["USDC", "USDT", "PYUSD", "USDe", "RLUSD"],
    supportedChains: ["Ethereum", "Solana", "Tron", "Polygon", "BSC", "Arbitrum", "Avalanche", "TON"],
    needsVerification: true,
  },

  fees: {
    monthly: "Free",
    issuance: "Standard physical card free (≈$40 shipping)",
    annual: "Free (Standard); $1,000/yr (Premium); $10,000/yr (Private)",
    foreignExchange: "0.5%-1.75% FX fee, plus a 2% fee on non-USD spend",
    cryptoConversion: "0% spread on stablecoin deposits (1:1 to USD)",
    spending: null,
    atm: "$3 + 2% per withdrawal",
    atmNote: "Foreign ATM withdrawals also incur the 0.5%-1.75% FX fee.",
    needsVerification: true,
  },

  features: {
    virtualCard: "yes",
    physicalCard: "yes",
    applePay: "yes",
    googlePay: "unknown",
    atmWithdrawals: "yes",
    lockupRequired: "no",
    needsVerification: true,
  },

  cardRewards: {
    summary: "Tiered cashback in USD plus KAST Points on higher tiers.",
    rate: "1.5% (Standard), 2% (Premium), 3% (Private)",
    token: "USD",
    cap: null,
    notes: [
      "Premium adds 1% KAST Points; Private adds 2% KAST Points.",
    ],
    needsVerification: true,
  },

  tiers: [
    {
      id: STANDARD_TIER_ID,
      tierKey: "standard",
      name: "Standard",
      level: "entry",
      networkTier: "Visa Platinum",
      monthlyFee: 0,
      issuanceFee: 0,
      requiresTokenLockup: "no",
      requiresSubscription: "no",
      lockupAmount: null,
      lockupCurrency: null,
      lockupAmountNote: null,
      minBalanceNote: null,
      physicalCardMaterial: "plastic",
      metalCardAvailable: "no",
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: null,
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: 1.5,
      cashbackCapNote: null,
      rewards: [],
      cashbackPrograms: [
        {
          programKey: "standard-base",
          name: "Standard cashback",
          category: "general",
          rewardAsset: "fiat",
          rewardAssetSymbol: "USD",
          isDefault: true,
          merchantCategoryNote: null,
          eligibleSpendNote: null,
          exclusionNote: null,
          bands: [
            {
              bandKey: "base",
              label: "All eligible spend",
              cashbackPercent: 1.5,
              appliesFromSpend: null,
              appliesToSpend: null,
              spendCurrency: "USD",
              period: "transaction",
              capAmount: null,
              capCurrency: null,
              capPeriod: null,
              conditionsNote: null,
              needsVerification: true,
            },
          ],
          capNote: null,
          conditionsNote: "Includes 2 free cards; no KAST Points on this tier.",
          sourceUrl: "https://www.kast.xyz/crypto-cards",
          lastVerified: "2026-06-28",
          confidence: "medium",
          needsVerification: true,
        },
      ],
      sourceUrl: "https://www.kast.xyz/crypto-cards",
      lastVerified: "2026-06-28",
      confidence: 60,
      needsVerification: true,
    },
    {
      id: PREMIUM_TIER_ID,
      tierKey: "premium",
      name: "Premium",
      level: "premium",
      networkTier: "Visa Infinite",
      monthlyFee: null,
      issuanceFee: null,
      requiresTokenLockup: "no",
      requiresSubscription: "yes",
      lockupAmount: null,
      lockupCurrency: null,
      lockupAmountNote: null,
      minBalanceNote: "$1,000/year subscription fee.",
      physicalCardMaterial: "metal",
      metalCardAvailable: "yes",
      metalCardIncluded: "yes",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: "1 free premium card plus standard card allowance.",
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: 2,
      cashbackCapNote: null,
      rewards: [],
      cashbackPrograms: [
        {
          programKey: "premium-base",
          name: "Premium cashback",
          category: "general",
          rewardAsset: "fiat",
          rewardAssetSymbol: "USD",
          isDefault: true,
          merchantCategoryNote: null,
          eligibleSpendNote: null,
          exclusionNote: null,
          bands: [
            {
              bandKey: "base",
              label: "All eligible spend",
              cashbackPercent: 2,
              appliesFromSpend: null,
              appliesToSpend: null,
              spendCurrency: "USD",
              period: "transaction",
              capAmount: null,
              capCurrency: null,
              capPeriod: null,
              conditionsNote: null,
              needsVerification: true,
            },
          ],
          capNote: null,
          conditionsNote: "Plus 1% KAST Points on spend.",
          sourceUrl: "https://www.kast.xyz/crypto-cards",
          lastVerified: "2026-06-28",
          confidence: "medium",
          needsVerification: true,
        },
      ],
      sourceUrl: "https://www.kast.xyz/crypto-cards",
      lastVerified: "2026-06-28",
      confidence: 55,
      needsVerification: true,
    },
    {
      id: PRIVATE_TIER_ID,
      tierKey: "private",
      name: "Private",
      level: "elite",
      networkTier: "Visa Infinite",
      monthlyFee: null,
      issuanceFee: null,
      requiresTokenLockup: "no",
      requiresSubscription: "yes",
      lockupAmount: null,
      lockupCurrency: null,
      lockupAmountNote: null,
      minBalanceNote: "$10,000/year subscription fee.",
      physicalCardMaterial: "metal",
      metalCardAvailable: "yes",
      metalCardIncluded: "yes",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: "1 gold-plated card plus 2 cards from other tiers; VIP concierge access. Solid-gold variant is invite-only.",
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: 3,
      cashbackCapNote: null,
      rewards: [],
      cashbackPrograms: [
        {
          programKey: "private-base",
          name: "Private cashback",
          category: "general",
          rewardAsset: "fiat",
          rewardAssetSymbol: "USD",
          isDefault: true,
          merchantCategoryNote: null,
          eligibleSpendNote: null,
          exclusionNote: null,
          bands: [
            {
              bandKey: "base",
              label: "All eligible spend",
              cashbackPercent: 3,
              appliesFromSpend: null,
              appliesToSpend: null,
              spendCurrency: "USD",
              period: "transaction",
              capAmount: null,
              capCurrency: null,
              capPeriod: null,
              conditionsNote: null,
              needsVerification: true,
            },
          ],
          capNote: null,
          conditionsNote: "Plus 2% KAST Points on spend.",
          sourceUrl: "https://www.kast.xyz/crypto-cards",
          lastVerified: "2026-06-28",
          confidence: "medium",
          needsVerification: true,
        },
      ],
      sourceUrl: "https://www.kast.xyz/crypto-cards",
      lastVerified: "2026-06-28",
      confidence: 55,
      needsVerification: true,
    },
  ],

  links: {
    official: "https://www.kast.xyz/",
    referral: null,
    fees: "https://concierge.kast.xyz/hc/en-us/articles/9850062738703-What-Are-the-Fees-and-Conditions-for-KAST-Cards-and-Accounts",
    eligibility: "https://concierge.kast.xyz/hc/en-us/articles/13939999566095-Is-the-KAST-Card-Available-in-My-Country",
    rewards: "https://www.kast.xyz/crypto-cards",
    terms: "https://www.kast.xyz/legal/terms-and-conditions-of-service",
    needsVerification: true,
  },

  editorial: {
    sourceQuality: "official",
    lastFullReview: "2026-06-28",
    needsVerification: true,
    criticalFieldsComplete: false,
    featured: false,
    color: "#111111",
    publicNotes: [],
    internalNotes,
    additionalSources: [],
  },
};

export default card;
