import type { Card } from "@/payload-types";

/**
 * VERIFIED-FILL draft for XPlace (slug: xplace).
 * Official sources only — see editorial.internalNotes for the source/evidence log.
 * Apply with: payload run scripts/apply-verified-card.ts -- xplace [--dry-run]
 */

const TIER_ID = "xplace-default"; // reused entry/Basic tier id from snapshot

const internalNotes = [
  "VERIFIED-FILL 2026-06-27 (official sources only: x.place + docs.x.place).",
  "TIER REBUILD 2026-06-28: card was imported as a SINGLE tier (Basic). Re-authored",
  "  into FOUR membership tiers (Basic/Silver/Gold/Platinum) from",
  "  docs.x.place/getting-started/membership. Reused existing entry tier id",
  "  'xplace-default' for Basic; added stable ids xplace-silver/gold/platinum.",
  "  These are paid membership subscriptions (requiresSubscription=yes), NOT token",
  "  lockups -> lockupAmount/lockupCurrency left null; no requiresTokenLockup.",
  "FEE AMBIGUITY RESOLVED: prior research saw two figure sets ($99/$249/$999 vs",
  "  $200/$1000/$5000). Re-fetched docs.x.place/getting-started/membership TWICE on",
  "  2026-06-28; the authoritative membership table renders Silver $99/yr, Gold",
  "  $249/yr, Platinum $999/yr consistently as BOTH the annual fee and the",
  "  subscription requirement. The $200/$1000/$5000 set came from a non-authoritative",
  "  search snippet and is NOT used. Annual fee captured per-tier in minBalanceNote",
  "  (tier shape has monthlyFee only, no annual field); monthlyFee left null since the",
  "  charge is annual, not monthly. fees.annual prose updated to the tiered range.",
  "",
  "Confirmed official domain via WebSearch: https://x.place (docs at https://docs.x.place).",
  "",
  "PRODUCT: XPlace = non-custodial 'DeFi credit card' on Solana. Deposit crypto into",
  "Kamino Finance smart contracts (Savings Hub); collateral earns yield and secures a",
  "USDC credit line you spend via Visa. Two spend modes: Credit mode (borrow against",
  "collateral, up to ~80% LTV) and Cash mode (spend deposited USDC balance).",
  "Card is non-custodial (Kamino smart contracts on Solana) -> custodyModel self_custody.",
  "fundingModel: spend is primarily a USDC credit line backed by crypto -> credit_line.",
  "",
  "NETWORK: Visa (https://docs.x.place/card/about-xplace-sard, /card/how-to-use-card).",
  "Card is virtual, instant issuance + Apple Pay/Google Pay. Physical metal card 'available",
  "upon request' per x.place homepage; not detailed in docs -> physicalCard=yes, metal=yes,",
  "but issuance fee for metal UNKNOWN (needsVerification on tier metal fields).",
  "",
  "ASSETS / CHAINS: SOL, BTC, ETH, USDT, JitoSOL named as collateral (x.place homepage,",
  "docs). Primary chain Solana; BTC/ETH supported as collateral. supportedChains kept to",
  "['Solana'] as the only chain explicitly documented; BTC/ETH custody mechanism not",
  "detailed -> needsVerification on compatibility.",
  "",
  "MEMBERSHIP TIERS (docs.x.place/getting-started/membership): Basic/Silver/Gold/Platinum.",
  "Card cashback in Credit (Borrow) mode by tier: Basic 0.5%, Silver 1%, Gold 1.5%, Platinum 2%.",
  "Separate 'XP' points cashback: Basic 1% .. Platinum 10% (points, not USDC card cashback).",
  "x.place homepage advertises 'up to 2% cashback on card spending' and 'up to 4% cashback",
  "in USDC' in different places -> RATE AMBIGUITY. Used the per-tier table (0.5%-2% card",
  "cashback) as the verifiable spec; cardRewards.rate left as a range with needsVerification.",
  "ANNUAL FEE: Silver $99 / Gold $249 / Platinum $999 per year, confirmed from the",
  "docs.x.place/getting-started/membership table (see TIER REBUILD note above). Basic = Free.",
  "",
  "FEES: FX = Visa standard 1% + an additional tier-dependent FX fee (lower at higher tiers),",
  "per docs.x.place/card/about-xplace-sard. Exact additional-fee numbers not published -> fees.",
  "foreignExchange prose only, needsVerification. Issuance/monthly/ATM not published in docs.",
  "",
  "AVAILABILITY: 'Visa accepted in 160+ countries' (acceptance, not eligibility).",
  "Prohibited jurisdictions (docs.x.place/legal/legal/prohibitions): Belarus, China (Mainland),",
  "Cuba, India, Iran, Iraq, Israel, Myanmar, Nepal, Nicaragua, North Korea, Russia, Syria,",
  "Turkey, Ukraine, Venezuela, Vietnam.",
  "US: SUPPORTED overall (has US card terms) but card issuance restricted in 19 states: AZ, DE,",
  "GA, ID, LA, MD, MS, MO, NV, NM, ND, OH, OR, RI, SD, TN, VT, WA, WI. -> usPersonSupport=supported.",
  "Region vocab: documented eligibility positives are US + worldwide Visa acceptance; full region",
  "eligibility not enumerated. To avoid asserting unsupported regions, regions left minimal (US)",
  "with needsVerification.",
  "",
  "EDITORIAL: brand mark is purple/violet (x.place). color enum -> 'purple'. Real hex not",
  "published on a spec page; brand reads as deep violet (~#6E56CF range) -> needsVerification on exact hex.",
  "",
  "TGE/airdrop: XP points may convert to a token at planned Q4 2026 TGE (not a card reward today).",
].join("\n");

