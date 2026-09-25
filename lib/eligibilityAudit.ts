import { normalizeRegion } from "@/lib/profileMappings";
import type { CryptoCard } from "@/lib/types";

/**
 * Read-only completeness audit for the fields eligibility depends on.
 *
 * Policy (documented here and in the command's help):
 * - Only published cards are audited ("published" is the mapped status for a
 *   Payload record that is `_status: published` and `lifecycleStatus: active`).
 *   Draft, stale, and archived records are skipped and listed, never judged.
 * - Finding kinds:
 *   missing    — no value recorded (empty list, absent URL/date, no tiers).
 *   unknown    — a value is recorded as unknown/null, or can't be interpreted.
 *   unverified — the section or tier is flagged `needsVerification`.
 *   stale      — the availability verification date is older than the threshold.
 * - Severity: "critical" for missing/unknown values that decide a hard exclusion
 *   for common answers (location coverage, availability source and date,
 *   US-person policy, custody model, top-up methods, tier ids, tier lockup and
 *   subscription). Everything else is a "warning". Critical findings make the
 *   command exit non-zero.
 * - Output names only the card slug, the field path, and a fixed description
 *   (plus the offending value for unrecognised region codes). Editorial notes
 *   and other free text are never printed.
 */

export const DEFAULT_STALE_AFTER_DAYS = 180;

export type AuditFindingKind = "missing" | "unknown" | "unverified" | "stale";
export type AuditSeverity = "critical" | "warning";

export interface AuditFinding {
  slug: string;
  path: string;
  kind: AuditFindingKind;
  severity: AuditSeverity;
  detail: string;
}

export interface EligibilityAuditReport {
  audited: number;
  skipped: { slug: string; status: string }[];
  findings: AuditFinding[];
  critical: number;
  warnings: number;
  staleAfterDays: number;
}

export interface AuditOptions {
  now: Date;
  staleAfterDays?: number;
}

const DAY_MS = 86_400_000;

