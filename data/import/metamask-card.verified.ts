import type { Card } from "@/payload-types";

/**
 * VERIFIED-FILL draft for MetaMask Card.
 * Sources (official only):
 *  - https://metamask.io/card
 *  - https://support.metamask.io/manage-crypto/metamask-card/what-is-metamask-card/
 *  - https://support.metamask.io/trade/metamask-card/limits-and-fees/
 *  - https://support.metamask.io/trade/metamask-card/metal-card/
 *  - https://support.metamask.io/manage-crypto/metamask-card/card-faq/
 *  - https://metamask.io/news/discover-metamask-card-rewards-and-perks
 *  - https://metamask.io/news/metamask-and-mastercard-partner-to-launch-the-us-metamask-card
 *
 * Apply with: payload run scripts/apply-verified-card.ts -- metamask-card [--dry-run]
 */

// Existing child-row ids from scripts/card-snapshot.sql (reuse to update in place).
const TIER_ID = "6a36d656cabef948aab36dea"; // tier "standard" -> reused for Free/Virtual entry tier
const METAL_TIER_ID = "metamask-card-metal"; // new premium tier (stable id)
const SOURCE_ID = "6a36d656cabef948aab36deb"; // source "MetaMask Card website"

const internalNotes = [
  "VERIFIED-FILL 2026-06-27 (official metamask.io / support.metamask.io only).",
  "Issuer/network: program provider Baanx; card issued by Monovate; Mastercard network.",
  "Self-custodial: funds stay in the user's MetaMask wallet until payment. Settlement chains: Linea (primary), Base, Solana, Monad.",
  "Linea-supported tokens per official docs: mUSD, USDC, USDT, wETH, EURe, GBPe, aUSDC, amUSD (also amUSD/aBasUSDC referenced on card page for Base).",
  "Cashback: Virtual/Free tier 1% on every purchase; Metal tier 3% on first $10,000/yr then 1%; rewards auto-deposited as mUSD. Travel (hotels) up to 5% (virtual) / 7% (metal).",
  "TIER REBUILD 2026-06-28: previously imported as a SINGLE 'standard' tier that folded the Metal plan into prose. Re-authored as TWO tiers: (1) Free/Virtual entry tier reuses existing id 6a36d656cabef948aab36dea (tierKey 'standard'); (2) Metal premium tier added with new stable id 'metamask-card-metal'. Per-tier cashback now lives in each tier's cashbackBasePercent + cashbackPrograms.",
  "Metal tier modeling: requiresSubscription 'yes' with the $199/yr annual membership captured in issuanceFee (199) and metalCardRequirementNote; lockupAmount/lockupCurrency/lockupAmountNote left null (it is a paid subscription, not a token lockup). metalCardIncluded 'yes' (metal card ships with the membership); $99 physical replacement in metalCardReplacementFeeNote.",
  "Fees (limits-and-fees page): no monthly/maintenance fee; Free tier annual $0. FX/conversion: stablecoin matching cardholder currency = free; non-matching stablecoin = 0.5%; DeFi/tokenized-yield free up to $1,200/mo then 0.5%; other crypto = 0.875%. Network gas ~$0.01-0.02 typical. ATM: 2% (Free tier). Cross-border: 1% (Free tier; Argentina USD-card exception). Metal tier waives ATM/cross-border within fair-use limits.",
  "Regions: US (new sign-ups temporarily paused as of June 2026; existing cards work), UK, EU/EEA + Switzerland, and LATAM (Brazil, Mexico, Colombia, Argentina, Chile, Uruguay, Panama, Costa Rica, etc.). Canada is officially listed as available but has no canonical region bucket in our vocab [US,EU,UK,LATAM,APAC,MEA,Africa] -> NOT added; recorded here only. usPersonSupport set 'supported' (US cards exist and function) despite paused new sign-ups; see availability.notes via internalNotes.",
  "Override audit (previous draft values -> new):",
  "- fees.monthly: was <empty> -> 'Free' (no monthly/maintenance fee, confirmed).",
  "- card_rewards.rate: was <empty> -> '1% (Virtual) / 3% (Metal, first $10k/yr)'.",
  "- editorial.source_quality: was <empty> -> 'official'.",
  "- availability_us_person_support: was 'unknown' -> 'supported'.",
  "- basics card_type/funding_model/custody_model unchanged (debit / stablecoin / self_custody) and confirmed by official sources.",
].join("\n");

