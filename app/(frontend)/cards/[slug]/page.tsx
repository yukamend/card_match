import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertCircle, ArrowLeft, ArrowUpRight, ExternalLink, Flag, ShieldCheck } from "lucide-react";
import { CardVisual } from "@/components/CardVisual";
import { PageShell } from "@/components/PageShell";
import { Badge, Button, Card } from "@/components/ui";
import { getCardBySlug } from "@/lib/cardRepository";
import { formatBoolean, formatCustody, formatList, formatText, UNKNOWN_VALUE } from "@/lib/cardDisplay";
import { formatNetworkTier, formatRewardCategory, formatTopUpMethods } from "@/lib/cardMatchDisplay";
import { cn } from "@/lib/cn";
import { getTierRequirementSummary, UNKNOWN_TIER_DATA } from "@/lib/tierRequirements";
import type { CardTier } from "@/lib/types";
import { CASHBACK_CATEGORY_LABELS } from "@/lib/cashback";

export const dynamic = "force-dynamic";

function DetailSection({ number, title, description, children }: { number: string; title: string; description: string; children: ReactNode }) {
  return (
    <section className="grid gap-6 border-t border-line py-10 lg:grid-cols-[260px_1fr] lg:gap-12 lg:py-14">
      <div>
        <p className="font-mono text-xs font-semibold text-muted">{number}</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-[-0.035em]">{title}</h2>
        <p className="mt-3 text-sm leading-6 text-muted">{description}</p>
      </div>
      {children}
    </section>
  );
}

function DataList({ rows }: { rows: Array<[string, ReactNode]> }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
      {rows.map(([label, value]) => (
        <div key={label} className="grid gap-1 border-b border-line px-5 py-4 last:border-0 sm:grid-cols-[210px_1fr] sm:gap-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</p>
          <div className="text-sm font-medium leading-6 sm:text-right">{value}</div>
        </div>
      ))}
    </div>
  );
}

function SourceLink({ href, label }: { href: string | null; label: string }) {
  return href ? (
    <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center justify-end gap-1.5 font-semibold underline decoration-line underline-offset-4 hover:decoration-ink">
      {label} <ExternalLink className="h-3.5 w-3.5" />
    </a>
  ) : UNKNOWN_VALUE;
}

function formatAmount(value: number | null) {
  return value === null ? UNKNOWN_VALUE : `${value} (billing currency not specified)`;
}

function formatPercent(value: number | null) {
  return value === null ? UNKNOWN_VALUE : `${value}%`;
}

function formatMoney(value: number | null, currency: string | null) {
  if (value === null) return UNKNOWN_VALUE;
  return `${value} ${currency ?? "currency unknown"}`;
}

