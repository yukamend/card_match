import type { Card } from "@/payload-types";

/**
 * Verified-fill draft for the Xapo Bank Card.
 * NEW card (no existing DB record) — the runner creates the base draft; ids below
 * are stable, hand-authored values, not reused snapshot ids.
 * Apply with: payload run scripts/apply-verified-card.ts -- xapo-card [--dry-run]
 *
 * Sources (official only — xapobank.com / xapo.com):
 *  - https://www.xapobank.com/en/membership-benefits (membership USD $1,000/yr, 4% BTC interest)
 *  - https://www.xapobank.com/banking-services/global-debit-card (card mechanics, ATM, FX, replacement)
 *  - https://www.xapobank.com/en/blog/xapo-card-enhancements-2025 (Visa, 1% BTC cashback, 0.1% BTC spread, virtual cards)
 *  - https://www.xapobank.com/en/blog/introducing-xapo-banks-debit-cards-with-visa (Visa launch, PVC/metal)
 *  - https://www.xapobank.com/en/faq/overview/how-does-the-xapo-card-fees-work (card fees)
 *  - https://customersupport.xapo.com/en_us/country-not-available-BkjRI9SOt (availability / US blocked)
 */

const TIER_ID = "xapo-card-membership";
const SOURCE_ID = "xapo-card-membership-benefits";

const internalNotes = [
  "VERIFIED-FILL 2026-06-28 (official Xapo sources only). New card — no prior DB record.",
  "Membership: single Xapo Bank membership plan at USD $1,000/year (no tiered plans). 30-day risk-free trial with full refund if cancelled within 30 days. Modeled as one tier with requiresSubscription 'yes'; the $1,000 is an annual MEMBERSHIP fee, NOT a token lockup (requiresTokenLockup 'no'). Stored in fees.annual prose; tier.monthlyFee/issuanceFee describe the CARD cost, which is free.",
  "Card cost: card is free to order for clients who joined or renewed since 2024-09-25; legacy-plan clients paid $89 for manufacturing/delivery. Modeled tier.issuanceFee 0 (current plan). One free replacement per year included; additional replacement cards $25 USD/year.",
  "FX: zero FX fees, no hidden markups on non-USD spend and ATM withdrawals.",
  "BTC spending spread reduced to 0.1% (from 0.6%) when spending directly from BTC wallet; USDC/USDT auto-convert to USD.",
  "ATM: free up to $100 USD/month, then 2% of withdrawal amount; third-party ATM operator fees may apply.",
  "Cashback: up to 1% paid in BTC on qualifying purchases (utilities, car rentals, professional services among expanded categories). No stated cap figure published.",
  "Bitcoin interest: up to 4% APY paid in BTC — stated as a targeted/forward-looking return, not guaranteed. Other membership perks: BTC-backed credit line (40% LTV), trading fees from 0.29%, multi-currency accounts (USD/GBP/EUR/stablecoins/BTC), dedicated relationship manager.",
  "Availability: card accepted in 110+ countries; account/membership available in 100+ countries. US is NOT available (usPersonSupport 'blocked'). EU cards issued in partnership with Transact Payments Malta Limited (MFSA-authorised, EEA). Exact country list is gated behind the in-app application dropdown, so countries[] left empty; regions reflect broad availability per official statements.",
  "Cards: Visa network. Physical PVC and Visa Metal cards; up to 5 virtual cards with custom names/colours.",
  "Brand hex (admin reference only, not stored as a field): Xapo navy/blue ~#0A1A2F; editorial.color enum -> 'navy'.",
].join("\n");

