import { CreditCard, Radio } from "lucide-react";
import type { CryptoCard } from "@/lib/types";
import { cn } from "@/lib/cn";

const backgrounds: Record<CryptoCard["editorial"]["color"], string> = {
  mint: "bg-[#c9f0cb] text-[#17341c]",
  blue: "bg-[#1756d8] text-white",
  navy: "bg-[#19243a] text-white",
  orange: "bg-[#f19a58] text-[#3a1f0c]",
  purple: "bg-[#7b66e7] text-white",
};

export function CardVisual({ card, compact = false }: { card: CryptoCard; compact?: boolean }) {
  return (
    <div className={cn("card-noise relative aspect-[1.58/1] overflow-hidden rounded-[1.2rem] p-5 shadow-card", backgrounds[card.editorial.color], compact && "max-w-[220px] rounded-2xl p-4")}>
      <div className="flex items-start justify-between">
        <div className="grid h-8 w-10 place-items-center rounded-md bg-[#d9b75e]/90">
          <span className="h-4 w-5 rounded-sm border border-black/20" />
        </div>
        <Radio className="h-5 w-5 rotate-90 opacity-70" />
      </div>
      <div className="absolute inset-x-5 bottom-5">
        <div className="mb-2 flex items-end justify-between gap-3">
          <p className={cn("font-semibold tracking-[-0.03em]", compact ? "text-base" : "text-xl")}>{card.name}</p>
          <CreditCard className="h-5 w-5 opacity-75" />
        </div>
        <p className="font-mono text-[10px] tracking-[0.2em] opacity-60">•••• 4242</p>
      </div>
      <div className="absolute -right-9 -top-8 h-28 w-28 rounded-full border border-current opacity-10" />
      <div className="absolute -right-3 -top-2 h-20 w-20 rounded-full border border-current opacity-10" />
    </div>
  );
}
