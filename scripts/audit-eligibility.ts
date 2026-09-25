import { readFileSync } from "node:fs";
import { auditEligibilityData, DEFAULT_STALE_AFTER_DAYS, formatAuditReport } from "@/lib/eligibilityAudit";
import type { CryptoCard } from "@/lib/types";

/**
 * Read-only audit of eligibility-critical card fields. Performs no writes.
 *
 *   npm run audit:eligibility                      # published, active cards from Payload (DATABASE_URI)
 *   npm run audit:eligibility -- --file cards.json # a JSON array of mapped cards, or an /api/recommendations response
 *   options: --json  --stale-days <n>
 *
 * Exit codes: 0 no critical findings, 1 critical findings, 2 usage or load error.
 */

const argv = process.argv.slice(2);
const valueOf = (flag: string) => {
  const index = argv.indexOf(flag);
  return index >= 0 ? argv[index + 1] : undefined;
};

function cardsFromJson(parsed: unknown): CryptoCard[] {
  if (Array.isArray(parsed)) return parsed as CryptoCard[];
  const result = (parsed as { result?: { recommendedCards?: { card: CryptoCard }[]; excludedCards?: { card: CryptoCard }[] } })?.result;
  if (result?.recommendedCards && result.excludedCards) {
    return [...result.recommendedCards, ...result.excludedCards].map(({ card }) => card);
  }
  throw new Error("Expected a JSON array of cards or a /api/recommendations response.");
}

async function loadFromPayload(): Promise<CryptoCard[]> {
  const [{ default: config }, { getPayload }, { mapPayloadCardToCryptoCard }] = await Promise.all([
    import("@payload-config"),
    import("payload"),
    import("@/lib/cardMapper.payload"),
  ]);
  const payload = await getPayload({ config });
  // Same filter and public access level as the site: published, active records only.
  const result = await payload.find({
    collection: "cards",
    where: { and: [{ _status: { equals: "published" } }, { lifecycleStatus: { equals: "active" } }] },
    draft: false,
    depth: 0,
    pagination: false,
    overrideAccess: false,
  });
  return result.docs.map(mapPayloadCardToCryptoCard);
}

async function main(): Promise<number> {
  const known = new Set(["--file", "--json", "--stale-days"]);
  const unknown = argv.filter((arg, index) => arg.startsWith("--") ? !known.has(arg) : !["--file", "--stale-days"].includes(argv[index - 1]));
  if (unknown.length) {
    console.error(`Unknown argument(s): ${unknown.join(", ")}`);
    return 2;
  }
  const staleRaw = valueOf("--stale-days");
  const staleAfterDays = staleRaw === undefined ? DEFAULT_STALE_AFTER_DAYS : Number(staleRaw);
  if (!Number.isInteger(staleAfterDays) || staleAfterDays <= 0) {
    console.error("--stale-days must be a positive integer.");
    return 2;
  }

  const file = valueOf("--file");
  const cards = file ? cardsFromJson(JSON.parse(readFileSync(file, "utf8"))) : await loadFromPayload();
  const report = auditEligibilityData(cards, { now: new Date(), staleAfterDays });
  console.log(argv.includes("--json") ? JSON.stringify(report, null, 2) : formatAuditReport(report));
  return report.critical > 0 ? 1 : 0;
}

// Top-level await: `payload run` ends the process once this module settles, so a
// detached promise chain could exit 0 before the audit ran.
let exitCode: number;
try {
  exitCode = await main();
} catch (error: unknown) {
  console.error("Eligibility audit failed:", error instanceof Error ? error.message : "unknown error");
  exitCode = 2;
}
process.exit(exitCode);
