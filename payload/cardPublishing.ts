type UnknownRecord = Record<string, unknown>;

function record(value: unknown): UnknownRecord {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as UnknownRecord
    : {};
}

export function mergeCardData(originalDoc: unknown, incomingData: unknown): UnknownRecord {
  const original = record(originalDoc);
  const incoming = record(incomingData);
  const merged: UnknownRecord = { ...original, ...incoming };

  for (const key of ["basics", "availability", "topUp", "links", "editorial"]) {
    merged[key] = { ...record(original[key]), ...record(incoming[key]) };
  }

  return merged;
}

// Prose that asserts a zero/no fee. Used to keep the human-readable `fees.*`
// text in sync with the numeric tier fees the card grid actually reads.
const ZERO_FEE_PROSE = /\bfree\b|\bnone\b|no\s+(monthly|annual)\s+fee|(^|[^0-9.])\$?0(\.0+)?($|[^0-9.%])/i;

export function freeFeeProse(text: unknown): boolean {
  return typeof text === "string" && text.trim() !== "" && ZERO_FEE_PROSE.test(text);
}

/**
 * Returns an error string if a card's fee representation is internally
 * inconsistent, else null. The card grid (`AllCardsCard` `money()`) renders the
 * NUMERIC `tier.monthlyFee` (0 → "Free", null → "—"), not the prose. So a card
 * whose `fees.monthly` prose says it's free while no tier sets a numeric
 * `monthlyFee` of 0 would wrongly show "—". Enforce 0 (not null) for free.
 */
export function feeConsistencyError(value: unknown): string | null {
  const data = record(value);
  const fees = record(data.fees);
  const tiers = Array.isArray(data.tiers) ? data.tiers : [];
  const monthlyFees = tiers
    .map((tier) => record(tier).monthlyFee)
    .filter((fee): fee is number => typeof fee === "number");

  if (freeFeeProse(fees.monthly) && !monthlyFees.includes(0)) {
    return 'fees.monthly reads as free, but no tier sets a numeric monthlyFee of 0. The card grid reads the number (0 → "Free", null → "—"), so a confirmed-free card must use tier.monthlyFee = 0, not null.';
  }
  return null;
}

export function criticalFieldsComplete(value: unknown): boolean {
  const data = record(value);
  const basics = record(data.basics);
  const availability = record(data.availability);
  const topUp = record(data.topUp);
  const links = record(data.links);
  const regions = availability.regions;
  const methods = topUp.methods;
  const tiers = data.tiers;

  return Boolean(
    data.name
    && data.slug
    && basics.network
    && basics.cardType
    && basics.custodyModel
    && links.official
    && Array.isArray(regions)
    && regions.length
    && availability.sourceUrl
    && availability.lastVerified
    && Array.isArray(methods)
    && methods.length
    && Array.isArray(tiers)
    && tiers.length
    && tiers.every((tier) => {
      const candidate = record(tier);
      return Boolean(candidate.tierKey && candidate.name);
    }),
  );
}
