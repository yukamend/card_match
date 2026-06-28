import { ArrowUpRight, Check, X } from "lucide-react";
import { CardLogo } from "@/components/CardLogo";
import { buildComparison } from "@/lib/compareModel";
import { cn } from "@/lib/cn";
import type { ScoredRecommendation } from "@/lib/scoring";
import type { UserProfile } from "@/lib/types";

export function ComparePanel({
  recommendations,
  user,
  onRemove,
}: {
  recommendations: ScoredRecommendation[];
  user: UserProfile;
  onRemove?: (cardId: string) => void;
}) {
  const model = buildComparison(recommendations, user);
  const columns = model.heads.length;
  const gridTemplateColumns = `minmax(96px, 1fr) repeat(${columns}, minmax(104px, 1fr))`;

  return (
    <div>
      <div className="overflow-x-auto rounded-2xl border border-line/90 bg-white shadow-card">
        <div className="grid text-sm" style={{ gridTemplateColumns }}>
          <div className="sticky left-0 z-10 border-b border-line bg-white p-4" />
          {model.heads.map((head) => (
            <div key={head.id} className="border-b border-l border-line p-4">
              <div className="flex items-start justify-between gap-2">
                <CardLogo name={head.name} website={head.website} size="sm" />
                {onRemove ? (
                  <button
                    type="button"
                    onClick={() => onRemove(head.id)}
                    aria-label={`Remove ${head.name} from comparison`}
                    className="grid h-7 w-7 place-items-center rounded-full border border-line text-muted transition hover:border-ink/30 hover:text-ink"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
              <p className="mt-2 truncate font-semibold" title={head.name}>{head.name}</p>
              <p className="mt-0.5 text-xs text-muted">{head.score}% match</p>
              <a
                href={head.applyUrl}
                target="_blank"
                rel="sponsored noreferrer"
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold underline decoration-line underline-offset-4 hover:decoration-ink"
              >
                Apply <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          ))}

          {model.rows.map((row) => (
            <div key={row.key} className="contents">
              <div className="sticky left-0 z-10 border-b border-line/70 bg-[#f9f8f8] p-3 text-xs font-semibold uppercase tracking-wider text-muted">
                {row.label}
              </div>
              {row.cells.map((cell, index) => (
                <div
                  key={`${row.key}-${index}`}
                  className={cn(
                    "flex items-center gap-1.5 border-b border-l border-line/70 p-3",
                    cell.best ? "font-semibold text-ink" : "text-muted",
                  )}
                >
                  {cell.best ? (
                    <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-lime">
                      <Check className="h-2.5 w-2.5" strokeWidth={3} />
                    </span>
                  ) : null}
                  {cell.display}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {model.identical.length ? (
        <details className="group mt-3 rounded-2xl border border-line/80 bg-white/60">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 text-sm font-semibold marker:hidden">
            <span>{model.identical.length} identical spec{model.identical.length === 1 ? "" : "s"} across these cards</span>
            <span className="text-xl font-light transition group-open:rotate-45">+</span>
          </summary>
          <div className="grid gap-2 border-t border-line/80 px-5 py-4 sm:grid-cols-2">
            {model.identical.map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-4 text-sm">
                <span className="text-muted">{item.label}</span>
                <span className="font-medium">{item.value}</span>
              </div>
            ))}
          </div>
        </details>
      ) : null}

      {model.missing.length ? (
        <div className="mt-3 rounded-2xl border border-line/70 bg-white/45 px-5 py-4 text-sm text-muted">
          <p className="font-semibold text-ink">Shared missing data</p>
          <p className="mt-1 text-xs leading-5">
            {model.missing.map((item) => item.label).join(", ")} {model.missing.length === 1 ? "is" : "are"} not verified for these cards.
          </p>
        </div>
      ) : null}
    </div>
  );
}
