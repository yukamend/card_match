import type { Card } from "@/payload-types";

/**
 * VERIFIED-FILL draft for "Based" (BasedApp Visa Card).
 * Official sources only. See card-verified-fill-playbook memory.
 *
 * Confirmed official domain: basedapp.io (docs: basedapp.gitbook.io,
 * help: help.basedapp.io). Note: basedapp.io banner states the app has
 * "shifted to based.one" — based.one not independently confirmed for card
 * details, so all sourcing below uses the still-live basedapp.* docs.
 *
 * 2026-06-28 tier rebuild: the card was previously modeled as a SINGLE tier
 * (Based Orange). It actually has THREE plans (Based Orange / HYPE / Based Gold)
 * unlocked by locking different amounts of $BASED. Each is now its own
 * tiers[] entry using the structured lockupAmount/lockupCurrency fields.
 */

// Stable tier ids — reuse existing DB rows for Orange (default) and Gold;
// HYPE is new ("based-hype"). See card-snapshot for the reused ids.
const ORANGE_TIER_ID = "based-default"; // existing default tier row
const GOLD_TIER_ID = "6a40597191f571b6e51f413b"; // manually-added Gold tier row
const HYPE_TIER_ID = "based-hype"; // new tier

const internalNotes = [
  "VERIFIED-FILL 2026-06-27, TIER REBUILD 2026-06-28 (official sources only).",
  "Confirmed official domain: basedapp.io (super app 'Based' for trading + spending crypto).",
  "Card distribution: Visa card obtained ONLY by locking $BASED; no signup or annual fees; no direct purchase.",
  "2026-06-28: rebuilt from ONE tier (Based Orange) into THREE real tiers using structured lockup fields:",
  "  - Based Orange: 0 $BASED lock, virtual-only plastic, 2.5% FX markup, NO cashback. Status: NOT YET AVAILABLE (TBA). level entry. id reuses existing default row 'based-default'.",
  "  - HYPE: 10,000 $BASED lock, virtual+physical plastic, 1.5% FX markup, 2% cashback (cap $20/mo), AI rebates up to $10/mo (Claude/ChatGPT), $50 shipping. Available now. level mid. id 'based-hype' (NEW).",
  "  - Based Gold: 100,000 $BASED lock, virtual+physical metal (mirror finish), 0% FX markup, 4% cashback (cap $100/mo), AI rebates up to $100/mo, entertainment rebates up to $20/mo (Netflix/Spotify/YouTube), 4 lounge visits/yr, free shipping. Available now. level premium. id reuses manually-added Gold row '6a40597191f571b6e51f413b'.",
  "Cashback & rebates paid in $BASED at start of each month for prior cycle.",
  "Funding chains: Solana, Arbitrum, Polygon, Hyperliquid. Assets: USDT, USDC, XSGD + 'major tokens' across those networks.",
  "Apple Pay / Google Pay: supported (tap-to-pay on phones, watches, tablets).",
  "Acceptance: 150M+ Visa merchants across 160+ countries; unavailable in 90+ countries incl. United States, China, India, Iran, North Korea, Russia, Syria, Cuba, Afghanistan.",
  "US persons: BLOCKED (US is on the restricted list).",
  "Brand color real hex: enum 'orange' chosen for Based Orange brand accent (no exact hex published in docs).",
  "UNVERIFIED / needsVerification: issuer identity (BIN sponsor), custody model (docs do not state custodial vs self-custody), ATM withdrawal support, top-up methods beyond on-chain crypto, exact monthly fee (none stated => left null/unknown).",
  "ELIGIBILITY-AUDIT 2026-09-25: basics.custodyModel 'unknown' -> 'provider_custody'. BasedApp Help Center ('Does BasedApp hold custody of my funds?', 'What is the difference between BasedApp Wallet and Card', https://help.basedapp.io/en/collections/4076523-card; read via official search snippets, the article URLs now return 404 to direct fetch): funds deposited into the BasedApp Card are stored in BasedApp's custody via Fireblocks; the trading wallet is self-custodial. Card custody is what matters for the card record. Keep basics.needsVerification true until the moved help articles are re-read directly.",
  "Sources:",
  "  https://basedapp.io/",
  "  https://basedapp.gitbook.io/docs",
  "  https://basedapp.gitbook.io/docs/card/card-types",
  "  https://basedapp.gitbook.io/docs/based/staking",
].join("\n");

