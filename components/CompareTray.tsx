"use client";

import { useEffect } from "react";
import { LayoutGrid, X } from "lucide-react";

export function CompareTray({
  items,
  max,
  canCompare,
  onRemove,
  onClear,
  onOpen,
}: {
  items: { id: string; name: string }[];
  max: number;
  canCompare: boolean;
  onRemove: (cardId: string) => void;
  onClear: () => void;
  onOpen: () => void;
}) {
  // Reserve space at the bottom so the fixed tray never covers footer content.
  useEffect(() => {
    document.body.style.paddingBottom = items.length ? "5.5rem" : "";
    return () => {
      document.body.style.paddingBottom = "";
    };
  }, [items.length]);

  if (!items.length) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
      <div className="pointer-events-auto flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-full border border-white/10 bg-ink py-2 pl-4 pr-2 text-white shadow-lift">
        <span className="shrink-0 text-sm font-semibold">
          {items.length}/{max} to compare
        </span>
        <div className="hidden min-w-0 items-center gap-1.5 sm:flex">
          {items.map((item) => (
            <span key={item.id} className="inline-flex max-w-[140px] items-center gap-1 rounded-full bg-white/10 py-1 pl-3 pr-1 text-xs">
              <span className="truncate">{item.name}</span>
              <button
                type="button"
                onClick={() => onRemove(item.id)}
                aria-label={`Remove ${item.name}`}
                className="grid h-5 w-5 shrink-0 place-items-center rounded-full text-white/60 transition hover:bg-white/15 hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={onClear}
          className="shrink-0 px-1 text-xs font-medium text-white/55 transition hover:text-white"
        >
          Clear
        </button>
        <button
          type="button"
          onClick={onOpen}
          disabled={!canCompare}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-40"
        >
          <LayoutGrid className="h-4 w-4" />
          {canCompare ? "Compare" : "Pick 2+"}
        </button>
      </div>
    </div>
  );
}
