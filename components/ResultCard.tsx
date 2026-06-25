import Link from "next/link";
import { AlertTriangle, ArrowUpRight, Check, ChevronDown, ExternalLink } from "lucide-react";
import { CardLogo } from "@/components/CardLogo";
import { CardVisual } from "@/components/CardVisual";
import { SourceDrawer } from "@/components/SourceDrawer";
import { Badge, Card } from "@/components/ui";
import { formatText } from "@/lib/cardDisplay";
import { formatNetworkTier } from "@/lib/cardMatchDisplay";
import { cn } from "@/lib/cn";
import { buildResultPresentation, type ResultPresentation } from "@/lib/resultPresentation";
import type { ScoredRecommendation } from "@/lib/scoring";
import { UNKNOWN_TIER_DATA } from "@/lib/tierRequirements";
import type { UserProfile } from "@/lib/types";

type ResultCardProps = {
  recommendation: ScoredRecommendation;
  rank: number;
  user: UserProfile;
  /** "hero" = the always-expanded top match; "row" = a collapsible accordion entry. */
  variant?: "hero" | "row";
  /** Row variant only: whether the detail body is open. */
  expanded?: boolean;
  /** Row variant only: toggle handler from the parent (enforces one-open-at-a-time). */
  onToggle?: () => void;
};