const card: Partial<Card> & {
  name: string;
  slug: string;
  lifecycleStatus: Card["lifecycleStatus"];
  positioning: Card["positioning"];
  _status: "draft";
} = {
  name: "Xplace",
  slug: "xplace",
  lifecycleStatus: "active",
  _status: "draft",

  positioning: {
    tagline: "Spend crypto without selling, backed by a Solana credit line",
    shortDescription:
      "XPlace is a non-custodial DeFi credit card on Solana. Deposit crypto into Kamino smart contracts to earn yield and secure a USDC credit line you spend via Visa, without triggering a sale of your assets.",
    bestFor: "Solana holders who want to spend against collateral while keeping it invested",
    warnings: [
      "Card issuance is restricted in 19 US states (AZ, DE, GA, ID, LA, MD, MS, MO, NV, NM, ND, OH, OR, RI, SD, TN, VT, WA, WI).",
      "Credit-mode spending is borrowing against volatile collateral; liquidation risk applies.",
    ],
    needsVerification: false,
  },

  basics: {
    issuer: null,
    network: "Visa",
    cardType: "credit",
    custodyModel: "self_custody",
    fundingModel: "credit_line",
    needsVerification: true,
  },

  availability: {
    regions: ["US"],
    countries: [],
    excludedCountries: [
      "Belarus",
      "China",
      "Cuba",
      "India",
      "Iran",
      "Iraq",
      "Israel",
      "Myanmar",
      "Nepal",
      "Nicaragua",
      "North Korea",
      "Russia",
      "Syria",
      "Turkey",
      "Ukraine",
      "Venezuela",
      "Vietnam",
    ],
    usPersonSupport: "supported",
    sourceUrl: "https://docs.x.place/legal/legal/prohibitions",
    lastVerified: "2026-06-27",
    confidence: 70,
    needsVerification: true,
  },

  topUp: {
    methods: ["stablecoins", "crypto_assets"],
    currencies: ["USDC"],
    stablecoins: ["USDC", "USDT"],
    chains: ["Solana"],
    notes:
      "Deposit crypto into the Savings Hub (Kamino smart contracts) as collateral, or fund the card balance directly with USDC for Cash mode.",
    sourceUrl: "https://docs.x.place/card/how-to-use-card",
    lastVerified: "2026-06-27",
    confidence: 70,
    needsVerification: true,
  },

  compatibility: {
    supportedAssets: ["SOL", "JitoSOL", "BTC", "ETH", "USDT", "USDC"],
    supportedChains: ["Solana"],
    needsVerification: true,
  },

  fees: {
    monthly: "Free (Basic tier); paid tiers are billed annually, not monthly",
    issuance: null,
    annual:
      "Basic free. Membership subscriptions: Silver $99/yr, Gold $249/yr, Platinum $999/yr (docs.x.place/getting-started/membership).",
    foreignExchange:
      "Visa standard 1% plus an additional tier-dependent FX fee (lower at higher membership tiers); exact amounts not published.",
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
    needsVerification: true,
  },

  cardRewards: {
    summary:
      "Card (Credit/Borrow mode) cashback in USDC scales by membership tier from 0.5% (Basic) to 2% (Platinum). A separate XP points program ranges 1%-10% by tier.",
    rate: "0.5%-2% (card cashback by tier)",
    token: "USDC",
    cap: null,
    notes: [
      "Per-tier card cashback: Basic 0.5%, Silver 1%, Gold 1.5%, Platinum 2%.",
      "Marketing copy elsewhere cites 'up to 2%' and 'up to 4% in USDC'; rate ambiguity unresolved.",
    ],
    needsVerification: true,
  },

  tiers: [
    {
      id: TIER_ID,
      tierKey: "basic",
      name: "Basic",
      level: "entry",
      networkTier: "Other",
      monthlyFee: 0,
      issuanceFee: null,
      requiresTokenLockup: "no",
      requiresSubscription: "no",
      lockupAmount: null,
      lockupCurrency: null,
      lockupAmountNote:
        "No token lockup; spending uses crypto collateral (up to ~80% LTV) to back a USDC credit line.",
      minBalanceNote: "Free tier; no membership subscription required.",
      physicalCardMaterial: "metal",
      metalCardAvailable: "yes",
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote:
        "Virtual card issued instantly; physical metal card available on request (cost not published).",
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: 0.5,
      cashbackCapNote: null,
      rewards: [
        {
          category: "general_cashback",
          cashbackPercent: 0.5,
          capNote: null,
          conditionsNote:
            "Basic-tier card (Credit/Borrow mode) cashback in USDC. Plus a separate XP points program at 1% for Basic.",
          needsVerification: true,
        },
      ],
      cashbackPrograms: [],
      sourceUrl: "https://docs.x.place/getting-started/membership",
      lastVerified: "2026-06-28",
      confidence: 60,
      needsVerification: true,
    },
    {
      id: "xplace-silver",
      tierKey: "silver",
      name: "Silver",
      level: "mid",
      networkTier: "Other",
      monthlyFee: null, // billed annually ($99/yr), not monthly
      issuanceFee: null,
      requiresTokenLockup: "no",
      requiresSubscription: "yes",
      lockupAmount: null,
      lockupCurrency: null,
      lockupAmountNote:
        "No token lockup; spending uses crypto collateral (up to ~80% LTV) to back a USDC credit line.",
      minBalanceNote: "Membership subscription: $99/year (docs.x.place/getting-started/membership).",
      physicalCardMaterial: "metal",
      metalCardAvailable: "yes",
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote:
        "Virtual card issued instantly; physical metal card available on request (cost not published).",
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: 1,
      cashbackCapNote: null,
      rewards: [
        {
          category: "general_cashback",
          cashbackPercent: 1,
          capNote: null,
          conditionsNote:
            "Silver-tier card (Credit/Borrow mode) cashback in USDC. Plus a separate XP points program at 3% for Silver.",
          needsVerification: true,
        },
      ],
      cashbackPrograms: [],
      sourceUrl: "https://docs.x.place/getting-started/membership",
      lastVerified: "2026-06-28",
      confidence: 60,
      needsVerification: true,
    },
    {
      id: "xplace-gold",
      tierKey: "gold",
      name: "Gold",
      level: "premium",
      networkTier: "Other",
      monthlyFee: null, // billed annually ($249/yr), not monthly
      issuanceFee: null,
      requiresTokenLockup: "no",
      requiresSubscription: "yes",
      lockupAmount: null,
      lockupCurrency: null,
      lockupAmountNote:
        "No token lockup; spending uses crypto collateral (up to ~80% LTV) to back a USDC credit line.",
      minBalanceNote: "Membership subscription: $249/year (docs.x.place/getting-started/membership).",
      physicalCardMaterial: "metal",
      metalCardAvailable: "yes",
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote:
        "Virtual card issued instantly; physical metal card available on request (cost not published).",
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: 1.5,
      cashbackCapNote: null,
      rewards: [
        {
          category: "general_cashback",
          cashbackPercent: 1.5,
          capNote: null,
          conditionsNote:
            "Gold-tier card (Credit/Borrow mode) cashback in USDC. Plus a separate XP points program at 6% for Gold.",
          needsVerification: true,
        },
      ],
      cashbackPrograms: [],
      sourceUrl: "https://docs.x.place/getting-started/membership",
      lastVerified: "2026-06-28",
      confidence: 60,
      needsVerification: true,
    },
    {
      id: "xplace-platinum",
      tierKey: "platinum",
      name: "Platinum",
      level: "elite",
      networkTier: "Other",
      monthlyFee: null, // billed annually ($999/yr), not monthly
      issuanceFee: null,
      requiresTokenLockup: "no",
      requiresSubscription: "yes",
      lockupAmount: null,
      lockupCurrency: null,
      lockupAmountNote:
        "No token lockup; spending uses crypto collateral (up to ~80% LTV) to back a USDC credit line.",
      minBalanceNote: "Membership subscription: $999/year (docs.x.place/getting-started/membership).",
      physicalCardMaterial: "metal",
      metalCardAvailable: "yes",
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote:
        "Virtual card issued instantly; physical metal card available on request (cost not published).",
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: 2,
      cashbackCapNote: null,
      rewards: [
        {
          category: "general_cashback",
          cashbackPercent: 2,
          capNote: null,
          conditionsNote:
            "Platinum-tier card (Credit/Borrow mode) cashback in USDC. Plus a separate XP points program at 10% for Platinum.",
          needsVerification: true,
        },
      ],
      cashbackPrograms: [],
      sourceUrl: "https://docs.x.place/getting-started/membership",
      lastVerified: "2026-06-28",
      confidence: 60,
      needsVerification: true,
    },
  ],

  links: {
    official: "https://x.place",
    referral: null,
    fees: "https://docs.x.place/getting-started/membership",
    eligibility: "https://docs.x.place/legal/legal/prohibitions",
    rewards: "https://docs.x.place/getting-started/membership",
    terms: "https://docs.x.place/legal/legal",
    needsVerification: false,
  },

  editorial: {
    sourceQuality: "official",
    lastFullReview: "2026-06-27",
    needsVerification: true,
    criticalFieldsComplete: false,
    featured: false,
    color: "#7c3aed",
    publicNotes: [],
    internalNotes,
    additionalSources: [
      { label: "XPlace homepage", url: "https://x.place" },
      { label: "XPlace docs", url: "https://docs.x.place" },
      { label: "Card overview", url: "https://docs.x.place/card/about-xplace-sard" },
      { label: "How to use card", url: "https://docs.x.place/card/how-to-use-card" },
      { label: "Membership tiers", url: "https://docs.x.place/getting-started/membership" },
      { label: "Prohibited jurisdictions", url: "https://docs.x.place/legal/legal/prohibitions" },
    ],
  },
};

export default card;
