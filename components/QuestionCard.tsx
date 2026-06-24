"use client";

import { Check } from "lucide-react";
import { Card } from "@/components/ui";
import { cn } from "@/lib/cn";

export type QuestionOption = { value: string; label: string; description?: string };

export function QuestionCard({
  title,
  hint,
  options,
  value,
  onChange,
  multiple = false,
  maxSelections,
}: {
  title: string;
  hint?: string;
  options: QuestionOption[];
  value?: string | string[];
  onChange: (value: string | string[]) => void;
  multiple?: boolean;
  maxSelections?: number;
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
      <div className="mb-8">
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
      <div className="grid gap-3">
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
                "group flex min-h-[72px] w-full items-center gap-4 rounded-2xl border px-4 py-3.5 text-left transition duration-200 sm:px-5",
                selected ? "border-moss/55 bg-[#efeef6] shadow-[inset_0_0_0_1px_rgba(72,70,134,0.08)]" : "border-line bg-[#f9f8f8] hover:-translate-y-px hover:border-moss/30 hover:bg-white hover:shadow-card",
                atLimit && "cursor-not-allowed opacity-45 hover:border-line hover:bg-[#f9f8f8]",
              )}
            >
              <span className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-full border transition", selected ? "border-moss bg-moss text-white" : "border-line bg-white group-hover:border-moss/35")}>
                {selected ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : null}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold sm:text-base">{option.label}</span>
                {option.description ? <span className="mt-0.5 block text-xs leading-5 text-muted sm:text-sm">{option.description}</span> : null}
              </span>
            </button>
          );
        })}
      </div>
    </Card>
  );
}
