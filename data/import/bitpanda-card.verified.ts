import type { Card } from "@/payload-types";

/**
 * Verified-fill draft for the Bitpanda Card.
 * Apply with: payload run scripts/apply-verified-card.ts -- bitpanda-card [--dry-run]
 *
 * Sources (official only):
 *  - https://www.bitpanda.com/en/card
 *  - https://support.bitpanda.com/hc/en-us/articles/360018933120 (What is the Bitpanda Card)
 *  - https://support.bitpanda.com/hc/en-us/articles/21972840947740 (Bitpanda card FAQs)
 *  - https://support.bitpanda.com/hc/en-us/articles/4413398057490 (Cashback applicability)
 */

const TIER_ID = "6a36d656cabef948aab36de0"; // existing "standard" tier — reuse
const SOURCE_ID = "6a36d656cabef948aab36de1"; // existing "Bitpanda Card website" source — reuse

const internalNotes = [
  "VERIFIED-FILL 2026-06-23 (official Bitpanda sources only). Override/fill audit:",
  "- availability.usPersonSupport: was 'unknown' -> 'blocked'; card is for euro-area residents only, US not supported.",
  "- fees.monthly: was empty -> 'Free' / tier.monthlyFee 0 (confirmed no monthly or issuance cost).",
  "- card_rewards_rate: was empty -> '1%' flat cashback (granted to all users).",
  "- compatibility.supportedAssets: existing EUR/BTC/ETH/BEST broadened to 'all cryptocurrencies listed on Bitpanda (600+)' + 'all precious metals listed on Bitpanda' + EUR. Bitpanda Crypto Indices are NOT spendable.",
  "- editorial.sourceQuality: -> 'official'.",
  "Card mechanics: each card payment triggers an asset-to-fiat trade in the Bitpanda account, subject to Bitpanda's standard trading fee/spread; Bitpanda charges 0% FX but Visa's standard exchange rate/mark-up applies to non-EUR transactions.",
  "Cashback excludes payments funded with fiat (EUR), precious metals, and stablecoins, plus some merchants. Paid in the cryptocurrency used for the purchase, credited after each successful transaction.",
  "ATM: 2% of withdrawal, min EUR 2; daily ATM limit EUR 500 (non-increasable); local ATM operators may add their own fee. Replacement card EUR 9.90.",
  "Virtual cards: up to 3 active at once; physical card ships in 3-7 working days. No metal card option. No token lockup/staking requirement. All features are app-only.",
].join("\n");

