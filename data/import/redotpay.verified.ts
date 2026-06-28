import type { Card } from "@/payload-types";

/**
 * Verified-fill draft for RedotPay (slug: redotpay). Sources = RedotPay official
 * site + help center only. Apply with:
 *   payload run scripts/apply-verified-card.ts -- redotpay [--dry-run]
 * See card-verified-fill-playbook memory.
 */

const TIER_ID = "6a36d656cabef948aab36dd1"; // existing "standard" tier (reuse in place)
const SOURCE_ID = "6a36d656cabef948aab36dd2"; // existing editorial source (reuse in place)

const internalNotes = [
  "VERIFIED-FILL 2026-06-25 (RedotPay official site + help center only). Override audit:",
  "- availability.regions: was [APAC, LATAM, Other] -> [EU, UK, LATAM, APAC, MEA, Africa]; 'Other' is not in the canonical vocab and RedotPay markets 44M+ Visa merchants across 160+ countries minus a sanction/restricted exclusion list, so broad regions are justified. US explicitly excluded (see below).",
  "- availability.usPersonSupport: was 'unknown' -> 'blocked'. Official Unsupported Countries/Regions list explicitly names 'United States'.",
  "- compatibility.supportedAssets: was [USDT, USDC, BTC, ETH] -> added BNB, SOL, SUI, TRX, XRP per official card page asset list (BTC, ETH, BNB, SOL, S, SUI, TRX, XRP, USDT, USDC). Omitted 'S' (ambiguous, likely Sonic) pending verification.",
  "- tier.issuanceFee: was null -> 10 (virtual card $10 one-time). Physical card is a separate $100 one-time issuance fee (in fees.issuance prose; not the grid number).",
  "- editorial.sourceQuality: was empty -> 'official'.",
  "Funding model kept as 'crypto_balance' (RedotPay accepts BTC/ETH/SOL etc. deposits, not just stablecoins) although RedotPay brands it a 'stablecoin-based card'; left as-is, needs no override.",
  "Apple Pay: per official notice, effective 2025-08-22 Apple restricted HK Cards-as-a-Service programs; RedotPay can NO LONGER enable NEW Apple Pay additions (existing bound cards keep working; removed cards cannot be re-added). Set features.applePay='no' for a prospective new user; documented as a warning.",
  "Cashback: no standing base rate found from official sources. Cashback appears via periodic promos (e.g. up to 1.5% on the Solana card, Feb 6-28 2026; doubled to 3% via referral). tier.cashbackBasePercent left null.",
  "Unsupported countries (official list): Afghanistan, Albania, Belarus, Bosnia and Herzegovina, Bouvet Island, Burkina Faso, Burundi, Central African Republic, Congo (Democratic Republic of the), Croatia, Cuba, Eritrea, Ethiopia, Guinea-Bissau, Haiti, Iran, Iraq, Kosovo, Lebanon, Liberia, Libya, Mainland China, Mali, Montenegro, Myanmar, Netherlands Antilles, Nicaragua, North Korea, North Macedonia, Russia, Serbia, Slovenia, Somalia, South Sudan, Sudan, Syria, Ukraine, United States, Venezuela, Yemen, Zimbabwe.",
  "Fee sources: helpcenter.redotpay.com/en/articles/10339271 (limitations & fees), /10622095 (ATM fees), /10621401 (card top-up 3% min $1), /10339263 (unsupported countries), /10693364 (supported cryptos/networks). Could not read the fee-table image directly; monthly/annual fees not stated in the fee schedule -> left null (unverified), NOT assumed free.",
].join("\n");