const card: Partial<Card> & {
  name: string;
  slug: string;
  lifecycleStatus: Card["lifecycleStatus"];
  positioning: Card["positioning"];
  _status: "draft";
} = {
  name: "Xapo Bank Card",
  slug: "xapo-card",
  lifecycleStatus: "active",
  _status: "draft",

  positioning: {
    tagline: "A premium Visa card for Xapo Bank members, spending Bitcoin and USD with zero FX fees",
    shortDescription:
      "A Visa debit card included with Xapo Bank's USD $1,000/year membership. Spend Bitcoin or USD balances in 110+ countries with zero FX fees, earn up to 1% cashback in BTC, and earn up to 4% APY on Bitcoin held with the bank. Not available to US persons.",
    bestFor: "Bitcoin holders who want a private-banking membership with a global Visa card and BTC interest",
    warnings: [
      "Requires a paid Xapo Bank membership of USD $1,000/year — the card is not available standalone.",
      "Not available to US persons; account/card depend on country eligibility shown at application.",
    ],
    needsVerification: false,
  },

  basics: {
    issuer: "Xapo Bank Limited",
    network: "Visa",
    cardType: "debit",
    custodyModel: "provider_custody",
    fundingModel: "crypto_balance",
    needsVerification: false,
  },

  availability: {
    regions: ["EU", "UK", "LATAM", "APAC", "MEA", "Africa"],
    countries: [],
    excludedCountries: ["United States"],
    usPersonSupport: "blocked",
    sourceUrl: "https://customersupport.xapo.com/en_us/country-not-available-BkjRI9SOt",
    lastVerified: "2026-06-28",
    confidence: 80,
    needsVerification: false,
  },

  topUp: {
    methods: ["bank_transfer", "stablecoins", "crypto_assets", "fiat_balance"],
    currencies: ["USD", "GBP", "EUR"],
    stablecoins: ["USDC", "USDT"],
    chains: [],
    notes:
      "Card spends directly from your Xapo Bank balances; select which account (Bitcoin or USD) to pay from. Fund the account via bank transfer, Bitcoin/crypto deposits or stablecoins (USDC/USDT auto-convert to USD).",
    sourceUrl: "https://www.xapobank.com/banking-services/global-debit-card",
    lastVerified: "2026-06-28",
    confidence: 85,
    needsVerification: false,
  },

  compatibility: {
    supportedAssets: ["BTC", "USD", "GBP", "EUR", "USDC", "USDT"],
    supportedChains: ["Xapo Bank account (custodial)"],
    needsVerification: false,
  },

  fees: {
    monthly: "No separate card fee; included with the USD $1,000/year Xapo Bank membership",
    issuance: "Free",
    annual: "USD $1,000 Xapo Bank membership per year (includes the card)",
    foreignExchange: "Zero FX fees, no hidden markups",
    cryptoConversion: "0.1% spread when spending directly from your Bitcoin wallet; USDC/USDT auto-convert to USD",
    spending: "Free",
    atm: "Free up to $100 USD per month, then 2% of the withdrawal amount",
    atmNote:
      "Third-party ATM operator fees may apply. One free card replacement per year is included; additional replacement cards cost $25 USD per year.",
    needsVerification: false,
  },

  features: {
    virtualCard: "yes",
    physicalCard: "yes",
    applePay: "unknown",
    googlePay: "unknown",
    atmWithdrawals: "yes",
    lockupRequired: "no",
    needsVerification: false,
  },

  cardRewards: {
    summary: "Up to 1% cashback paid in Bitcoin on qualifying purchases",
    rate: "Up to 1%",
    token: "BTC",
    cap: null,
    notes: [
      "Paid in Bitcoin on qualifying purchases; expanded categories include utilities, car rentals and professional services.",
      "Separate from membership: members also earn up to 4% APY (targeted, not guaranteed) on Bitcoin held with Xapo Bank, paid in BTC.",
    ],
    needsVerification: false,
  },

  tiers: [
    {
      id: TIER_ID,
      tierKey: "membership",
      name: "Xapo Bank Membership",
      level: "premium",
      networkTier: "Other",
      monthlyFee: 0,
      issuanceFee: 0,
      requiresTokenLockup: "no",
      requiresSubscription: "yes",
      lockupAmountNote: null,
      minBalanceNote: "Requires an active Xapo Bank membership of USD $1,000/year (30-day risk-free trial).",
      physicalCardMaterial: "metal",
      metalCardAvailable: "yes",
      metalCardIncluded: "yes",
      metalCardExtraIssuanceFee: 0,
      metalCardRequirementNote: "Visa Metal and PVC cards available to members; card is free to order on the current plan.",
      metalCardReplacementFeeNote:
        "One free replacement per year included; additional replacement cards $25 USD/year.",
      cashbackBasePercent: 1,
      cashbackCapNote: "No stated cap",
      rewards: [],
      cashbackPrograms: [],
      sourceUrl: "https://www.xapobank.com/en/membership-benefits",
      lastVerified: "2026-06-28",
      confidence: 85,
      needsVerification: false,
    },
  ],

  links: {
    official: "https://www.xapobank.com/banking-services/global-debit-card",
    referral: null,
    fees: "https://www.xapobank.com/en/faq/overview/how-does-the-xapo-card-fees-work",
    eligibility: "https://customersupport.xapo.com/en_us/country-not-available-BkjRI9SOt",
    rewards: "https://www.xapobank.com/en/blog/xapo-card-enhancements-2025",
    terms: "https://www.xapobank.com/en/membership-benefits",
    needsVerification: false,
  },

  editorial: {
    sourceQuality: "official",
    lastFullReview: "2026-06-28",
    needsVerification: false,
    criticalFieldsComplete: true,
    featured: false,
    color: "#0e2a47",
    publicNotes: [],
    internalNotes,
    additionalSources: [
      {
        id: SOURCE_ID,
        url: "https://www.xapobank.com/en/membership-benefits",
        label: "Xapo Bank membership benefits",
      },
    ],
  },
};

export default card;
