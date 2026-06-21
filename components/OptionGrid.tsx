"use client";

import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { Card } from "@/components/ui";
import { cn } from "@/lib/cn";

export type GridOption = {
  value: string;
  label: string;
  description?: string;
  /** Optional leading visual (logo image or lucide icon). */
  icon?: ReactNode;
};

/**
 * Compact, multi-column option picker used for long lists (assets, networks,
 * top-up, rewards) so they read as a tidy grid of logo/icon chips rather than a
 * long single column. Shares the selection semantics of QuestionCard.
 */
export function OptionGrid({
  title,
  hint,
  options,
  value,
  onChange,
  multiple = false,
  maxSelections,
  columns = 2,
}: {
  title: string;
  hint?: string;
  options: GridOption[];
  value?: string | string[];
  onChange: (value: string | string[]) => void;
  multiple?: boolean;
  maxSelections?: number;
  columns?: 2 | 3;
}) {
  const selectedValues = Array.isArray(value) ? value : value ? [value] : [];

  function toggleOption(optionValue: string) {
    if (!multiple) {
      onChange(optionValue);
      return;
    }
    if (selectedValues.includes(optionValue)) {
      onChange(selectedValues.filter((selected) => selected !== optionValue));
      return;
    }
    if (maxSelections && selectedValues.length >= maxSelections) return;
    onChange([...selectedValues, optionValue]);
  }

  return (
    <Card className="border-line/90 bg-white/95 p-5 shadow-[0_1px_2px_rgba(24,25,22,0.02),0_10px_30px_rgba(24,25,22,0.035)] sm:p-9">
      <div className="mb-7">
        <div className="mb-2 flex items-center justify-between gap-4">
          {hint ? <p className="font-accent text-xl font-semibold text-moss">{hint}</p> : <span />}
          {multiple ? (
            <span className="rounded-full border border-line bg-canvas px-2.5 py-1 text-[11px] font-semibold text-muted">
              {selectedValues.length} selected{maxSelections ? ` · max ${maxSelections}` : ""}
            </span>
          ) : null}
        </div>
        <h1 className="text-balance text-[1.7rem] font-semibold leading-tight tracking-[-0.04em] sm:text-3xl">{title}</h1>
      </div>
      <div className={cn("grid gap-3", columns === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
        {options.map((option) => {
          const selected = selectedValues.includes(option.value);
          const atLimit = Boolean(multiple && maxSelections && selectedValues.length >= maxSelections && !selected);
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => toggleOption(option.value)}
              aria-pressed={selected}
              disabled={atLimit}
              className={cn(
                "group flex min-h-[60px] w-full items-center gap-3 rounded-2xl border px-3.5 py-3 text-left transition duration-200",
                selected ? "border-moss/55 bg-[#f1f5e9] shadow-[inset_0_0_0_1px_rgba(53,71,31,0.08)]" : "border-line bg-[#fbfaf7] hover:-translate-y-px hover:border-moss/30 hover:bg-white hover:shadow-card",
                atLimit && "cursor-not-allowed opacity-45 hover:border-line hover:bg-[#fbfaf7]",
              )}
            >
              {option.icon ? <span className="grid h-8 w-8 shrink-0 place-items-center text-moss">{option.icon}</span> : null}
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{option.label}</span>
                {option.description ? <span className="mt-0.5 block text-xs leading-5 text-muted">{option.description}</span> : null}
              </span>
              <span className={cn("grid h-5 w-5 shrink-0 place-items-center rounded-full border transition", selected ? "border-moss bg-moss text-white" : "border-line bg-white group-hover:border-moss/35")}>
                {selected ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
              </span>
            </button>
          );
        })}
      </div>
    </Card>
  );
}
