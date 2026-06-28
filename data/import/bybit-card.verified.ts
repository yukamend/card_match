import type { Card } from "@/payload-types";

/**
 * Verified-fill draft for the Bybit Card (slug: bybit-card, db id 7).
 *
 * Authored from OFFICIAL Bybit sources only (card landing page + help-center
 * articles), researched 2026-06-22. Per the card-verified-fill playbook the
 * researched/official value WINS on conflict and overrides the prior value;
 * each override is logged in `editorial.internalNotes` (admin-only) as an audit
 * trail. Fields that remain genuinely unverified keep `needsVerification: true`
 * and null / "Unknown" rather than a guess.
 *
 * Sources:
 *  - https://www.bybit.com/en/cards/
 *  - https://www.bybit.com/en/help-center/article/Fees-and-Spending-Limits-Bybit-Card
 *  - https://www.bybit.com/en/help-center/article/FAQ-Bybit-Card-General-Inquiries
 *  - https://www.bybit.com/en/help-center/article/FAQ-Bybit-Card-Rewards
 *  - https://www.bybit.com/en/help-center/article/Introduction-to-Bybit-Card-Rewards
 *  - https://www.bybit.com/en/help-center/article/FAQ--Changes-to-Bybit-Card-Services-in-the-EEA--CH
 *
 * Apply with: payload.update({ collection: "cards", id: 7, data, draft: true,
 *   overrideAccess: true, context: { cardImport: true } }).
 */

// Re-used existing row ids so arrays update in place rather than churn:
const TIER_ID = "6a36d656cabef948aab36de4"; // standard tier
const TIER_REWARD_GENERAL_ID = "6a36d656cabef948aab36de2"; // general_cashback reward row
const EDITORIAL_SOURCE_ID = "6a36d656cabef948aab36de5"; // "Bybit Card website" source

const internalNotes = [
  "VERIFIED-FILL 2026-06-22 (official Bybit sources only). Override audit:",
  "",
  "- basics: confirmed Mastercard / debit / provider_custody / crypto_balance — unchanged, now verified.",
  "- availability.regions: was [EU, UK, APAC, LATAM] -> [EU, APAC, LATAM]. Official programs: EEA & CH, AIFC, Australia, Brazil, Argentina, Mexico, APAC. UK dropped: not in Bybit's official EEA list and UK is not part of the EEA; no official source confirms a UK Bybit Card. AIFC (Kazakhstan) has no clean canonical region token (US/EU/UK/LATAM/APAC/MEA/Africa) — left unmapped.",
  "- availability: usPersonSupport stays 'blocked'; US excluded.",
  "- IMPORTANT EEA MIGRATION: the Bybit EUR Card (EEA & CH) is being migrated to a separate Bybit EU entity (bybit.eu); existing bybit.com EEA cardholders had to act before 31 Dec 2025 (effective 1 Jan 2026). Other regional programs unaffected. The rewards program is NOT available to EEA residents.",
  "- compatibility.supportedAssets: was [USDT, USDC, BTC, ETH] -> [USDT, USDC, TON, BTC, ETH, XRP, BNB, MNT]. Official set is 8 assets; default spend priority USDT > USDC > TON > BTC > ETH > XRP.",
  "- fees: were all null. Verified for EEA/CH program: virtual issuance free; physical issuance 5 USD/EUR one-time; no monthly/annual fee; FX 0.5% above Mastercard rate; crypto conversion 0.9%; ATM free up to EUR 100/month then 2%. Fees vary by regional program (e.g. Argentina FX reportedly ~7%) — EEA/CH figures recorded; treat other regions as needing per-region verification.",
  "- features.atmWithdrawals: was 'unknown' -> 'yes' (physical card withdraws at Mastercard ATMs worldwide).",
  "- cardRewards: 2%-10% cashback tiered by aggregated monthly Card+Pay spend and/or VIP level. Tier 1 (Base) 2%; Tier 3 (Alpha) 4% at ~$6,000/mo; Tier 4 (Apex) 6%; Tier 6 (Infinite) 10% at ~$25,000/mo with a $600/mo cashback cap. Tier 2 and Tier 5 thresholds/rates not fully disclosed in official snippets — cashbackPrograms.needsVerification kept true. Cashback accrues as Reward Points (4-day pending) redeemable in the Rewards Market; Auto Cashback converts Points to token airdrops / pays USDT to the Funding Account daily 00:00-01:00 UTC. New-user promo: up to 10% in first 30 days, up to 120 USDT total (10 USDT airdrop on 100 USDT deposit + up to 110 USDT cashback).",
  "- tiers: single card product modelled as one 'standard' tier; the 6 reward tiers are a spend-based rewards ladder, not separate card products. Dropped the prior placeholder 'online_shopping' reward row (unverified, not a real Bybit bonus category).",
  "- links: official updated to /en/cards/; added fees / rewards / terms help-center links. eligibility link unknown.",
].join("\n");

