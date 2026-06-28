import type { Card } from "@/payload-types";

/**
 * VERIFIED-FILL draft for the Nexo Card.
 * Authored from OFFICIAL sources only (nexo.com / support.nexo.com).
 * Apply with: payload run scripts/apply-verified-card.ts -- nexo-card [--dry-run]
 */

// Reuse existing child-row ids from scripts/card-snapshot.sql so arrays update in place.
const TIER_ID = "6a36d656cabef948aab36dda"; // existing tier (tierKey "standard")
const SOURCE_ID = "6a36d656cabef948aab36ddb"; // existing source ("Nexo Card website")

const internalNotes = [
  "VERIFIED-FILL 2026-06-27 (official sources only: nexo.com/crypto-card, support.nexo.com).",
  "",
  "Card mechanics: Nexo Card is a dual-mode crypto Mastercard issued by DiPocket UAB.",
  "  - Credit Mode: borrow against crypto collateral without selling (crypto-backed credit line);",
  "    earns crypto cashback on purchases.",
  "  - Debit Mode: spend digital-asset balance directly while it keeps earning interest; no cashback in debit mode.",
  "  This dual nature is why basics.cardType=hybrid and fundingModel=credit_line (kept from existing record).",
  "",
  "Cashback (standing rates, by Nexo Loyalty Tier, paid in NEXO Token OR Bitcoin):",
  "  - Platinum: 2.0% NEXO / 0.5% BTC (>=10% of portfolio held in NEXO Token)",
  "  - Gold:     1.0% NEXO / 0.3% BTC (>=5%)",
  "  - Silver:   0.7% NEXO / 0.2% BTC (>=1%)",
  "  - Base:     0.5% NEXO / 0.1% BTC",
  "  Cashback earned only in Credit Mode. Physical card + >=$5,000 balance required for cashback eligibility.",
  "  Modeled cashbackBasePercent=0.5 (Base tier floor). Tier ladder captured in cashbackProgram bands.",
  "  NOTE: nexo.com blog advertises 'up to 6% cashback' — that is a promotional first-transaction offer,",
  "  not a standing rate; standing max is 2% (NEXO) at Platinum. Not modeled as the base rate.",
  "",
  "Fees (no monthly/annual/inactivity fee — confirmed Free):",
  "  - FX: weekdays EEA/UK/CH 0.2%, ROW 2%; weekends EEA/UK/CH 0.7%, ROW 2.5%.",
  "    (nexo.com/crypto-card previously summarized 'no FX up to EUR10,000/month'; the current detailed",
  "    fee table supersedes that — recorded percentages win per playbook conflict rule.)",
  "  - ATM: free monthly allowance scales by tier (Platinum EUR2,000/GBP1,800; Gold EUR1,000/GBP900;",
  "    Silver EUR400/GBP360; Base EUR200/GBP180); fees apply above allowance. Exact over-limit % not verified.",
  "  - Virtual card: instant; min $50 balance to activate. Physical card: free shipping, requires >=$5,000 balance.",
  "  - issuanceFee left null (issuance/replacement fee not confirmed from a single official figure).",
  "",
  "Availability: citizens/residents of selected European countries — EEA + United Kingdom.",
  "  NOT available in the US (usPersonSupport=blocked). EEA+CH -> EU, UK -> UK per canonical vocab.",
  "  Exact per-country list not enumerated here (needsVerification on availability).",
  "",
  "Override audit (existing record had empty/unset values; researched official values fill them):",
  "  - fees.monthly: was <empty> -> 'Free'",
  "  - cardRewards.rate: was <empty> -> 'Up to 2% in NEXO Token / 0.5% in BTC (Platinum tier, Credit Mode)'",
  "  - editorial.sourceQuality: was <empty> -> 'official'",
  "  - tier monthlyFee/issuanceFee: was <empty> -> 0 / null",
  "",
  "Sources:",
  "  - https://nexo.com/crypto-card",
  "  - https://support.nexo.com/article/what-are-the-limits-and-fees-of-the-nexo-card",
  "  - https://support.nexo.com/article/who-can-order-the-nexo-card",
  "  - https://support.nexo.com/article/how-does-the-nexo-card-work-in-credit-mode",
  "  - https://support.nexo.com/article/how-does-the-nexo-card-work-in-debit-mode",
  "  - https://support.nexo.com/article/what-crypto-rewards-will-i-get-with-my-nexo-card",
  "  - https://nexo.com/loyalty",
].join("\n");

