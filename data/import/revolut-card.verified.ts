import type { Card } from "@/payload-types";

/**
 * VERIFIED-FILL draft for Revolut (slug: revolut-card).
 * Official sources only (revolut.com / help.revolut.com). Apply with:
 *   payload run scripts/apply-verified-card.ts -- revolut-card [--dry-run]
 *
 * IMPORTANT POSITIONING: Revolut is a fiat neobank. The card is a fiat
 * debit card (a credit card also exists in the US) — you spend fiat from
 * your Revolut balance, NOT crypto directly. Crypto (buy/sell/stake via
 * Revolut X and in-app crypto) is held CUSTODIALLY by Revolut; to spend
 * it you must first sell it to fiat. This is NOT a self-custodial
 * crypto-spending card. See internalNotes + positioning.warnings.
 */

// Reuse the existing entry tier id for the Standard (free) plan; the other
// four plans are added with stable ids.
const STANDARD_TIER_ID = "revolut-card-default";

const internalNotes = [
  "VERIFIED-FILL 2026-06-27 (official sources only: revolut.com, help.revolut.com).",
  "NEW card created by runner; this is the first verified draft.",
  "",
  "TIER REBUILD 2026-06-28: card was previously modelled as a SINGLE default",
  "  tier. Re-authored into FIVE tiers, one per real Revolut personal plan:",
  "  Standard (free, entry) -> Plus -> Premium -> Metal -> Ultra (elite).",
  "  Reused existing tier id 'revolut-card-default' for Standard; added",
  "  'revolut-card-plus' / '-premium' / '-metal' / '-ultra'. These are",
  "  SUBSCRIPTION plans (requiresSubscription 'yes' on paid plans, 'no' on",
  "  Standard); NO token lockup -> requiresTokenLockup 'no', lockupAmount /",
  "  lockupCurrency null on every tier.",
  "",
  "PER-PLAN MONTHLY FEES (canonical = UK published figures; vary by region):",
  "- Standard: free (0); Plus GBP 3.99/mo (~GBP 40/yr); Premium GBP 7.99/mo",
  "  (~GBP 80/yr); Metal GBP 14.99/mo (~GBP 140/yr); Ultra GBP 55/mo",
  "  (~GBP 540/yr). EU euro pricing differs (e.g. IE Premium EUR 8.99/mo,",
  "  Metal EUR 15.99/mo); US differs again (Metal ~$16.99/mo or $149.99/yr).",
  "  monthlyFee on each tier is the GBP figure as a numeric placeholder;",
  "  region variance is unverified -> each paid tier kept needsVerification.",
  "",
  "PER-PLAN RevPoints EARN RATES (UK published, vary by region):",
  "- Standard 1 pt / GBP 10; Plus per Standard rate; Premium 1 pt / GBP 4;",
  "  Metal 1 pt / GBP 2; Ultra 1 pt / GBP 1. Card cashback was largely",
  "  replaced by RevPoints in 2024; remaining cashback is partner/Pro-specific.",
  "  Rates captured as tier notes, not as structured cashbackPrograms (these",
  "  are points-earn rates, not a cashback %). Per-tier needsVerification kept.",
  "",
  "CUSTODY / FUNDING DISTINCTION (critical):",
  "- Revolut is primarily a fiat neobank. The Revolut card is a FIAT debit card",
  "  (Visa/Mastercard); a Revolut Credit Card also exists in some markets incl. US.",
  "- Spending is funded from the fiat balance (fundingModel: 'unknown' set to",
  "  reflect there is no crypto/stablecoin card funding rail — closest enum is not",
  "  'crypto_balance'/'stablecoin'; left 'unknown' since none of the crypto enums apply).",
  "- Crypto is held CUSTODIALLY in-app (Revolut decides hot/cold storage). To spend",
  "  crypto you must sell it to fiat first; the card does not draw on crypto directly.",
  "  Hence cardType: 'debit', custodyModel: 'provider_custody'.",
  "",
  "REWARDS: RevPoints loyalty programme (earn on eligible spend; redeem as discounts /",
  "  toward travel). Some plans add cashback. Ineligible spend: ATM, P2P, FX, utilities,",
  "  schools, certain insurance. Per-plan rates NOT verified -> cardRewards.needsVerification.",
  "",
  "CRYPTO REGION SPLIT: crypto availability/features differ by region. US crypto is",
  "  offered via a separate Revolut entity and differs from EU/UK (asset lists, staking",
  "  availability vary). Staking: you remain beneficial owner but assets are custodial",
  "  and locked during stake/unstake. supportedAssets left [] (not enumerated from one",
  "  authoritative list) -> compatibility.needsVerification.",
  "",
  "REGIONS: card usable anywhere Visa/Mastercard accepted (minus sanctioned/restricted",
  "  list). Account availability spans US, UK, EEA (EU), and APAC (e.g. AU, NZ, JP, SG).",
  "  Mapped to canonical regions US/UK/EU/APAC. Did not assert LATAM/MEA/Africa account",
  "  availability without an official source.",
  "",
  "editorial.color: 'navy' chosen as closest enum to Revolut brand (Revolut uses a dark",
  "  navy/near-black, real brand hex approx #191c1f / dark; accent gradients vary).",
  "",
  "Per-plan fee schedule, exact local plan pricing, full crypto asset lists, and per-plan",
  "  cashback rates remain unverified -> needsVerification flags retained on those sections.",
].join("\n");