const card: Partial<Card> & {
  name: string;
  slug: string;
  lifecycleStatus: Card["lifecycleStatus"];
  positioning: Card["positioning"];
  _status: "draft";
} = {
  name: "Based",
  slug: "based",
  lifecycleStatus: "active",
  _status: "draft",

  positioning: {
    tagline: "Spend on-chain crypto with a Visa card, earn cashback in $BASED.",
    shortDescription:
      "Based is a crypto super app whose Visa card auto-converts your on-chain balance to fiat at the point of sale. Cards are unlocked by locking $BASED; cashback and rebates are paid in $BASED. Not available to US persons.",
    bestFor: "Non-US web3 users who hold $BASED and want to spend across Solana, Arbitrum, Polygon, or Hyperliquid balances.",
    warnings: [
      "Card access requires locking $BASED; no direct purchase.",
      "Not available to US persons and 90+ other restricted countries.",
    ],
    needsVerification: true,
  },

  basics: {
    issuer: null, // BIN sponsor not published
    network: "Visa",
    cardType: "debit",
    custodyModel: "provider_custody", // card balance held in BasedApp custody (Fireblocks); the separate wallet is self-custodial
    fundingModel: "crypto_balance", // on-chain balance auto-converted at POS
    needsVerification: true,
  },

  availability: {
    regions: ["EU", "UK", "LATAM", "APAC", "MEA", "Africa"],
    countries: [],
    excludedCountries: [
      "United States",
      "China",
      "India",
      "Iran",
      "North Korea",
      "Russia",
      "Syria",
      "Cuba",
      "Afghanistan",
    ],
    usPersonSupport: "blocked",
    sourceUrl: "https://basedapp.gitbook.io/docs/card/card-types",
    lastVerified: "2026-06-27",
    confidence: 70,
    needsVerification: true,
  },

  topUp: {
    methods: ["crypto_assets", "stablecoins"],
    currencies: [],
    stablecoins: ["USDT", "USDC", "XSGD"],
    chains: ["Solana", "Arbitrum", "Polygon", "Hyperliquid"],
    notes:
      "Fund the card from Solana, Arbitrum, Polygon, or Hyperliquid. On-chain balance auto-converts to local fiat at point of sale.",
    sourceUrl: "https://basedapp.gitbook.io/docs/card/card-types",
    lastVerified: "2026-06-27",
    confidence: 75,
    needsVerification: true,
  },

  compatibility: {
    supportedAssets: ["USDT", "USDC", "XSGD"],
    supportedChains: ["Solana", "Arbitrum", "Polygon", "Hyperliquid"],
    needsVerification: true,
  },

  fees: {
    monthly: null, // no monthly fee stated; not confirmed as free
    issuance: null, // no signup fee; shipping varies by tier ($50 HYPE / free Gold)
    annual: "Free", // docs: "no annual fees"
    foreignExchange: "2.5% (Based Orange); 1.5% (HYPE); 0% (Based Gold)",
    cryptoConversion: null,
    spending: null,
    atm: null,
    atmNote: null,
    needsVerification: true,
  },

  features: {
    virtualCard: "yes",
    physicalCard: "yes", // HYPE and Based Gold tiers
    applePay: "yes",
    googlePay: "yes",
    atmWithdrawals: "unknown",
    lockupRequired: "yes", // higher tiers unlocked by locking $BASED
    needsVerification: true,
  },

  cardRewards: {
    summary:
      "Cashback paid in $BASED, varying by tier: none (Orange), 2% (HYPE, $20/mo cap), 4% (Based Gold, $100/mo cap). Plus AI/entertainment rebates on higher tiers.",
    rate: "0%–4% (tier dependent)",
    token: "$BASED",
    cap: "Up to $20/mo (HYPE); up to $100/mo (Based Gold)",
    notes: [
      "Cashback and rebates paid in $BASED at the start of each month for the prior cycle.",
      "HYPE: AI rebates up to $10/mo (Claude, ChatGPT).",
      "Based Gold: AI rebates up to $100/mo; entertainment rebates up to $20/mo (Netflix, Spotify, YouTube); 4 airport lounge visits/year.",
    ],
    needsVerification: true,
  },

  tiers: [
    {
      id: ORANGE_TIER_ID,
      tierKey: "default",
      name: "Based Orange",
      level: "entry",
      networkTier: "Other",
      monthlyFee: null, // no monthly fee stated; not confirmed free
      issuanceFee: null, // virtual-only; no issuance figure published
      requiresTokenLockup: "no", // Orange requires no $BASED lockup
      requiresSubscription: "no",
      lockupAmount: null,
      lockupCurrency: null,
      lockupAmountNote: "Based Orange requires no $BASED lockup.",
      minBalanceNote: null,
      physicalCardMaterial: "virtual_only", // Orange is virtual-only
      metalCardAvailable: "no", // metal only on Based Gold tier
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: null,
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: 0, // Based Orange has no cashback
      cashbackCapNote: "No cashback on Based Orange.",
      rewards: [],
      cashbackPrograms: [],
      sourceUrl: "https://basedapp.gitbook.io/docs/card/card-types",
      lastVerified: "2026-06-27",
      confidence: 70,
      needsVerification: true,
    },
    {
      id: HYPE_TIER_ID,
      tierKey: "hype",
      name: "HYPE",
      level: "mid",
      networkTier: "Other",
      monthlyFee: null, // no monthly fee stated; not confirmed free
      issuanceFee: 50, // $50 physical card shipping fee
      requiresTokenLockup: "yes",
      requiresSubscription: "no",
      lockupAmount: 10000,
      lockupCurrency: "BASED",
      lockupAmountNote: "Lock 10,000 $BASED to unlock the HYPE tier.",
      minBalanceNote: null,
      physicalCardMaterial: "plastic", // virtual + physical plastic
      metalCardAvailable: "no", // metal only on Based Gold tier
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: null,
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: 2,
      cashbackCapNote: "2% cashback, capped at $20/mo (paid in $BASED).",
      rewards: [],
      cashbackPrograms: [
        {
          programKey: "hype-general-cashback",
          name: "HYPE cashback",
          category: "general",
          rewardAsset: "platform_token",
          rewardAssetSymbol: "BASED",
          isDefault: true,
          merchantCategoryNote: null,
          eligibleSpendNote: null,
          exclusionNote: null,
          bands: [
            {
              bandKey: "base",
              label: "HYPE base cashback",
              cashbackPercent: 2,
              appliesFromSpend: null,
              appliesToSpend: null,
              spendCurrency: null,
              period: "monthly",
              capAmount: 20,
              capCurrency: "USD",
              capPeriod: "monthly",
              conditionsNote: "Paid in $BASED at the start of each month for the prior cycle.",
              needsVerification: false,
            },
          ],
          capNote: "Up to $20/mo.",
          conditionsNote:
            "Plus AI subscription rebates up to $10/mo (Claude, ChatGPT).",
          sourceUrl: "https://basedapp.gitbook.io/docs/card/card-types",
          lastVerified: "2026-06-27",
          confidence: "high",
          needsVerification: false,
        },
      ],
      sourceUrl: "https://basedapp.gitbook.io/docs/card/card-types",
      lastVerified: "2026-06-27",
      confidence: 75,
      needsVerification: true,
    },
    {
      id: GOLD_TIER_ID,
      tierKey: "gold",
      name: "Based Gold",
      level: "premium",
      networkTier: "Visa Platinum",
      monthlyFee: 0, // confirmed no monthly fee on existing DB row
      issuanceFee: 0, // free shipping on Based Gold
      requiresTokenLockup: "yes",
      requiresSubscription: "no",
      lockupAmount: 100000,
      lockupCurrency: "BASED",
      lockupAmountNote: "Lock 100,000 $BASED to unlock the Based Gold tier.",
      minBalanceNote: null,
      physicalCardMaterial: "metal", // mirror-finish metal card
      metalCardAvailable: "yes",
      metalCardIncluded: "yes",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: "Mirror-finish metal card included; free shipping.",
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: 4,
      cashbackCapNote: "4% cashback, capped at $100/mo (paid in $BASED).",
      rewards: [],
      cashbackPrograms: [
        {
          programKey: "gold-general-cashback",
          name: "Based Gold cashback",
          category: "general",
          rewardAsset: "platform_token",
          rewardAssetSymbol: "BASED",
          isDefault: true,
          merchantCategoryNote: null,
          eligibleSpendNote: null,
          exclusionNote: null,
          bands: [
            {
              bandKey: "base",
              label: "Based Gold base cashback",
              cashbackPercent: 4,
              appliesFromSpend: null,
              appliesToSpend: null,
              spendCurrency: null,
              period: "monthly",
              capAmount: 100,
              capCurrency: "USD",
              capPeriod: "monthly",
              conditionsNote: "Paid in $BASED at the start of each month for the prior cycle.",
              needsVerification: false,
            },
          ],
          capNote: "Up to $100/mo.",
          conditionsNote:
            "Plus AI subscription rebates up to $100/mo, entertainment rebates up to $20/mo (Netflix, Spotify, YouTube), and 4 airport lounge visits/year.",
          sourceUrl: "https://basedapp.gitbook.io/docs/card/card-types",
          lastVerified: "2026-06-27",
          confidence: "high",
          needsVerification: false,
        },
      ],
      sourceUrl: "https://basedapp.gitbook.io/docs/card/card-types",
      lastVerified: "2026-06-27",
      confidence: 75,
      needsVerification: true,
    },
  ],

  links: {
    official: "https://basedapp.io/",
    referral: null,
    fees: "https://basedapp.gitbook.io/docs/card/card-types",
    eligibility: "https://basedapp.gitbook.io/docs/card/card-types",
    rewards: "https://basedapp.gitbook.io/docs/card/card-types",
    terms: null,
    needsVerification: true,
  },

  editorial: {
    sourceQuality: "official",
    lastFullReview: null,
    needsVerification: true,
    criticalFieldsComplete: false,
    featured: false,
    color: "#ff7a00",
    publicNotes: [],
    internalNotes,
    additionalSources: [
      { id: "6a4046adbc99466d269f0dbb", label: "BasedApp Docs — Card Types", url: "https://basedapp.gitbook.io/docs/card/card-types" },
      { id: "6a4046adbc99466d269f0dbc", label: "BasedApp Docs — Staking $BASED", url: "https://basedapp.gitbook.io/docs/based/staking" },
      { id: "6a4046adbc99466d269f0dbd", label: "BasedApp official site", url: "https://basedapp.io/" },
    ],
  },
};

export default card;
