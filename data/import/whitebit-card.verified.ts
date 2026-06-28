import type { Card } from "@/payload-types";

/**
 * VERIFIED-FILL draft for the WhiteBIT Nova card.
 * Authored from OFFICIAL WhiteBIT sources only (whitebit.com / help.whitebit.com).
 * Apply with:
 *   payload run scripts/apply-verified-card.ts -- whitebit-card [--dry-run]
 */

const TIER_ID = "whitebit-card-default";

const internalNotes = [
  "VERIFIED-FILL 2026-06-27 (official sources only: whitebit.com, help.whitebit.com).",
  "Brand color: WhiteBIT green (hex ~#16CEB9 / #00C896). Mapped to enum 'mint' (closest).",
  "",
  "Cashback (standard mode): up to 10% on selected categories; user picks up to 3 active",
  "categories/month, changeable once every 7 days. Per-category rates from help center:",
  "Subscriptions 10%, Taxi 3-5%, Pets 5%, Gaming 2%, Entertainment 2%, Groceries 1%,",
  "Food & Cafes 1%, Medicine 1%, Auto 1%, Electronics 1%, Beauty 1%, Clothing 1%.",
  "Cashback paid in BTC or WBT (user choice). Min claim 5 USDC; MAX 25 EUR/month cap.",
  "Promotional 'Lite Mode' (flat 3% on everything, time-limited) excluded — not a base feature.",
  "tier.cashbackBasePercent set to 1 (lowest standard category rate); headline 'up to 10%'.",
  "",
  "Fees: 0% service fee — no open/maintain/close, no monthly/annual. Virtual card free.",
  "Physical card delivery: 12 EUR (no tracking) / 20 EUR standard / 40 EUR express.",
  "Reactivation after 3 months inactivity: 5 EUR.",
  "",
  "Availability: EEA + Norway/Iceland/Liechtenstein + Ukraine -> mapped to EU region.",
  "Countries verified: AT,BE,BG,HR,CY,CZ,DK,EE,FI,FR,DE,GR,HU,IE,IT,LV,LT,LU,MT,NL,PL,",
  "PT,RO,SK,SI,ES,SE,NO,IS,LI,UA. US persons not supported (EU-only exchange).",
  "",
  "Network: Visa debit. Custody: provider_custody (WhiteBIT exchange holds balance).",
  "Funding: crypto_balance. ATM withdrawals: physical card only.",
  "Supported main-balance assets: USDC, BTC, ETH, XRP, SOL, NEAR, ADA, AVAX, WBT, EURI, EURR, DOGE.",
  "Top-up: blockchain address (crypto), Apple Pay, Google Pay, SEPA bank transfer.",
  "",
  "Sources:",
  "- https://whitebit.com/crypto-card",
  "- https://help.whitebit.com/hc/en-gb/articles/35388702150301-What-is-the-WhiteBIT-N%C3%B3va-debit-card",
  "- https://help.whitebit.com/hc/en-gb/articles/35509494697757-N%C3%B3va-Card-Cashback-Categories-MCC-Codes-and-Eligibility-Rules",
  "- https://help.whitebit.com/hc/en-gb/articles/27153436263453-WhiteBIT-N%C3%B3va-limits",
].join("\n");

