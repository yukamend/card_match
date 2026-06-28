import type { Card } from "@/payload-types";

/**
 * Verified-fill draft for Plasma One (slug: plasma-one, db id 16).
 *
 * Authored from OFFICIAL Plasma sources, researched 2026-06-23. Per the
 * card-verified-fill playbook the researched/official value WINS on conflict
 * and overrides the prior (Telegram-seed) value; the original seed notes are
 * PRESERVED in editorial.internalNotes and the override audit is appended.
 * Fee numbers follow the convention: 0 = explicitly free, null = unknown.
 *
 * Sources:
 *  - https://www.plasma.org/personal (card landing; plasma.to/one redirects here)
 *  - https://www.plasma.org/plasma-one-rewards (rewards addendum)
 *  - https://www.plasma.org/plasma-one-cashback-and-referral-terms (cashback/caps/lock terms)
 *  - https://www.businesswire.com/news/home/20260619440985/en/ (launch announcement)
 *
 * Apply: payload run scripts/apply-verified-card.ts -- plasma-one
 */

const TIER_LITE_ID = "6a39469a25e8653fcf84ecc2"; // existing "default" tier → repurposed as Lite
const LITE_PROGRAM_ID = "6a39469a25e8653fcf84ecc1"; // existing "general-cashback" program
const LITE_BAND_ID = "6a39469a25e8653fcf84ecc0"; // existing band

// Preserve the original Telegram-seed internalNotes verbatim, then append audit.
const seedNotes = [
  "=== Telegram extraction seed (admin-only) ===",
  "Imported from data/import/payload_card_seed_from_telegram_exports.json",
  "All facts below are extraction leads — verify against official sources before publishing.",
  "Source quality: weak",
  "Seed note: Use as lead/enrichment seed only. Do not publish until verified.",
  "Evidence:",
  "- messages2.html#message1680 (22 September 2025) telegram_export: Plasma One described as app merging payment card with stablecoin transaction infrastructure; zero fees for USDT transfers, interest on stablecoins, cashback perks, available in 150 countries.",
  "Unmapped seed fields (no schema home): availability ~150 countries (verify list); availability/topUp/fees confidence = low.",
].join("\n");

const auditNotes = [
  "=== VERIFIED-FILL 2026-06-23 (official Plasma sources) — override audit ===",
  "Seed above was 'weak'; the following now override it from plasma.org/personal + rewards/terms pages.",
  "- basics: network was empty -> Visa; cardType unknown -> debit (stablecoin-backed); fundingModel unknown -> stablecoin (fund with USDT/USDC); custodyModel unknown -> provider_custody (INFERRED: app-managed neobank 'earn account', yield via DeFi protocols — not key-holding self-custody; verify).",
  "- issuer kept as 'Plasma' (brand). BIN issuer is Rain, a Visa Principal Member, under license from Visa.",
  "- AVAILABILITY CONFLICT (ranking-critical, left usPersonSupport='unknown'): plasma.org/personal and the launch coverage imply US is supported; multiple review sites state Plasma One is NOT available to US citizens/residents (attestation required at activation). Do NOT treat US as supported until confirmed from Plasma's own eligibility/terms. Sanctioned-country exclusions (Cuba, Iran, North Korea, Syria) are consistently reported and set in excludedCountries.",
  "- regions: was ['Other'] -> [EU, UK, LATAM, APAC, MEA, Africa] (Visa-accepted in 150+ countries); US deliberately omitted pending the conflict above.",
  "- compatibility: supportedAssets none -> [USDT, USDC]; supportedChains none -> [Plasma] (deposit chains beyond Plasma not confirmed).",
  "- fees: Plasma charges no additional fees; FX and bank-withdrawal PARTNER fees apply and are shown in-app before confirming (exact partner rates undisclosed — fees.needsVerification kept true). issuance: virtual free, physical where available.",
  "- features: virtualCard yes; physicalCard yes (where available); applePay yes (iOS, region-dependent); googlePay 'no' (officially 'coming', not yet live); atmWithdrawals yes (bank withdrawals via partner); lockupRequired 'no' at base (Lite) — Core/Platinum require a paid sub or XPL lock (see tiers).",
  "- rewards: XPL cashback, tiered. Lite 2% / Core 3% (+5% AI) / Platinum 4% (+10% AI, +10% flights). Monthly caps: $250 (Lite & Core 'One Card') / $1,000 (Platinum). Rates are 'variable and subject to change' per Plasma.",
  "- tiers: prior single 'default' tier repurposed as Lite (id/program/band reused); Core + Platinum added. Core = $120/yr OR 20,000 XPL locked 12mo; Platinum = 100,000 XPL locked 12mo. Locking confers no yield/governance beyond tier access. Platinum: 5.00% APY on first $500,000 in the earn account; general balance yield advertised 'up to 6%'.",
  "- editorial.sourceQuality: weak -> official; publicNotes replaced the Telegram-extraction placeholder.",
].join("\n");

