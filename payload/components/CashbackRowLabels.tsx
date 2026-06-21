"use client";

import { useRowLabel } from "@payloadcms/ui";

export function CashbackProgramRowLabel() {
  const { data, rowNumber } = useRowLabel<Record<string, unknown>>();
  return <span>{String(data.category ?? "unknown")} — {String(data.name ?? `Program ${(rowNumber ?? 0) + 1}`)}</span>;
}

export function CashbackBandRowLabel() {
  const { data, rowNumber } = useRowLabel<Record<string, unknown>>();
  const rate = typeof data.cashbackPercent === "number" ? `${data.cashbackPercent}%` : "unknown %";
  return <span>{String(data.label ?? `Band ${(rowNumber ?? 0) + 1}`)} — {rate}</span>;
}
