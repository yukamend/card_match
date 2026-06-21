import Link from "next/link";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import { Card } from "@/components/ui";
import { CardLogo } from "@/components/CardLogo";
import { cardNeedsVerification, getHighestCashback, getLowestMonthlyFee } from "@/lib/cardFilters";
import { formatCustody } from "@/lib/cardDisplay";
import type { CryptoCard } from "@/lib/types";

function money(value: number | null) {
  return value === null ? "—" : value === 0 ? "Free" : `$${value}/mo`;
}

export function AllCardsCard({ card }: { card: CryptoCard }) {
  const cashback = getHighestCashback(card);
  const fee = getLowestMonthlyFee(card);
  const needsVerification = cardNeedsVerification(card);
  const website = card.links?.referral || card.links?.website;
  const meta = [
    card.basics?.type ? card.basics.type[0].toUpperCase() + card.basics.type.slice(1) : null,
    card.basics?.network || null,
    card.basics?.custodyModel ? formatCustody(card.basics.custodyModel) : null,
  ].filter(Boolean);

  return (
    <Card className="flex h-full flex-col overflow-hidden p-0 transition duration-200 hover:-translate-y-0.5 hover:shadow-lift">
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start gap-4">
          <CardLogo name={card.name} website={card.links?.website} />
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-lg font-semibold tracking-[-0.02em]">{card.name}</h2>
            <p className="mt-1 line-clamp-2 text-sm leading-6 text-muted">
              {card.positioning?.tagline || card.positioning?.shortDescription || "Details to be verified."}
            </p>
          </div>
          {needsVerification ? (
            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#e0b873]" title="Needs verification" />
          ) : null}
        </div>

        <p className="mt-4 text-xs font-medium uppercase tracking-[0.08em] text-muted">{meta.join("  ·  ")}</p>

        <div className="mt-6 flex items-end gap-8 border-t border-line pt-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Cashback</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight">{cashback === null ? "—" : `${cashback}%`}</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Monthly fee</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight">{money(fee)}</p>
          </div>
        </div>
      </div>

      <div className="flex gap-2 px-6 pb-6">
        <Link href={`/cards/${card.slug}`} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-line bg-white px-4 text-sm font-semibold transition hover:border-ink/30">
          Details
        </Link>
        <a href={website} target="_blank" rel={card.links?.referral ? "sponsored noreferrer" : "noreferrer"} className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-ink px-4 text-sm font-semibold text-white transition hover:bg-moss">
          {card.links?.referral ? "Apply" : "Visit"}
          {card.links?.referral ? <ArrowUpRight className="h-4 w-4" /> : <ExternalLink className="h-4 w-4" />}
        </a>
      </div>
    </Card>
  );
}
