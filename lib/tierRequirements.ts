import type { CardTier, TierRequirements } from "@/lib/types";

export const UNKNOWN_TIER_DATA = "Tier data unknown / needs verification";

export function getTierRequirementSummary(tier: CardTier | null): string {
  if (!tier) return UNKNOWN_TIER_DATA;

  const hasUnknownCoreRequirement = tier.monthlyFee === null
    || tier.requiresTokenLockup === "unknown"
    || tier.requiresSubscription === "unknown";

  if (tier.requiresSubscription === true && tier.requiresTokenLockup === true) {
    return "Requires subscription and token lockup.";
  }
  if (tier.requiresTokenLockup === true) {
    if (tier.lockupAmount !== null && tier.lockupCurrency) {
      return `Requires locking ${tier.lockupAmount.toLocaleString("en-US")} ${tier.lockupCurrency}.`;
    }
    const hasVerifiedLockupNote = Boolean(tier.lockupAmountNote && !tier.lockupAmountNote.toLowerCase().includes("unknown"));
    return hasVerifiedLockupNote
      ? `Requires token lockup. ${tier.lockupAmountNote}`
      : "Requires token lockup. Lockup amount needs verification.";
  }
  if (tier.requiresSubscription === true) {
    return tier.requiresTokenLockup === false
      ? "Requires monthly subscription. No token lockup listed."
      : "Requires monthly subscription. Token lockup requirement needs verification.";
  }
  if (tier.monthlyFee !== null && tier.monthlyFee > 0) {
    return tier.requiresTokenLockup === false
      ? "Requires a monthly fee. No token lockup listed."
      : "Requires a monthly fee. Token lockup requirement needs verification.";
  }
  if (tier.monthlyFee === 0 && tier.requiresTokenLockup === false && tier.requiresSubscription === false) {
    return "Free tier. No monthly fee or lockup listed.";
  }
  if (hasUnknownCoreRequirement) return "Requirements unknown / needs verification.";
  return "No monthly fee, subscription, or token lockup listed.";
}

export function getTierRequirements(tier: CardTier | null): TierRequirements {
  return {
    monthlyFee: tier?.monthlyFee ?? null,
    issuanceFee: tier?.issuanceFee ?? null,
    requiresTokenLockup: tier?.requiresTokenLockup ?? "unknown",
    requiresSubscription: tier?.requiresSubscription ?? "unknown",
    lockupAmount: tier?.lockupAmount ?? null,
    lockupCurrency: tier?.lockupCurrency ?? null,
    lockupAmountNote: tier?.lockupAmountNote ?? null,
    minBalanceNote: tier?.minBalanceNote ?? null,
    requirementSummary: getTierRequirementSummary(tier),
  };
}