const card: Partial<Card> & {
  name: string;
  slug: string;
  lifecycleStatus: Card["lifecycleStatus"];
  positioning: Card["positioning"];
  _status: "draft";
} = {
  name: "Bitpanda Card",
  slug: "bitpanda-card",
  lifecycleStatus: "active",
  _status: "draft",

  positioning: {
    tagline: "Spend any Bitpanda asset like cash, with 1% crypto cashback",
    shortDescription:
      "A Visa debit card that spends directly from your Bitpanda crypto, precious-metal and EUR wallets, with a flat 1% cashback paid in crypto. Available to euro-area residents only.",
    bestFor: "Euro-area users who want to spend their Bitpanda holdings with no card or monthly fees",
    warnings: [
      "Available to residents of euro-area countries only — not available to US persons.",
      "Each card payment triggers an asset-to-fiat trade subject to Bitpanda's standard trading fee/spread.",
    ],
    needsVerification: false,
  },

  basics: {
    issuer: "Bitpanda",
    network: "Visa",
    cardType: "debit",
    custodyModel: "provider_custody",
    fundingModel: "crypto_balance",
    needsVerification: false,
  },

  availability: {
    regions: ["EU"],
    countries: [
      "Austria",
      "Belgium",
      "Croatia",
      "Cyprus",
      "Estonia",
      "Finland",
      "France",
      "Germany",
      "Greece",
      "Ireland",
      "Italy",
      "Latvia",
      "Lithuania",
      "Luxembourg",
      "Malta",
      "Netherlands",
      "Portugal",
      "Slovakia",
      "Slovenia",
      "Spain",
    ],
    excludedCountries: [],
    usPersonSupport: "blocked",
    sourceUrl: "https://support.bitpanda.com/hc/en-us/articles/21972840947740",
    lastVerified: "2026-06-23",
    confidence: 95,
    needsVerification: false,
  },

  topUp: {
    methods: ["bank_transfer", "crypto_assets", "fiat_balance"],
    currencies: ["EUR"],
    stablecoins: [],
    chains: [],
    notes:
      "The card spends directly from your Bitpanda wallets; you fund the underlying Bitpanda account via bank transfer, crypto deposits or your EUR balance. Select a Main (and optional Fallback) payment asset.",
    sourceUrl: "https://support.bitpanda.com/hc/en-us/articles/360018933120",
    lastVerified: "2026-06-23",
    confidence: 95,
    needsVerification: false,
  },

  compatibility: {
    supportedAssets: [
      "EUR",
      "All cryptocurrencies listed on Bitpanda (600+)",
      "All precious metals listed on Bitpanda",
    ],
    supportedChains: ["Bitpanda account (custodial)"],
    needsVerification: false,
  },

  fees: {
    monthly: "Free",
    issuance: "Free",
    annual: "Free",
    foreignExchange:
      "0% Bitpanda FX fee; Visa's standard exchange rate/mark-up applies to non-EUR transactions",
    cryptoConversion:
      "Each card payment triggers an asset-to-fiat trade in your Bitpanda account, subject to Bitpanda's standard trading fee/spread",
    spending: "Free for EUR payments; crypto/metal payments incur the standard Bitpanda trade fee",
    atm: "2% of the withdrawal amount, minimum €2",
    atmNote:
      "Daily ATM withdrawal limit €500 (non-increasable). Local ATM operators may charge additional fees. Replacement card: €9.90.",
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
    summary: "Flat 1% cashback on eligible crypto-asset spending, paid in the crypto used",
    rate: "1%",
    token: "Paid in the cryptocurrency used to fund the purchase",
    cap: null,
    notes: [
      "Granted at a flat 1% rate to all users.",
      "Excludes payments funded with fiat (EUR), precious metals and stablecoins; some merchants are also excluded.",
      "Credited to your crypto wallet directly after each successful transaction.",
    ],
    needsVerification: false,
  },

  tiers: [
    {
      id: TIER_ID,
      tierKey: "standard",
      name: "Standard tier",
      level: "entry",
      networkTier: "Visa Classic",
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
      metalCardReplacementFeeNote: "Replacement card: €9.90",
      cashbackBasePercent: 1,
      cashbackCapNote: "No stated cap",
      rewards: [],
      cashbackPrograms: [
        {
          programKey: "standard-crypto-cashback",
          name: "Eligible crypto spend cashback",
          category: "general",
          rewardAsset: "crypto",
          rewardAssetSymbol: null,
          valueBasis: "token_market_value",
          calculationMode: "marginal",
          isDefault: true,
          merchantCategoryNote: "Eligible crypto-asset spending.",
          eligibleSpendNote:
            "Cashback excludes payments funded with fiat, precious metals and stablecoins.",
          exclusionNote: "Some merchants are excluded.",
          bands: [
            {
              bandKey: "standard-crypto-cashback-base",
              label: "Base rate",
              cashbackPercent: 1,
              appliesFromSpend: 0,
              appliesToSpend: null,
              spendCurrency: "USD",
              period: "transaction",
              capAmount: null,
              capCurrency: null,
              capPeriod: "unknown",
              conditionsNote: "Paid in the cryptocurrency used for the purchase.",
              needsVerification: false,
            },
          ],
          capNote: "No stated cap",
          conditionsNote: "Cashback is token-denominated and valued at market value for estimates.",
          sourceUrl: "https://support.bitpanda.com/hc/en-us/articles/4413398057490",
          lastVerified: "2026-06-23",
          confidence: "high",
          needsVerification: false,
        },
      ],
      sourceUrl: "https://www.bitpanda.com/en/card",
      lastVerified: "2026-06-23",
      confidence: 95,
      needsVerification: false,
    },
  ],

  links: {
    official: "https://www.bitpanda.com/en/card",
    referral: null,
    fees: "https://support.bitpanda.com/hc/en-us/articles/16259273206044",
    eligibility: "https://support.bitpanda.com/hc/en-us/articles/21972840947740",
    rewards: "https://support.bitpanda.com/hc/en-us/articles/4413398057490",
    terms: "https://www.bitpanda.com/en/card",
    needsVerification: false,
  },

  editorial: {
    sourceQuality: "official",
    lastFullReview: "2026-06-23",
    needsVerification: false,
    criticalFieldsComplete: true,
    featured: false,
    color: "#1a2c50",
    publicNotes: [],
    internalNotes,
    additionalSources: [
      {
        id: SOURCE_ID,
        url: "https://www.bitpanda.com/en/card",
        label: "Bitpanda Card website",
      },
    ],
  },
};

export default card;
