import { formatCustody } from "@/lib/cardDisplay";
import { formatNetworkTier } from "@/lib/cardMatchDisplay";
import { effectiveCustodyLevel } from "@/lib/profileMappings";
import { buildResultPresentation, type ResultPresentation } from "@/lib/resultPresentation";
import type { ScoredRecommendation } from "@/lib/scoring";
import type { TierRequirements, UserProfile } from "@/lib/types";

/**
 * Builds the side-by-side comparison view model: only attributes relevant to the
 * user, with rows where the cards differ separated from rows where they all
 * agree. Differing rows mark the best value(s) so the UI can highlight them.
 * Pure and unit-testable; the panel component only renders this.
 */

export interface CompareHead {
  id: string;
  name: string;
  slug: string;
  score: number;
  applyUrl: string;
  website: string;
}

export interface CompareCell {
  display: string;
  best: boolean;
}

export interface CompareRow {
  key: string;
  label: string;
  cells: CompareCell[];
}

export interface ComparisonModel {
  heads: CompareHead[];
  rows: CompareRow[];
  identical: { label: string; value: string }[];
  missing: { label: string; value: string }[];
}

type Attribute = {
  key: string;
  label: string;
  relevant: (user: UserProfile) => boolean;
  display: (recommendation: ScoredRecommendation, presentation: ResultPresentation) => string;
  /** Higher is better. Used only for highlighting; omit for non-orderable rows. */
  metric?: (recommendation: ScoredRecommendation, presentation: ResultPresentation) => number | null;
};

function feeText(value: number | null): string {
  if (value === null) return "Unknown";
  return value === 0 ? "None" : String(value);
}

function feeMetric(value: number | null): number | null {
  return value === null ? null : -value;
}

function requirementText(value: TierRequirements["requiresTokenLockup"]): string {
  if (value === "unknown") return "Unknown";
  return value ? "Required" : "No";
}

function requirementMetric(value: TierRequirements["requiresTokenLockup"]): number | null {
  if (value === "unknown") return null;
  return value ? 0 : 1;
}

function boolText(value: boolean | null): string {
  if (value === null) return "Unknown";
  return value ? "Yes" : "No";
}

function boolMetric(value: boolean | null): number | null {
  return value === null ? null : value ? 1 : 0;
}

function isMissingDisplay(value: string): boolean {
  const normalized = value.trim().toLowerCase();
  return (
    normalized === "" ||
    normalized === "—" ||
    normalized === "unknown" ||
    normalized.includes("needs verification")
  );
}

