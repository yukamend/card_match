import type { Card } from "@/payload-types";

/**
 * VERIFIED-FILL draft for the Wirex Card (slug: wirex-card).
 * Authored from OFFICIAL Wirex sources only (wirexapp.com / help.wirexapp.com).
 * Apply with: payload run scripts/apply-verified-card.ts -- wirex-card [--dry-run]
 */

// Reuse existing child-row ids from scripts/card-snapshot.sql so arrays update in place.
const TIER_STANDARD_ID = "6a36d656cabef948aab36ddd"; // existing tier (tierKey "standard"); reused for Standard plan
const TIER_PREMIUM_ID = "wirex-card-premium"; // added (X-tras Premium plan)
const TIER_ELITE_ID = "wirex-card-elite"; // added (X-tras Elite plan)
const SOURCE_ID = "6a36d656cabef948aab36dde"; // existing editorial source "Wirex Card website"

const internalNotes = [
  "VERIFIED-FILL 2026-06-27 (official Wirex sources only: wirexapp.com / help.wirexapp.com).",
  "",
  "LIFECYCLE DECISION: was lifecycle_status=\"archived\" -> set to \"active\".",
  "Evidence the Wirex card is CURRENTLY offered to new users:",
  "- Live card product page (https://www.wirexapp.com/stablecoin-and-crypto-card) markets the card to new users.",
  "- Live 'How to order a Wirex card' help article (help.wirexapp.com/.../how-to-order-a-wirex-card-1302).",
  "- Active Cryptoback + X-tras subscription program (help.wirexapp.com/.../x-tras-pricing-plans-and-tiers-1337).",
  "Conclusion: the card is operating, not discontinued; archived value was stale.",
  "",
  "Override audit (DB value -> researched official value):",
  "- basics.network: was null -> \"Visa\". Current card page markets 'Spend stablecoins anywhere Visa is accepted' and 'Visa prepaid or debit card'. Historically also issued Mastercard in some regions; see warning.",
  "- basics.cardType: kept \"debit\" (DB) but terms reference 'Visa prepaid or debit card' -> see warning; left as debit, fundingModel crypto_balance retained.",
  "- fees.monthly: was null -> \"Free\" (no monthly card fee per Wirex Fees help articles).",
  "- card_rewards.rate: was empty -> \"0.5%-8% (WXT, by X-tras plan)\".",
  "- editorial.source_quality: was empty -> \"official\".",
  "- tiers[standard].monthlyFee: was null -> 0 (confirmed free).",
  "",
  "TIER REBUILD 2026-06-28: card was imported as a SINGLE tier; re-authored into THREE",
  "tiers, one per real X-tras subscription plan (Standard -> Premium -> Elite).",
  "- Standard: reused existing tier id 6a36d656cabef948aab36ddd; level=entry; monthlyFee 0; free, no subscription.",
  "- Premium: added id \"wirex-card-premium\"; level=premium; monthlyFee 9.99 (EUR; EUR 102/yr); requiresSubscription=yes.",
  "- Elite: added id \"wirex-card-elite\"; level=elite; monthlyFee 29.99 (EUR; EUR 306/yr); requiresSubscription=yes.",
  "Sources: help.wirexapp.com/article/x-tras-pricing-plans-and-tiers-1337,",
  "  help.wirexapp.com/article/wirexs-cryptobacktm-rewards-explained-1346,",
  "  help.wirexapp.com/article/x-tras-plans-standard-vs-premium-vs-elite-1343.",
  "Entry Cryptoback per plan: Standard 0.5%, Premium 1%, Elite 4%. The upper end of each plan's",
  "  range (Standard->1%, Premium->3%, Elite->8%) is unlocked by Enhanced/Ultimate sub-tiers that",
  "  require locking WXT for 180 days; modeled in capNote/cashbackPrograms exclusion notes, not as",
  "  separate DB tiers. Per-tier lockup fields left null (subscription drives the plan, not a lockup).",
  "Monthly WXT Cryptoback caps: Standard 20,000 / Premium 100,000 / Elite 250,000.",
  "monthlyFee for paid tiers is EUR; fixture numeric field is currency-agnostic (EUR pricing per EEA marketing).",
  "",
  "REGION SPLITS / CAVEATS:",
  "- Wirex operates under different entities/programs by region (EEA, UK, APAC/Singapore). Fees & Cryptoback caps can differ by region; figures here reflect the global/EEA marketing. Region-specific fee pages exist (e.g. 'Wirex Fees (UK)' help/article/wirex-fees-uk-1395).",
  "- US: Wirex exited the US market in 2021 and official sources do not clearly confirm current US card availability. usPersonSupport left \"unknown\" pending verification; US NOT added to regions.",
  "- Cryptoback paid in WXT; monthly caps by plan (Standard up to 20,000 WXT, Premium 100,000, Elite 250,000). Excludes ATM withdrawals, P2P transfers, and tax payments.",
  "- Per-tier % depends on X-tras subscription (Standard 0.5%-1%, Premium 1%-3%, Elite 4%-8%); not modeled as separate DB tiers here.",
  "",
  "UNVERIFIED (needsVerification:true): exact issuance/replacement fees, full country list, exact ATM fee-free threshold ($200 vs 250 USD figures both appear across help pages), metal-card exact requirements.",
].join("\n");