export const plasmaOneVerified: Partial<Card> & {
  name: string;
  slug: string;
  lifecycleStatus: Card["lifecycleStatus"];
  positioning: Card["positioning"];
  _status: "draft";
} = {
  name: "Plasma One",
  slug: "plasma-one",
  lifecycleStatus: "active",
  _status: "draft",

  positioning: {
    tagline: "Stablecoin neobank with a Visa card and XPL cashback.",
    shortDescription:
      "A stablecoin neobank app: hold USDT/USDC, earn yield on balances, and spend via a Visa card with tiered XPL cashback.",
    bestFor: "Stablecoin holders who want yield plus card cashback",
    warnings: [
      "US availability is reported inconsistently across sources — verify eligibility before relying on it.",
    ],
    needsVerification: false,
  },

  basics: {
    issuer: "Plasma",
    network: "Visa",
    cardType: "debit",
    custodyModel: "provider_custody",
    fundingModel: "stablecoin",
    needsVerification: false,
  },

  availability: {
    regions: ["EU", "UK", "LATAM", "APAC", "MEA", "Africa"],
    countries: [],
    excludedCountries: ["Cuba", "Iran", "North Korea", "Syria"],
    usPersonSupport: "unknown",
    sourceUrl: "https://www.plasma.org/personal",
    lastVerified: "2026-06-23",
    confidence: 55,
    needsVerification: true,
  },

  compatibility: {
    supportedAssets: ["USDT", "USDC"],
    supportedChains: ["Plasma"],
    needsVerification: true,
  },

  fees: {
    monthly: "Free",
    annual: "Lite: free. Core: $120/yr or 20,000 XPL locked 12 months. Platinum: 100,000 XPL locked 12 months.",
    issuance: "Virtual card: free. Physical card: where available.",
    foreignExchange: "Plasma charges no FX fee; partner FX fees apply and are shown in-app before you confirm.",
    cryptoConversion: null,
    spending: null,
    atm: "Plasma charges no fee; partner/bank-withdrawal fees apply and are shown in-app before you confirm.",
    atmNote: "Exact partner fees are not published; shown per-transaction in the app.",
    needsVerification: true,
  },

  features: {
    virtualCard: "yes",
    physicalCard: "yes",
    applePay: "yes",
    googlePay: "no",
    atmWithdrawals: "yes",
    lockupRequired: "no",
    needsVerification: false,
  },

  cardRewards: {
    summary:
      "Tiered cashback paid in XPL: 2% (Lite), 3% + 5% on AI spend (Core), 4% + 10% on AI spend + 10% on flights (Platinum). Monthly caps $250 (Lite/Core) to $1,000 (Platinum). Earn yield on stablecoin balances.",
    rate: "2%-4% base (XPL); up to 10% on AI spend",
    token: "XPL",
    cap: "$250/mo (Lite & Core); $1,000/mo (Platinum)",
    notes: [
      "Cashback rates are variable and subject to change per Plasma's terms.",
      "Stablecoin balances earn yield (advertised up to ~6%; Platinum: 5.00% APY on the first $500,000).",
      "Google Pay is announced as coming; Apple Pay is live on iOS (region-dependent).",
    ],
    needsVerification: false,
  },

  tiers: [
    {
      id: TIER_LITE_ID,
      tierKey: "lite",
      name: "Lite",
      level: "entry",
      networkTier: "Unknown",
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
      cashbackBasePercent: 2,
      cashbackCapNote: "$250/month",
      rewards: [
        { category: "general_cashback", cashbackPercent: 2, capNote: "$250/month", conditionsNote: "Paid in XPL.", needsVerification: false },
      ],
      cashbackPrograms: [
        {
          id: LITE_PROGRAM_ID,
          programKey: "lite-general-cashback",
          name: "XPL cashback",
          category: "general",
          rewardAsset: "platform_token",
          rewardAssetSymbol: "XPL",
          valueBasis: "token_market_value",
          calculationMode: "marginal",
          isDefault: true,
          merchantCategoryNote: null,
          eligibleSpendNote: null,
          exclusionNote: null,
          bands: [
            {
              id: LITE_BAND_ID,
              bandKey: "lite-base",
              label: "Base rate",
              cashbackPercent: 2,
              appliesFromSpend: 0,
              appliesToSpend: null,
              spendCurrency: "USD",
              period: "monthly",
              capAmount: 250,
              capCurrency: "USD",
              capPeriod: "monthly",
              conditionsNote: "Paid in XPL; rates variable.",
              needsVerification: false,
            },
          ],
          capNote: "$250/month",
          conditionsNote: "Free tier; referral cashback 0.25%.",
          sourceUrl: "https://www.plasma.org/personal",
          lastVerified: "2026-06-23",
          confidence: "high",
          needsVerification: false,
        },
      ],
      sourceUrl: "https://www.plasma.org/personal",
      lastVerified: "2026-06-23",
      confidence: 75,
      needsVerification: false,
    },
    {
      tierKey: "core",
      name: "Core",
      level: "mid",
      networkTier: "Unknown",
      monthlyFee: 0,
      issuanceFee: 0,
      requiresTokenLockup: "yes",
      requiresSubscription: "yes",
      lockupAmountNote: "$120/yr or 20,000 XPL locked for 12 months.",
      minBalanceNote: null,
      physicalCardMaterial: "plastic",
      metalCardAvailable: "no",
      metalCardIncluded: "no",
      cashbackBasePercent: 3,
      cashbackCapNote: "$250/month",
      rewards: [
        { category: "general_cashback", cashbackPercent: 3, capNote: "$250/month", conditionsNote: "Paid in XPL.", needsVerification: false },
        { category: "ai_software", cashbackPercent: 5, capNote: "$250/month", conditionsNote: "Boosted rate on AI spend; paid in XPL.", needsVerification: false },
      ],
      cashbackPrograms: [
        {
          programKey: "core-general-cashback",
          name: "XPL cashback",
          category: "general",
          rewardAsset: "platform_token",
          rewardAssetSymbol: "XPL",
          valueBasis: "token_market_value",
          calculationMode: "marginal",
          isDefault: true,
          bands: [
            { bandKey: "core-base", label: "Base rate", cashbackPercent: 3, appliesFromSpend: 0, spendCurrency: "USD", period: "monthly", capAmount: 250, capCurrency: "USD", capPeriod: "monthly", conditionsNote: "Paid in XPL.", needsVerification: false },
          ],
          capNote: "$250/month",
          conditionsNote: "Requires $120/yr or 20,000 XPL locked 12mo. Includes ChatGPT Go; referral 1%.",
          sourceUrl: "https://www.plasma.org/personal/core",
          lastVerified: "2026-06-23",
          confidence: "high",
          needsVerification: false,
        },
        {
          programKey: "core-ai-cashback",
          name: "AI spend cashback",
          category: "ai_software",
          rewardAsset: "platform_token",
          rewardAssetSymbol: "XPL",
          valueBasis: "token_market_value",
          calculationMode: "marginal",
          isDefault: false,
          merchantCategoryNote: "AI software/services",
          bands: [
            { bandKey: "core-ai", label: "AI spend", cashbackPercent: 5, appliesFromSpend: 0, spendCurrency: "USD", period: "monthly", capAmount: 250, capCurrency: "USD", capPeriod: "monthly", conditionsNote: "Paid in XPL; promotional, subject to change.", needsVerification: true },
          ],
          capNote: "$250/month",
          conditionsNote: "Promotional AI-spend boost; verify current terms.",
          sourceUrl: "https://www.plasma.org/aicashback",
          lastVerified: "2026-06-23",
          confidence: "medium",
          needsVerification: true,
        },
      ],
      benefits: [
        {
          benefitKey: "core-chatgpt-go",
          name: "ChatGPT Go benefit",
          category: "ai_tools",
          amount: 8,
          currency: "USD",
          period: "monthly",
          valueBasis: "cash_equivalent",
          conditionsNote: "Included with Core tier where available; value may vary by market.",
          sourceUrl: "https://www.plasma.org/personal/core",
          lastVerified: "2026-06-23",
          confidence: "medium",
          needsVerification: true,
        },
      ],
      sourceUrl: "https://www.plasma.org/personal/core",
      lastVerified: "2026-06-23",
      confidence: 70,
      needsVerification: false,
    },
    {
      tierKey: "platinum",
      name: "Platinum",
      level: "premium",
      networkTier: "Unknown",
      monthlyFee: 0,
      issuanceFee: 0,
      requiresTokenLockup: "yes",
      requiresSubscription: "no",
      lockupAmountNote: "100,000 XPL locked for 12 months.",
      minBalanceNote: null,
      physicalCardMaterial: "plastic",
      metalCardAvailable: "unknown",
      metalCardIncluded: "unknown",
      cashbackBasePercent: 4,
      cashbackCapNote: "$1,000/month",
      rewards: [
        { category: "general_cashback", cashbackPercent: 4, capNote: "$1,000/month", conditionsNote: "Paid in XPL.", needsVerification: false },
        { category: "ai_software", cashbackPercent: 10, capNote: "$1,000/month", conditionsNote: "Boosted rate on AI spend; paid in XPL.", needsVerification: false },
        { category: "airlines_travel", cashbackPercent: 10, capNote: "Up to $600/year flight cashback", conditionsNote: "Flights; paid in XPL.", needsVerification: false },
      ],
      cashbackPrograms: [
        {
          programKey: "platinum-general-cashback",
          name: "XPL cashback",
          category: "general",
          rewardAsset: "platform_token",
          rewardAssetSymbol: "XPL",
          valueBasis: "token_market_value",
          calculationMode: "marginal",
          isDefault: true,
          bands: [
            { bandKey: "platinum-base", label: "Base rate", cashbackPercent: 4, appliesFromSpend: 0, spendCurrency: "USD", period: "monthly", capAmount: 1000, capCurrency: "USD", capPeriod: "monthly", conditionsNote: "Paid in XPL.", needsVerification: false },
          ],
          capNote: "$1,000/month",
          conditionsNote: "Requires 100,000 XPL locked 12mo. Bundles Claude Pro + ChatGPT Plus; 5.00% APY on first $500,000 in earn account.",
          sourceUrl: "https://www.plasma.org/personal/platinum",
          lastVerified: "2026-06-23",
          confidence: "high",
          needsVerification: false,
        },
        {
          programKey: "platinum-ai-cashback",
          name: "AI spend cashback",
          category: "ai_software",
          rewardAsset: "platform_token",
          rewardAssetSymbol: "XPL",
          valueBasis: "token_market_value",
          calculationMode: "marginal",
          isDefault: false,
          merchantCategoryNote: "AI software/services",
          bands: [
            { bandKey: "platinum-ai", label: "AI spend", cashbackPercent: 10, appliesFromSpend: 0, spendCurrency: "USD", period: "monthly", capAmount: 1000, capCurrency: "USD", capPeriod: "monthly", conditionsNote: "Paid in XPL; promotional, subject to change.", needsVerification: true },
          ],
          capNote: "$1,000/month",
          conditionsNote: "Promotional AI-spend boost; verify current terms.",
          sourceUrl: "https://www.plasma.org/aicashback",
          lastVerified: "2026-06-23",
          confidence: "medium",
          needsVerification: true,
        },
        {
          programKey: "platinum-flights-cashback",
          name: "Flights cashback",
          category: "airlines",
          rewardAsset: "platform_token",
          rewardAssetSymbol: "XPL",
          valueBasis: "token_market_value",
          calculationMode: "marginal",
          isDefault: false,
          merchantCategoryNote: "Airlines / flights",
          bands: [
            { bandKey: "platinum-flights", label: "Flights", cashbackPercent: 10, appliesFromSpend: 0, spendCurrency: "USD", period: "monthly", capAmount: 600, capCurrency: "USD", capPeriod: "annual", conditionsNote: "Up to $600/year flight cashback; paid in XPL.", needsVerification: true },
          ],
          capNote: "Up to $600/year",
          conditionsNote: "Flight-spend boost; verify current terms.",
          sourceUrl: "https://www.plasma.org/personal/platinum",
          lastVerified: "2026-06-23",
          confidence: "medium",
          needsVerification: true,
        },
      ],
      benefits: [
        {
          benefitKey: "platinum-ai-subscriptions",
          name: "Claude Pro and ChatGPT Plus benefits",
          category: "ai_tools",
          amount: 40,
          currency: "USD",
          period: "monthly",
          valueBasis: "cash_equivalent",
          conditionsNote: "Bundled AI subscriptions; shown as bounded value because the user may not use both services.",
          sourceUrl: "https://www.plasma.org/personal/platinum",
          lastVerified: "2026-06-23",
          confidence: "medium",
          needsVerification: true,
        },
      ],
      sourceUrl: "https://www.plasma.org/personal/platinum",
      lastVerified: "2026-06-23",
      confidence: 70,
      needsVerification: false,
    },
  ],

  links: {
    official: "https://www.plasma.org/personal",
    referral: null,
    fees: null,
    eligibility: null,
    rewards: "https://www.plasma.org/plasma-one-rewards",
    terms: "https://www.plasma.org/plasma-one-cashback-and-referral-terms",
    needsVerification: false,
  },

  editorial: {
    sourceQuality: "official",
    lastFullReview: "2026-06-23",
    needsVerification: false,
    featured: false,
    color: "blue",
    publicNotes: [
      "Stablecoin neobank: hold USDT/USDC, earn yield, and spend via a Visa card.",
      "Cashback is paid in XPL and varies by tier (2%-4% base, up to 10% on AI spend); rates are subject to change.",
      "Google Pay is not yet available (announced as coming); Apple Pay is supported on iOS.",
    ],
    internalNotes: `${seedNotes}\n\n${auditNotes}`,
    additionalSources: [
      { label: "Plasma One (official)", url: "https://www.plasma.org/personal" },
      { label: "Plasma One Rewards Addendum", url: "https://www.plasma.org/plasma-one-rewards" },
      { label: "Plasma One Cashback & Referral Terms", url: "https://www.plasma.org/plasma-one-cashback-and-referral-terms" },
      { label: "Launch announcement (Business Wire)", url: "https://www.businesswire.com/news/home/20260619440985/en/Plasma-One-Launches-to-Herald-a-New-Era-of-Stablecoin-Banking" },
    ],
  },

  topUp: {
    methods: ["stablecoins", "crypto_assets", "bank_transfer"],
    currencies: [],
    stablecoins: ["USDT", "USDC"],
    chains: ["Plasma"],
    notes:
      "Fund with USDT/USDC; balances earn yield (up to ~6%; Platinum 5.00% APY on the first $500,000). Zero fees for USDT transfers on Plasma; partner fees for FX/bank withdrawals shown in-app. Bank/deposit rails and supported deposit chains beyond Plasma need verification.",
    sourceUrl: "https://www.plasma.org/personal",
    lastVerified: "2026-06-23",
    confidence: 55,
    needsVerification: true,
  },
};

export default plasmaOneVerified;
