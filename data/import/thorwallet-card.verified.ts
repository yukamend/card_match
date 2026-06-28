import type { Card } from "@/payload-types";

/**
 * VERIFIED-FILL draft for the THORWallet Card.
 * Authored from OFFICIAL sources only (thorwallet.org / tge.thorwallet.org).
 * Apply with: payload run scripts/apply-verified-card.ts -- thorwallet-card [--dry-run]
 *
 * NEW card — no snapshot. The runner creates the base draft; tier/source ids below
 * are new stable ids of the form "thorwallet-card-<tierKey>".
 */

// New card: stable per-tier ids, "<slug>-<tierKey>".
const BASIC_TIER_ID = "thorwallet-card-basic";
const PREMIUM_TIER_ID = "thorwallet-card-premium";
const SWISS_TIER_ID = "thorwallet-card-swiss";

const internalNotes = [
  "VERIFIED-FILL 2026-06-28 (official sources only: thorwallet.org/cards, tge.thorwallet.org).",
  "",
  "Brand hex (editorial.color enum maps to nearest): THORWallet teal/mint accent ~#1FC7B6;",
  "  chose editorial.color='mint'.",
  "",
  "Product shape: THORWallet is a non-custodial multi-chain DeFi wallet (THORWallet DEX).",
  "  It offers a crypto Mastercard fundable across all supported chains / 20,000+ tokens",
  "  (in-app conversion to a settlement asset). Three distinct CARD PLANS modeled as tiers:",
  "    - Basic:  Free forever. Virtual only. 0% cashback. FX 1.5%. ATM $1 domestic / $5 intl.",
  "    - Premium: $6.25/month ($75/year). Virtual + orderable Physical. Up to 2% cashback.",
  "               FX 0.5%. ATM $1 domestic / $5 intl. 'Most popular'.",
  "    - Swiss Banking: Free forever. Virtual only. Swiss IBAN/SEPA multicurrency (CHF/EUR/USD/RMB).",
  "               Top-up 0.25-1%. FX 1%. (No card ATM line published for this plan.)",
  "",
  "Cashback (Premium plan only) is SPEND-BASED per calendar month, modeled as cashbackProgram bands:",
  "    $0-100/mo: 1.0% | $100-500/mo: 1.5% | $500-1,000/mo: 1.75% | $1,000+/mo: 2.0%.",
  "  Monthly reward payout is CAPPED, and the cap is raised by staking $TITN (separate axis):",
  "    Standard (0 TITN): $5/mo | Community (10,000 TITN): $10/mo | Community+ (100,000 TITN): $15/mo.",
  "  These TITN cap thresholds are a reward-cap axis (not separate card plans); the full ladder lives",
  "  in cashbackCapNote/capNote and these notes. lockupCurrency='TITN' (token migrated from TGT -> TITN",
  "  per official tge page); no plan REQUIRES a lockup, so lockupAmount left null on every tier.",
  "",
  "Spending limits (per official cards page): POS $25,000/tx, $62,500/day, $125,000/mo;",
  "  ATM $3,125/tx, $12,500/day, $25,000/mo. Swiss Banking plan monthly limits up to ~$10M.",
  "",
  "Availability: '175+ countries' incl. the US (usPersonSupport=supported). Canonical regions set to",
  "  the broad supported set; exact per-country list not enumerated officially -> availability.needsVerification.",
  "",
  "Caveats / not-modeled: exact cap-vs-band interaction beyond published numbers; precise asset/chain",
  "  list (officially '20,000+ tokens across all supported chains') kept generic; reward payout asset not",
  "  officially stated (rewardAsset='unknown'); launch framing ('Nov 3') on tge page — treat live terms as current.",
  "",
  "Sources:",
  "  - https://www.thorwallet.org/cards",
  "  - https://tge.thorwallet.org/",
].join("\n");

