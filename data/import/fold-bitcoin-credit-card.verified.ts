import type { Card } from "@/payload-types";

/**
 * VERIFIED-FILL draft for the Fold Bitcoin Rewards Credit Card.
 * Official sources only (foldapp.com / blog.foldapp.com / investor.foldapp.com).
 * Apply with:
 *   payload run scripts/apply-verified-card.ts -- fold-bitcoin-credit-card [--dry-run]
 */

const TIER_ID = "6a39469a25e8653fcf84ecc3"; // from scripts/card-snapshot.sql (tier "default")

const internalNotes = [
  "VERIFIED-FILL 2026-06-27 (official sources only).",
  "",
  "PRODUCT NOTE: Fold ships two distinct products. This record is the CREDIT card",
  "(Fold Bitcoin Rewards Credit Card, Visa Signature, issued by Celtic Bank, US-only,",
  "powered by Stripe + Visa, launched 2025). Fold also sells a separate DEBIT card",
  "(foldapp.com/debit-card) with different fees/rewards — do NOT mix the two.",
  "",
  "REWARDS (credit card, foldapp.com/credit-card):",
  "- Free 'Fold' plan: unlimited 1.5% bitcoin back, no cap.",
  "- 'Fold+' plan: unlimited 2% bitcoin back + free metal card.",
  "- Up to 4% total: +0.5% when paying statement balance with bitcoin, plus up to 2%",
  "  bonus on first $2,000 of monthly spend via Auto-Stack / Direct-to-Bitcoin activity.",
  "- Up to 10% back at top brands in the Fold rewards network (Amazon, Target, Uber,",
  "  Starbucks, DoorDash, etc.) per marketing — merchant-boost, not a base rate.",
  "- Rewards Account has a $10,000 cap; balances near the limit must be withdrawn.",
  "  Bitcoin rewards are volatile and not FDIC/SIPC insured.",
  "",
  "FEES (credit card):",
  "- No annual fee (foldapp.com/credit-card, foldapp.com/pricing). Other fees (late/",
  "  returned payment) may apply. Variable APR by creditworthiness.",
  "- Foreign transaction fee for the CREDIT card: NOT disclosed on official pages -> null,",
  "  needsVerification. (Debit card advertises 'no international fees' but that is the",
  "  separate product and must not be carried over.)",
  "",
  "BRAND COLOR: closest enum to Fold's orange/Bitcoin brand is 'orange'. Real brand",
  "hex is approximately #F2A900 (Bitcoin orange) / Fold orange ~#FF5C00.",
  "",
  "Override audit (prior DB values):",
  "- name: 'Fold Bitcoin Credit Card' (DB) kept; official product name is 'Fold Bitcoin",
  "  Rewards Credit Card'. Slug 'fold-bitcoin-credit-card' retained per task.",
  "- basics.cardType: was 'credit' -> 'credit' (confirmed).",
  "- basics.fundingModel: was 'unknown' -> 'credit_line' (revolving Visa credit card).",
  "- basics.custodyModel: was 'unknown' -> 'provider_custody' (bitcoin rewards held in",
  "  Fold Rewards Account; not self-custodial).",
  "- availability.usPersonSupport: was 'unknown' -> 'supported' (US-only product).",
  "- fees.monthly: was '' -> 'Free' (no annual/monthly fee on the card itself).",
  "- editorial.sourceQuality: was 'weak' -> 'official'.",
  "",
  "SOURCES:",
  "- https://foldapp.com/credit-card",
  "- https://foldapp.com/pricing",
  "- https://foldapp.com/card-plans",
  "- https://blog.foldapp.com/fold-bitcoin-rewards-credit-card-waitlist/",
  "- https://investor.foldapp.com/news-releases/news-release-details/stripe-and-visa-power-folds-new-bitcoin-rewards-credit-card",
].join("\n");

