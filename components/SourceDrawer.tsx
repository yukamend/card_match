import { ArrowUpRight, BookOpen } from "lucide-react";
import { UNKNOWN_VALUE } from "@/lib/cardDisplay";
import type { CryptoCard } from "@/lib/types";

export function SourceDrawer({ card, id = "sources" }: { card: CryptoCard; id?: string }) {
  return (
    <details id={id} className="group rounded-2xl border border-line bg-white">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-semibold marker:hidden">
        <span className="flex items-center gap-2"><BookOpen className="h-4 w-4" /> Sources and review date</span>
        <span className="text-xl font-light transition group-open:rotate-45">+</span>
      </summary>
      <div className="border-t border-line px-5 py-4">
        <p className="mb-4 text-sm text-muted">
          {card.editorial.reviewedAt
            ? `Last reviewed ${new Date(`${card.editorial.reviewedAt}T00:00:00`).toLocaleDateString("en", { month: "long", day: "numeric", year: "numeric" })}.`
            : `Review date: ${UNKNOWN_VALUE}.`} Product terms change frequently.
        </p>
        <div className="grid gap-2">
          {card.editorial.sources.length ? card.editorial.sources.map((source) => (
            <a key={source.url} href={source.url} target="_blank" rel="noreferrer" className="flex items-center justify-between rounded-xl bg-canvas px-4 py-3 text-sm font-semibold hover:bg-lime/40">
              {source.label}<ArrowUpRight className="h-4 w-4" />
            </a>
          )) : <p className="text-sm text-muted">{UNKNOWN_VALUE}</p>}
        </div>
      </div>
    </details>
  );
}
