import type { CryptoCard } from "@/lib/types";

export const UNKNOWN_VALUE = "Unknown / needs verification";

export function formatText(value: string | null | undefined): string {
  return value?.trim() ? value : UNKNOWN_VALUE;
}

export function formatList(values: string[]): string {
  return values.length > 0 ? values.join(", ") : UNKNOWN_VALUE;
}

export function formatCustody(value: CryptoCard["basics"]["custodyModel"]): string {
  if (value === "self_custody") return "Self-custody";
  if (value === "provider_custody") return "Custodial";
  if (value === "hybrid") return "Hybrid custody";
  return UNKNOWN_VALUE;
}

export function formatFunding(value: CryptoCard["basics"]["fundingModel"]): string {
  if (value === "stablecoin") return "Stablecoin";
  if (value === "crypto_balance") return "Crypto balance";
  if (value === "credit_line") return "Credit line";
  return UNKNOWN_VALUE;
}

export function formatBoolean(value: boolean | null, trueLabel: string, falseLabel: string): string {
  if (value === true) return trueLabel;
  if (value === false) return falseLabel;
  return UNKNOWN_VALUE;
}
