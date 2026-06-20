import { ArrowDownRight, Check, CircleDollarSign, Globe2, ShieldCheck, Sparkles } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { Badge, Button, Card, SectionHeader } from "@/components/ui";

const features = [
  {
    number: "01",
    title: "Personalized card matching",
    description: "A short quiz turns your location and preferences into a focused shortlist.",
    icon: Sparkles,
  },
  {
    number: "02",
    title: "Real fee and reward tradeoffs",
    description: "See what rewards may cost you in lockups, subscriptions, or conversion fees.",
    icon: CircleDollarSign,
  },
  {
    number: "03",
    title: "Eligibility-aware recommendations",
    description: "Cards unavailable in your region are clearly separated from viable options.",
    icon: Globe2,
  },
];

function CardStack() {
  return (
    <div className="relative mx-auto h-[410px] w-full max-w-[480px] sm:h-[490px]" aria-label="Example crypto card recommendations">
      <div className="dot-grid absolute inset-0 rounded-[2.5rem] opacity-50" />
      <div className="absolute left-[8%] top-[20%] aspect-[1.58/1] w-[78%] -rotate-6 rounded-[1.6rem] border border-[#bcae9d] bg-[#efe4d6] p-6 shadow-card">
        <p className="font-semibold">Coinbase Card</p>
        <p className="mt-1 text-xs text-muted">Simple account funding</p>
        <span className="absolute bottom-6 right-6 h-9 w-9 rounded-full bg-[#1855db]" />
      </div>
      <div className="absolute left-[14%] top-[28%] aspect-[1.58/1] w-[78%] rotate-3 overflow-hidden rounded-[1.6rem] bg-[#1d2b22] p-6 text-white shadow-lift">
        <div className="absolute -right-16 -top-14 h-52 w-52 rounded-full border border-lime/20" />
        <div className="absolute -right-7 -top-6 h-36 w-36 rounded-full border border-lime/20" />
        <div className="flex items-center justify-between">
          <div className="grid h-9 w-11 place-items-center rounded-md bg-[#d6b65f]"><span className="h-5 w-6 rounded border border-black/20" /></div>
          <span className="font-accent text-xl text-lime">best match</span>
        </div>
        <div className="absolute bottom-6 left-6 right-6">
          <p className="text-xl font-semibold">Gnosis Pay</p>
          <div className="mt-2 flex items-center justify-between text-xs text-white/65"><span>Self-custody</span><span>•••• 4242</span></div>
        </div>
      </div>
      <div className="absolute bottom-5 right-0 w-[210px] rounded-2xl border border-line bg-white p-4 shadow-lift sm:right-2 sm:w-[230px]">
        <div className="flex items-center justify-between">
          <div><p className="text-xs font-semibold text-muted">YOUR MATCH</p><p className="mt-1 text-2xl font-semibold">94%</p></div>
          <span className="grid h-10 w-10 place-items-center rounded-full bg-lime"><Check className="h-5 w-5" strokeWidth={2.5} /></span>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/10"><div className="h-full w-[94%] rounded-full bg-ink" /></div>
      </div>
      <div className="absolute left-2 top-10 -rotate-6 rounded-full border border-line bg-white px-4 py-2 font-accent text-xl font-semibold shadow-card sm:left-0">picked for you <ArrowDownRight className="ml-1 inline h-4 w-4" /></div>
    </div>
  );
}

export default function HomePage() {
  return (
    <PageShell>
      <section className="relative">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-24 pt-16 sm:px-8 sm:pt-24 lg:grid-cols-[1.06fr_0.94fr] lg:gap-16 lg:px-10 lg:pb-32 lg:pt-28">
          <div className="relative z-10 max-w-3xl">
            <Badge className="mb-7 bg-white/80"><ShieldCheck className="mr-1.5 h-3.5 w-3.5" /> Independent, eligibility-aware comparisons</Badge>
            <h1 className="text-balance text-[2.8rem] font-semibold leading-[1.01] tracking-[-0.058em] sm:text-6xl lg:text-[4.75rem]">
              Find the crypto card that fits how you <span className="relative whitespace-nowrap">actually spend.<span className="absolute -bottom-1 left-0 -z-10 h-2 w-full -rotate-1 rounded-full bg-lime-strong/55" /></span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
              Compare crypto cards by country, stablecoin support, chains, fees, rewards, custody, Apple Pay, and lockups.
            </p>
            <div className="mt-9 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <Button href="/quiz" showArrow className="w-full px-6 sm:w-auto">Start card match</Button>
              <p className="flex items-center gap-3 text-sm text-muted"><span className="hidden h-px w-6 bg-line sm:block" /> Takes about 60 seconds. Skip any question.</p>
            </div>
          </div>
          <CardStack />
        </div>
      </section>

      <section className="border-y border-line/80 bg-[#f0ede7]">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
          <SectionHeader eyebrow="A clearer shortlist" title="Choose on the details that matter." description="Marketing pages make every card look like the obvious choice. Card Match makes the tradeoffs visible." />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {features.map((feature) => (
              <Card key={feature.title} className="group relative min-h-[280px] overflow-hidden border-line/80 p-6 transition duration-300 hover:-translate-y-0.5 hover:border-ink/15 hover:shadow-card sm:p-7">
                <div className="flex items-start justify-between">
                  <span className="font-mono text-xs font-semibold text-muted">{feature.number}</span>
                  <span className="grid h-11 w-11 place-items-center rounded-2xl border border-line/70 bg-canvas transition group-hover:border-moss/20 group-hover:bg-[#f1f5e9]"><feature.icon className="h-5 w-5" /></span>
                </div>
                <div className="absolute bottom-7 left-6 right-6 sm:left-7 sm:right-7">
                  <h3 className="text-xl font-semibold tracking-[-0.03em]">{feature.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted">{feature.description}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <Card className="relative overflow-hidden border-ink bg-ink px-6 py-16 text-center text-white shadow-card sm:px-12 sm:py-20">
          <div className="absolute inset-0 dot-grid opacity-10" />
          <div className="relative mx-auto max-w-2xl">
            <p className="font-accent text-2xl text-lime">No signup. No wallet connection.</p>
            <h2 className="mt-3 text-balance text-3xl font-semibold tracking-[-0.04em] sm:text-5xl">One minute to a more useful shortlist.</h2>
            <p className="mx-auto mt-5 max-w-lg text-sm leading-6 text-white/65 sm:text-base">Your quiz choices stay in this browser session and are never sent to a server.</p>
            <Button href="/quiz" showArrow className="mt-8 bg-lime text-ink hover:bg-lime-strong">Start card match</Button>
          </div>
        </Card>
      </section>
    </PageShell>
  );
}