export const bybitCardVerified: Partial<Card> & {
  name: string;
  slug: string;
  lifecycleStatus: Card["lifecycleStatus"];
  positioning: Card["positioning"];
  _status: "draft";
} = {
  name: "Bybit Card",
  slug: "bybit-card",
  lifecycleStatus: "active",
  _status: "draft",

  positioning: {
    tagline: "Spend from a Bybit funding account.",
    shortDescription:
      "A custodial Mastercard debit card that converts supported balances from a Bybit account at the point of spending, with a spend-tiered cashback program.",
    bestFor: "Existing Bybit customers",
    warnings: [
      "Availability and fees vary by regional program; not available to US persons.",
      "The EEA & CH (EUR) card is migrating to a separate Bybit EU entity, and the rewards program is not available to EEA residents.",
    ],
    needsVerification: false,
  },

  basics: {
    issuer: "Bybit",
    network: "Mastercard",
    cardType: "debit",
    custodyModel: "provider_custody",
    fundingModel: "crypto_balance",
    needsVerification: false,
  },

  availability: {
    regions: ["EU", "APAC", "LATAM"],
    countries: [],
    excludedCountries: ["US"],
    usPersonSupport: "blocked",
    sourceUrl: "https://www.bybit.com/en/cards/",
    lastVerified: "2026-06-22",
    confidence: 70,
    needsVerification: false,
  },

  compatibility: {
    supportedAssets: ["USDT", "USDC", "TON", "BTC", "ETH", "XRP", "BNB", "MNT"],
    supportedChains: ["Bybit account"],
    needsVerification: false,
  },

  fees: {
    monthly: "Free",
    annual: "Free",
    issuance: "Virtual card: free. Physical card: 5 USD/EUR one-time (EEA/CH).",
    foreignExchange: "0.5% above the Mastercard rate (EEA/CH); varies by regional program.",
    cryptoConversion: "0.9% (EEA/CH) when spending from a crypto balance.",
    spending: null,
    atm: "Free up to EUR 100/month (EEA/CH), then 2% on the excess; ATM operator fees may also apply.",
    atmNote: "Free monthly ATM allowance and fee thresholds vary by regional program.",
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
      "Up to 10% cashback (2%-10% tiered by aggregated monthly Card + Pay spend and/or VIP level). Paid as Reward Points redeemable in the Rewards Market; Auto Cashback converts Points to token airdrops or pays USDT to the Funding Account daily.",
    rate: "2%-10% (tiered by monthly spend / VIP level)",
    token: "Reward Points (redeemable for token airdrops; Auto Cashback paid in USDT)",
    cap: "Up to $600/month at the top tier (Infinite)",
    notes: [
      "Tier 1 (Base) 2%; Tier 3 (Alpha) 4% at ~$6,000/mo; Tier 4 (Apex) 6%; Tier 6 (Infinite) 10% at ~$25,000/mo.",
      "Points pend for 4 calendar days before becoming redeemable.",
      "New-user promo: up to 10% cashback in the first 30 days (up to 120 USDT total).",
      "Rewards program is not available to EEA residents.",
    ],
    needsVerification: false,
  },

  tiers: [
    {
      id: TIER_ID,
      tierKey: "standard",
      name: "Standard tier",
      level: "entry",
      networkTier: "Unknown",
      monthlyFee: 0, // 0 = explicitly no monthly fee (renders "Free"); null would mean "unknown".
      issuanceFee: 5,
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
      cashbackBasePercent: 2,
      cashbackCapNote: "Top tier (Infinite) caps cashback at ~$600/month.",
      rewards: [
        {
          id: TIER_REWARD_GENERAL_ID,
          category: "general_cashback",
          cashbackPercent: 2,
          capNote: "2% base; up to 10% at the highest spend tier (~$600/mo cap).",
          conditionsNote:
            "Spend-tiered: rate set by aggregated monthly Card + Pay spend and/or VIP level. Paid as Reward Points.",
          needsVerification: false,
        },
      ],
      cashbackPrograms: [
        {
          programKey: "spend-tiered-cashback",
          name: "Spend-tiered cashback",
          category: "general",
          rewardAsset: "points",
          rewardAssetSymbol: null,
          valueBasis: "points_estimated",
          calculationMode: "whole_spend_tier",
          isDefault: true,
          merchantCategoryNote: null,
          eligibleSpendNote:
            "Aggregated monthly spend across Bybit Card and Bybit Pay determines the tier; rate is effective through the next calendar month.",
          exclusionNote: "Rewards program not available to EEA residents.",
          bands: [
            {
              bandKey: "tier-1-base",
              label: "Tier 1 (Base)",
              cashbackPercent: 2,
              appliesFromSpend: 0,
              appliesToSpend: null,
              spendCurrency: "USD",
              period: "monthly",
              capAmount: null,
              capCurrency: "USD",
              capPeriod: "monthly",
              conditionsNote: "Base rate.",
              needsVerification: false,
            },
            {
              bandKey: "tier-3-alpha",
              label: "Tier 3 (Alpha)",
              cashbackPercent: 4,
              appliesFromSpend: 6000,
              appliesToSpend: null,
              spendCurrency: "USD",
              period: "monthly",
              capAmount: null,
              capCurrency: "USD",
              capPeriod: "monthly",
              conditionsNote: "Reached at ~$6,000 monthly spend.",
              needsVerification: true,
            },
            {
              bandKey: "tier-4-apex",
              label: "Tier 4 (Apex)",
              cashbackPercent: 6,
              appliesFromSpend: null,
              appliesToSpend: null,
              spendCurrency: "USD",
              period: "monthly",
              capAmount: null,
              capCurrency: "USD",
              capPeriod: "monthly",
              conditionsNote: "Exact spend threshold not disclosed in official snippets.",
              needsVerification: true,
            },
            {
              bandKey: "tier-6-infinite",
              label: "Tier 6 (Infinite)",
              cashbackPercent: 10,
              appliesFromSpend: 25000,
              appliesToSpend: null,
              spendCurrency: "USD",
              period: "monthly",
              capAmount: 600,
              capCurrency: "USD",
              capPeriod: "monthly",
              conditionsNote: "Reached at ~$25,000 monthly spend; cashback capped at ~$600/month.",
              needsVerification: true,
            },
          ],
          capNote: "Top tier caps cashback at ~$600/month.",
          conditionsNote:
            "Tier 2 and Tier 5 thresholds/rates not fully disclosed in official snippets. Cashback accrues as Reward Points (4-day pending) redeemable in the Rewards Market; Auto Cashback converts Points to token airdrops or credits USDT daily 00:00-01:00 UTC.",
          sourceUrl: "https://www.bybit.com/en/help-center/article/Introduction-to-Bybit-Card-Rewards",
          lastVerified: "2026-06-22",
          confidence: "medium",
          needsVerification: true,
        },
      ],
      sourceUrl: "https://www.bybit.com/en/cards/",
      lastVerified: "2026-06-22",
      confidence: 65,
      needsVerification: false,
    },
  ],

  links: {
    official: "https://www.bybit.com/en/cards/",
    referral: null,
    fees: "https://www.bybit.com/en/help-center/article/Fees-and-Spending-Limits-Bybit-Card",
    eligibility: null,
    rewards: "https://www.bybit.com/en/help-center/article/Introduction-to-Bybit-Card-Rewards",
    terms: "https://www.bybit.com/en/help-center/article/FAQ-Bybit-Card-General-Inquiries",
    needsVerification: false,
  },

  editorial: {
    sourceQuality: "official",
    lastFullReview: "2026-06-22",
    needsVerification: false,
    criticalFieldsComplete: true,
    featured: false,
    color: "#f7a600",
    publicNotes: [
      "Availability, fees, and rewards vary by regional program.",
      "Spend-tiered cashback from 2% up to 10%, paid as Reward Points.",
    ],
    internalNotes,
    additionalSources: [
      { id: EDITORIAL_SOURCE_ID, label: "Bybit Card website", url: "https://www.bybit.com/en/cards/" },
      {
        label: "Bybit Card fees & limits (Help Center)",
        url: "https://www.bybit.com/en/help-center/article/Fees-and-Spending-Limits-Bybit-Card",
      },
      {
        label: "Introduction to Bybit Card Rewards (Help Center)",
        url: "https://www.bybit.com/en/help-center/article/Introduction-to-Bybit-Card-Rewards",
      },
      {
        label: "Changes to Bybit Card Services in the EEA & CH (Help Center)",
        url: "https://www.bybit.com/en/help-center/article/FAQ--Changes-to-Bybit-Card-Services-in-the-EEA--CH",
      },
    ],
  },

  topUp: {
    methods: ["bank_transfer", "crypto_assets", "fiat_balance", "card_transfer"],
    currencies: [],
    stablecoins: ["USDT", "USDC"],
    chains: [],
    notes:
      "Card spends from the Bybit Funding Account; fund it via crypto deposit, bank transfer, or card. Spend priority USDT > USDC > TON > BTC > ETH > XRP.",
    sourceUrl: "https://www.bybit.com/en/cards/",
    lastVerified: "2026-06-22",
    confidence: 60,
    needsVerification: true,
  },
};

export default bybitCardVerified;