const ATTRIBUTES: Attribute[] = [
  {
    key: "monthlyFee",
    label: "Monthly fee",
    relevant: () => true,
    display: (r) => feeText(r.tierRequirements.monthlyFee),
    metric: (r) => feeMetric(r.tierRequirements.monthlyFee),
  },
  {
    key: "issuanceFee",
    label: "Issuance fee",
    relevant: () => true,
    display: (r) => feeText(r.tierRequirements.issuanceFee),
    metric: (r) => feeMetric(r.tierRequirements.issuanceFee),
  },
  {
    key: "lockup",
    label: "Token lockup",
    relevant: () => true,
    display: (r) => requirementText(r.tierRequirements.requiresTokenLockup),
    metric: (r) => requirementMetric(r.tierRequirements.requiresTokenLockup),
  },
  {
    key: "subscription",
    label: "Subscription",
    relevant: () => true,
    display: (r) => requirementText(r.tierRequirements.requiresSubscription),
    metric: (r) => requirementMetric(r.tierRequirements.requiresSubscription),
  },
  {
    key: "network",
    label: "Network tier",
    relevant: () => true,
    display: (r) => formatNetworkTier(r.selectedTier),
  },
  {
    key: "monthlyValue",
    label: "Est. value",
    relevant: () => true,
    display: (_r, p) => p.monthlyValue.status === "ready" ? p.monthlyValue.primaryText : "Rewards need verification",
    metric: (_r, p) => p.monthlyValue.maxMonthlyValue,
  },
  {
    key: "reward",
    label: "Best reward",
    relevant: (user) => user.rewardPreferences.some((preference) => preference !== "no_rewards_needed"),
    display: (_r, p) => (p.cashback.label ? p.cashback.label.replace("Best reward match: ", "") : "—"),
  },
  {
    key: "stablecoin",
    label: "Stablecoin top-up",
    relevant: (user) => user.topUpMethods.includes("stablecoins"),
    display: (r) => (r.card.topUp.methods.includes("stablecoins") ? "Yes" : "No"),
    metric: (r) => (r.card.topUp.methods.includes("stablecoins") ? 1 : 0),
  },
  {
    key: "custody",
    label: "Custody",
    relevant: (user) => (effectiveCustodyLevel(user) ?? 0) > 0,
    display: (r) => formatCustody(r.card.basics.custodyModel),
    metric: (r) =>
      r.card.basics.custodyModel === "self_custody" ? 1 : r.card.basics.custodyModel === "hybrid" ? 0.5 : 0,
  },
  {
    key: "applePay",
    label: "Apple Pay",
    relevant: (user) =>
      user.requiredFeatures.includes("apple_pay") ||
      user.priorities.includes("apple_pay") ||
      user.priorities.includes("mobile_wallet"),
    display: (r) => boolText(r.card.features.applePay),
    metric: (r) => boolMetric(r.card.features.applePay),
  },
  {
    key: "physical",
    label: "Physical card",
    relevant: (user) =>
      user.requiredFeatures.includes("physical_card") || user.priorities.includes("physical_card"),
    display: (r) => boolText(r.card.features.physicalCard),
    metric: (r) => boolMetric(r.card.features.physicalCard),
  },
  {
    key: "atm",
    label: "ATM withdrawals",
    relevant: (user) => user.useCases.includes("atm_withdrawals") || user.priorities.includes("atm_withdrawals"),
    display: (r) => boolText(r.card.features.atmWithdrawals),
    metric: (r) => boolMetric(r.card.features.atmWithdrawals),
  },
];

export function buildComparison(recommendations: ScoredRecommendation[], user: UserProfile): ComparisonModel {
  const presentations = recommendations.map((recommendation) => buildResultPresentation(recommendation, user));
  const heads: CompareHead[] = recommendations.map((recommendation) => ({
    id: recommendation.card.id,
    name: recommendation.card.name,
    slug: recommendation.card.slug,
    score: Math.round(recommendation.score.total),
    applyUrl: recommendation.card.links.referral ?? recommendation.card.links.website,
    website: recommendation.card.links.website,
  }));

  const rows: CompareRow[] = [];
  const identical: { label: string; value: string }[] = [];
  const missing: { label: string; value: string }[] = [];

  for (const attribute of ATTRIBUTES) {
    if (!attribute.relevant(user)) continue;
    const displays = recommendations.map((recommendation, index) =>
      attribute.display(recommendation, presentations[index]),
    );
    if (displays.every((value) => value === displays[0])) {
      const item = { label: attribute.label, value: displays[0] };
      if (isMissingDisplay(displays[0])) missing.push(item);
      else identical.push(item);
      continue;
    }

    const best = new Set<number>();
    if (attribute.metric) {
      const metrics = recommendations.map((recommendation, index) =>
        attribute.metric!(recommendation, presentations[index]),
      );
      const defined = metrics.filter((value): value is number => value !== null);
      if (defined.length) {
        const max = Math.max(...defined);
        metrics.forEach((value, index) => {
          if (value !== null && value === max) best.add(index);
        });
      }
      // A "best" that every card shares is not a differentiator worth highlighting.
      if (best.size === recommendations.length) best.clear();
    }

    rows.push({
      key: attribute.key,
      label: attribute.label,
      cells: displays.map((display, index) => ({ display, best: best.has(index) })),
    });
  }

  return { heads, rows, identical, missing };
}
