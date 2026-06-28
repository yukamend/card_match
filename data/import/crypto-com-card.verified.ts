import type { Card } from "@/payload-types";

/**
 * Verified-fill draft for the Crypto.com Card.
 * Apply with: payload run scripts/apply-verified-card.ts -- crypto-com-card [--dry-run]
 *
 * Sourced from official Crypto.com pages / help center only (June 2026):
 *  - Prepaid Visa fees & limits (Europe residents):
 *    help.crypto.com/en/articles/5977463-...
 *  - Prepaid card rewards & benefits: help.crypto.com/en/articles/2742447-...
 *  - Level Up rewards & benefits: help.crypto.com/en/articles/12017612-...
 *  - US Visa Signature Credit Card: crypto.com/us/cards ;
 *    crypto.com/us/company-news/revamped-levelup
 *
 * REGION SPLIT (important): "Crypto.com Card" is two distinct products.
 *  - EU / UK / APAC / LATAM: a prepaid, reloadable Visa card (modeled here).
 *  - US: the Crypto.com Visa Signature(R) CREDIT card, issued by Comenity
 *    Capital Bank, 1.5%-6% back in CRO, no annual fee. cardType is a single
 *    enum, so the dominant/legacy "prepaid" model is kept and the US credit
 *    variant is documented in internalNotes + a public positioning warning.
 *
 * The tier program is mid-migration from card-tier names (Midnight Blue / Ruby
 * Steel / Royal Indigo-Jade Green / Frosted Rose Gold-Icy White / Obsidian) to
 * "Level Up" plans (Basic / Plus / Pro / Private). Both reuse the same 12-month
 * CRO lockup or subscription mechanic.
 */

// Reused from scripts/card-snapshot.sql so arrays update in place (no dupes).
const TIER_ENTRY_ID = "6a36d656cabef948aab36dd4"; // entry
const TIER_PREMIUM_ID = "6a36d656cabef948aab36dd7"; // premium
const SOURCE_ID = "6a36d656cabef948aab36dd8"; // "Crypto.com cards"

const internalNotes = [
  "VERIFIED-FILL 2026-06-23 (official Crypto.com sources only). Override audit:",
  "- editorial.sourceQuality: was <unset> -> 'official'.",
  "- availability.regions: was [US,EU,UK,APAC] -> added LATAM (EU help article",
  "  covers non-EU residents in Brazil & select LATAM markets, art. 9716638).",
  "- tier 'entry': renamed 'Entry tier' -> 'Midnight Blue (Basic)'; monthlyFee",
  "  null->0 (no monthly/annual card fee, confirmed free); issuanceFee null->4.99",
  "  (EU physical-card issuance EUR4.99); cashbackBasePercent null->0.",
  "- tier 'premium': 'Higher tier' -> 'Ruby Steel - Obsidian (staked / Level Up)';",
  "  fees left null (vary by subscription vs CRO lockup and by tier).",
  "REGION-SPLIT EVIDENCE:",
  "- US product is the Crypto.com Visa Signature(R) Credit Card (NOT prepaid),",
  "  issued by Comenity Capital Bank under a Visa license, 1.5%-6% CRO, no annual",
  "  fee (crypto.com/us/cards; revamped-levelup news). cardType kept 'prepaid'",
  "  for the EU/UK/APAC/LATAM card; US credit variant noted in warnings.",
  "FEE EVIDENCE (EU prepaid, art. 5977463, EUR):",
  "- Issuance: Midnight EUR4.99; Ruby EUR24.99 (waived w/ annual Level Up Plus).",
  "- Replacement: Midnight EUR45.01; other tiers EUR50.",
  "- Reload: 1% on credit/debit-card top-up; crypto & bank transfer no fee.",
  "- ATM free monthly: Midnight EUR200, Ruby EUR400, Jade/Indigo EUR800,",
  "  Icy/Rose EUR800, Obsidian EUR1,000; 2% above the free limit.",
  "- FX: Midnight 0.2% within EU/UK, 2.0% outside; higher tiers no FX fee.",
  "- Inactivity: EUR5/month after 12 months of inactivity.",
  "REWARD EVIDENCE (prepaid card CRO cashback by classic tier): Midnight 0%,",
  "  Ruby 2%, Royal Indigo/Jade 3%, Frosted Rose Gold/Icy White 4%, Obsidian 5%.",
  "  Level Up plans cap eligible spend (Plus ~$1,250/mo, Pro ~$2,500/mo, Private",
  "  unlimited) and reward rates are migrating to plan-based 'up to 5% back' -",
  "  rates marked needsVerification where the program is in transition.",
  "STAKE EVIDENCE: 12-month CRO lockup, classic EU thresholds ~ Ruby EUR450,",
  "  Royal Indigo/Jade EUR4,500, Frosted Rose Gold/Icy White EUR45,000,",
  "  Obsidian EUR450,000; or subscription (Plus EUR3.99/mo or EUR39.90/yr;",
  "  Pro EUR24.99/mo or EUR249.90/yr). US Level Up subs from $4.99/mo.",
].join("\n");