/** Shared detail body, used expanded in the hero and on-open in accordion rows. */
function ResultCardDetail({
  recommendation,
  presentation,
  maxReasons,
}: {
  recommendation: ScoredRecommendation;
  presentation: ResultPresentation;
  maxReasons: number;
}) {
  const { card, tierRequirements } = recommendation;
  const { fitReasons, cautions, verifyCount, cashback, applyUrl, detailUrl, hasReferral, highlightBadges } =
    presentation;

  return (
    <div className="min-w-0">
      {highlightBadges.length ? (
        <div className="flex flex-wrap items-center gap-2">
          {highlightBadges.map((badge, index) => (
            <Badge key={badge} className={index === 0 ? "border-lime-strong bg-lime/60" : "bg-[#f9f8f8]"}>
              {badge}
            </Badge>
          ))}
        </div>
      ) : null}

      <div className="mt-4 rounded-2xl border border-line bg-white p-4 text-sm">
        <p className="font-semibold">{cashback.label ?? "Cashback needs verification"}</p>
        <p className="mt-1 text-muted">{cashback.estimateText}</p>
        {cashback.hasThreshold ? (
          <p className="mt-1 text-muted">Cashback drops after a monthly spend threshold</p>
        ) : null}
        {cashback.capText ? <p className="mt-1 text-muted">{cashback.capText}</p> : null}
      </div>

      <div className="mt-5 rounded-2xl border border-moss/15 bg-[#efeef6] p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-moss">Tier requirement</p>
        <p className="mt-2 text-sm font-medium leading-6">{tierRequirements.requirementSummary}</p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-line/70 bg-[#f9f8f8] p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Why this fits you</p>
          <div className="mt-3 grid gap-2">
            {fitReasons.slice(0, maxReasons).map((reason) => (
              <span key={reason} className="flex items-start gap-2 text-sm font-medium leading-5">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-lime">
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
                {reason}
              </span>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-line/70 bg-canvas/55 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Check before applying</p>
          <div className="mt-3 grid gap-2">
            {cautions.slice(0, 3).map((caution) => (
              <span key={caution} className="flex items-start gap-2 text-sm leading-5 text-muted">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#944f05]" /> {caution}
              </span>
            ))}
            {!cautions.length ? (
              <span className="flex items-start gap-2 text-sm leading-5 text-muted">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-moss" /> No specific blockers for your profile.
              </span>
            ) : null}
            {verifyCount > 0 ? (
              <span className="mt-1 text-xs leading-5 text-muted">
                {verifyCount} detail{verifyCount === 1 ? "" : "s"} to verify before you apply.
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-3">
        <a
          href={applyUrl}
          target="_blank"
          rel="sponsored noreferrer"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-moss"
        >
          Apply <ArrowUpRight className="h-4 w-4" />
        </a>
        <a
          href={card.links.website}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line bg-white px-5 py-2.5 text-sm font-semibold transition hover:-translate-y-px hover:border-ink/30"
        >
          Official site <ExternalLink className="h-4 w-4" />
        </a>
        <Link href={detailUrl} className="text-sm font-semibold text-muted hover:text-ink">
          View tier details
        </Link>
      </div>
      <p className="mt-3 text-xs leading-5 text-muted">
        {hasReferral
          ? "Referral disclosure: we may earn compensation if you apply through this link."
          : "Referral disclosure: no referral link is currently used for this card."}
      </p>

      <div className="mt-6 border-t border-line pt-5">
        <SourceDrawer card={card} id={`sources-${card.slug}`} />
      </div>
    </div>
  );
}

function HeroResultCard({ recommendation, presentation }: {
  recommendation: ScoredRecommendation;
  presentation: ResultPresentation;
}) {
  const { card, selectedTier, score } = recommendation;
  return (
    <Card className="relative overflow-hidden border-moss/35 p-5 shadow-lift sm:p-7">
      <div className="absolute inset-x-0 top-0 h-0.5 bg-lime-strong" />
      <div className="grid gap-7 lg:grid-cols-[230px_1fr] lg:items-start">
        <div className="relative">
          <CardVisual card={card} compact />
          <span className="absolute -left-2 -top-2 grid h-10 w-10 place-items-center rounded-full border-4 border-white bg-ink text-sm font-bold text-white">
            1
          </span>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-accent text-xl font-semibold text-moss">best match</p>
              <h3 className="mt-1 text-2xl font-semibold tracking-[-0.035em]">{card.name}</h3>
              <p className="mt-1 text-sm leading-6 text-muted">{formatText(card.positioning.tagline)}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-semibold text-muted">
                <span>Recommended tier: {selectedTier?.name ?? UNKNOWN_TIER_DATA}</span>
                <span className="text-line">/</span>
                <span>{formatNetworkTier(selectedTier)}</span>
              </div>
            </div>
            <div className="grid h-[82px] min-w-[88px] place-items-center rounded-2xl border border-ink bg-ink px-4 text-center text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]">
              <div>
                <p className="text-3xl font-semibold leading-none tracking-tight">{Math.round(score.total)}%</p>
                <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/55">fit score</p>
              </div>
            </div>
          </div>

          <div className="mt-5">
            <ResultCardDetail recommendation={recommendation} presentation={presentation} maxReasons={4} />
          </div>
        </div>
      </div>
    </Card>
  );
}

function RowResultCard({ recommendation, rank, presentation, expanded, onToggle }: {
  recommendation: ScoredRecommendation;
  rank: number;
  presentation: ResultPresentation;
  expanded: boolean;
  onToggle?: () => void;
}) {
  const { card, selectedTier, score } = recommendation;
  const bodyId = `match-detail-${card.id}`;
  const subtitle = [selectedTier?.name ?? UNKNOWN_TIER_DATA, presentation.highlightBadges[0]]
    .filter(Boolean)
    .join(" · ");

  return (
    <Card className={cn("overflow-hidden border-line/90 transition", expanded && "border-ink/15 shadow-card")}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls={bodyId}
        className="flex w-full items-center gap-3 p-4 text-left transition hover:bg-canvas/40 sm:gap-4 sm:p-5"
      >
        <span className="w-4 shrink-0 text-sm font-semibold text-muted">{rank}</span>
        <CardLogo name={card.name} website={card.links.website} size="md" />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">{card.name}</span>
          <span className="mt-0.5 block truncate text-xs text-muted">{subtitle}</span>
        </span>
        <span className="shrink-0 text-right">
          <span className="block text-xl font-semibold leading-none">{Math.round(score.total)}%</span>
          <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">fit</span>
        </span>
        <ChevronDown
          aria-hidden
          className={cn("h-5 w-5 shrink-0 text-muted transition-transform duration-200", expanded && "rotate-180")}
        />
      </button>
      {expanded ? (
        <div id={bodyId} role="region" aria-label={`${card.name} details`} className="border-t border-line px-4 pb-5 pt-4 sm:px-5">
          <ResultCardDetail recommendation={recommendation} presentation={presentation} maxReasons={3} />
        </div>
      ) : null}
    </Card>
  );
}

export function ResultCard({ recommendation, rank, user, variant = "hero", expanded = false, onToggle }: ResultCardProps) {
  const presentation = buildResultPresentation(recommendation, user);
  if (variant === "row") {
    return (
      <RowResultCard
        recommendation={recommendation}
        rank={rank}
        presentation={presentation}
        expanded={expanded}
        onToggle={onToggle}
      />
    );
  }
  return <HeroResultCard recommendation={recommendation} presentation={presentation} />;
}
