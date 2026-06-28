import type { Card } from "@/payload-types";

/**
 * VERIFIED-FILL draft for Gnosis Pay (slug: gnosis-pay).
 * Sourced from official Gnosis Pay domains only (gnosispay.com, help.gnosispay.com,
 * docs.gnosispay.com). See internalNotes for the override audit trail and the
 * fields that remain unverified.
 *
 * Apply with: payload run scripts/apply-verified-card.ts -- gnosis-pay [--dry-run]
 */

// Reused child-row ids from scripts/card-snapshot.sql (UPDATE IN PLACE).
const TIER_ID = "6a36d656cabef948aab36dcf"; // tier "standard"
const SOURCE_WEBSITE_ID = "6a36d656cabef948aab36dd0"; // source "Gnosis Pay website"

const internalNotes = [
  "VERIFIED-FILL 2026-06-27 (official Gnosis Pay sources only).",
  "Sources used:",
  "- https://gnosispay.com/ , https://gnosispay.com/card , https://gnosispay.com/rewards",
  "- https://help.gnosispay.com/hc/en-us/articles/39388201965332-What-is-Gnosis-Pay",
  "- https://help.gnosispay.com/hc/en-us/articles/39533569163284-Understanding-Your-Card-s-Fees-and-Limits",
  "- https://help.gnosispay.com/hc/en-us/articles/39631920738452-About-the-Gnosis-Pay-GNO-Cashback-Programmes",
  "- https://help.gnosispay.com/hc/en-us/articles/39885383103380-Gnosis-Pay-OG-NFT",
  "- https://help.gnosispay.com/hc/en-us/articles/39401751918612-Eligible-Countries-for-Gnosis-Pay",
  "",
  "Override audit (researched official value WINS over prior DB value):",
  "- basics: card_type debit / funding stablecoin / custody self_custody all CONFIRMED, unchanged.",
  "- fees.foreignExchange: was null -> 'Visa published exchange rate applies when paying in a non-card currency' (official; any markup % not published).",
  "- fees.atm: was null -> '5 free ATM withdrawals or up to 200 EURe/GBPe/USDCe per month (whichever first), then 2% per withdrawal'.",
  "- cardRewards: was rate empty -> up to 5% GNO cashback (4% base by GNO holdings + 1% OG NFT bonus), weekly spend cap tied to GNO holdings, airdropped weekly ~7 days after spend.",
  "",
  "Brand accent: Gnosis Pay uses a dark/forest green brand (approx #133629). editorial.color enum has no green; mapped to closest available value 'mint' and recording hex here per playbook.",
  "Card-issuing bank: Monavate (EEA cardholder terms reference Monavate). Stablecoins via Monerium (EURe/GBPe) IBAN partner.",
  "",
  "UNVERIFIED / needsVerification:",
  "- Monthly & issuance fees: no published flat numeric. Help center says physical card issuance may carry a one-off Admin Fee shown at order time (amount not published) -> issuanceFee left null. No monthly subscription fee surfaced in official docs -> monthlyFee left null (NOT asserted as free). fees.monthly/annual prose left null.",
  "- Exact GNO cashback tier thresholds and per-tier % / weekly caps not published on public pages (shown in-app) -> bands not enumerated.",
  "- Full eligible-country list not fully enumerated publicly; confirmed EEA + Switzerland + Gibraltar + UK + Brazil (feature/availability pages). Gibraltar not in canonical region vocab -> folded into EU group, noted here.",
  "- Apple Pay / Google Pay confirmed available (EEA, Switzerland, Gibraltar, UK, Brazil).",
].join("\n");