const card: Partial<Card> & {
  name: string;
  slug: string;
  lifecycleStatus: Card["lifecycleStatus"];
  positioning: Card["positioning"];
  _status: "draft";
} = {
  name: "Wirex",
  slug: "wirex-card",
  lifecycleStatus: "active", // researched: card is currently offered; archived value was stale
  _status: "draft",

  positioning: {
    tagline: "Spend stablecoins and crypto anywhere Visa is accepted, with up to 8% Cryptoback",
    shortDescription:
      "Wirex is a multicurrency crypto and stablecoin card offering Cryptoback rewards (0.5%-8% in WXT) tied to its X-tras subscription plans, with no monthly or FX fees and some fee-free ATM withdrawals. Available across 100+ countries (EEA, UK, APAC); availability and fees vary by region.",
    bestFor: "Users in the EEA/UK/APAC who want to spend stablecoins with tiered crypto cashback",
    warnings: [
      "Cryptoback rate, caps, fees and exact features vary by region and by paid X-tras subscription plan.",
      "Card network has historically been Visa or Mastercard depending on region; current marketing emphasizes Visa.",
      "US availability is unconfirmed by official sources; Wirex exited the US market in 2021.",
    ],
    needsVerification: true,
  },

  basics: {
    issuer: "Wirex",
    network: "Visa",
    cardType: "debit", // terms also reference 'Visa prepaid or debit card'
    custodyModel: "provider_custody",
    fundingModel: "crypto_balance",
    needsVerification: true,
  },

  availability: {
    regions: ["EU", "UK", "APAC"], // EEA/Switzerland -> EU; Singapore -> APAC
    countries: [],
    excludedCountries: [],
    usPersonSupport: "unknown", // Wirex exited US in 2021; not officially confirmed re-entered
    sourceUrl: "https://www.wirexapp.com/help/article/supported-countries-1189",
    lastVerified: "2026-06-27",
    confidence: 60,
    needsVerification: true,
  },

  topUp: {
    methods: ["bank_transfer", "crypto_assets", "stablecoins", "fiat_balance"],
    currencies: ["USD", "EUR", "GBP"],
    stablecoins: ["USDC", "USDT", "DAI", "USDP", "TUSD", "BUSD", "BRZ"],
    chains: ["Ethereum", "Polygon", "Solana", "Tron", "Avalanche", "Stellar"],
    notes:
      "Stablecoin and crypto top-up plus fiat balances; supported assets, chains and methods can vary by region.",
    sourceUrl: "https://www.wirexapp.com/stablecoin-and-crypto-card",
    lastVerified: "2026-06-27",
    confidence: 55,
    needsVerification: true,
  },

  compatibility: {
    supportedAssets: ["USDC", "USDT", "DAI", "USDP", "TUSD", "BUSD", "BRZ", "WBTC", "WETH", "WAVAX"],
    supportedChains: ["Ethereum", "Polygon", "Solana", "Tron", "Avalanche", "Stellar"],
    needsVerification: true,
  },

  fees: {
    monthly: "Free", // no monthly card fee (Wirex Fees help articles)
    issuance: "Free card delivery (issuance/replacement fees may vary by region)",
    annual: "Free",
    foreignExchange: "No foreign exchange fee",
    cryptoConversion: "Conversion/exchange fees apply (vary by asset and region)",
    spending: "No fee for purchases anywhere Visa is accepted",
    atm: "Free up to a monthly limit (~$200-250), then fees apply",
    atmNote:
      "Official help pages cite both '$200' and '250 USD' monthly fee-free ATM thresholds; verify the current figure and region.",
    needsVerification: true,
  },

  features: {
    virtualCard: "yes",
    physicalCard: "yes",
    applePay: "yes",
    googlePay: "yes",
    atmWithdrawals: "yes",
    lockupRequired: "no", // higher Cryptoback uses a paid X-tras subscription, not a token lockup
    needsVerification: true,
  },

  cardRewards: {
    summary:
      "Cryptoback rewards of 0.5% to 8% paid in WXT on in-store and online purchases, depending on the X-tras subscription plan; excludes ATM withdrawals, P2P transfers and tax payments.",
    rate: "0.5%-8% (WXT, by X-tras plan)",
    token: "WXT",
    cap: "Monthly WXT cap by plan: Standard 20,000 / Premium 100,000 / Elite 250,000 WXT",
    notes: [
      "Rate depends on the paid X-tras subscription plan (Standard 0.5%-1%, Premium 1%-3%, Elite 4%-8%).",
      "Rewards exclude ATM withdrawals, peer-to-peer transfers and tax payments.",
      "Caps and rates can vary by region.",
    ],
    needsVerification: true,
  },

  tiers: [
    {
      id: TIER_STANDARD_ID,
      tierKey: "standard",
      name: "Standard",
      level: "entry",
      networkTier: "Unknown",
      monthlyFee: 0, // confirmed free; no X-tras subscription
      issuanceFee: null,
      requiresTokenLockup: "no",
      requiresSubscription: "no", // Standard is the free, no-subscription plan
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
      cashbackBasePercent: 0.5, // Standard entry Cryptoback rate
      cashbackCapNote:
        "Standard plan: entry Cryptoback 0.5% (up to 1% via Enhanced/Ultimate WXT lock-up sub-tiers); up to 20,000 WXT per month.",
      rewards: [],
      cashbackPrograms: [
        {
          programKey: "cryptoback-standard",
          name: "Cryptoback (Standard)",
          category: "general",
          rewardAsset: "platform_token",
          rewardAssetSymbol: "WXT",
          isDefault: true,
          exclusionNote: "Excludes ATM withdrawals, P2P transfers, tax payments and ineligible MCCs.",
          bands: [
            {
              bandKey: "standard-entry",
              label: "Standard entry",
              cashbackPercent: 0.5,
              period: "transaction",
              capAmount: 20000,
              capCurrency: "WXT",
              capPeriod: "monthly",
              conditionsNote:
                "Up to 1% available via Enhanced/Ultimate sub-tiers requiring WXT locked for 180 days. Limits/currency may vary in UK/US.",
              needsVerification: true,
            },
          ],
          capNote: "Up to 20,000 WXT Cryptoback per month.",
          conditionsNote: "Cryptoback paid instantly in WXT.",
          sourceUrl: "https://help.wirexapp.com/article/x-tras-pricing-plans-and-tiers-1337",
          lastVerified: "2026-06-28",
          confidence: "medium",
          needsVerification: true,
        },
      ],
      sourceUrl: "https://help.wirexapp.com/article/x-tras-pricing-plans-and-tiers-1337",
      lastVerified: "2026-06-28",
      confidence: 60,
      needsVerification: true,
    },
    {
      id: TIER_PREMIUM_ID,
      tierKey: "premium",
      name: "Premium",
      level: "premium",
      networkTier: "Unknown",
      monthlyFee: 9.99, // EUR 9.99/mo (EUR 102/yr) X-tras Premium subscription
      issuanceFee: null,
      requiresTokenLockup: "no",
      requiresSubscription: "yes", // paid X-tras Premium subscription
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
      cashbackBasePercent: 1, // Premium entry Cryptoback rate
      cashbackCapNote:
        "Premium plan (EUR 9.99/mo, EUR 102/yr): entry Cryptoback 1% (up to 3% via Enhanced/Ultimate WXT lock-up sub-tiers); up to 100,000 WXT per month.",
      rewards: [],
      cashbackPrograms: [
        {
          programKey: "cryptoback-premium",
          name: "Cryptoback (Premium)",
          category: "general",
          rewardAsset: "platform_token",
          rewardAssetSymbol: "WXT",
          isDefault: true,
          exclusionNote: "Excludes ATM withdrawals, P2P transfers, tax payments and ineligible MCCs.",
          bands: [
            {
              bandKey: "premium-entry",
              label: "Premium entry",
              cashbackPercent: 1,
              period: "transaction",
              capAmount: 100000,
              capCurrency: "WXT",
              capPeriod: "monthly",
              conditionsNote:
                "Up to 3% available via Enhanced/Ultimate sub-tiers requiring WXT locked for 180 days. Limits/currency may vary in UK/US.",
              needsVerification: true,
            },
          ],
          capNote: "Up to 100,000 WXT Cryptoback per month.",
          conditionsNote: "Cryptoback paid instantly in WXT.",
          sourceUrl: "https://help.wirexapp.com/article/x-tras-pricing-plans-and-tiers-1337",
          lastVerified: "2026-06-28",
          confidence: "medium",
          needsVerification: true,
        },
      ],
      sourceUrl: "https://help.wirexapp.com/article/x-tras-pricing-plans-and-tiers-1337",
      lastVerified: "2026-06-28",
      confidence: 60,
      needsVerification: true,
    },
    {
      id: TIER_ELITE_ID,
      tierKey: "elite",
      name: "Elite",
      level: "elite",
      networkTier: "Visa Signature",
      monthlyFee: 29.99, // EUR 29.99/mo (EUR 306/yr) X-tras Elite subscription
      issuanceFee: null,
      requiresTokenLockup: "no",
      requiresSubscription: "yes", // paid X-tras Elite subscription
      lockupAmount: null,
      lockupCurrency: null,
      lockupAmountNote: null,
      minBalanceNote: null,
      physicalCardMaterial: "metal",
      metalCardAvailable: "yes", // Visa Signature Metal unlocked on the Elite plan
      metalCardIncluded: "yes",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote:
        "Visa Signature Metal card is unlocked on the Elite X-tras plan; exact requirements vary by region.",
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: 4, // Elite entry Cryptoback rate
      cashbackCapNote:
        "Elite plan (EUR 29.99/mo, EUR 306/yr): entry Cryptoback 4% (up to 8% via Enhanced/Ultimate WXT lock-up sub-tiers); up to 250,000 WXT per month.",
      rewards: [],
      cashbackPrograms: [
        {
          programKey: "cryptoback-elite",
          name: "Cryptoback (Elite)",
          category: "general",
          rewardAsset: "platform_token",
          rewardAssetSymbol: "WXT",
          isDefault: true,
          exclusionNote: "Excludes ATM withdrawals, P2P transfers, tax payments and ineligible MCCs.",
          bands: [
            {
              bandKey: "elite-entry",
              label: "Elite entry",
              cashbackPercent: 4,
              period: "transaction",
              capAmount: 250000,
              capCurrency: "WXT",
              capPeriod: "monthly",
              conditionsNote:
                "Up to 8% available via Enhanced/Ultimate sub-tiers requiring WXT locked for 180 days. Limits/currency may vary in UK/US.",
              needsVerification: true,
            },
          ],
          capNote: "Up to 250,000 WXT Cryptoback per month.",
          conditionsNote: "Cryptoback paid instantly in WXT.",
          sourceUrl: "https://help.wirexapp.com/article/x-tras-pricing-plans-and-tiers-1337",
          lastVerified: "2026-06-28",
          confidence: "medium",
          needsVerification: true,
        },
      ],
      sourceUrl: "https://help.wirexapp.com/article/x-tras-pricing-plans-and-tiers-1337",
      lastVerified: "2026-06-28",
      confidence: 60,
      needsVerification: true,
    },
  ],

  links: {
    official: "https://www.wirexapp.com/stablecoin-and-crypto-card",
    referral: null,
    fees: "https://www.wirexapp.com/help/article/wirex-fees-1379",
    eligibility: "https://www.wirexapp.com/help/article/supported-countries-1189",
    rewards: "https://help.wirexapp.com/article/wirexs-cryptobacktm-rewards-explained-1346",
    terms: "https://help.wirexapp.com/article/wirex-payment-card-terms-global-1616",
    needsVerification: true,
  },

  editorial: {
    sourceQuality: "official",
    lastFullReview: "2026-06-27",
    needsVerification: true,
    criticalFieldsComplete: false,
    featured: false,
    color: "navy", // Wirex brand uses a dark navy/blue palette
    publicNotes: [
      "Cryptoback rate and caps depend on your Wirex X-tras subscription plan and region.",
    ],
    internalNotes,
    additionalSources: [
      {
        id: SOURCE_ID,
        label: "Wirex Card website",
        url: "https://www.wirexapp.com/stablecoin-and-crypto-card",
      },
    ],
  },
};

export default card;
