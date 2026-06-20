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