const card: Partial<Card> & {
  name: string;
  slug: string;
  lifecycleStatus: Card["lifecycleStatus"];
  positioning: Card["positioning"];
  _status: "draft";
} = {
  name: "Gnosis Pay",
  slug: "gnosis-pay",
  lifecycleStatus: "active",
  _status: "draft",

  positioning: {
    tagline: "Self-custodial Visa debit card that spends stablecoins on Gnosis Chain",
    shortDescription:
      "Gnosis Pay is a self-custodial Visa debit card that lets you spend EURe, GBPe and USDCe stablecoins directly from your Gnosis Safe wherever Visa is accepted, with no preloading and no loss of custody. Cardholders can earn up to 5% cashback paid in GNO based on how much GNO they hold.",
    bestFor: "Self-custody users in Europe, the UK and Brazil who want to spend stablecoins without giving up control of their funds",
    warnings: [
      "Cashback rate and weekly cashback-eligible spend cap depend on the amount of GNO held in your Safe.",
      "Availability is limited to supported European countries, the UK and Brazil; not available to US persons.",
    ],
    needsVerification: false,
  },

  basics: {
    issuer: "Monavate (card issuer); Gnosis Pay program",
    network: "Visa",
    cardType: "debit",
    custodyModel: "self_custody",
    fundingModel: "stablecoin",
    needsVerification: false,
  },

  availability: {
    regions: ["EU", "UK", "LATAM"],
    countries: [],
    excludedCountries: [],
    usPersonSupport: "blocked",
    sourceUrl:
      "https://help.gnosispay.com/hc/en-us/articles/39401751918612-Eligible-Countries-for-Gnosis-Pay",
    lastVerified: "2026-06-27",
    confidence: 70,
    needsVerification: true,
  },

  topUp: {
    methods: ["stablecoins", "crypto_assets", "bank_transfer"],
    currencies: ["EUR", "GBP", "USD"],
    stablecoins: ["EURe", "GBPe", "USDCe"],
    chains: ["Gnosis Chain"],
    notes:
      "Funds stay self-custodied in your Gnosis Safe until spent. EUR/GBP IBAN funding is available via Monerium (SEPA Instant for EUR, Pix for BRL).",
    sourceUrl: "https://help.gnosispay.com/hc/en-us/articles/39388201965332-What-is-Gnosis-Pay",
    lastVerified: "2026-06-27",
    confidence: 75,
    needsVerification: true,
  },

  compatibility: {
    supportedAssets: ["EURe", "GBPe", "USDCe", "GNO"],
    supportedChains: ["Gnosis Chain"],
    needsVerification: false,
  },

  fees: {
    monthly: null,
    issuance: null,
    annual: null,
    foreignExchange:
      "When you pay in a currency other than your card's currency, the Visa published exchange rate applies (any additional markup not published).",
    cryptoConversion: null,
    spending: "Card payments are gasless; Gnosis Pay sponsors the on-chain gas for card transactions.",
    atm: "5 free ATM withdrawals per month, or up to 200 EURe/GBPe/USDCe (whichever comes first); 2% fee per withdrawal after the allowance.",
    atmNote: "Free ATM allowance resets monthly.",
    needsVerification: true,
  },

  features: {
    virtualCard: "unknown",
    physicalCard: "yes",
    applePay: "yes",
    googlePay: "yes",
    atmWithdrawals: "yes",
    lockupRequired: "no",
    needsVerification: true,
  },

  cardRewards: {
    summary:
      "Earn up to 5% cashback paid in GNO on eligible card spend. The base rate (up to 4%) scales with the amount of GNO held in your Gnosis Pay Safe, plus an extra 1% if you hold the OG NFT with at least 0.1 GNO.",
    rate: "Up to 5% (up to 4% GNO-holding base + 1% OG NFT bonus)",
    token: "GNO",
    cap: "Weekly cashback-eligible spend cap scales with GNO holdings (exact tiers shown in-app).",
    notes: [
      "Cashback rate and max weekly eligible spend are based on the lowest GNO balance held in your Card Safe during a 7-day snapshot.",
      "Rewards are airdropped weekly to your Gnosis Pay Safe ~7 days after the qualifying transactions.",
      "Certain MCC codes and transaction types are excluded from cashback.",
    ],
    needsVerification: true,
  },

  tiers: [
    {
      id: TIER_ID,
      tierKey: "standard",
      name: "Standard tier",
      level: "entry",
      networkTier: "Other",
      monthlyFee: null, // no published monthly fee; not asserted free
      issuanceFee: null, // one-off Admin Fee may apply at order; amount not published
      requiresTokenLockup: "no",
      requiresSubscription: "no",
      lockupAmount: null, // optional/scaling, not a fixed requirement to hold the card
      lockupCurrency: "GNO",
      lockupAmountNote:
        "No lockup required to use the card. Holding GNO in your Safe (from ~0.1 GNO) increases cashback rate and weekly cashback-eligible spend cap, but is optional.",
      minBalanceNote: null,
      physicalCardMaterial: "unknown",
      metalCardAvailable: "unknown",
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: null,
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: null,
      cashbackCapNote:
        "Weekly cashback-eligible spend cap scales with GNO holdings; exact thresholds shown in-app.",
      rewards: [
        {
          category: "general_cashback",
          cashbackPercent: null,
          capNote: "Up to 5% total (up to 4% GNO-holding base + 1% OG NFT bonus); tiers shown in-app.",
          conditionsNote:
            "Paid in GNO, airdropped weekly. Rate based on lowest GNO balance in a 7-day snapshot; some MCCs excluded.",
          needsVerification: true,
        },
      ],
      cashbackPrograms: [],
      sourceUrl: "https://gnosispay.com/rewards",
      lastVerified: "2026-06-27",
      confidence: 65,
      needsVerification: true,
    },
  ],

  links: {
    official: "https://gnosispay.com/",
    referral: null,
    fees: "https://help.gnosispay.com/hc/en-us/articles/39533569163284-Understanding-Your-Card-s-Fees-and-Limits",
    eligibility:
      "https://help.gnosispay.com/hc/en-us/articles/39401751918612-Eligible-Countries-for-Gnosis-Pay",
    rewards:
      "https://help.gnosispay.com/hc/en-us/articles/39631920738452-About-the-Gnosis-Pay-GNO-Cashback-Programmes",
    terms: "https://help.gnosispay.com/hc/en-us/articles/43350967419412-Gnosis-Pay-Terms-of-Service",
    needsVerification: false,
  },

  editorial: {
    sourceQuality: "official",
    lastFullReview: "2026-06-27",
    needsVerification: true,
    criticalFieldsComplete: false,
    featured: false,
    color: "mint", // brand is dark green (~#133629); no green enum, mapped to closest. See internalNotes.
    publicNotes: [],
    internalNotes,
    additionalSources: [
      {
        id: SOURCE_WEBSITE_ID,
        label: "Gnosis Pay website",
        url: "https://gnosispay.com/",
      },
    ],
  },
};

export default card;
