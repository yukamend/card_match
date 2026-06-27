import type { Card } from "@/payload-types";

/**
 * VERIFIED-FILL draft for the Uphold Card (US + UK debit card spending the
 * asset balances in an Uphold account). Researched 2026-06-27 from official
 * uphold.com sources only.
 *
 * Two US variants exist: Essential (free, lower caps) and Elite (paid annual
 * subscription, higher caps, no FX/ATM fees). The default tier below models the
 * free Essential card as the entry tier; Elite is captured as a second cashback
 * program + internalNotes. UK is a separate 1% GBP cashback program.
 */

const TIER_ID = "uphold-card-default";

const internalNotes = [
  "VERIFIED-FILL 2026-06-27 (official uphold.com sources only). NEW card.",
  "Brand color: Uphold green (~#49CC68); editorial.color enum set to 'mint' as the closest match.",
  "Two US card variants: Essential (free) and Elite (paid annual subscription).",
  "Essential US: 4% XRP on crypto/metals funding, 3% XRP on fiat/stablecoin funding; monthly reward cap ~$120. New/replacement physical card $4.99; ATM $2.95; foreign tx $1.50 flat (+ FX may apply).",
  "Elite US: same 4%/3% XRP base; monthly reward cap ~$300; $0 first card + 1 replacement/yr; $0 ATM; $0 foreign tx. Has an annual subscription fee that auto-renews — exact USD amount NOT disclosed in public docs (needsVerification).",
  "UK: 1% cashback paid in GBP on purchases funded by GBP balance only (crypto/non-GBP funding does not earn); no FX fees; no setup/annual fees.",
  "Issuer: Cross River Bank (US), Visa network. Card spends asset balances directly; funded via bank transfer, direct deposit, PayPal, or crypto deposit.",
  "Rewards paid in XRP, calculated monthly, credited within 10 business days; min $1 notional. Cashback excludes ATM, cash-like, crypto purchases, P2P transfers.",
  "Availability: US + UK only. Excluded: Crown Dependencies, British Overseas Territories, US Territories, and US states Louisiana & New York. NOT available in EU/most of Europe (do not add EU region). Note: Uphold also markets a separate 'Exa Card' credit product (issued by Third National Bank) — out of scope here.",
  "Elite annual fee, exact supported-asset list, and full topUp chain coverage left unverified — confirm in app / cardholder agreement.",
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
      "A Visa debit card (US & UK) that spends crypto, metals, fiat, or stablecoin balances held in your Uphold account, paying rewards in XRP (US) or GBP cashback (UK).",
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
    lastVerified: "2026-06-27",
    confidence: 80,
    needsVerification: true,
  },

  topUp: {
    methods: ["bank_transfer", "crypto_assets", "fiat_balance", "stablecoins", "other"],
    currencies: ["USD", "GBP"],
    stablecoins: [],
    chains: [],
    notes:
      "Card spends the asset balances in your Uphold wallet. Account can be funded via bank transfer, direct deposit, PayPal, or crypto deposit. Funding source (crypto/metals vs fiat/stablecoin) determines the US reward rate.",
    sourceUrl: "https://uphold.com/en-us/debit-card",
    lastVerified: "2026-06-27",
    confidence: 70,
    needsVerification: true,
  },

  compatibility: {
    supportedAssets: [],
    supportedChains: [],
    needsVerification: true,
  },

  fees: {
    monthly: "Free (Essential); Elite requires a paid annual subscription (amount not disclosed)",
    issuance: "Essential: $4.99 per physical card. Elite: first card + 1 replacement/yr free.",
    annual: "Essential: none. Elite: annual subscription fee (auto-renews; amount unknown).",
    foreignExchange: "Essential: $1.50 flat per foreign transaction (FX may apply). Elite: $0. UK: $0.",
    cryptoConversion: null,
    spending: null,
    atm: "Essential: $2.95 per ATM withdrawal. Elite: $0 worldwide.",
    atmNote: "No cashback is earned on ATM withdrawals.",
    needsVerification: true,
  },

  features: {
    virtualCard: "unknown",
    physicalCard: "yes",
    applePay: "yes",
    googlePay: "yes",
    atmWithdrawals: "yes",
    lockupRequired: "no",
    needsVerification: true,
  },

  cardRewards: {
    summary:
      "US: 4% back in XRP on purchases funded by crypto/metals, 3% back in XRP on purchases funded by fiat/stablecoins (monthly reward cap ~$120 Essential / ~$300 Elite). UK: 1% cashback in GBP on GBP-funded purchases.",
    rate: "4% / 3% (US, in XRP); 1% (UK, in GBP)",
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
      id: TIER_ID,
      tierKey: "default",
      name: "Essential",
      level: "entry",
      networkTier: "Other",
      monthlyFee: 0,
      issuanceFee: null,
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
      cashbackBasePercent: 4,
      cashbackCapNote:
        "Monthly reward cap ~$120 (USD equiv) for Essential. Rewards paid in XRP. Elite tier raises the cap to ~$300/mo but requires a paid annual subscription.",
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
            "Excludes ATM withdrawals, cash-like transactions, crypto purchases, and P2P transfers.",
          bands: [
            {
              bandKey: "base",
              label: "4% back in XRP (crypto/metals funded)",
              cashbackPercent: 4,
              appliesFromSpend: null,
              appliesToSpend: null,
              spendCurrency: "USD",
              period: "transaction",
              capAmount: 120,
              capCurrency: "USD",
              capPeriod: "monthly",
              conditionsNote: "Essential cap ~$120/mo; Elite cap ~$300/mo.",
              needsVerification: true,
            },
          ],
          capNote: "Monthly reward cap ~$120 (Essential) / ~$300 (Elite), USD equivalent in XRP.",
          conditionsNote: null,
          sourceUrl: "https://uphold.com/en-us/legal/card-rewards",
          lastVerified: "2026-06-27",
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
            "Excludes ATM withdrawals, cash-like transactions, crypto purchases, and P2P transfers.",
          bands: [
            {
              bandKey: "base",
              label: "3% back in XRP (fiat/stablecoin funded)",
              cashbackPercent: 3,
              appliesFromSpend: null,
              appliesToSpend: null,
              spendCurrency: "USD",
              period: "transaction",
              capAmount: 120,
              capCurrency: "USD",
              capPeriod: "monthly",
              conditionsNote: "Essential cap ~$120/mo; Elite cap ~$300/mo.",
              needsVerification: true,
            },
          ],
          capNote: "Monthly reward cap ~$120 (Essential) / ~$300 (Elite), USD equivalent in XRP.",
          conditionsNote: null,
          sourceUrl: "https://uphold.com/en-us/legal/card-rewards",
          lastVerified: "2026-06-27",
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
          lastVerified: "2026-06-27",
          confidence: "medium",
          needsVerification: true,
        },
      ],
      sourceUrl: "https://uphold.com/en-us/debit-card",
      lastVerified: "2026-06-27",
      confidence: 70,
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
    lastFullReview: "2026-06-27",
    needsVerification: true,
    criticalFieldsComplete: false,
    featured: false,
    color: "mint",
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