const card: Partial<Card> & {
  name: string;
  slug: string;
  lifecycleStatus: Card["lifecycleStatus"];
  positioning: Card["positioning"];
  _status: "draft";
} = {
  name: "Revolut",
  slug: "revolut-card",
  lifecycleStatus: "active",
  _status: "draft",

  positioning: {
    tagline: "Fiat neobank card with custodial in-app crypto",
    shortDescription:
      "Revolut is a fiat neobank. Its Visa/Mastercard card spends fiat from your account balance, not crypto. You can buy, sell, and stake crypto in-app (Revolut X / in-app crypto), but it is held custodially by Revolut and must be sold to fiat before you can spend it. Multiple plan tiers (Standard, Plus, Premium, Metal, Ultra) add RevPoints earn rates and, on higher tiers, cashback.",
    bestFor:
      "Mainstream users who want a multi-currency fiat card with optional custodial crypto buy/sell/staking in the same app — not on-chain or self-custodial spending.",
    warnings: [
      "Not a self-custodial crypto-spending card: crypto is held custodially by Revolut and must be sold to fiat before the card can spend it.",
      "The card itself is a fiat debit card (a credit card also exists in some markets, incl. the US); it does not draw directly from a crypto balance.",
      "Crypto features and supported assets differ by region — US crypto is provided via a separate Revolut entity and differs from EU/UK.",
      "Per-plan pricing, fees, and cashback/RevPoints rates vary by region and plan and are not yet verified.",
    ],
    needsVerification: true,
  },

  basics: {
    issuer: "Revolut",
    network: "Visa / Mastercard",
    cardType: "debit", // fiat debit; a credit card also exists in some markets (US)
    custodyModel: "provider_custody", // crypto held custodially by Revolut in-app
    fundingModel: "unknown", // card funded from fiat balance; no crypto/stablecoin enum applies
    needsVerification: true,
  },

  availability: {
    regions: ["US", "UK", "EU", "APAC"], // canonical vocab; account availability per official footprint
    countries: [],
    excludedCountries: [],
    usPersonSupport: "supported", // Revolut operates in the US (crypto via separate US entity)
    sourceUrl: "https://www.revolut.com/en-US/our-pricing-plans/",
    lastVerified: "2026-06-27",
    confidence: 60,
    needsVerification: true,
  },

  topUp: {
    methods: ["bank_transfer", "fiat_balance", "card_transfer"], // fiat funding; card is not crypto-funded
    currencies: [],
    stablecoins: [],
    chains: [],
    notes:
      "Card spends fiat from the Revolut balance. Top up via bank transfer, debit/credit card, or Apple Pay / Google Pay. Crypto cannot fund card spend directly; it must be sold to fiat in-app first.",
    sourceUrl:
      "https://help.revolut.com/en-US/help/adding-money/with-card/add-money-with-apple-pay-or-google-pay/",
    lastVerified: "2026-06-27",
    confidence: 60,
    needsVerification: true,
  },

  compatibility: {
    supportedAssets: [], // crypto asset list varies by region; not enumerated from one authoritative source
    supportedChains: [],
    needsVerification: true,
  },

  fees: {
    monthly: "Free on Standard; paid plans (Plus, Premium, Metal, Ultra) carry a monthly fee that varies by region.",
    issuance: null,
    annual: null,
    foreignExchange: null,
    cryptoConversion: null,
    spending: null,
    atm: null,
    atmNote:
      "ATM withdrawals are subject to plan-based fair-usage limits and fees; exact limits/fees vary by plan and region (unverified).",
    needsVerification: true,
  },

  features: {
    virtualCard: "yes",
    physicalCard: "yes",
    applePay: "yes",
    googlePay: "yes",
    atmWithdrawals: "yes",
    lockupRequired: "no", // no crypto/token lockup required to hold or use the card
    needsVerification: true,
  },

  cardRewards: {
    summary:
      "RevPoints loyalty programme: earn points on eligible spend (higher rates on paid plans), redeemable as discounts / toward travel. Some plans add cashback. Ineligible spend includes ATM, P2P, FX, utilities, schools, and certain insurance.",
    rate: null, // per-plan earn/cashback rates not verified
    token: "RevPoints",
    cap: null,
    notes: [
      "RevPoints are a fiat-equivalent loyalty currency, not crypto.",
      "Cashback/RevPoints rates are weighted toward higher plans (esp. Metal/Ultra); exact per-plan rates unverified.",
    ],
    needsVerification: true,
  },

  tiers: [
    {
      id: STANDARD_TIER_ID, // reused existing entry tier id
      tierKey: "standard",
      name: "Standard",
      level: "entry",
      networkTier: "Unknown",
      monthlyFee: 0, // Standard plan is free
      issuanceFee: null,
      requiresTokenLockup: "no",
      requiresSubscription: "no", // free plan, no subscription
      lockupAmount: null,
      lockupCurrency: null,
      lockupAmountNote: null,
      minBalanceNote: null,
      physicalCardMaterial: "plastic",
      metalCardAvailable: "no", // metal card requires the paid Metal plan
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote:
        "Metal/Ultra design cards require upgrading to the paid Metal or Ultra plan.",
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: null, // points-based earn, not a cashback %
      cashbackCapNote: null,
      rewards: [],
      cashbackPrograms: [],
      sourceUrl: "https://www.revolut.com/our-pricing-plans/",
      lastVerified: "2026-06-28",
      confidence: 55,
      needsVerification: true,
    },
    {
      id: "revolut-card-plus",
      tierKey: "plus",
      name: "Plus",
      level: "mid",
      networkTier: "Unknown",
      monthlyFee: 3.99, // UK GBP 3.99/mo (~GBP 40/yr); varies by region
      issuanceFee: null,
      requiresTokenLockup: "no",
      requiresSubscription: "yes",
      lockupAmount: null,
      lockupCurrency: null,
      lockupAmountNote: null,
      minBalanceNote:
        "GBP 3.99/mo (UK). EU/US pricing differs by region/currency (unverified).",
      physicalCardMaterial: "plastic",
      metalCardAvailable: "no",
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: null,
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: null,
      cashbackCapNote: null,
      rewards: [],
      cashbackPrograms: [],
      sourceUrl: "https://www.revolut.com/legal/plus-fees/",
      lastVerified: "2026-06-28",
      confidence: 50,
      needsVerification: true,
    },
    {
      id: "revolut-card-premium",
      tierKey: "premium",
      name: "Premium",
      level: "premium",
      networkTier: "Unknown",
      monthlyFee: 7.99, // UK GBP 7.99/mo (~GBP 80/yr); EU e.g. EUR 8.99/mo
      issuanceFee: null,
      requiresTokenLockup: "no",
      requiresSubscription: "yes",
      lockupAmount: null,
      lockupCurrency: null,
      lockupAmountNote: null,
      minBalanceNote:
        "GBP 7.99/mo (UK); EU e.g. EUR 8.99/mo. Pricing varies by region (unverified).",
      physicalCardMaterial: "plastic",
      metalCardAvailable: "no",
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: null,
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: null,
      cashbackCapNote:
        "RevPoints earn ~1 pt per GBP 4 spent (UK, vs 1 per GBP 10 on Standard). Unverified per region.",
      rewards: [],
      cashbackPrograms: [],
      sourceUrl: "https://www.revolut.com/legal/premium-fees/",
      lastVerified: "2026-06-28",
      confidence: 50,
      needsVerification: true,
    },
    {
      id: "revolut-card-metal",
      tierKey: "metal",
      name: "Metal",
      level: "premium",
      networkTier: "Unknown",
      monthlyFee: 14.99, // UK GBP 14.99/mo (~GBP 140/yr); EU e.g. EUR 15.99/mo; US ~$16.99/mo
      issuanceFee: null,
      requiresTokenLockup: "no",
      requiresSubscription: "yes",
      lockupAmount: null,
      lockupCurrency: null,
      lockupAmountNote: null,
      minBalanceNote:
        "GBP 14.99/mo (UK); EU e.g. EUR 15.99/mo; US ~$16.99/mo or $149.99/yr. Varies by region (unverified).",
      physicalCardMaterial: "metal",
      metalCardAvailable: "yes",
      metalCardIncluded: "yes", // metal card is the headline benefit of this plan
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote:
        "Exclusive metal card included with the Metal plan.",
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: null,
      cashbackCapNote:
        "RevPoints earn ~1 pt per GBP 2 spent (UK, vs 1 per GBP 10 on Standard). Unverified per region.",
      rewards: [],
      cashbackPrograms: [],
      sourceUrl: "https://www.revolut.com/legal/metal-fees/",
      lastVerified: "2026-06-28",
      confidence: 50,
      needsVerification: true,
    },
    {
      id: "revolut-card-ultra",
      tierKey: "ultra",
      name: "Ultra",
      level: "elite",
      networkTier: "Unknown",
      monthlyFee: 55, // UK GBP 55/mo (~GBP 540/yr); top tier, varies by region
      issuanceFee: null,
      requiresTokenLockup: "no",
      requiresSubscription: "yes",
      lockupAmount: null,
      lockupCurrency: null,
      lockupAmountNote: null,
      minBalanceNote:
        "GBP 55/mo (UK, ~GBP 540/yr). Pricing varies by region/currency (unverified).",
      physicalCardMaterial: "metal",
      metalCardAvailable: "yes",
      metalCardIncluded: "yes", // platinum/metal Ultra card included
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote:
        "Exclusive platinum Ultra card included with the Ultra plan.",
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: null,
      cashbackCapNote:
        "RevPoints earn ~1 pt per GBP 1 spent (UK, best rate). Plus lifestyle perks (lounge access, eSIM data, partner subscriptions). Unverified per region.",
      rewards: [],
      cashbackPrograms: [],
      sourceUrl: "https://www.revolut.com/legal/ultra-fees/",
      lastVerified: "2026-06-28",
      confidence: 50,
      needsVerification: true,
    },
  ],

  links: {
    official: "https://www.revolut.com/",
    referral: null,
    fees: "https://www.revolut.com/en-US/legal/standard-fees/",
    eligibility: null,
    rewards: "https://www.revolut.com/revolut-pay/",
    terms: "https://www.revolut.com/legal/cryptocurrency-terms/",
    needsVerification: true,
  },

  editorial: {
    sourceQuality: "official",
    lastFullReview: "2026-06-27",
    needsVerification: true,
    criticalFieldsComplete: false,
    featured: false,
    color: "navy", // closest enum to Revolut's dark navy/near-black brand (real hex approx #191c1f)
    publicNotes: [],
    internalNotes,
    additionalSources: [
      {
        label: "Revolut pricing plans (Standard / Plus / Premium / Metal / Ultra)",
        url: "https://www.revolut.com/en-US/our-pricing-plans/",
      },
      {
        label: "Revolut Cryptocurrency Terms (custody, staking)",
        url: "https://www.revolut.com/legal/cryptocurrency-terms/",
      },
      {
        label: "Crypto staking basics (beneficial ownership, lock periods)",
        url: "https://help.revolut.com/help/wealth/cryptocurrencies/crypto-staking/crypto-staking-basics/what-is-staking/",
      },
      {
        label: "Where can I use my Revolut card? (network / restricted countries)",
        url: "https://help.revolut.com/en-US/help/card-payments-withdrawals/help-with-a-transaction/which-countries-can-i-use-my-revolut-cards-in/",
      },
      {
        label: "Personal Fees (Standard Plan)",
        url: "https://www.revolut.com/en-US/legal/standard-fees/",
      },
    ],
  },
};

export default card;