function CashbackPrograms({ tier }: { tier: CardTier }) {
  if (!tier.cashbackPrograms.length) return <Card className="p-4 text-sm text-muted">Cashback data unknown / needs verification</Card>;
  return <div className="grid gap-4">{tier.cashbackPrograms.map((program) => (
    <Card key={program.id} className="overflow-hidden p-0">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line bg-[#f9f8f8] p-4">
        <div>
          <h4 className="font-semibold">{program.name}</h4>
          <p className="mt-1 text-sm text-muted">
            {CASHBACK_CATEGORY_LABELS[program.category]} · Reward asset: {program.rewardAssetSymbol ?? program.rewardAsset.replaceAll("_", " ")}
          </p>
          <p className="mt-1 text-xs text-muted">
            Value basis: {program.valueBasis.replaceAll("_", " ")} · Calculation: {program.calculationMode.replaceAll("_", " ")}
          </p>
        </div>
        {program.needsVerification ? <Badge className="border-[#fbce9d] bg-[#fef3e6] text-[#944f05]">Needs verification</Badge> : null}
      </div>
      <div className="grid gap-2 p-4 text-sm text-muted">
        <p><span className="font-semibold text-ink">Merchant categories:</span> {formatText(program.merchantCategoryNote)}</p>
        <p><span className="font-semibold text-ink">Eligible spend:</span> {formatText(program.eligibleSpendNote)}</p>
        <p><span className="font-semibold text-ink">Exclusions:</span> {formatText(program.exclusionNote)}</p>
      </div>
      {program.bands.length ? <div className="overflow-x-auto border-y border-line"><table className="min-w-[820px] w-full text-left text-xs"><thead className="bg-canvas text-muted"><tr>{["Band", "Cashback", "Spend from", "Spend to", "Period", "Cap", "Conditions"].map((label) => <th key={label} className="px-3 py-2 font-semibold">{label}</th>)}</tr></thead><tbody>{program.bands.map((band) => <tr key={band.id} className="border-t border-line"><td className="px-3 py-3 font-semibold">{band.label}</td><td className="px-3 py-3">{formatPercent(band.cashbackPercent)}</td><td className="px-3 py-3">{band.appliesFromSpend === null ? UNKNOWN_VALUE : `${band.appliesFromSpend} ${band.spendCurrency ?? ""}`}</td><td className="px-3 py-3">{band.appliesToSpend === null ? "No stated limit" : `${band.appliesToSpend} ${band.spendCurrency ?? ""}`}</td><td className="px-3 py-3 capitalize">{band.period}</td><td className="px-3 py-3">{band.capAmount === null ? UNKNOWN_VALUE : `${band.capAmount} ${band.capCurrency ?? ""} / ${band.capPeriod}`}</td><td className="px-3 py-3">{formatText(band.conditionsNote)}</td></tr>)}</tbody></table></div> : <p className="border-y border-line p-4 text-sm text-muted">No cashback bands listed / needs verification</p>}
      <div className="grid gap-2 p-4 text-sm text-muted sm:grid-cols-2">
        <p><span className="font-semibold text-ink">Cap:</span> {formatText(program.capNote)}</p><p><span className="font-semibold text-ink">Conditions:</span> {formatText(program.conditionsNote)}</p>
        <p><span className="font-semibold text-ink">Confidence:</span> <span className="capitalize">{program.confidence}</span></p><p><span className="font-semibold text-ink">Last verified:</span> {formatText(program.lastVerified)}</p>
        <p className="sm:col-span-2"><span className="font-semibold text-ink">Source:</span> <SourceLink href={program.sourceUrl} label="Open reward source" /></p>
      </div>
    </Card>
  ))}</div>;
}

function TierPanel({ tier, availabilityNeedsVerification }: { tier: CardTier; availabilityNeedsVerification: boolean }) {
  const caveats = [
    tier.monthlyFee === null ? "Monthly fee needs verification." : null,
    tier.issuanceFee === null ? "Issuance fee needs verification." : null,
    tier.requiresTokenLockup === "unknown" ? "Token lockup requirement needs verification." : null,
    tier.requiresSubscription === "unknown" ? "Subscription requirement needs verification." : null,
    tier.cashbackPrograms.some((program) => program.capNote === null && program.bands.every((band) => band.capAmount === null)) ? "Cashback cap needs verification." : null,
    tier.rewards.some((reward) => reward.capNote === null || reward.conditionsNote === null) ? "Some reward caps or conditions need verification." : null,
    tier.needsVerification ? "This tier is marked as needing verification." : null,
    availabilityNeedsVerification ? "Tier availability or benefits may vary by region." : null,
  ].filter((caveat): caveat is string => Boolean(caveat));

  return (
    <div className="grid gap-5">
      <Card className="overflow-hidden border-line/90 p-0">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line bg-[#f9f8f8] p-5 sm:p-6">
        <div>
          <Badge className="mb-3 capitalize">{tier.level}</Badge>
          <h3 className="text-2xl font-semibold tracking-[-0.03em]">{tier.name}</h3>
          <p className="mt-1 text-sm text-muted">{formatNetworkTier(tier)}</p>
        </div>
        {tier.needsVerification ? <Badge className="border-[#fbce9d] bg-[#fef3e6] text-[#944f05]">Needs verification</Badge> : null}
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Requirement summary</p>
          <p className="mt-2 text-base font-semibold leading-7">{getTierRequirementSummary(tier)}</p>
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Costs and access</p>
          <DataList rows={[
            ["Monthly fee", formatAmount(tier.monthlyFee)],
            ["Issuance fee", formatAmount(tier.issuanceFee)],
            ["Token lockup", tier.requiresTokenLockup === "unknown" ? UNKNOWN_VALUE : formatBoolean(tier.requiresTokenLockup, "Required", "Not required")],
            ["Lockup amount", formatText(tier.lockupAmountNote)],
            ["Subscription", tier.requiresSubscription === "unknown" ? UNKNOWN_VALUE : formatBoolean(tier.requiresSubscription, "Required", "Not required")],
            ["Minimum balance", formatText(tier.minBalanceNote)],
          ]} />
        </div>
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Rewards</p>
          <DataList rows={[
            ["Base cashback", formatPercent(tier.cashbackBasePercent)],
            ["Cashback cap", formatText(tier.cashbackCapNote)],
          ]} />
          <div className="mt-3 grid gap-3">
            {tier.rewards.length ? tier.rewards.map((reward) => (
              <Card key={reward.category} className="border-line/80 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">{formatRewardCategory(reward.category)}</p>
                  <Badge>{formatPercent(reward.cashbackPercent)}</Badge>
                </div>
                <p className="mt-3 text-sm leading-6 text-muted">Cap: {formatText(reward.capNote)}</p>
                <p className="text-sm leading-6 text-muted">Conditions: {formatText(reward.conditionsNote)}</p>
              </Card>
            )) : <Card className="p-4 text-sm text-muted">{UNKNOWN_VALUE}</Card>}
          </div>
        </div>
      </div>

      <div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Cashback programs</p>
        <CashbackPrograms tier={tier} />
      </div>

      <div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Cash-equivalent benefits</p>
        {tier.benefits.length ? (
          <div className="grid gap-3">
            {tier.benefits.map((benefit) => (
              <Card key={benefit.id} className="border-line/80 bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{benefit.name}</p>
                    <p className="mt-1 text-sm text-muted">{benefit.category.replaceAll("_", " ")} · {formatMoney(benefit.amount, benefit.currency)} / {benefit.period}</p>
                  </div>
                  {benefit.needsVerification ? <Badge className="border-[#fbce9d] bg-[#fef3e6] text-[#944f05]">Needs verification</Badge> : null}
                </div>
                <p className="mt-3 text-sm leading-6 text-muted">Conditions: {formatText(benefit.conditionsNote)}</p>
                <p className="text-sm leading-6 text-muted">Value basis: {benefit.valueBasis.replaceAll("_", " ")}</p>
                <p className="text-sm leading-6 text-muted">Source: <SourceLink href={benefit.sourceUrl} label="Open benefit source" /></p>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-4 text-sm text-muted">No cash-equivalent benefits listed.</Card>
        )}
      </div>

      <Card className="border-[#fbce9d] bg-[#fef3e6] p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#944f05]">Caveats</p>
        <div className="mt-3 grid gap-2">
          {(caveats.length ? caveats : ["No tier-specific caveats are currently listed."]).map((caveat) => (
            <p key={caveat} className="flex items-start gap-2 text-sm leading-6 text-[#944f05]"><AlertCircle className="mt-1 h-4 w-4 shrink-0" />{caveat}</p>
          ))}
        </div>
      </Card>
    </div>
  );
}

export default async function CardDetailPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ tier?: string }> }) {
  const { slug } = await params;
  const { tier: requestedTierId } = await searchParams;
  const card = await getCardBySlug(slug);
  if (!card) notFound();

  const tiers = Array.isArray(card.tiers)
    ? card.tiers.filter((tier): tier is CardTier => Boolean(tier && typeof tier.id === "string"))
    : [];
  const selectedTier = tiers.find((tier) => tier.id === requestedTierId) ?? tiers[0] ?? null;

  const applyUrl = card.links.referral ?? card.links.website;
  const keyBadges = [
    formatCustody(card.basics.custodyModel),
    formatText(card.basics.network),
    card.features.applePay === true ? "Apple Pay" : null,
    card.features.physicalCard === true ? "Physical card" : null,
    card.features.lockupRequired === false ? "No lockup" : null,
  ].filter((value): value is string => Boolean(value));

  const lastVerified = card.editorial.reviewedAt
    ? new Date(`${card.editorial.reviewedAt}T00:00:00`).toLocaleDateString("en", { year: "numeric", month: "long", day: "numeric" })
    : UNKNOWN_VALUE;

  return (
    <PageShell>
      <section className="mx-auto max-w-6xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12 lg:px-10">
        <Button href="/results" variant="ghost" className="-ml-4 mb-8"><ArrowLeft className="h-4 w-4" /> Back to results</Button>

        <div className="grid gap-10 pb-14 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-16">
          <div className="mx-auto w-full max-w-md"><CardVisual card={card} /></div>
          <div>
            <div className="mb-4 flex flex-wrap gap-2">
              <Badge className="capitalize">{card.status}</Badge>
              {card.editorial.needsVerification ? <Badge className="border-[#fbce9d] bg-[#fef3e6] text-[#944f05]">Needs verification</Badge> : null}
            </div>
            <h1 className="text-4xl font-semibold tracking-[-0.05em] sm:text-6xl">{card.name}</h1>
            <p className="mt-3 text-xl font-medium tracking-[-0.02em]">{formatText(card.positioning.tagline)}</p>
            <p className="mt-5 max-w-2xl leading-7 text-muted">{formatText(card.positioning.shortDescription)}</p>
            <div className="mt-6 flex flex-wrap gap-2">{keyBadges.map((badge) => <Badge key={badge} className="bg-white">{badge}</Badge>)}</div>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={applyUrl} target="_blank" rel={card.links.referral ? "sponsored noreferrer" : "noreferrer"} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-moss">
                Apply <ArrowUpRight className="h-4 w-4" />
              </a>
              <a href={card.links.website} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-line bg-white px-5 py-3 text-sm font-semibold transition hover:border-ink/30">
                Official site <ExternalLink className="h-4 w-4" />
              </a>
            </div>
            <p className="mt-3 text-xs leading-5 text-muted">
              {card.links.referral ? "Referral disclosure: we may earn compensation if you apply through this link." : "Referral disclosure: no referral link is currently used for this card."}
            </p>
          </div>
        </div>

        <DetailSection number="01" title="Availability" description="Provider eligibility can depend on residence, citizenship, and account-specific checks.">
          <DataList rows={[
            ["Regions", formatList(card.availability.regions)],
            ["Countries", formatList(card.availability.countries)],
            ["Excluded countries", formatList(card.availability.exclusions)],
            ["US person support", formatBoolean(card.availability.blocksUSPersons, "Not supported", "Supported")],
          ]} />
        </DetailSection>

        <DetailSection number="02" title="Funding compatibility" description="Assets and networks listed by the provider for funding or spending.">
          <DataList rows={[
            ["Supported assets", formatList(card.compatibility.supportedAssets)],
            ["Supported chains", formatList(card.compatibility.supportedChains)],
          ]} />
        </DetailSection>

        <DetailSection number="03" title="Top-up options" description="How funds may reach the card balance, including supported currencies, stablecoins, and networks.">
          <DataList rows={[
            ["Top-up methods", formatTopUpMethods(card.topUp.methods)],
            ["Supported currencies", formatList(card.topUp.supportedCurrencies)],
            ["Supported stablecoins", formatList(card.topUp.supportedStablecoins)],
            ["Top-up chains", formatList(card.topUp.supportedTopUpChains)],
            ["Notes", formatText(card.topUp.notes)],
          ]} />
        </DetailSection>

        <DetailSection number="04" title="Card tiers" description="Fees, commitments, network tier, and reward categories can differ within one card program.">
          {selectedTier ? (
            <div className="min-w-0">
              <div className="mb-5 overflow-x-auto pb-1">
                <div className="flex min-w-max gap-2" role="tablist" aria-label="Card tiers">
                  {tiers.map((tier) => {
                    const active = tier.id === selectedTier.id;
                    return (
                      <Link
                        key={tier.id}
                        href={`/cards/${card.slug}?tier=${encodeURIComponent(tier.id)}`}
                        scroll={false}
                        role="tab"
                        aria-selected={active}
                        className={cn(
                          "rounded-full border px-4 py-2.5 text-sm font-semibold transition",
                          active ? "border-ink bg-ink text-white shadow-sm" : "border-line bg-white text-muted hover:border-ink/25 hover:text-ink",
                        )}
                      >
                        {tier.name}
                      </Link>
                    );
                  })}
                </div>
              </div>
              <TierPanel tier={selectedTier} availabilityNeedsVerification={card.availability.needsVerification} />
            </div>
          ) : <Card className="p-5 text-sm text-muted">{UNKNOWN_TIER_DATA}</Card>}
        </DetailSection>

        <DetailSection number="05" title="Fees" description="Unknown values remain visible and should be checked against current provider terms.">
          <DataList rows={[
            ["Monthly fee", formatText(card.fees.monthly)],
            ["Issuance fee", formatText(card.fees.issuance)],
            ["FX fee", formatText(card.fees.foreignExchange)],
            ["Crypto conversion fee", formatText(card.fees.cryptoConversion)],
            ["ATM fee note", formatText(card.fees.atmNote)],
          ]} />
        </DetailSection>

        <DetailSection number="06" title="Features" description="Card format and wallet support can vary across regions and devices.">
          <DataList rows={[
            ["Virtual card", formatBoolean(card.features.virtualCard, "Available", "Not available")],
            ["Physical card", formatBoolean(card.features.physicalCard, "Available", "Not available")],
            ["Apple Pay", formatBoolean(card.features.applePay, "Supported", "Not supported")],
            ["Google Pay", formatBoolean(card.features.googlePay, "Supported", "Not supported")],
            ["ATM withdrawals", formatBoolean(card.features.atmWithdrawals, "Supported", "Not supported")],
          ]} />
        </DetailSection>

        <DetailSection number="07" title="Program-level rewards" description="These high-level notes supplement the tier-specific reward details above.">
          <DataList rows={[
            ["Cashback", formatText(card.rewards.rate)],
            ["Reward asset", formatText(card.rewards.token)],
            ["Lockup requirement", formatBoolean(card.features.lockupRequired, "Required", "Not required")],
            ["Reward cap", formatText(card.rewards.cap)],
            ["Notes", card.rewards.notes.length ? card.rewards.notes.join(" ") : formatText(card.rewards.summary)],
          ]} />
        </DetailSection>

        <DetailSection number="08" title="Data sources" description="Use primary provider pages to verify the latest eligibility, pricing, and reward terms.">
          <div>
            <DataList rows={[
              ["Official link", <SourceLink key="official" href={card.links.website} label="Open official site" />],
              ["Fees link", <SourceLink key="fees" href={card.links.fees} label="Open fee schedule" />],
              ["Eligibility link", <SourceLink key="eligibility" href={card.links.eligibility} label="Open eligibility page" />],
              ["Rewards link", <SourceLink key="rewards" href={card.links.rewards} label="Open rewards page" />],
              ["Last verified date", lastVerified],
              ["Source quality", formatText(card.editorial.sourceQuality)],
            ]} />
            <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#fbce9d] bg-[#fef3e6] p-4 text-sm leading-6 text-[#944f05]">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" /> Incomplete fields are intentionally shown. Provider terms control if this page conflicts with official documentation.
            </div>
          </div>
        </DetailSection>

        <section className="border-t border-line pt-10 lg:pt-14">
          <Card className="flex flex-col justify-between gap-6 bg-ink p-6 text-white sm:flex-row sm:items-center sm:p-8">
            <div className="flex items-start gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-lime text-ink"><Flag className="h-5 w-5" /></span>
              <div><p className="font-accent text-xl font-semibold text-lime">Keep the data honest</p><h2 className="mt-1 text-xl font-semibold">Report outdated information</h2><p className="mt-2 max-w-xl text-sm leading-6 text-white/65">Send the corrected claim and a primary provider source for editorial review.</p></div>
            </div>
            <Link href="/report-correction" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-lime">
              Report a correction <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Card>
          <p className="mt-5 flex items-center justify-center gap-2 text-xs text-muted"><ShieldCheck className="h-4 w-4" /> Information only. Always verify terms before applying.</p>
        </section>
      </section>
    </PageShell>
  );
}
