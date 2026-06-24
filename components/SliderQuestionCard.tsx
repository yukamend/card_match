"use client";

import { Card } from "@/components/ui";

const helperText = [
  "Custodial cards can be recommended normally.",
  "Custody model will have little effect on ranking.",
  "Self-custody cards receive a boost, but custodial cards can still appear.",
  "Self-custody cards receive a strong boost. Custodial cards show a warning.",
  "Only self-custody or non-custodial cards should be recommended.",
];
const valueLabels = [
  "Provider custody is fine",
  "No strong preference",
  "Prefer self-custody",
  "Strongly prefer self-custody",
  "Self-custody only",
];

export function SliderQuestionCard({ value, onChange }: { value?: number; onChange: (value: number) => void }) {
  const selected = value ?? 2;
  return (
    <Card className="border-line/90 bg-white/95 p-5 shadow-[0_1px_2px_rgba(24,25,22,0.02),0_10px_30px_rgba(24,25,22,0.035)] sm:p-9">
      <p className="font-accent text-xl font-semibold text-moss">one last detail</p>
      <h1 className="mt-2 text-balance text-[1.7rem] font-semibold leading-tight tracking-[-0.04em] sm:text-3xl">How important is self-custody to you?</h1>
      <p className="mt-3 max-w-xl text-sm leading-6 text-muted sm:text-base">Some cards hold funds with the provider. Others let you spend from a self-custody setup.</p>
      <div className="mt-10 px-1 sm:px-2">
        <input
          type="range"
          min={0}
          max={4}
          step={1}
          value={selected}
          onChange={(event) => onChange(Number(event.target.value))}
          className="w-full cursor-pointer accent-[#484686]"
          aria-label="Self-custody preference"
        />
        <div className="mt-2 flex justify-between gap-4 text-xs font-semibold text-muted sm:text-sm">
          <span>Provider custody</span><span className="text-right">Self-custody only</span>
        </div>
      </div>
      <div className="mt-7 rounded-2xl border border-moss/20 bg-[#efeef6] px-4 py-4 sm:px-5">
        <p className="text-sm font-semibold">{valueLabels[selected]}</p>
        <p className="mt-1 text-xs leading-5 text-muted sm:text-sm">{helperText[selected]}</p>
      </div>
    </Card>
  );
}
