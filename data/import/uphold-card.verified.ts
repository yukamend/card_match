import type { Card } from "@/payload-types";

/**
 * VERIFIED-FILL draft for the Uphold Card (US + UK debit card spending the
 * asset balances in an Uphold account). Researched 2026-06-27, re-authored
 * 2026-06-28 from official uphold.com sources only.
 *
 * Two distinct US card variants exist and are now modelled as separate tiers:
 *   - Essential (entry): free, flat 2% back in XRP on all eligible purchases,
 *     ~$120/mo reward cap, $4.99 plastic card issuance, $2.95 ATM, 1.50%
 *     foreign transaction fee.
 *   - Elite (premium): paid annual subscription, 4% back in XRP on crypto/metals
 *     funding and 3% on fiat/stablecoin funding, ~$300/mo reward cap, free metal
 *     card + 1 replacement/yr, $0 ATM, $0 foreign transaction fee.
 * UK earns a separate 1% GBP cashback program (attached to both tiers).
 */

const ESSENTIAL_TIER_ID = "uphold-card-default";
const ELITE_TIER_ID = "uphold-card-elite";

const internalNotes = [
  "VERIFIED-FILL 2026-06-27; REBUILT 2026-06-28 into two real tiers (Essential entry + Elite premium). Previously imported as a single tier that wrongly attributed Elite's 4%/3% rates to the free Essential card; corrected from official uphold.com sources.",
  "Brand color: Uphold green (~#49CC68); editorial.color enum set to 'mint' as the closest match.",
  "Essential US (entry, free): flat 2% back in XRP on all eligible purchases (no crypto-vs-fiat split); monthly reward cap ~$120 (USD equiv). Plastic card issuance $4.99 (virtual free); ATM $2.95; foreign transaction fee 1.50% (percent of amount, not a flat fee). No annual subscription.",
  "Elite US (premium): requires a paid annual subscription that auto-renews. 4% back in XRP on crypto/metals-funded purchases, 3% on fiat/stablecoin-funded purchases; monthly reward cap ~$300 (USD equiv). Free metal card issuance + 1 replacement/yr; $0 ATM; $0 foreign transaction fee.",
  "Elite annual subscription amount: the uphold.com debit-card page lists $99.99/yr, but this is not corroborated in the support/fees Help Center, so tier.monthlyFee/issuanceFee fee for the subscription is left null with needsVerification — confirm $99.99 in app / cardholder agreement before publishing.",
  "Intro promo (signups before 2026-01-01, first 90 days): Elite 6% / Essential 4% — promotional, expired window, not modelled in standing bands.",
  "UK: 1% cashback paid in GBP on purchases funded by GBP balance only (crypto/non-GBP funding does not earn); no FX fees; no setup/annual fees. Attached as a program on both tiers.",
  "Issuer: Cross River Bank (US), Visa network. Card spends asset balances directly; funded via bank transfer, direct deposit, PayPal, or crypto deposit.",
  "Rewards paid in XRP, calculated monthly, credited within 10 business days; min $1 notional. Cashback excludes ATM/cash-like, crypto purchases, gambling, government/court payments, debt payments, refunds/fees/disputes, and restricted MCCs.",
  "Availability: US + UK only. Excluded: Crown Dependencies, British Overseas Territories, US Territories, and US states Louisiana & New York. NOT available in EU/most of Europe (do not add EU region). Note: Uphold also markets a separate 'Exa Card' credit product (issued by Third National Bank) — out of scope here.",
  "Exact supported-asset list and full topUp chain coverage left unverified — confirm in app / cardholder agreement.",
].join("\n");