const card: Partial<Card> & {
  name: string;
  slug: string;
  lifecycleStatus: Card["lifecycleStatus"];
  positioning: Card["positioning"];
  _status: "draft";
} = {
  name: "Fold Bitcoin Credit Card",
  slug: "fold-bitcoin-credit-card",
  lifecycleStatus: "active",
  _status: "draft",

  positioning: {
    tagline: "Earn unlimited bitcoin back on every purchase",
    shortDescription:
      "A US-only Visa Signature credit card from Fold (issued by Celtic Bank) that pays bitcoin rewards on every purchase — 1.5% on the free plan, 2% on Fold+, and up to 4% total with bonus activity. No annual fee.",
    bestFor:
      "US users who want to stack bitcoin on everyday credit-card spending without managing tokens or staking tiers.",
    warnings: [
      "Bitcoin rewards are held in a Fold Rewards Account (provider custody) and are not FDIC- or SIPC-insured; value fluctuates with the bitcoin price.",
      "Foreign transaction fee for the credit card is not disclosed on official pages — verify before relying on it for international use.",
    ],
    needsVerification: false,
  },

  basics: {
    issuer: "Celtic Bank (Visa Signature)",
    network: "Visa",
    cardType: "credit",
    custodyModel: "provider_custody",
    fundingModel: "credit_line",
    needsVerification: false,
  },

  availability: {
    regions: ["US"],
    countries: ["United States"],
    excludedCountries: [],
    usPersonSupport: "supported",
    sourceUrl: "https://foldapp.com/credit-card",
    lastVerified: "2026-06-27",
    confidence: 90,
    needsVerification: false,
  },

  topUp: {
    methods: [],
    currencies: [],
    stablecoins: [],
    chains: [],
    notes:
      "Credit card — funded by a revolving credit line, not by topping up. Statement balance can optionally be paid using bitcoin to earn an extra 0.5% back.",
    sourceUrl: "https://foldapp.com/credit-card",
    lastVerified: "2026-06-27",
    confidence: null,
    needsVerification: true,
  },

  compatibility: {
    supportedAssets: ["BTC"],
    supportedChains: [],
    needsVerification: false,
  },

  fees: {
    monthly: "Free",
    issuance: null,
    annual: "Free",
    foreignExchange: null,
    cryptoConversion: null,
    spending: null,
    atm: null,
    atmNote: null,
    needsVerification: true,
  },

  features: {
    virtualCard: "yes",
    physicalCard: "yes",
    applePay: "yes",
    googlePay: "yes",
    atmWithdrawals: "unknown",
    lockupRequired: "no",
    needsVerification: false,
  },

  cardRewards: {
    summary:
      "Unlimited bitcoin back on every purchase: 1.5% on the free Fold plan, 2% on Fold+, and up to 4% total with bonus activity.",
    rate: "1.5%–4% in BTC",
    token: "BTC",
    cap: "Rewards Account capped at $10,000 in value; balances near the cap must be withdrawn.",
    notes: [
      "Free Fold plan: unlimited 1.5% bitcoin back.",
      "Fold+ plan: unlimited 2% bitcoin back plus a free metal card.",
      "Extra 0.5% back when paying the statement balance with bitcoin.",
      "Up to 2% bonus on the first $2,000 of monthly spend via Auto-Stack / Direct-to-Bitcoin.",
      "Up to 10% back at select brands in the Fold rewards network (merchant boosts, not a base rate).",
    ],
    needsVerification: false,
  },

  tiers: [
    {
      id: TIER_ID,
      tierKey: "default",
      name: "Fold (Free)",
      level: "entry",
      networkTier: "Visa Signature",
      monthlyFee: 0,
      issuanceFee: null,
      requiresTokenLockup: "no",
      requiresSubscription: "no",
      lockupAmountNote: null,
      minBalanceNote: null,
      physicalCardMaterial: "metal",
      metalCardAvailable: "yes",
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote:
        "Metal card is optional on the free Fold plan; included free with a Fold+ subscription.",
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: 1.5,
      cashbackCapNote:
        "Unlimited 1.5% bitcoin back on the free plan; up to 4% total with bonus activity. Rewards Account capped at $10,000 in value.",
      rewards: [
        {
          category: "general_cashback",
          cashbackPercent: 1.5,
          capNote: "Unlimited at 1.5% on the free Fold plan. Up to 4% total with bonus activity.",
          conditionsNote:
            "Paid in bitcoin. +0.5% when paying the statement balance with bitcoin; up to 2% bonus on the first $2,000 of monthly spend via Auto-Stack / Direct-to-Bitcoin.",
          needsVerification: false,
        },
      ],
      cashbackPrograms: [],
      sourceUrl: "https://foldapp.com/credit-card",
      lastVerified: "2026-06-27",
      confidence: 85,
      needsVerification: false,
    },
    {
      id: "fold-bitcoin-credit-card-plus",
      tierKey: "plus",
      name: "Fold+",
      level: "premium",
      networkTier: "Visa Signature",
      monthlyFee: 10, // $10/mo (or $100/yr)
      issuanceFee: null,
      requiresTokenLockup: "no",
      requiresSubscription: "yes",
      lockupAmount: null,
      lockupCurrency: null,
      lockupAmountNote: null,
      minBalanceNote: null,
      physicalCardMaterial: "metal",
      metalCardAvailable: "yes",
      metalCardIncluded: "yes", // free metal card with Fold+
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: "Free metal card included with the Fold+ subscription.",
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: 2,
      cashbackCapNote:
        "2% bitcoin back on the Fold+ subscription; up to 4% total with bonus activity.",
      rewards: [
        {
          category: "general_cashback",
          cashbackPercent: 2,
          capNote: "Unlimited at 2% on Fold+. Up to 4% total with bonus activity.",
          conditionsNote:
            "Paid in bitcoin. +0.5% when paying the statement balance with bitcoin; up to 2% bonus on the first $2,000 of monthly spend via Auto-Stack / Direct-to-Bitcoin.",
          needsVerification: false,
        },
      ],
      cashbackPrograms: [],
      sourceUrl: "https://foldapp.com/pricing",
      lastVerified: "2026-06-27",
      confidence: 80,
      needsVerification: false,
    },
  ],

  links: {
    official: "https://foldapp.com/credit-card",
    referral: null,
    fees: "https://foldapp.com/pricing",
    eligibility: null,
    rewards: "https://foldapp.com/credit-card",
    terms: null,
    needsVerification: true,
  },

  editorial: {
    sourceQuality: "official",
    lastFullReview: "2026-06-27",
    needsVerification: false,
    criticalFieldsComplete: true,
    featured: false,
    color: "#f7931a",
    publicNotes: [],
    internalNotes,
    additionalSources: [],
  },
};

export default card;