const card: Partial<Card> & {
  name: string;
  slug: string;
  lifecycleStatus: Card["lifecycleStatus"];
  positioning: Card["positioning"];
  _status: "draft";
} = {
  name: "RedotPay",
  slug: "redotpay",
  lifecycleStatus: "active",
  _status: "draft",

  positioning: {
    tagline: "Spend crypto and stablecoins at Visa merchants worldwide",
    shortDescription:
      "RedotPay is a Hong Kong-based stablecoin/crypto Visa card. Fund from crypto (USDT, USDC, BTC, ETH and more), then spend at 44M+ Visa merchants across 160+ countries, online with a virtual card or in person with a physical card.",
    bestFor: "Non-US users who want to spend crypto/stablecoins on a globally accepted Visa card",
    warnings: [
      "Not available to US persons — the United States is on RedotPay's unsupported countries list.",
      "Apple Pay: new card additions have been suspended since 22 Aug 2025 due to Apple restrictions on Hong Kong card programs (existing bound cards still work). Google Pay is unaffected.",
      "Cashback is promotional only (periodic campaigns), not a standing base rate.",
    ],
    needsVerification: true,
  },

  basics: {
    issuer: "RedotPay (Hong Kong)",
    network: "Visa",
    cardType: "prepaid",
    custodyModel: "provider_custody",
    fundingModel: "crypto_balance",
    needsVerification: false,
  },

  availability: {
    regions: ["EU", "UK", "LATAM", "APAC", "MEA", "Africa"],
    countries: [],
    excludedCountries: [
      "United States",
      "Mainland China",
      "Russia",
      "Belarus",
      "Iran",
      "Iraq",
      "Syria",
      "North Korea",
      "Cuba",
      "Venezuela",
      "Myanmar",
      "Sudan",
      "South Sudan",
      "Somalia",
      "Libya",
      "Lebanon",
      "Yemen",
      "Ukraine",
      "Afghanistan",
      "Croatia",
      "Slovenia",
      "Serbia",
      "Montenegro",
      "North Macedonia",
      "Bosnia and Herzegovina",
      "Kosovo",
      "Albania",
    ],
    usPersonSupport: "blocked",
    sourceUrl: "https://helpcenter.redotpay.com/en/articles/10339263-unsupported-countries-regions",
    lastVerified: "2026-06-25",
    confidence: 70,
    needsVerification: true,
  },

  topUp: {
    methods: ["stablecoins", "crypto_assets", "card_transfer"],
    currencies: ["USD", "HKD"],
    stablecoins: ["USDT", "USDC"],
    chains: ["Ethereum", "Tron", "BNB Smart Chain"],
    notes:
      "Crypto deposits credited after network fees (minimums apply, shown on the in-app Deposit page). Topping up via a mainstream credit/debit card costs 3% (minimum $1).",
    sourceUrl: "https://helpcenter.redotpay.com/en/articles/10621401-is-there-a-fee-for-transferring-funds-to-redotpay-using-a-mainstream-credit-debit-card",
    lastVerified: "2026-06-25",
    confidence: 70,
    needsVerification: true,
  },

  compatibility: {
    supportedAssets: ["USDT", "USDC", "BTC", "ETH", "BNB", "SOL", "SUI", "TRX", "XRP"],
    supportedChains: ["Ethereum", "Tron", "BNB Smart Chain", "Solana"],
    needsVerification: true,
  },

  fees: {
    monthly: null,
    issuance: "Virtual card: $10 one-time. Physical card: $100 one-time (charged at application, not credited to balance).",
    annual: null,
    foreignExchange: "1.2% on transactions in a currency other than the card currency (no fee in the card currency).",
    cryptoConversion: "1%",
    spending: "No fee for transactions in the card currency; 1.2% otherwise.",
    atm: "USD card: 2% (monthly ATM withdrawals ≤ $10,000) / 3% (> $10,000). HKD card: 2%.",
    atmNote: "A 1% crypto-conversion fee also applies. Physical card only; withdraw at any ATM on the Visa network.",
    needsVerification: false,
  },

  features: {
    virtualCard: "yes",
    physicalCard: "yes",
    applePay: "no",
    googlePay: "yes",
    atmWithdrawals: "yes",
    lockupRequired: "no",
    needsVerification: false,
  },

  cardRewards: {
    summary:
      "No standing base cashback rate. Cashback is offered through periodic promotional campaigns (e.g. up to 1.5% on the Solana card, 6–28 Feb 2026, doubled to 3% via referral).",
    rate: null,
    token: null,
    cap: null,
    notes: [],
    needsVerification: true,
  },

  tiers: [
    {
      id: TIER_ID,
      tierKey: "standard",
      name: "Standard tier",
      level: "entry",
      networkTier: "Unknown",
      monthlyFee: null,
      issuanceFee: 10,
      requiresTokenLockup: "no",
      requiresSubscription: "no",
      lockupAmountNote: null,
      minBalanceNote: null,
      physicalCardMaterial: "plastic",
      metalCardAvailable: "no",
      metalCardIncluded: "no",
      metalCardExtraIssuanceFee: null,
      metalCardRequirementNote: null,
      metalCardReplacementFeeNote: null,
      cashbackBasePercent: null,
      cashbackCapNote: "Cashback is promotional only; no standing base rate.",
      rewards: [],
      cashbackPrograms: [],
      sourceUrl: "https://helpcenter.redotpay.com/en/articles/10339271-redotpay-card-limitations-fees",
      lastVerified: "2026-06-25",
      confidence: 70,
      needsVerification: true,
    },
  ],

  links: {
    official: "https://www.redotpay.com/card",
    referral: null,
    fees: "https://helpcenter.redotpay.com/en/articles/10339271-redotpay-card-limitations-fees",
    eligibility: "https://helpcenter.redotpay.com/en/articles/10339263-unsupported-countries-regions",
    rewards: null,
    terms: "https://www.redotpay.com/terms/general",
    needsVerification: false,
  },

  editorial: {
    sourceQuality: "official",
    lastFullReview: "2026-06-25",
    needsVerification: false,
    criticalFieldsComplete: true,
    featured: false,
    color: "#ff3b3b",
    publicNotes: [
      "Card network is Visa; available as a virtual card and a physical card.",
      "US persons are not supported.",
    ],
    internalNotes,
    additionalSources: [
      {
        id: SOURCE_ID,
        label: "RedotPay help center — Card limitations & fees",
        url: "https://helpcenter.redotpay.com/en/articles/10339271-redotpay-card-limitations-fees",
      },
    ],
  },
};

export default card;
