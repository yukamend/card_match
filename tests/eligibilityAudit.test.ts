import assert from "node:assert/strict";
import test from "node:test";
import { auditEligibilityData, formatAuditReport } from "../lib/eligibilityAudit";
import type { CryptoCard } from "../lib/types";
import { makeCard, makeTier } from "./fixtures/cards";

const now = new Date("2026-09-25T00:00:00Z");

/** A published card with every eligibility-critical field present and verified. */
function completeCard(overrides: Partial<CryptoCard> = {}): CryptoCard {
  const card = makeCard({
    id: "complete",
    availability: {
      regions: ["EU"], countries: [], exclusions: ["Russia"], blocksUSPersons: true, needsVerification: false,
      sourceUrl: "https://example.com/availability", lastVerified: "2026-08-01",
    },
    tiers: [makeTier({ id: "standard", metalCardAvailable: false, physicalCardMaterial: "plastic" })],
  });
  return { ...card, ...overrides };
}

const paths = (report: ReturnType<typeof auditEligibilityData>) => report.findings.map(({ path, kind, severity }) => `${severity}:${kind}:${path}`);

test("a complete, verified published card passes", () => {
  const report = auditEligibilityData([completeCard()], { now });
  assert.equal(report.audited, 1);
  assert.deepEqual(report.findings, []);
  assert.equal(report.critical, 0);
});

test("missing critical fields are reported as critical", () => {
  const base = completeCard();
  const card: CryptoCard = {
    ...base,
    availability: { ...base.availability, regions: [], countries: [], sourceUrl: null, lastVerified: null },
    topUp: { ...base.topUp, methods: [] },
    tiers: [],
  };
  const report = auditEligibilityData([card], { now });
  assert.deepEqual(paths(report), [
    "critical:missing:availability.lastVerified",
    "critical:missing:availability.regions",
    "critical:missing:availability.sourceUrl",
    "critical:missing:tiers",
    "critical:missing:topUp.methods",
  ]);
  assert.equal(report.critical, 5);
});

test("unknown critical and optional values are reported with the field path", () => {
  const base = completeCard();
  const card: CryptoCard = {
    ...base,
    availability: { ...base.availability, blocksUSPersons: null },
    basics: { ...base.basics, custodyModel: "unknown" },
    features: { ...base.features, applePay: null },
    tiers: [makeTier({ id: "gold", requiresTokenLockup: "unknown", requiresSubscription: "unknown", monthlyFee: null, metalCardAvailable: "unknown" })],
  };
  assert.deepEqual(paths(auditEligibilityData([card], { now })), [
    "critical:unknown:availability.blocksUSPersons",
    "critical:unknown:basics.custodyModel",
    "warning:unknown:features.applePay",
    "warning:unknown:tiers[gold].metalCardAvailable",
    "warning:unknown:tiers[gold].monthlyFee",
    "critical:unknown:tiers[gold].requiresSubscription",
    "critical:unknown:tiers[gold].requiresTokenLockup",
  ]);
});

test("unverified sections and duplicate or missing tier ids are distinguished", () => {
  const base = completeCard();
  const card: CryptoCard = {
    ...base,
    availability: { ...base.availability, needsVerification: true },
    tiers: [
      makeTier({ id: "a", metalCardAvailable: false, needsVerification: true }),
      makeTier({ id: "a", metalCardAvailable: false }),
      makeTier({ id: "", metalCardAvailable: false }),
    ],
  };
  assert.deepEqual(paths(auditEligibilityData([card], { now })), [
    "warning:unverified:availability",
    "critical:missing:tiers[2].id",
    "warning:unverified:tiers[a]",
    "critical:unknown:tiers[a].id",
  ]);
});

test("a verification date older than the threshold is stale; the threshold is configurable", () => {
  const base = completeCard();
  const card = { ...base, availability: { ...base.availability, lastVerified: "2026-01-01" } };
  const report = auditEligibilityData([card], { now });
  assert.deepEqual(report.findings.map(({ kind, path, detail }) => [kind, path, detail]), [
    ["stale", "availability.lastVerified", "Availability last verified 267 days ago (threshold 180)."],
  ]);
  assert.equal(report.critical, 0);
  assert.deepEqual(auditEligibilityData([card], { now, staleAfterDays: 365 }).findings, []);
  const unreadable = { ...base, availability: { ...base.availability, lastVerified: "last spring" } };
  assert.equal(auditEligibilityData([unreadable], { now }).findings[0].kind, "unknown");
});

test("draft, stale and archived records are skipped and listed, not audited", () => {
  const broken = { ...completeCard(), availability: { ...completeCard().availability, regions: [], sourceUrl: null } };
  const cards = [
    { ...broken, slug: "draft-card", status: "draft" as const },
    { ...broken, slug: "old-card", status: "stale" as const },
    { ...broken, slug: "gone-card", status: "archived" as const },
    completeCard(),
  ];
  const report = auditEligibilityData(cards, { now });
  assert.equal(report.audited, 1);
  assert.deepEqual(report.skipped, [
    { slug: "draft-card", status: "draft" },
    { slug: "gone-card", status: "archived" },
    { slug: "old-card", status: "stale" },
  ]);
  assert.deepEqual(report.findings, []);
});

test("the report names slug and path only, never editorial notes", () => {
  const base = completeCard();
  const card: CryptoCard = {
    ...base,
    availability: { ...base.availability, blocksUSPersons: null },
    editorial: { ...base.editorial, notes: ["PRIVATE reviewer note"], publicNotes: ["PRIVATE"] },
  };
  const text = formatAuditReport(auditEligibilityData([card], { now }));
  assert.match(text, /card-1|complete/);
  assert.match(text, /availability\.blocksUSPersons/);
  assert.ok(!text.includes("PRIVATE"));
});