const card: Partial<Card> & {
  name: string;
  slug: string;
  lifecycleStatus: Card["lifecycleStatus"];
  positioning: Card["positioning"];
  _status: "draft";
} = {
  name: "WhiteBIT Nova",
  slug: "whitebit-card",
  lifecycleStatus: "active",
  _status: "draft",

  positioning: {
    tagline: "Fee-free Visa debit card for spending crypto across the EEA",
    shortDescription:
      "WhiteBIT Nova is a no-fee Visa debit card from the EU exchange WhiteBIT. It spends crypto from your exchange balance and pays up to 10% cashback on up to three self-selected categories per month, capped at 25 EUR/month.",
    bestFor: "EEA users who want a zero-fee crypto debit card with category cashback",
    warnings: [
      "Monthly cashback is capped at 25 EUR.",
      "Cashback is limited to up to three self-selected categories changeable once every 7 days.",
      "Not available to US persons; EEA + Ukraine only.",
    ],
    needsVerification: false,
  },

  basics: {
    issuer: "WhiteBIT",
    network: "Visa",
    cardType: "debit",
    custodyModel: "provider_custody",
    fundingModel: "crypto_balance",
    needsVerification: false,
  },

  availability: {
    regions: ["EU"],
    countries: [
      "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR",
      "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK",
      "SI", "ES", "SE", "NO", "IS", "LI", "UA",
    ],
    excludedCountries: [],
    usPersonSupport: "blocked",
    sourceUrl: "https://help.whitebit.com/hc/en-gb/articles/35388702150301-What-is-the-WhiteBIT-N%C3%B3va-debit-card",
    lastVerified: "2026-06-27",
    confidence: 80,
    needsVerification: false,
  },

  topUp: {
    methods: ["crypto_assets", "card_transfer", "bank_transfer"],
    currencies: ["EUR"],
    stablecoins: ["USDC", "EURI", "EURR"],
    chains: [],
    notes:
      "Top up via blockchain address (crypto), Apple Pay, Google Pay, or SEPA bank transfer.",
    sourceUrl: "https://whitebit.com/crypto-card",
    lastVerified: "2026-06-27",
    confidence: 75,
    needsVerification: false,
  },

  compatibility: {
    supportedAssets: [
      "USDC", "BTC", "ETH", "XRP", "SOL", "NEAR", "ADA", "AVAX", "WBT", "EURI", "EURR", "DOGE",
    ],
    supportedChains: [],
    needsVerification: true,
  },

  fees: {
    monthly: "Free",
    issuance: "Free (virtual); physical card delivery 12-40 EUR",
    annual: "Free",
    foreignExchange: null,
    cryptoConversion: null,
    spending: null,
    atm: null,
    atmNote: "ATM cash withdrawal available with the physical card only.",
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
      "Up to 10% cashback on up to three self-selected spending categories per month (e.g. Subscriptions 10%, Taxi up to 5%, Pets 5%), paid in BTC or WBT. Min claim 5 USDC; capped at 25 EUR/month.",
    rate: "up to 10%",
    token: "BTC or WBT",
    cap: "25 EUR per month",
    notes: [
      "Choose up to 3 active categories per month, changeable once every 7 days.",
      "Cashback credited only on transactions matching the selected category MCC codes.",
      "Promotional flat-rate 'Lite Mode' (3% on everything) is time-limited and not a standing benefit.",
    ],
    needsVerification: false,
  },

  tiers: [
    {
      id: TIER_ID,
      tierKey: "default",
      name: "Nova",
      level: "entry",
      networkTier: "Other",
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
      cashbackBasePercent: 1,
      cashbackCapNote: "Cashback capped at 25 EUR per month; min claim 5 USDC.",
      rewards: [
        {
          category: "subscriptions",
          cashbackPercent: 10,
          capNote: "Counts toward the 25 EUR/month overall cashback cap.",
          conditionsNote: "Must be one of up to 3 self-selected active categories.",
          needsVerification: false,
        },
        {
          category: "general_cashback",
          cashbackPercent: 1,
          capNote: "Counts toward the 25 EUR/month overall cashback cap.",
          conditionsNote:
            "Base rate for most everyday categories (groceries, food & cafes, medicine, auto, electronics, beauty, clothing).",
          needsVerification: false,
        },
      ],
      cashbackPrograms: [
        {
          programKey: "nova-category-cashback",
          name: "Nova category cashback",
          category: "general",
          rewardAsset: "crypto",
          rewardAssetSymbol: "WBT",
          isDefault: true,
          merchantCategoryNote:
            "Up to 3 self-selected categories per month, changeable once every 7 days. Rates: Subscriptions 10%, Taxi 3-5%, Pets 5%, Gaming 2%, Entertainment 2%, others ~1%.",
          eligibleSpendNote:
            "Cashback credited only on transactions whose MCC matches a selected category.",
          exclusionNote:
            "No cashback on transactions in territories restricted for WhiteBIT services.",
          bands: [
            {
              bandKey: "max-rate",
              label: "Up to 10% (e.g. Subscriptions)",
              cashbackPercent: 10,
              spendCurrency: "EUR",
              period: "transaction",
              capAmount: 25,
              capCurrency: "EUR",
              capPeriod: "monthly",
              conditionsNote: "Overall cashback cap is 25 EUR/month across all categories.",
              needsVerification: false,
            },
          ],
          capNote: "25 EUR per month overall.",
          conditionsNote: "Paid in BTC or WBT; minimum claim 5 USDC.",
          sourceUrl:
            "https://help.whitebit.com/hc/en-gb/articles/35509494697757-N%C3%B3va-Card-Cashback-Categories-MCC-Codes-and-Eligibility-Rules",
          lastVerified: "2026-06-27",
          confidence: "high",
          needsVerification: false,
        },
      ],
      sourceUrl: "https://whitebit.com/crypto-card",
      lastVerified: "2026-06-27",
      confidence: 80,
      needsVerification: false,
    },
  ],

  links: {
    official: "https://whitebit.com/crypto-card",
    referral: null,
    fees: "https://help.whitebit.com/hc/en-gb/articles/27153436263453-WhiteBIT-N%C3%B3va-limits",
    eligibility:
      "https://help.whitebit.com/hc/en-gb/articles/35388702150301-What-is-the-WhiteBIT-N%C3%B3va-debit-card",
    rewards:
      "https://help.whitebit.com/hc/en-gb/articles/35509494697757-N%C3%B3va-Card-Cashback-Categories-MCC-Codes-and-Eligibility-Rules",
    terms: null,
    needsVerification: false,
  },

  editorial: {
    sourceQuality: "official",
    lastFullReview: "2026-06-27",
    needsVerification: false,
    criticalFieldsComplete: true,
    featured: false,
    color: "#16ceb9",
    publicNotes: [],
    internalNotes,
    additionalSources: [],
  },
};

export default card;