const card: Partial<Card> & {
  name: string;
  slug: string;
  lifecycleStatus: Card["lifecycleStatus"];
  positioning: Card["positioning"];
  _status: "draft";
} = {
  name: "MetaMask Card",
  slug: "metamask-card",
  lifecycleStatus: "active",
  _status: "draft",

  positioning: {
    tagline: "Spend crypto directly from your self-custodial wallet, anywhere Mastercard is accepted.",
    shortDescription:
      "A self-custodial Mastercard debit card from MetaMask (provider Baanx, issued by Monovate) that settles spending from tokens held in your MetaMask wallet on Linea, with 1% cashback (3% on the Metal tier).",
    bestFor: "Self-custody users who want to spend stablecoins and crypto from their MetaMask wallet without pre-loading a custodial account.",
    warnings: [
      "New U.S. sign-ups are temporarily paused as of June 2026; existing U.S. cards continue to work.",
      "Metal card orders are temporarily paused (as of June 2, 2026).",
    ],
    needsVerification: false,
  },

  basics: {
    issuer: "Baanx (provider); issued by Monovate",
    network: "Mastercard",
    cardType: "debit",
    custodyModel: "self_custody",
    fundingModel: "stablecoin",
    needsVerification: false,
  },

  availability: {
    regions: ["US", "UK", "EU", "LATAM"],
    countries: [],
    excludedCountries: [],
    usPersonSupport: "supported",
    sourceUrl: "https://support.metamask.io/manage-crypto/metamask-card/card-faq/",
    lastVerified: "2026-06-27",
    confidence: 80,
    needsVerification: false,
  },

  topUp: {
    methods: ["stablecoins", "crypto_assets"],
    currencies: ["USD", "EUR", "GBP"],
    stablecoins: ["mUSD", "USDC", "USDT", "EURe", "GBPe", "aUSDC", "amUSD"],
    chains: ["Linea", "Base", "Solana", "Monad"],
    notes:
      "Funds stay self-custodied in your MetaMask wallet until you pay; spend is drawn from supported tokens at the point of sale. Linea is the primary settlement chain.",
    sourceUrl: "https://support.metamask.io/manage-crypto/metamask-card/what-is-metamask-card/",
    lastVerified: "2026-06-27",
    confidence: 80,
    needsVerification: false,
  },

  compatibility: {
    supportedAssets: ["mUSD", "USDC", "USDT", "wETH", "EURe", "GBPe", "aUSDC", "amUSD"],
    supportedChains: ["Linea", "Base", "Solana", "Monad"],
    needsVerification: false,
  },

  fees: {
    monthly: "Free",
    issuance: "Free (Virtual card)",
    annual: "Free (Virtual/Free tier); Metal tier $199/year",
    foreignExchange:
      "Free on stablecoins matching cardholder currency; 0.5% on non-matching stablecoins; cross-border 1% (Free tier, waived on Metal within fair-use; Argentina USD-card exception).",
    cryptoConversion:
      "0.875% on non-stablecoin crypto (e.g. wETH); DeFi/tokenized-yield tokens free up to $1,200/mo then 0.5%; plus Linea network gas (~$0.01-0.02 typical).",
    spending: "No additional MetaMask spending fee; Mastercard FX rate applied.",
    atm: "2% (Free tier); free up to $1,200/mo on Metal tier, then 2%",
    atmNote: "ATM operator may charge an additional fee.",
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
      "1% cashback on every purchase (Virtual/Free tier); 3% on the first $10,000/year then 1% (Metal tier). Rewards auto-deposited as mUSD.",
    rate: "1% (Virtual) / 3% (Metal, first $10k/yr then 1%)",
    token: "mUSD",
    cap: "Metal 3% applies to first $10,000 spent per year; 1% thereafter.",
    notes: [
      "Travel: book hotels via MetaMask Card Travel for up to 5% cashback (Virtual) or 7% (Metal).",
      "Metal tier is a $199/year premium subscription (US-only; orders temporarily paused as of June 2, 2026).",
      "Additional Linea ecosystem perks (e.g. Coinmunity Cashback) may apply.",
    ],
    needsVerification: false,
  },

  tiers: [
    {
      id: TIER_ID,
      tierKey: "standard",
      name: "Virtual (Free) tier",
      level: "entry",
      networkTier: "Mastercard Standard",
      monthlyFee: 0,
      issuanceFee: 0,
      requiresTokenLockup: "no",
      requiresSubscription: "no",
      lockupAmount: null,
      lockupCurrency: null,
      lockupAmountNote: null,
      minBalanceNote: null,
      physicalCardMaterial: "plastic",
      metalCardAvailable: "yes",
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote:
        "Metal card requires the separate $199/year Metal membership (see Metal tier). Orders temporarily paused as of June 2, 2026.",
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: 1,
      cashbackCapNote: "Virtual/Free tier earns 1% on every purchase, paid in mUSD.",
      rewards: [
        {
          category: "general_cashback",
          cashbackPercent: 1,
          capNote: null,
          conditionsNote: "Paid as mUSD on every purchase (Virtual/Free tier).",
          needsVerification: false,
        },
      ],
      cashbackPrograms: [
        {
          programKey: "general",
          name: "Base cashback",
          category: "general",
          rewardAsset: "stablecoin",
          rewardAssetSymbol: "mUSD",
          isDefault: true,
          merchantCategoryNote: null,
          eligibleSpendNote: "All purchases.",
          exclusionNote: null,
          bands: [
            {
              bandKey: "flat",
              label: "1% on all spend",
              cashbackPercent: 1,
              appliesFromSpend: null,
              appliesToSpend: null,
              spendCurrency: "USD",
              period: "transaction",
              capAmount: null,
              capCurrency: null,
              capPeriod: null,
              conditionsNote: "Paid as mUSD.",
              needsVerification: false,
            },
          ],
          capNote: null,
          conditionsNote: null,
          sourceUrl: "https://metamask.io/news/discover-metamask-card-rewards-and-perks",
          lastVerified: "2026-06-27",
          confidence: "high",
          needsVerification: false,
        },
        {
          programKey: "hotels",
          name: "Hotel travel rewards (MetaMask Card Travel / Entravel)",
          category: "hotels",
          rewardAsset: "stablecoin",
          rewardAssetSymbol: "mUSD",
          isDefault: false,
          merchantCategoryNote: "Hotel bookings made through MetaMask Card Travel.",
          eligibleSpendNote: null,
          exclusionNote: null,
          bands: [
            {
              bandKey: "hotels",
              label: "Up to 5% on hotels (4% off at checkout + 1% cashback)",
              cashbackPercent: 1,
              appliesFromSpend: null,
              appliesToSpend: null,
              spendCurrency: "USD",
              period: "transaction",
              capAmount: null,
              capCurrency: null,
              capPeriod: null,
              conditionsNote: "4% instant discount at checkout plus 1% mUSD cashback.",
              needsVerification: false,
            },
          ],
          capNote: null,
          conditionsNote: null,
          sourceUrl: "https://metamask.io/news/discover-metamask-card-rewards-and-perks",
          lastVerified: "2026-06-27",
          confidence: "high",
          needsVerification: false,
        },
      ],
      sourceUrl: "https://support.metamask.io/trade/metamask-card/limits-and-fees/",
      lastVerified: "2026-06-27",
      confidence: 80,
      needsVerification: false,
    },
    {
      id: METAL_TIER_ID,
      tierKey: "metal",
      name: "Metal",
      level: "premium",
      networkTier: "Mastercard Standard",
      monthlyFee: 0,
      issuanceFee: 199,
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
      metalCardRequirementNote:
        "Metal tier is a $199/year paid membership (auto-renews, cancelable anytime). A physical metal card with chromatic finish is included. New Metal card orders are temporarily paused as of June 2, 2026.",
      metalCardReplacementFeeNote: "$99 physical card replacement fee.",
      cashbackBasePercent: 3,
      cashbackCapNote:
        "3% on the first $10,000 of spend each year, then 1% thereafter; paid in mUSD.",
      rewards: [
        {
          category: "general_cashback",
          cashbackPercent: 3,
          capNote: "3% on first $10,000/year, then 1%.",
          conditionsNote: "Paid as mUSD on every purchase (Metal tier).",
          needsVerification: false,
        },
      ],
      cashbackPrograms: [
        {
          programKey: "general",
          name: "Base cashback",
          category: "general",
          rewardAsset: "stablecoin",
          rewardAssetSymbol: "mUSD",
          isDefault: true,
          merchantCategoryNote: null,
          eligibleSpendNote: "All purchases.",
          exclusionNote: null,
          bands: [
            {
              bandKey: "intro",
              label: "3% on first $10,000/year",
              cashbackPercent: 3,
              appliesFromSpend: 0,
              appliesToSpend: 10000,
              spendCurrency: "USD",
              period: "annual",
              capAmount: 10000,
              capCurrency: "USD",
              capPeriod: "annual",
              conditionsNote: "Paid as mUSD; 3% applies to the first $10,000 spent per year.",
              needsVerification: false,
            },
            {
              bandKey: "standard",
              label: "1% after $10,000/year",
              cashbackPercent: 1,
              appliesFromSpend: 10000,
              appliesToSpend: null,
              spendCurrency: "USD",
              period: "annual",
              capAmount: null,
              capCurrency: null,
              capPeriod: null,
              conditionsNote: "Paid as mUSD; 1% on spend above $10,000/year.",
              needsVerification: false,
            },
          ],
          capNote: null,
          conditionsNote: null,
          sourceUrl: "https://metamask.io/news/discover-metamask-card-rewards-and-perks",
          lastVerified: "2026-06-27",
          confidence: "high",
          needsVerification: false,
        },
        {
          programKey: "hotels",
          name: "Hotel travel rewards (MetaMask Card Travel / Entravel)",
          category: "hotels",
          rewardAsset: "stablecoin",
          rewardAssetSymbol: "mUSD",
          isDefault: false,
          merchantCategoryNote: "Hotel bookings made through MetaMask Card Travel.",
          eligibleSpendNote: null,
          exclusionNote: null,
          bands: [
            {
              bandKey: "hotels",
              label: "Up to 7% on hotels (4% off at checkout + 3% cashback)",
              cashbackPercent: 3,
              appliesFromSpend: null,
              appliesToSpend: null,
              spendCurrency: "USD",
              period: "transaction",
              capAmount: null,
              capCurrency: null,
              capPeriod: null,
              conditionsNote: "4% instant discount at checkout plus 3% mUSD cashback (Metal).",
              needsVerification: false,
            },
          ],
          capNote: null,
          conditionsNote: null,
          sourceUrl: "https://metamask.io/news/discover-metamask-card-rewards-and-perks",
          lastVerified: "2026-06-27",
          confidence: "high",
          needsVerification: false,
        },
      ],
      sourceUrl: "https://support.metamask.io/trade/metamask-card/metal-card/",
      lastVerified: "2026-06-27",
      confidence: 80,
      needsVerification: false,
    },
  ],

  links: {
    official: "https://metamask.io/card",
    referral: null,
    fees: "https://support.metamask.io/trade/metamask-card/limits-and-fees/",
    eligibility: "https://support.metamask.io/manage-crypto/metamask-card/card-faq/",
    rewards: "https://metamask.io/news/discover-metamask-card-rewards-and-perks",
    terms: "https://support.metamask.io/manage-crypto/metamask-card/what-is-metamask-card/",
    needsVerification: false,
  },

  editorial: {
    sourceQuality: "official",
    lastFullReview: "2026-06-27",
    needsVerification: false,
    criticalFieldsComplete: true,
    featured: false,
    color: "#f6851b",
    publicNotes: [
      "MetaMask Card is self-custodial: tokens stay in your wallet until you pay.",
    ],
    internalNotes,
    additionalSources: [
      {
        id: SOURCE_ID,
        label: "MetaMask Card website",
        url: "https://metamask.io/card",
      },
    ],
  },
};

export default card;
