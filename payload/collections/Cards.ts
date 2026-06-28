import type { CollectionBeforeChangeHook, CollectionConfig, Field, Where } from "payload";
import { adminsOnly, adminsOnlyField, authenticated, isAdmin } from "../access";
import { criticalFieldsComplete, feeConsistencyError, mergeCardData } from "../cardPublishing";

const UNKNOWN = "unknown";

const triStateOptions = [
  { label: "Yes", value: "yes" },
  { label: "No", value: "no" },
  { label: "Unknown", value: UNKNOWN },
];

const cashbackCategories = ["general", "travel", "airlines", "hotels", "ai_software", "subscriptions", "dining", "groceries", "online_shopping", "atm", "other"];
const cashbackAssets = ["fiat", "stablecoin", "card_token", "platform_token", "points", "miles", "crypto", "other", "unknown"];
const cashbackPeriods = ["transaction", "daily", "weekly", "monthly", "annual", "lifetime", "unknown"];
const cashbackValueBases = ["cash_equivalent", "token_market_value", "points_estimated", "unknown"];
const cashbackCalculationModes = ["marginal", "whole_spend_tier"];
const tierBenefitCategories = ["ai_tools", "subscription_credit", "travel_credit", "other_credit"];
const tierBenefitPeriods = ["monthly", "annual", "one_time", "unknown"];
const tierBenefitValueBases = ["cash_equivalent", "unknown"];

const confidenceField: Field = {
  name: "confidence",
  type: "number",
  min: 0,
  max: 100,
  admin: { description: "Editorial confidence from 0 to 100." },
};