const card: Partial<Card> & {
  name: string;
  slug: string;
  lifecycleStatus: Card["lifecycleStatus"];
  positioning: Card["positioning"];
  _status: "draft";
} = {
  name: "Crypto.com Card",
  slug: "crypto-com-card",
  lifecycleStatus: "active",
  _status: "draft",

  positioning: {
    tagline: "Reloadable crypto Visa with up to 5% CRO cashback, tiered by CRO stake",
    shortDescription:
      "Crypto.com's flagship card. In the EU, UK, APAC and parts of LATAM it is a prepaid, reloadable Visa earning 0%-5% back in CRO depending on your card tier / Level Up plan. Higher tiers require a 12-month CRO lockup or a paid subscription.",
    bestFor: "Crypto.com app users who hold CRO and want tiered crypto cashback on everyday spending.",
    warnings: [
      "In the US this is a different product: the Crypto.com Visa Signature(R) Credit Card (issued by Comenity Capital Bank), not the prepaid card described here.",
      "Top cashback rates (3%-5%) require locking up large amounts of CRO for 12 months or paying a subscription; the no-stake Basic/Midnight Blue tier earns 0%.",
      "Rewards and benefits are migrating to plan-based 'Level Up' tiers and vary by region; confirm current rates for your country before relying on them.",
    ],
    needsVerification: true,
  },

  basics: {
    issuer: "Crypto.com (EU: Foris; US credit card: Comenity Capital Bank)",
    network: "Visa",
    cardType: "prepaid", // EU/UK/APAC/LATAM; US variant is a credit card (see warnings)
    custodyModel: "provider_custody",
    fundingModel: "crypto_balance",
    needsVerification: true,
  },

  availability: {
    regions: ["US", "EU", "UK", "APAC", "LATAM"],
    countries: [],
    excludedCountries: [],
    usPersonSupport: "supported", // US served via the Visa Signature credit card
    sourceUrl: "https://crypto.com/cards",
    lastVerified: "2026-06-23",
    confidence: 80,
    needsVerification: true,
  },

  topUp: {
    methods: ["bank_transfer", "crypto_assets", "fiat_balance", "card_transfer"],
    currencies: ["EUR", "GBP", "USD"],
    stablecoins: ["USDC", "USDT"],
    chains: [],
    notes:
      "Top up from your Crypto.com app fiat/crypto balance. Credit/debit-card reloads carry a 1% fee; crypto and bank-transfer top-ups have no fee (EU schedule).",
    sourceUrl:
      "https://help.crypto.com/en/articles/3652696-how-do-i-top-up-my-crypto-com-prepaid-visa-card-eu-uk",
    lastVerified: "2026-06-23",
    confidence: 70,
    needsVerification: true,
  },

  compatibility: {
    supportedAssets: ["USDC", "USDT", "BTC", "ETH", "CRO"],
    supportedChains: ["Crypto.com account"],
    needsVerification: true,
  },

  fees: {
    monthly: "Free", // no monthly/annual card-maintenance fee; Level Up subscription is separate
    issuance: "EUR4.99 (Midnight Blue); EUR24.99 (Ruby Steel, waived with annual Level Up Plus)",
    annual: "Free",
    foreignExchange:
      "Midnight Blue: 0.2% within EU/UK, 2.0% outside; higher tiers: no FX fee (EU schedule)",
    cryptoConversion: "Unknown / needs verification",
    spending: "Free at point of sale",
    atm: "Free up to a monthly limit (EUR200 Midnight Blue up to EUR1,000 Obsidian), then 2%",
    atmNote:
      "Free monthly ATM limit by tier: Midnight EUR200, Ruby EUR400, Jade/Indigo EUR800, Icy/Rose EUR800, Obsidian EUR1,000; 2% on amounts above. EUR5/month inactivity fee after 12 months.",
    needsVerification: true,
  },

  features: {
    virtualCard: "yes",
    physicalCard: "yes",
    applePay: "yes",
    googlePay: "yes",
    atmWithdrawals: "yes",
    lockupRequired: "no", // Basic/Midnight Blue needs none; higher tiers require CRO lockup or subscription
    needsVerification: true,
  },

  cardRewards: {
    summary:
      "Up to 5% back in CRO on spending with the prepaid card, depending on card tier / Level Up plan. The no-stake Basic (Midnight Blue) tier earns 0%.",
    rate: "0%-5%",
    token: "CRO",
    cap: "Eligible spend capped by Level Up plan (Plus ~$1,250/mo, Pro ~$2,500/mo, Private unlimited)",
    notes: [
      "US Visa Signature credit card earns 1.5%-6% back in CRO instead.",
      "Reward rates are migrating to plan-based Level Up tiers and vary by region.",
    ],
    needsVerification: true,
  },

  tiers: [
    {
      id: TIER_ENTRY_ID,
      tierKey: "entry",
      name: "Midnight Blue (Basic)",
      level: "entry",
      networkTier: "Visa Classic",
      monthlyFee: 0, // confirmed free
      issuanceFee: 4.99, // EUR4.99 physical-card issuance (EU)
      requiresTokenLockup: "no",
      requiresSubscription: "no",
      lockupAmountNote: "No CRO lockup or subscription required.",
      minBalanceNote: null,
      physicalCardMaterial: "plastic",
      metalCardAvailable: "no",
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: null,
      metalCardReplacementFeeNote: "Card replacement EUR45.01 (EU).",
      cashbackBasePercent: 0,
      cashbackCapNote: "No card cashback on the no-stake Basic tier.",
      rewards: [],
      cashbackPrograms: [],
      sourceUrl:
        "https://help.crypto.com/en/articles/5977463-crypto-com-prepaid-visa-card-fees-and-limits-europe-applicable-to-europe-residential-address-users-only",
      lastVerified: "2026-06-23",
      confidence: 80,
      needsVerification: true,
    },
    {
      id: TIER_PREMIUM_ID,
      tierKey: "premium",
      name: "Ruby Steel - Obsidian (staked / Level Up)",
      level: "premium",
      networkTier: "Visa Platinum",
      monthlyFee: null, // varies: CRO lockup OR subscription (Plus EUR3.99/mo .. Pro EUR24.99/mo)
      issuanceFee: null, // Ruby EUR24.99 (waived w/ annual Plus); higher tiers vary
      requiresTokenLockup: "yes",
      requiresSubscription: "yes", // subscription is an alternative to lockup
      lockupAmountNote:
        "12-month CRO lockup (EU, approx): Ruby Steel EUR450, Royal Indigo/Jade Green EUR4,500, Frosted Rose Gold/Icy White EUR45,000, Obsidian EUR450,000. Alternatively a Level Up subscription (Plus EUR3.99/mo or EUR39.90/yr; Pro EUR24.99/mo or EUR249.90/yr).",
      minBalanceNote: null,
      physicalCardMaterial: "metal",
      metalCardAvailable: "yes",
      metalCardIncluded: "yes",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote:
        "Metal cards from Ruby Steel upward; higher tiers use premium metal finishes.",
      metalCardReplacementFeeNote: "Card replacement EUR50 (EU, non-Midnight tiers).",
      cashbackBasePercent: null, // varies by tier; see cashbackPrograms bands
      cashbackCapNote:
        "Eligible spend capped by Level Up plan: Plus ~$1,250/mo, Pro ~$2,500/mo, Private unlimited.",
      rewards: [],
      cashbackPrograms: [
        {
          programKey: "card-cro-cashback",
          name: "CRO card cashback (by tier)",
          category: "general",
          rewardAsset: "platform_token",
          rewardAssetSymbol: "CRO",
          valueBasis: "token_market_value",
          calculationMode: "whole_spend_tier",
          isDefault: true,
          merchantCategoryNote: "All purchases.",
          eligibleSpendNote:
            "Eligible spend capped by Level Up plan (Plus ~$1,250/mo, Pro ~$2,500/mo, Private unlimited).",
          exclusionNote: null,
          bands: [
            {
              bandKey: "ruby-steel",
              label: "Ruby Steel (lockup ~EUR450 / Level Up Plus)",
              cashbackPercent: 2,
              period: "transaction",
              conditionsNote: "12-month CRO lockup of ~EUR450 or Level Up Plus subscription.",
              needsVerification: true,
            },
            {
              bandKey: "royal-indigo-jade-green",
              label: "Royal Indigo / Jade Green (lockup ~EUR4,500 / Level Up Pro)",
              cashbackPercent: 3,
              period: "transaction",
              conditionsNote: "12-month CRO lockup of ~EUR4,500 or Level Up Pro subscription.",
              needsVerification: true,
            },
            {
              bandKey: "frosted-rose-gold-icy-white",
              label: "Frosted Rose Gold / Icy White (lockup ~EUR45,000)",
              cashbackPercent: 4,
              period: "transaction",
              conditionsNote: "12-month CRO lockup of ~EUR45,000 (Private tier).",
              needsVerification: true,
            },
            {
              bandKey: "obsidian",
              label: "Obsidian (lockup ~EUR450,000)",
              cashbackPercent: 5,
              period: "transaction",
              conditionsNote: "12-month CRO lockup of ~EUR450,000 (Private tier).",
              needsVerification: true,
            },
          ],
          capNote:
            "Reward rates are migrating to plan-based Level Up tiers ('up to 5% back') and vary by region; verify current rates per country.",
          conditionsNote: "Prepaid card (EU/UK/APAC/LATAM). US credit card earns 1.5%-6% in CRO.",
          sourceUrl: "https://help.crypto.com/en/articles/2742447-crypto-com-prepaid-card-rewards-benefits",
          lastVerified: "2026-06-23",
          confidence: "medium",
          needsVerification: true,
        },
      ],
      sourceUrl:
        "https://help.crypto.com/en/articles/12017612-level-up-rewards-and-benefits",
      lastVerified: "2026-06-23",
      confidence: 65,
      needsVerification: true,
    },
  ],

  links: {
    official: "https://crypto.com/cards",
    referral: null,
    fees: "https://help.crypto.com/en/articles/5977463-crypto-com-prepaid-visa-card-fees-and-limits-europe-applicable-to-europe-residential-address-users-only",
    eligibility: "https://help.crypto.com/en/articles/1345769-how-to-apply-for-a-crypto-com-prepaid-card",
    rewards: "https://help.crypto.com/en/articles/2742447-crypto-com-prepaid-card-rewards-benefits",
    terms: "https://help.crypto.com/en/articles/12017612-level-up-rewards-and-benefits",
    needsVerification: true,
  },

  editorial: {
    sourceQuality: "official",
    lastFullReview: "2026-06-23",
    needsVerification: true,
    criticalFieldsComplete: false,
    featured: false,
    color: "#103f68",
    publicNotes: ["Benefits, commitments, and limits vary by region and tier."],
    internalNotes,
    additionalSources: [
      { id: SOURCE_ID, label: "Crypto.com cards", url: "https://crypto.com/cards" },
      {
        label: "Level Up rewards & benefits (help center)",
        url: "https://help.crypto.com/en/articles/12017612-level-up-rewards-and-benefits",
      },
      {
        label: "US Visa Signature Credit Card",
        url: "https://crypto.com/us/cards",
      },
    ],
  },
};

export default card;