function parseDate(value: string): Date | null {
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00Z` : value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function auditCard(card: CryptoCard, options: Required<AuditOptions>): AuditFinding[] {
  const findings: AuditFinding[] = [];
  const add = (path: string, kind: AuditFindingKind, severity: AuditSeverity, detail: string) =>
    findings.push({ slug: card.slug, path, kind, severity, detail });
  const { availability, basics, features, topUp } = card;

  // Availability
  if (!availability.countries.length && !availability.regions.length) {
    add("availability.regions", "missing", "critical", "No supported countries or regions are recorded.");
  }
  availability.regions.forEach((region, index) => {
    if (!normalizeRegion(region)) add(`availability.regions[${index}]`, "unknown", "warning", `Unrecognised region value "${region}".`);
  });
  if (availability.needsVerification) add("availability", "unverified", "warning", "Availability is flagged as needing verification.");
  if (!availability.sourceUrl) add("availability.sourceUrl", "missing", "critical", "No availability source URL.");
  if (!availability.lastVerified) {
    add("availability.lastVerified", "missing", "critical", "No availability verification date.");
  } else {
    const verifiedAt = parseDate(availability.lastVerified);
    if (!verifiedAt) {
      add("availability.lastVerified", "unknown", "critical", "Availability verification date can't be read.");
    } else if (verifiedAt.getTime() > options.now.getTime() + DAY_MS) {
      add("availability.lastVerified", "unknown", "warning", "Availability verification date is in the future.");
    } else {
      const ageDays = Math.floor((options.now.getTime() - verifiedAt.getTime()) / DAY_MS);
      if (ageDays > options.staleAfterDays) {
        add("availability.lastVerified", "stale", "warning", `Availability last verified ${ageDays} days ago (threshold ${options.staleAfterDays}).`);
      }
    }
  }
  if (availability.blocksUSPersons === null || availability.blocksUSPersons === undefined) {
    add("availability.blocksUSPersons", "unknown", "critical", "Whether US persons are accepted is unknown.");
  }

  // Custody
  if (basics.custodyModel === "unknown") add("basics.custodyModel", "unknown", "critical", "Custody model is unknown.");
  if (basics.needsVerification) add("basics", "unverified", "warning", "Basics (incl. custody model) are flagged as needing verification.");

  // Must-have features
  for (const field of ["physicalCard", "applePay", "googlePay"] as const) {
    if (features[field] === null || features[field] === undefined) add(`features.${field}`, "unknown", "warning", `${field} support is unknown.`);
  }
  if (features.needsVerification) add("features", "unverified", "warning", "Features are flagged as needing verification.");

  // Top-up
  if (!topUp.methods.length) add("topUp.methods", "missing", "critical", "No top-up methods are recorded.");
  if (topUp.needsVerification) add("topUp", "unverified", "warning", "Top-up data is flagged as needing verification.");

  // Tiers
  if (!card.tiers.length) {
    add("tiers", "missing", "critical", "No tiers are recorded.");
  }
  const seenIds = new Set<string>();
  card.tiers.forEach((tier, index) => {
    const label = tier.id ? `tiers[${tier.id}]` : `tiers[${index}]`;
    if (!tier.id) add(`${label}.id`, "missing", "critical", "Tier has no identifier.");
    else if (seenIds.has(tier.id)) add(`${label}.id`, "unknown", "critical", "Tier identifier is duplicated.");
    else seenIds.add(tier.id);
    if (tier.requiresTokenLockup === "unknown") add(`${label}.requiresTokenLockup`, "unknown", "critical", "Token-lockup requirement is unknown.");
    if (tier.requiresSubscription === "unknown") add(`${label}.requiresSubscription`, "unknown", "critical", "Subscription requirement is unknown.");
    if (tier.monthlyFee === null || tier.monthlyFee === undefined) add(`${label}.monthlyFee`, "unknown", "warning", "Monthly fee is unknown.");
    if (tier.metalCardAvailable === "unknown" || tier.metalCardAvailable === undefined) {
      add(`${label}.metalCardAvailable`, "unknown", "warning", "Metal card availability is unknown.");
    }
    if (tier.needsVerification) add(label, "unverified", "warning", "Tier is flagged as needing verification.");
  });

  return findings;
}

/** Audits published cards only; pure, performs no I/O. */
export function auditEligibilityData(cards: CryptoCard[], options: AuditOptions): EligibilityAuditReport {
  const resolved = { now: options.now, staleAfterDays: options.staleAfterDays ?? DEFAULT_STALE_AFTER_DAYS };
  const published = cards.filter((card) => card.status === "published");
  const skipped = cards
    .filter((card) => card.status !== "published")
    .map((card) => ({ slug: card.slug, status: card.status }))
    .sort((a, b) => a.slug.localeCompare(b.slug));
  const findings = published
    .flatMap((card) => auditCard(card, resolved))
    .sort((a, b) => a.slug.localeCompare(b.slug) || a.path.localeCompare(b.path));
  const critical = findings.filter((finding) => finding.severity === "critical").length;
  return {
    audited: published.length,
    skipped,
    findings,
    critical,
    warnings: findings.length - critical,
    staleAfterDays: resolved.staleAfterDays,
  };
}

/** Plain-text report grouped by card. */
export function formatAuditReport(report: EligibilityAuditReport): string {
  const lines = [
    `Eligibility data audit — ${report.audited} published card(s), stale threshold ${report.staleAfterDays} days.`,
  ];
  if (report.skipped.length) {
    lines.push(`Skipped (not published/active): ${report.skipped.map(({ slug, status }) => `${slug} [${status}]`).join(", ")}`);
  }
  const bySlug = new Map<string, AuditFinding[]>();
  for (const finding of report.findings) bySlug.set(finding.slug, [...(bySlug.get(finding.slug) ?? []), finding]);
  for (const [slug, findings] of bySlug) {
    lines.push("", slug);
    for (const finding of findings) {
      lines.push(`  ${finding.severity === "critical" ? "CRITICAL" : "warning "} ${finding.kind.padEnd(10)} ${finding.path} — ${finding.detail}`);
    }
  }
  lines.push("", `${report.critical} critical, ${report.warnings} warning(s).`);
  return lines.join("\n");
}