const card: Partial<Card> & {
  name: string;
  slug: string;
  lifecycleStatus: Card["lifecycleStatus"];
  positioning: Card["positioning"];
  _status: "draft";
} = {
  name: "Nexo Card",
  slug: "nexo-card",
  lifecycleStatus: "active",
  _status: "draft",

  positioning: {
    tagline: "A dual-mode crypto Mastercard: borrow against your crypto or spend it directly.",
    shortDescription:
      "The Nexo Card is a crypto-backed Mastercard that switches between Credit Mode (spend a credit line secured by your crypto and earn up to 2% cashback) and Debit Mode (spend your digital-asset balance directly while it keeps earning interest). Issued by DiPocket UAB; available across the EEA and the UK, not in the US.",
    bestFor: "Existing Nexo users in Europe/UK who want to spend against crypto collateral without selling.",
    warnings: [
      "Not available to US persons.",
      "Cashback is earned only in Credit Mode; Debit Mode purchases earn no cashback.",
      "Top cashback rates and the physical card require holding NEXO Tokens and a $5,000+ balance.",
    ],
    needsVerification: false,
  },

  basics: {
    issuer: "DiPocket UAB",
    network: "Mastercard",
    cardType: "hybrid",
    custodyModel: "provider_custody",
    fundingModel: "credit_line",
    needsVerification: false,
  },

  availability: {
    regions: ["EU", "UK"],
    countries: [],
    excludedCountries: ["US"],
    usPersonSupport: "blocked",
    sourceUrl: "https://support.nexo.com/article/who-can-order-the-nexo-card",
    lastVerified: "2026-06-27",
    confidence: 80,
    needsVerification: true,
  },

  topUp: {
    methods: ["bank_transfer", "stablecoins", "crypto_assets"],
    currencies: ["EUR", "GBP"],
    stablecoins: ["USDT", "USDC"],
    chains: [],
    notes:
      "Card is funded from the Nexo account: Debit Mode spends the digital-asset/fiat balance; Credit Mode draws a crypto-backed credit line. Stablecoin list not exhaustively confirmed.",
    sourceUrl: "https://nexo.com/crypto-card",
    lastVerified: "2026-06-27",
    confidence: null,
    needsVerification: true,
  },

  compatibility: {
    supportedAssets: ["BTC", "ETH", "USDT", "USDC", "NEXO"],
    supportedChains: [],
    needsVerification: true,
  },

  fees: {
    monthly: "Free",
    issuance: null,
    annual: "Free",
    foreignExchange:
      "Weekdays: 0.2% in EEA/UK/CH, 2% rest of world. Weekends: 0.7% in EEA/UK/CH, 2.5% rest of world.",
    cryptoConversion: null,
    spending: "No monthly, annual, or inactivity fee.",
    atm: "Free monthly ATM allowance by Loyalty Tier (Platinum EUR2,000/GBP1,800; Gold EUR1,000/GBP900; Silver EUR400/GBP360; Base EUR200/GBP180); fees apply above the allowance.",
    atmNote: "Over-limit ATM fee percentage not confirmed from official sources.",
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
      "Up to 2% crypto cashback in Credit Mode, paid in NEXO Token (or up to 0.5% in Bitcoin), scaling with Nexo Loyalty Tier. No cashback in Debit Mode.",
    rate: "Up to 2% in NEXO Token / 0.5% in BTC (Platinum tier, Credit Mode)",
    token: "NEXO",
    cap: null,
    notes: [
      "Cashback rate depends on Loyalty Tier (Base 0.5% / Silver 0.7% / Gold 1% / Platinum 2% in NEXO Token).",
      "Cashback is earned only on Credit Mode purchases.",
      "Choose payout in NEXO Token or Bitcoin; switchable anytime.",
      "Requires a physical card and a $5,000+ account balance for cashback eligibility.",
    ],
    needsVerification: false,
  },

  tiers: [
    {
      id: TIER_ID,
      tierKey: "base",
      name: "Base",
      level: "entry",
      networkTier: "Mastercard Standard",
      monthlyFee: 0,
      issuanceFee: null,
      requiresTokenLockup: "no",
      requiresSubscription: "no",
      lockupAmount: null,
      lockupCurrency: "NEXO",
      lockupAmountNote:
        "Base tier requires no NEXO holding. Higher loyalty tiers are unlocked by holding NEXO Token as a share of portfolio (Silver >=1%, Gold >=5%, Platinum >=10%).",
      minBalanceNote:
        "Min $50 balance to activate the virtual card; $5,000+ balance required for the physical card and cashback eligibility.",
      physicalCardMaterial: "plastic",
      metalCardAvailable: "no",
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: null,
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: 0.5,
      cashbackCapNote:
        "Base tier 0.5%, up to 2% (NEXO Token) at Platinum tier; cashback in Credit Mode only.",
      rewards: [],
      cashbackPrograms: [
        {
          programKey: "nexo-loyalty-cashback",
          name: "Nexo Loyalty cashback (Credit Mode)",
          category: "general",
          rewardAsset: "platform_token",
          rewardAssetSymbol: "NEXO",
          isDefault: true,
          merchantCategoryNote:
            "Earned on Credit Mode purchases; some merchant categories are excluded (see Nexo Help Center).",
          eligibleSpendNote:
            "Requires a physical card and a $5,000+ account balance. No cashback in Debit Mode.",
          exclusionNote:
            "No cashback in Debit Mode; certain merchant categories ineligible.",
          bands: [
            {
              bandKey: "base",
              label: "Base tier",
              cashbackPercent: 0.5,
              appliesFromSpend: null,
              appliesToSpend: null,
              spendCurrency: null,
              period: "transaction",
              capAmount: null,
              capCurrency: null,
              capPeriod: null,
              conditionsNote: "0.1% if paid in BTC instead of NEXO Token.",
              needsVerification: false,
            },
          ],
          capNote: null,
          conditionsNote: "Base tier standing rate; excludes promotional 'up to 6%' first-transaction offer.",
          sourceUrl: "https://nexo.com/crypto-card",
          lastVerified: "2026-06-27",
          confidence: "high",
          needsVerification: false,
        },
      ],
      sourceUrl: "https://nexo.com/crypto-card",
      lastVerified: "2026-06-27",
      confidence: 80,
      needsVerification: false,
    },
    {
      id: "nexo-card-silver",
      tierKey: "silver",
      name: "Silver",
      level: "mid",
      networkTier: "Mastercard Standard",
      monthlyFee: 0,
      issuanceFee: null,
      requiresTokenLockup: "yes",
      requiresSubscription: "no",
      lockupAmount: null, // ratio, not a fixed token count
      lockupCurrency: "NEXO",
      lockupAmountNote: "Requires NEXO Token >= 1% of portfolio balance.",
      minBalanceNote: "Physical card + $5,000+ balance required for cashback eligibility.",
      physicalCardMaterial: "plastic",
      metalCardAvailable: "no",
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: null,
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: 0.7,
      cashbackCapNote: "0.7% in NEXO Token (0.2% if paid in BTC); Credit Mode only.",
      rewards: [],
      cashbackPrograms: [],
      sourceUrl: "https://nexo.com/loyalty",
      lastVerified: "2026-06-27",
      confidence: 80,
      needsVerification: false,
    },
    {
      id: "nexo-card-gold",
      tierKey: "gold",
      name: "Gold",
      level: "premium",
      networkTier: "Mastercard Standard",
      monthlyFee: 0,
      issuanceFee: null,
      requiresTokenLockup: "yes",
      requiresSubscription: "no",
      lockupAmount: null,
      lockupCurrency: "NEXO",
      lockupAmountNote: "Requires NEXO Token >= 5% of portfolio balance.",
      minBalanceNote: "Physical card + $5,000+ balance required for cashback eligibility.",
      physicalCardMaterial: "plastic",
      metalCardAvailable: "no",
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: null,
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: 1,
      cashbackCapNote: "1% in NEXO Token (0.3% if paid in BTC); Credit Mode only.",
      rewards: [],
      cashbackPrograms: [],
      sourceUrl: "https://nexo.com/loyalty",
      lastVerified: "2026-06-27",
      confidence: 80,
      needsVerification: false,
    },
    {
      id: "nexo-card-platinum",
      tierKey: "platinum",
      name: "Platinum",
      level: "elite",
      networkTier: "Mastercard Standard",
      monthlyFee: 0,
      issuanceFee: null,
      requiresTokenLockup: "yes",
      requiresSubscription: "no",
      lockupAmount: null,
      lockupCurrency: "NEXO",
      lockupAmountNote: "Requires NEXO Token >= 10% of portfolio balance.",
      minBalanceNote: "Physical card + $5,000+ balance required for cashback eligibility.",
      physicalCardMaterial: "plastic",
      metalCardAvailable: "no",
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: null,
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: 2,
      cashbackCapNote: "2% in NEXO Token (0.5% if paid in BTC); Credit Mode only.",
      rewards: [],
      cashbackPrograms: [],
      sourceUrl: "https://nexo.com/loyalty",
      lastVerified: "2026-06-27",
      confidence: 80,
      needsVerification: false,
    },
  ],

  links: {
    official: "https://nexo.com/crypto-card",
    referral: null,
    fees: "https://support.nexo.com/article/what-are-the-limits-and-fees-of-the-nexo-card",
    eligibility: "https://support.nexo.com/article/who-can-order-the-nexo-card",
    rewards: "https://support.nexo.com/article/what-crypto-rewards-will-i-get-with-my-nexo-card",
    terms: "https://nexo.com/legal",
    needsVerification: true,
  },

  editorial: {
    sourceQuality: "official",
    lastFullReview: "2026-06-27",
    needsVerification: false,
    criticalFieldsComplete: true,
    featured: false,
    color: "#1a4dff",
    publicNotes: [
      "Dual-mode (Credit + Debit) crypto Mastercard available in the EEA and UK.",
    ],
    internalNotes,
    additionalSources: [
      {
        id: SOURCE_ID,
        label: "Nexo Card website",
        url: "https://nexo.com/crypto-card",
      },
    ],
  },
};

export default card;
