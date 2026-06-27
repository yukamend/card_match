import type { Card } from "@/payload-types";

/**
 * VERIFIED-FILL draft for XPlace (slug: xplace).
 * Official sources only — see editorial.internalNotes for the source/evidence log.
 * Apply with: payload run scripts/apply-verified-card.ts -- xplace [--dry-run]
 */

const TIER_ID = "xplace-default";

const internalNotes = [
  "VERIFIED-FILL 2026-06-27 (official sources only: x.place + docs.x.place).",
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
  "ANNUAL FEE DISCREPANCY: page fetch showed Silver $99 / Gold $249 / Platinum $999; a search",
  "snippet showed Silver $200 / Gold $1000 / Platinum $5000. Could not reconcile from a single",
  "authoritative render -> tier monthlyFee left null + needsVerification. Basic = Free.",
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
    monthly: "Free (Basic tier)",
    issuance: null,
    annual: null,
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
      tierKey: "default",
      name: "Basic",
      level: "entry",
      networkTier: "Other",
      monthlyFee: 0,
      issuanceFee: null,
      requiresTokenLockup: "no",
      requiresSubscription: "no",
      lockupAmountNote:
        "No token lockup; spending uses crypto collateral (up to ~80% LTV) to back a USDC credit line.",
      minBalanceNote: null,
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
            "Basic-tier card (Credit/Borrow mode) cashback in USDC. Higher tiers (Silver/Gold/Platinum) earn 1%/1.5%/2%.",
          needsVerification: true,
        },
      ],
      cashbackPrograms: [],
      sourceUrl: "https://docs.x.place/getting-started/membership",
      lastVerified: "2026-06-27",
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
    color: "purple",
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