const verificationFields: Field[] = [
  { name: "sourceUrl", type: "text", validate: (value: unknown) => !value || /^https?:\/\//i.test(String(value)) || "Use an absolute HTTP(S) URL." },
  { name: "lastVerified", type: "date", admin: { date: { pickerAppearance: "dayOnly" } } },
  confidenceField,
  { name: "needsVerification", type: "checkbox", defaultValue: true },
];

const textList = (name: string, label?: string): Field => ({ name, label, type: "text", hasMany: true });
const triState = (name: string, label?: string): Field => ({ name, label, type: "select", defaultValue: UNKNOWN, options: triStateOptions });

const publicPublishedReadFilter: Where = {
  and: [
    { _status: { equals: "published" } },
    { lifecycleStatus: { equals: "active" } },
  ],
};

const enforcePublishing: CollectionBeforeChangeHook = ({ data, originalDoc, operation, req }) => {
  const userIsAdmin = isAdmin(req.user);
  const trustedImport = Boolean(req.context?.cardImport);
  const effectivePayloadStatus = data?._status ?? originalDoc?._status ?? "draft";
  const publishing = effectivePayloadStatus === "published";

  if (req.user && !userIsAdmin && !trustedImport) {
    if (effectivePayloadStatus !== "draft") {
      throw new Error("Editors can save card drafts, but only administrators can publish changes.");
    }
    if (
      operation === "update"
      && data?.lifecycleStatus !== undefined
      && data.lifecycleStatus !== originalDoc?.lifecycleStatus
    ) {
      throw new Error("Only administrators can change card lifecycle status.");
    }
  }

  if (publishing && !userIsAdmin && !trustedImport) {
    throw new Error("Only administrators can publish card records.");
  }

  const candidate = mergeCardData(originalDoc, data);
  const complete = criticalFieldsComplete(candidate);
  data.editorial = {
    ...((candidate.editorial ?? {}) as Record<string, unknown>),
    criticalFieldsComplete: complete,
  };

  if (publishing && candidate.lifecycleStatus === "active" && !complete) {
    throw new Error("Complete the critical card fields before publishing publicly.");
  }
  if (publishing) {
    const feeError = feeConsistencyError(candidate);
    if (feeError) throw new Error(feeError);
  }
  if (publishing) {
    for (const tier of Array.isArray(candidate.tiers) ? candidate.tiers : []) {
      for (const program of Array.isArray(tier?.cashbackPrograms) ? tier.cashbackPrograms : []) {
        const incomplete = !program?.name || !program?.category || !program?.rewardAsset
          || !Array.isArray(program?.bands) || program.bands.some((band: Record<string, unknown>) => !band.label || band.cashbackPercent == null);
        if (incomplete && program?.needsVerification !== true) {
          throw new Error("Incomplete published cashback programs must be marked as needing verification.");
        }
        const hasNumericValue = Array.isArray(program?.bands)
          && program.bands.some((band: Record<string, unknown>) => typeof band.cashbackPercent === "number");
        const estimateReady = hasNumericValue && program?.needsVerification !== true;
        if (estimateReady && (!program?.sourceUrl || program?.valueBasis === "unknown" || !program?.calculationMode)) {
          throw new Error("Estimate-ready cashback programs need a source URL, value basis, and calculation mode.");
        }
      }
      for (const benefit of Array.isArray(tier?.benefits) ? tier.benefits : []) {
        const estimateReady = typeof benefit?.amount === "number" && benefit?.needsVerification !== true;
        if (estimateReady && (!benefit?.sourceUrl || benefit?.valueBasis !== "cash_equivalent" || !benefit?.period)) {
          throw new Error("Estimate-ready benefits need a source URL, cash-equivalent value basis, and period.");
        }
      }
    }
  }
  return data;
};

export const Cards: CollectionConfig = {
  slug: "cards",
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "slug", "lifecycleStatus", "editorial.needsVerification", "editorial.lastFullReview", "updatedAt"],
  },
  access: {
    create: authenticated,
    read: ({ req }) => (req.user ? true : publicPublishedReadFilter),
    readVersions: authenticated,
    update: authenticated,
    delete: adminsOnly,
  },
  versions: {
    drafts: true,
    maxPerDoc: 50,
  },
  hooks: { beforeChange: [enforcePublishing] },
  fields: [
    {
      name: "externalId",
      type: "text",
      unique: true,
      index: true,
      admin: { position: "sidebar", readOnly: true },
      access: { create: adminsOnlyField, update: adminsOnlyField },
    },
    { name: "name", type: "text", required: true },
    { name: "slug", type: "text", required: true, unique: true, index: true },
    {
      name: "lifecycleStatus",
      label: "Lifecycle",
      type: "select",
      required: true,
      defaultValue: "active",
      options: ["active", "stale", "archived"],
      admin: { position: "sidebar" },
      access: { create: adminsOnlyField, update: adminsOnlyField },
    },
    {
      type: "tabs",
      tabs: [
        {
          label: "Basics",
          fields: [
            {
              name: "positioning",
              type: "group",
              fields: [
                { name: "tagline", type: "text", required: true },
                { name: "shortDescription", type: "textarea", required: true },
                { name: "bestFor", type: "text" },
                textList("warnings"),
                { name: "needsVerification", type: "checkbox", defaultValue: true },
              ],
            },
            {
              name: "basics",
              type: "group",
              fields: [
                { name: "issuer", type: "text" },
                { name: "network", type: "text" },
                { name: "cardType", type: "select", options: ["debit", "credit", "prepaid", "hybrid", "unknown"], defaultValue: "unknown" },
                { name: "custodyModel", type: "select", options: ["self_custody", "provider_custody", "hybrid", "unknown"], defaultValue: "unknown" },
                { name: "fundingModel", type: "select", options: ["stablecoin", "crypto_balance", "credit_line", "unknown"], defaultValue: "unknown" },
                { name: "needsVerification", type: "checkbox", defaultValue: true },
              ],
            },
          ],
        },
        {
          label: "Availability",
          fields: [{ name: "availability", type: "group", fields: [
            textList("regions"), textList("countries"), textList("excludedCountries", "Excluded countries"),
            { name: "usPersonSupport", type: "select", options: ["supported", "blocked", "unknown"], defaultValue: "unknown" },
            ...verificationFields,
          ] }],
        },
        {
          label: "Top-up",
          fields: [{ name: "topUp", type: "group", fields: [
            { name: "methods", type: "select", hasMany: true, options: ["bank_transfer", "stablecoins", "crypto_assets", "fiat_balance", "card_transfer", "other"] },
            textList("currencies"), textList("stablecoins"), textList("chains"), { name: "notes", type: "textarea" }, ...verificationFields,
          ] }],
        },
        {
          label: "Compatibility",
          fields: [{ name: "compatibility", type: "group", fields: [
            textList("supportedAssets"), textList("supportedChains"), { name: "needsVerification", type: "checkbox", defaultValue: true },
          ] }],
        },
        {
          label: "Fees",
          fields: [{ name: "fees", type: "group", fields: [
            { name: "monthly", type: "text" }, { name: "issuance", type: "text" }, { name: "annual", type: "text" },
            { name: "foreignExchange", type: "text" }, { name: "cryptoConversion", type: "text" },
            { name: "spending", type: "text" }, { name: "atm", type: "text" }, { name: "atmNote", type: "textarea" },
            { name: "needsVerification", type: "checkbox", defaultValue: true },
          ] }],
        },
        {
          label: "Features",
          fields: [{ name: "features", type: "group", fields: [
            triState("virtualCard", "Virtual card"), triState("physicalCard", "Physical card"),
            triState("applePay", "Apple Pay"), triState("googlePay", "Google Pay"),
            triState("atmWithdrawals", "ATM withdrawals"), triState("lockupRequired", "Card-level lockup fallback"),
            { name: "needsVerification", type: "checkbox", defaultValue: true },
          ] }],
        },
        {
          label: "Tiers",
          fields: [
            {
              name: "cardRewards",
              label: "Card-level rewards fallback",
              type: "group",
              fields: [
                { name: "summary", type: "textarea" }, { name: "rate", type: "text" }, { name: "token", type: "text" },
                { name: "cap", type: "text" }, textList("notes"), { name: "needsVerification", type: "checkbox", defaultValue: true },
              ],
            },
            {
            name: "tiers",
            type: "array",
            admin: { initCollapsed: true },
            fields: [
              { name: "tierKey", label: "Tier ID", type: "text", required: true },
              { name: "name", type: "text", required: true },
              { name: "level", type: "select", required: true, options: ["entry", "mid", "premium", "elite"] },
              { name: "networkTier", type: "select", options: ["Visa Classic", "Visa Platinum", "Visa Signature", "Visa Infinite", "Mastercard Standard", "Mastercard World", "Mastercard World Elite", "Other", "Unknown"], defaultValue: "Unknown" },
              { name: "monthlyFee", type: "number", min: 0 }, { name: "issuanceFee", type: "number", min: 0 },
              triState("requiresTokenLockup", "Requires token lockup"), triState("requiresSubscription", "Requires subscription"),
              { name: "lockupAmount", label: "Lockup amount", type: "number", min: 0, admin: { description: "Structured token-lockup requirement to access this tier (amount). Use with lockupCurrency, e.g. 100000 BASED." } },
              { name: "lockupCurrency", label: "Lockup currency", type: "text", admin: { description: "Token symbol the lockup is denominated in, e.g. BASED, NEXO, GNO, USDC." } },
              { name: "lockupAmountNote", type: "textarea" }, { name: "minBalanceNote", type: "textarea" },
              { name: "physicalCardMaterial", type: "select", options: ["plastic", "metal", "virtual_only", "unknown"], defaultValue: "unknown" },
              triState("metalCardAvailable", "Metal card available"), triState("metalCardIncluded", "Metal card included"),
              { name: "metalCardExtraIssuanceFee", type: "number", min: 0 },
              { name: "metalCardRequirementNote", type: "textarea" }, { name: "metalCardReplacementFeeNote", type: "textarea" },
              { name: "cashbackBasePercent", type: "number", min: 0 }, { name: "cashbackCapNote", type: "textarea" },
              {
                name: "rewards",
                type: "array",
                fields: [
                  { name: "category", type: "select", required: true, options: ["general_cashback", "ai_software", "airlines_travel", "dining", "groceries", "subscriptions", "online_shopping", "atm", "other"] },
                  { name: "cashbackPercent", type: "number", min: 0 }, { name: "capNote", type: "textarea" },
                  { name: "conditionsNote", type: "textarea" }, { name: "needsVerification", type: "checkbox", defaultValue: true },
                ],
              },
              {
                name: "cashbackPrograms",
                type: "array",
                admin: { initCollapsed: true, description: "Tier-specific cashback, thresholds, caps, sources, and verification status.", components: { RowLabel: "@/payload/components/CashbackRowLabels#CashbackProgramRowLabel" } },
                fields: [
                  { name: "programKey", label: "Program ID", type: "text", required: true },
                  { name: "name", type: "text" },
                  { name: "category", type: "select", options: cashbackCategories, defaultValue: "general" },
                  { name: "rewardAsset", type: "select", options: cashbackAssets, defaultValue: "unknown" },
                  { name: "rewardAssetSymbol", type: "text" },
                  { name: "valueBasis", type: "select", options: cashbackValueBases, defaultValue: "unknown" },
                  { name: "calculationMode", type: "select", options: cashbackCalculationModes, defaultValue: "marginal" },
                  { name: "isDefault", type: "checkbox", defaultValue: false },
                  { name: "merchantCategoryNote", type: "textarea" },
                  { name: "eligibleSpendNote", type: "textarea" },
                  { name: "exclusionNote", type: "textarea" },
                  {
                    name: "bands",
                    type: "array",
                    admin: { initCollapsed: true, components: { RowLabel: "@/payload/components/CashbackRowLabels#CashbackBandRowLabel" } },
                    fields: [
                      { name: "bandKey", label: "Band ID", type: "text", required: true },
                      { name: "label", type: "text" },
                      { name: "cashbackPercent", type: "number", min: 0 },
                      { name: "appliesFromSpend", type: "number", min: 0 },
                      { name: "appliesToSpend", type: "number", min: 0 },
                      { name: "spendCurrency", type: "text" },
                      { name: "period", type: "select", options: cashbackPeriods, defaultValue: "unknown" },
                      { name: "capAmount", type: "number", min: 0 },
                      { name: "capCurrency", type: "text" },
                      { name: "capPeriod", type: "select", options: cashbackPeriods, defaultValue: "unknown" },
                      { name: "conditionsNote", type: "textarea" },
                      { name: "needsVerification", type: "checkbox", defaultValue: true },
                    ],
                  },
                  { name: "capNote", type: "textarea" },
                  { name: "conditionsNote", type: "textarea" },
                  { name: "sourceUrl", type: "text", validate: (value: unknown) => !value || /^https?:\/\//i.test(String(value)) || "Use an absolute HTTP(S) URL." },
                  { name: "lastVerified", type: "date", admin: { date: { pickerAppearance: "dayOnly" } } },
                  { name: "confidence", type: "select", options: ["high", "medium", "low", "unknown"], defaultValue: "unknown" },
                  { name: "needsVerification", type: "checkbox", defaultValue: true },
                ],
              },
              {
                name: "benefits",
                type: "array",
                admin: { initCollapsed: true, description: "Tier-specific, cash-equivalent benefits used for estimated monthly value." },
                fields: [
                  { name: "benefitKey", label: "Benefit ID", type: "text", required: true },
                  { name: "name", type: "text" },
                  { name: "category", type: "select", options: tierBenefitCategories, defaultValue: "other_credit" },
                  { name: "amount", type: "number", min: 0 },
                  { name: "currency", type: "text" },
                  { name: "period", type: "select", options: tierBenefitPeriods, defaultValue: "unknown" },
                  { name: "valueBasis", type: "select", options: tierBenefitValueBases, defaultValue: "unknown" },
                  { name: "conditionsNote", type: "textarea" },
                  { name: "sourceUrl", type: "text", validate: (value: unknown) => !value || /^https?:\/\//i.test(String(value)) || "Use an absolute HTTP(S) URL." },
                  { name: "lastVerified", type: "date", admin: { date: { pickerAppearance: "dayOnly" } } },
                  { name: "confidence", type: "select", options: ["high", "medium", "low", "unknown"], defaultValue: "unknown" },
                  { name: "needsVerification", type: "checkbox", defaultValue: true },
                ],
              },
              ...verificationFields,
            ],
            },
          ],
        },
        {
          label: "Links",
          fields: [{ name: "links", type: "group", fields: [
            { name: "official", type: "text" }, { name: "referral", type: "text" }, { name: "fees", type: "text" },
            { name: "eligibility", type: "text" }, { name: "rewards", type: "text" }, { name: "terms", type: "text" },
            { name: "needsVerification", type: "checkbox", defaultValue: true },
          ] }],
        },
        {
          label: "Editorial",
          fields: [{ name: "editorial", type: "group", fields: [
            { name: "sourceQuality", type: "text" }, { name: "lastFullReview", type: "date", admin: { date: { pickerAppearance: "dayOnly" } } },
            { name: "needsVerification", type: "checkbox", defaultValue: true },
            { name: "criticalFieldsComplete", type: "checkbox", admin: { readOnly: true } },
            { name: "featured", type: "checkbox", defaultValue: false },
            {
              name: "color",
              type: "text",
              required: true,
              defaultValue: "#5694ff",
              admin: { description: "Signature color as hex, e.g. #5694ff" },
              validate: (value: unknown) =>
                (typeof value === "string" && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value.trim())) ||
                "Enter a hex color such as #5694ff or #abc",
            },
            textList("publicNotes", "Public notes"),
            { name: "internalNotes", type: "textarea", access: { read: ({ req }) => Boolean(req.user) } },
            { name: "additionalSources", type: "array", fields: [{ name: "label", type: "text", required: true }, { name: "url", type: "text", required: true }] },
          ] }],
        },
      ],
    },
  ],
};