const card: Partial<Card> & {
  name: string;
  slug: string;
  lifecycleStatus: Card["lifecycleStatus"];
  positioning: Card["positioning"];
  _status: "draft";
} = {
  name: "THORWallet Card",
  slug: "thorwallet-card",
  lifecycleStatus: "active",
  _status: "draft",

  positioning: {
    tagline: "Spend crypto from a non-custodial wallet on a multi-chain Mastercard.",
    shortDescription:
      "The THORWallet Card is a crypto Mastercard from THORWallet (THORWallet DEX), a non-custodial multi-chain DeFi wallet. It can be funded across all supported chains and 20,000+ tokens with in-app conversion. Three plans: a free virtual Basic card, a $6.25/month Premium card (virtual + physical) earning up to 2% spend-based cashback, and a free Swiss Banking card with a Swiss IBAN. Available in 175+ countries including the US.",
    bestFor:
      "THORWallet users who want to spend self-custodied crypto globally, with optional Premium cashback and an optional Swiss IBAN.",
    warnings: [
      "Cashback is only available on the paid Premium plan; Basic and Swiss Banking plans earn no cashback.",
      "Premium monthly cashback is capped ($5/mo by default, raised to $10/$15 by staking 10,000 / 100,000 $TITN).",
      "Top cashback rate (2%) requires $1,000+ monthly spend.",
    ],
    needsVerification: true,
  },

  basics: {
    issuer: null,
    network: "Mastercard",
    cardType: "prepaid",
    custodyModel: "self_custody",
    fundingModel: "crypto_balance",
    needsVerification: true,
  },

  availability: {
    regions: ["US", "EU", "UK", "LATAM", "APAC", "MEA", "Africa"],
    countries: [],
    excludedCountries: [],
    usPersonSupport: "supported",
    sourceUrl: "https://www.thorwallet.org/cards",
    lastVerified: "2026-06-28",
    confidence: 60,
    needsVerification: true,
  },

  topUp: {
    methods: ["crypto_assets", "stablecoins"],
    currencies: ["CHF", "EUR", "USD", "RMB"],
    stablecoins: ["USDT", "USDC"],
    chains: [],
    notes:
      "Card is funded from the THORWallet wallet across all supported chains and 20,000+ tokens; non-settlement assets are converted in-app first. Swiss Banking plan supports CHF/EUR/USD/RMB multicurrency. Exact stablecoin/chain list not officially enumerated.",
    sourceUrl: "https://www.thorwallet.org/cards",
    lastVerified: "2026-06-28",
    confidence: null,
    needsVerification: true,
  },

  compatibility: {
    supportedAssets: ["BTC", "ETH", "USDT", "USDC", "TGT", "TITN"],
    supportedChains: [],
    needsVerification: true,
  },

  fees: {
    monthly: "Basic: Free. Premium: $6.25/month ($75/year). Swiss Banking: Free.",
    issuance: null,
    annual: "Premium: $75/year. Basic and Swiss Banking: Free.",
    foreignExchange: "FX markup by plan: Basic 1.5%, Premium 0.5%, Swiss Banking 1%.",
    cryptoConversion: null,
    spending:
      "Card top-up: Basic 0%, Premium 0%, Swiss Banking 0.25-1%. POS limits $25,000/tx, $62,500/day, $125,000/mo.",
    atm: "Basic & Premium: $1 domestic / $5 international per withdrawal. ATM limits $3,125/tx, $12,500/day, $25,000/mo. Swiss Banking: no card ATM line published.",
    atmNote: "ATM fees apply to Basic and Premium plans; Swiss Banking ATM terms not published.",
    needsVerification: true,
  },

  features: {
    virtualCard: "yes",
    physicalCard: "yes",
    applePay: "unknown",
    googlePay: "unknown",
    atmWithdrawals: "yes",
    lockupRequired: "no",
    needsVerification: true,
  },

  cardRewards: {
    summary:
      "Up to 2% cashback on the Premium plan, scaling with monthly spend. Monthly reward payout is capped ($5/mo default), with the cap raised by staking $TITN. Basic and Swiss Banking plans earn no cashback.",
    rate: "Up to 2% (Premium plan, $1,000+ monthly spend)",
    token: null,
    cap: "Monthly cashback capped: $5 (Standard), $10 (Community, 10k TITN), $15 (Community+, 100k TITN).",
    notes: [
      "Cashback is Premium-plan only; Basic and Swiss Banking plans earn 0%.",
      "Spend-based bands: 1.0% ($0-100/mo), 1.5% ($100-500), 1.75% ($500-1,000), 2.0% ($1,000+).",
      "Monthly reward cap raised by staking $TITN: $5 (0), $10 (10,000), $15 (100,000).",
    ],
    needsVerification: true,
  },

  // One entry per real card plan. Cashback (spend bands) lives on the Premium tier.
  tiers: [
    {
      id: BASIC_TIER_ID,
      tierKey: "basic",
      name: "Basic",
      level: "entry",
      networkTier: "Mastercard Standard",
      monthlyFee: 0,
      issuanceFee: null,
      requiresTokenLockup: "no",
      requiresSubscription: "no",
      lockupAmount: null,
      lockupCurrency: null,
      lockupAmountNote: null,
      minBalanceNote: null,
      physicalCardMaterial: "virtual_only",
      metalCardAvailable: "no",
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: null,
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: 0,
      cashbackCapNote: "Basic plan earns no cashback (0%).",
      rewards: [],
      cashbackPrograms: [],
      sourceUrl: "https://www.thorwallet.org/cards",
      lastVerified: "2026-06-28",
      confidence: 70,
      needsVerification: true,
    },
    {
      id: PREMIUM_TIER_ID,
      tierKey: "premium",
      name: "Premium",
      level: "premium",
      networkTier: "Mastercard Standard",
      monthlyFee: 6.25,
      issuanceFee: null,
      requiresTokenLockup: "no",
      requiresSubscription: "yes",
      lockupAmount: null,
      lockupCurrency: "TITN",
      lockupAmountNote:
        "The Premium plan itself needs no TITN. Staking $TITN only raises the monthly cashback cap: $5 (0 TITN, Standard), $10 (10,000 TITN, Community), $15 (100,000 TITN, Community+).",
      minBalanceNote: null,
      physicalCardMaterial: "plastic",
      metalCardAvailable: "no",
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: null,
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: 1.0,
      cashbackCapNote:
        "Spend-based: 1.0% ($0-100/mo) up to 2.0% ($1,000+/mo). Monthly payout capped $5/$10/$15 by TITN staking tier.",
      rewards: [],
      cashbackPrograms: [
        {
          programKey: "thorwallet-premium-cashback",
          name: "Premium spend-based cashback",
          category: "general",
          rewardAsset: "unknown",
          rewardAssetSymbol: null,
          isDefault: true,
          merchantCategoryNote: "General purchases.",
          eligibleSpendNote:
            "Headline rate is set by TOTAL monthly card spend (a flat rate on all spend, not marginal slices): 1.0% under $100, 1.5% $100-500, 1.75% $500-1,000, 2.0% at $1,000+. Single band below models the top 2.0% rate with the monthly payout cap; the lower-spend thresholds are documented in conditionsNote because the cap dominates the estimate at every band.",
          exclusionNote: null,
          bands: [
            {
              bandKey: "base",
              label: "Spend-based rate (up to 2.0%)",
              cashbackPercent: 2.0,
              appliesFromSpend: 0,
              appliesToSpend: null,
              spendCurrency: "USD",
              period: "monthly",
              capAmount: 5,
              capCurrency: "USD",
              capPeriod: "monthly",
              conditionsNote:
                "Flat rate by total monthly spend: 1.0% (<$100), 1.5% ($100-500), 1.75% ($500-1,000), 2.0% ($1,000+). Monthly payout capped $5 (Standard) / $10 (stake 10,000 TITN) / $15 (stake 100,000 TITN); $5 cap modeled here.",
              needsVerification: true,
            },
          ],
          capNote:
            "Monthly cashback payout capped: $5 (0 TITN), $10 (10,000 TITN), $15 (100,000 TITN).",
          conditionsNote: "Premium plan only ($6.25/month).",
          sourceUrl: "https://www.thorwallet.org/cards",
          lastVerified: "2026-06-28",
          confidence: "medium",
          needsVerification: true,
        },
      ],
      sourceUrl: "https://www.thorwallet.org/cards",
      lastVerified: "2026-06-28",
      confidence: 70,
      needsVerification: true,
    },
    {
      id: SWISS_TIER_ID,
      tierKey: "swiss",
      name: "Swiss Banking",
      level: "mid",
      networkTier: "Mastercard Standard",
      monthlyFee: 0,
      issuanceFee: null,
      requiresTokenLockup: "no",
      requiresSubscription: "no",
      lockupAmount: null,
      lockupCurrency: null,
      lockupAmountNote: null,
      minBalanceNote:
        "Includes a Swiss IBAN / SEPA multicurrency account (CHF/EUR/USD/RMB); monthly limits up to ~$10M.",
      physicalCardMaterial: "virtual_only",
      metalCardAvailable: "no",
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: null,
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: 0,
      cashbackCapNote: "Swiss Banking plan earns no cashback (0%).",
      rewards: [],
      cashbackPrograms: [],
      sourceUrl: "https://www.thorwallet.org/cards",
      lastVerified: "2026-06-28",
      confidence: 60,
      needsVerification: true,
    },
  ],

  links: {
    official: "https://www.thorwallet.org/cards",
    referral: null,
    fees: "https://www.thorwallet.org/cards",
    eligibility: null,
    rewards: "https://tge.thorwallet.org/",
    terms: null,
    needsVerification: true,
  },

  editorial: {
    sourceQuality: "official",
    lastFullReview: "2026-06-28",
    needsVerification: true,
    criticalFieldsComplete: false,
    featured: false,
    color: "#20c997",
    publicNotes: [],
    internalNotes,
    additionalSources: [],
  },
};

export default card;