const card: Partial<Card> & {
  name: string;
  slug: string;
  lifecycleStatus: Card["lifecycleStatus"];
  positioning: Card["positioning"];
  _status: "draft";
} = {
  name: "Uphold",
  slug: "uphold-card",
  lifecycleStatus: "active",
  _status: "draft",

  positioning: {
    tagline: "Spend your Uphold balance and earn XRP back",
    shortDescription:
      "A Visa debit card (US & UK) that spends crypto, metals, fiat, or stablecoin balances held in your Uphold account, paying rewards in XRP (US) or GBP cashback (UK). The free Essential tier earns a flat 2%; the paid Elite tier earns up to 4% with no ATM/FX fees.",
    bestFor: "XRP holders and Uphold users who want crypto/metals-funded spending with rewards",
    warnings: [
      "US & UK only — not available in the EU/most of Europe, US Territories, Louisiana, or New York.",
      "Rewards are paid in XRP (US); cashback is excluded on ATM, cash-like, crypto-purchase, and P2P transactions.",
    ],
    needsVerification: true,
  },

  basics: {
    issuer: "Cross River Bank",
    network: "Visa",
    cardType: "debit",
    custodyModel: "provider_custody",
    fundingModel: "crypto_balance",
    needsVerification: true,
  },

  availability: {
    regions: ["US", "UK"],
    countries: ["United States", "United Kingdom"],
    excludedCountries: [],
    usPersonSupport: "supported",
    sourceUrl: "https://uphold.com/en-us/debit-card",
    lastVerified: "2026-06-28",
    confidence: 80,
    needsVerification: true,
  },

  topUp: {
    methods: ["bank_transfer", "crypto_assets", "fiat_balance", "stablecoins", "other"],
    currencies: ["USD", "GBP"],
    stablecoins: [],
    chains: [],
    notes:
      "Card spends the asset balances in your Uphold wallet. Account can be funded via bank transfer, direct deposit, PayPal, or crypto deposit. On the Elite tier the funding source (crypto/metals vs fiat/stablecoin) determines the US reward rate; Essential earns a flat rate regardless of funding source.",
    sourceUrl: "https://uphold.com/en-us/debit-card",
    lastVerified: "2026-06-28",
    confidence: 70,
    needsVerification: true,
  },

  compatibility: {
    supportedAssets: [],
    supportedChains: [],
    needsVerification: true,
  },

  fees: {
    monthly: "Free (Essential); Elite requires a paid annual subscription (auto-renews; amount unconfirmed, ~$99.99/yr listed on site).",
    issuance: "Essential: $4.99 per plastic card (virtual free). Elite: free metal card + 1 replacement/yr.",
    annual: "Essential: none. Elite: annual subscription fee (auto-renews; amount unconfirmed).",
    foreignExchange: "Essential: 1.50% per foreign transaction. Elite: $0. UK: $0.",
    cryptoConversion: null,
    spending: null,
    atm: "Essential: $2.95 per ATM withdrawal. Elite: $0 worldwide.",
    atmNote: "No cashback is earned on ATM withdrawals.",
    needsVerification: true,
  },

  features: {
    virtualCard: "yes",
    physicalCard: "yes",
    applePay: "yes",
    googlePay: "yes",
    atmWithdrawals: "yes",
    lockupRequired: "no",
    needsVerification: true,
  },

  cardRewards: {
    summary:
      "Essential (free): 2% back in XRP on all eligible US purchases (~$120/mo cap). Elite (paid subscription): 4% back in XRP on crypto/metals-funded and 3% on fiat/stablecoin-funded US purchases (~$300/mo cap). UK: 1% cashback in GBP on GBP-funded purchases.",
    rate: "2% (Essential, US, in XRP); 4% / 3% (Elite, US, in XRP); 1% (UK, in GBP)",
    token: "XRP (US); GBP (UK)",
    cap: "~$120/mo (Essential) or ~$300/mo (Elite) in rewards",
    notes: [
      "Rewards paid in XRP, calculated monthly, credited within 10 business days; min $1 notional.",
      "Cashback excluded on ATM withdrawals, cash-like transactions, crypto purchases, and P2P transfers.",
    ],
    needsVerification: true,
  },

  tiers: [
    {
      id: ESSENTIAL_TIER_ID,
      tierKey: "default",
      name: "Essential",
      level: "entry",
      networkTier: "Other",
      monthlyFee: 0,
      issuanceFee: 4.99,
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
      cashbackBasePercent: 2,
      cashbackCapNote:
        "Monthly reward cap ~$120 (USD equivalent) paid in XRP. Plastic card issuance $4.99; ATM $2.95; foreign transaction fee 1.50%.",
      rewards: [],
      cashbackPrograms: [
        {
          programKey: "us-essential-flat",
          name: "US — Essential flat rewards",
          category: "general",
          rewardAsset: "crypto",
          rewardAssetSymbol: "XRP",
          isDefault: true,
          merchantCategoryNote: null,
          eligibleSpendNote:
            "All eligible US purchases on the Essential card, regardless of funding source (crypto, metals, fiat, or stablecoin).",
          exclusionNote:
            "Excludes ATM/cash-like transactions, crypto purchases, gambling, government/court payments, debt payments, and refunds/fees/disputes.",
          bands: [
            {
              bandKey: "base",
              label: "2% back in XRP",
              cashbackPercent: 2,
              appliesFromSpend: null,
              appliesToSpend: null,
              spendCurrency: "USD",
              period: "transaction",
              capAmount: 120,
              capCurrency: "USD",
              capPeriod: "monthly",
              conditionsNote: "Monthly reward cap ~$120 (USD equivalent) in XRP.",
              needsVerification: true,
            },
          ],
          capNote: "Monthly reward cap ~$120 (USD equivalent in XRP).",
          conditionsNote: null,
          sourceUrl: "https://uphold.com/en-us/legal/card-rewards",
          lastVerified: "2026-06-28",
          confidence: "medium",
          needsVerification: true,
        },
        {
          programKey: "uk-gbp-cashback",
          name: "UK — GBP cashback",
          category: "general",
          rewardAsset: "fiat",
          rewardAssetSymbol: "GBP",
          isDefault: false,
          merchantCategoryNote: null,
          eligibleSpendNote: "Purchases funded by a GBP balance.",
          exclusionNote:
            "Purchases funded by crypto or other non-GBP balances do not earn cashback.",
          bands: [
            {
              bandKey: "base",
              label: "1% cashback in GBP",
              cashbackPercent: 1,
              appliesFromSpend: null,
              appliesToSpend: null,
              spendCurrency: "GBP",
              period: "transaction",
              capAmount: null,
              capCurrency: null,
              capPeriod: null,
              conditionsNote: null,
              needsVerification: true,
            },
          ],
          capNote: null,
          conditionsNote: "No setup or annual fees; no foreign transaction fees in the UK.",
          sourceUrl: "https://uphold.com/en-gb/products/debit-card",
          lastVerified: "2026-06-28",
          confidence: "medium",
          needsVerification: true,
        },
      ],
      sourceUrl: "https://uphold.com/en-us/debit-card",
      lastVerified: "2026-06-28",
      confidence: 70,
      needsVerification: true,
    },
    {
      id: ELITE_TIER_ID,
      tierKey: "elite",
      name: "Elite",
      level: "premium",
      networkTier: "Other",
      monthlyFee: null,
      issuanceFee: 0,
      requiresTokenLockup: "no",
      requiresSubscription: "yes",
      lockupAmount: null,
      lockupCurrency: null,
      lockupAmountNote: null,
      minBalanceNote: null,
      physicalCardMaterial: "metal",
      metalCardAvailable: "yes",
      metalCardIncluded: "yes",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: null,
      metalCardReplacementFeeNote: "First card + 1 replacement per year free.",
      cashbackBasePercent: 4,
      cashbackCapNote:
        "Monthly reward cap ~$300 (USD equivalent) paid in XRP. Requires a paid annual subscription (auto-renews; amount unconfirmed, ~$99.99/yr listed on site). $0 ATM; $0 foreign transaction fee.",
      rewards: [],
      cashbackPrograms: [
        {
          programKey: "us-crypto-metals-funding",
          name: "US — crypto/metals funding",
          category: "general",
          rewardAsset: "crypto",
          rewardAssetSymbol: "XRP",
          isDefault: true,
          merchantCategoryNote: null,
          eligibleSpendNote:
            "Purchases funded by a Cryptocurrency or Metals balance as the card funding source.",
          exclusionNote:
            "Excludes ATM/cash-like transactions, crypto purchases, gambling, government/court payments, debt payments, and refunds/fees/disputes.",
          bands: [
            {
              bandKey: "base",
              label: "4% back in XRP (crypto/metals funded)",
              cashbackPercent: 4,
              appliesFromSpend: null,
              appliesToSpend: null,
              spendCurrency: "USD",
              period: "transaction",
              capAmount: 300,
              capCurrency: "USD",
              capPeriod: "monthly",
              conditionsNote: "Monthly reward cap ~$300 (USD equivalent) in XRP.",
              needsVerification: true,
            },
          ],
          capNote: "Monthly reward cap ~$300 (USD equivalent in XRP).",
          conditionsNote: null,
          sourceUrl: "https://uphold.com/en-us/legal/card-rewards",
          lastVerified: "2026-06-28",
          confidence: "medium",
          needsVerification: true,
        },
        {
          programKey: "us-fiat-stablecoin-funding",
          name: "US — fiat/stablecoin funding",
          category: "general",
          rewardAsset: "crypto",
          rewardAssetSymbol: "XRP",
          isDefault: false,
          merchantCategoryNote: null,
          eligibleSpendNote:
            "Purchases funded by a Fiat or Stablecoin balance as the card funding source.",
          exclusionNote:
            "Excludes ATM/cash-like transactions, crypto purchases, gambling, government/court payments, debt payments, and refunds/fees/disputes.",
          bands: [
            {
              bandKey: "base",
              label: "3% back in XRP (fiat/stablecoin funded)",
              cashbackPercent: 3,
              appliesFromSpend: null,
              appliesToSpend: null,
              spendCurrency: "USD",
              period: "transaction",
              capAmount: 300,
              capCurrency: "USD",
              capPeriod: "monthly",
              conditionsNote: "Monthly reward cap ~$300 (USD equivalent) in XRP.",
              needsVerification: true,
            },
          ],
          capNote: "Monthly reward cap ~$300 (USD equivalent in XRP).",
          conditionsNote: null,
          sourceUrl: "https://uphold.com/en-us/legal/card-rewards",
          lastVerified: "2026-06-28",
          confidence: "medium",
          needsVerification: true,
        },
        {
          programKey: "uk-gbp-cashback",
          name: "UK — GBP cashback",
          category: "general",
          rewardAsset: "fiat",
          rewardAssetSymbol: "GBP",
          isDefault: false,
          merchantCategoryNote: null,
          eligibleSpendNote: "Purchases funded by a GBP balance.",
          exclusionNote:
            "Purchases funded by crypto or other non-GBP balances do not earn cashback.",
          bands: [
            {
              bandKey: "base",
              label: "1% cashback in GBP",
              cashbackPercent: 1,
              appliesFromSpend: null,
              appliesToSpend: null,
              spendCurrency: "GBP",
              period: "transaction",
              capAmount: null,
              capCurrency: null,
              capPeriod: null,
              conditionsNote: null,
              needsVerification: true,
            },
          ],
          capNote: null,
          conditionsNote: "No setup or annual fees; no foreign transaction fees in the UK.",
          sourceUrl: "https://uphold.com/en-gb/products/debit-card",
          lastVerified: "2026-06-28",
          confidence: "medium",
          needsVerification: true,
        },
      ],
      sourceUrl: "https://uphold.com/en-us/debit-card",
      lastVerified: "2026-06-28",
      confidence: 65,
      needsVerification: true,
    },
  ],

  links: {
    official: "https://uphold.com/en-us/debit-card",
    referral: null,
    fees: "https://support.uphold.com/hc/en-us/articles/360038404532-Fees-Limits-Processing-times",
    eligibility:
      "https://support.uphold.com/hc/en-us/articles/41075568753691-Eligibility-Availability",
    rewards: "https://uphold.com/en-us/legal/card-rewards",
    terms: "https://uphold.com/en-us/legal/card-terms",
    needsVerification: true,
  },

  editorial: {
    sourceQuality: "official",
    lastFullReview: "2026-06-28",
    needsVerification: true,
    criticalFieldsComplete: false,
    featured: false,
    color: "#49cc68",
    publicNotes: [],
    internalNotes,
    additionalSources: [
      { label: "Uphold UK debit card", url: "https://uphold.com/en-gb/products/debit-card" },
      {
        label: "Earning rewards (Help Center)",
        url: "https://support.uphold.com/hc/en-us/articles/41106030548763-Earning-rewards",
      },
      { label: "Uphold rewards", url: "https://uphold.com/en-us/rewards" },
    ],
  },
};

export default card;
