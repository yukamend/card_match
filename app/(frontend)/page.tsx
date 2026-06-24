import Image from "next/image";
import { ArrowDownRight, Check } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui";

function CardStack() {
  return (
    <div className="relative mx-auto h-[410px] w-full max-w-[480px] sm:h-[490px]" aria-label="Example crypto card recommendations">
      <div className="dot-grid absolute inset-0 rounded-[2.5rem] opacity-50" />
      <div className="absolute left-[8%] top-[20%] aspect-[1.58/1] w-[78%] -rotate-6 rounded-[1.6rem] border border-[#b9acaf] bg-[#e8e3e4] p-6 shadow-card">
        <p className="font-semibold">Coinbase Card</p>
        <p className="mt-1 text-xs text-muted">Simple account funding</p>
        <span className="absolute bottom-6 right-6 h-9 w-9 rounded-full bg-[#546aab]" />
      </div>
      <div className="absolute left-[14%] top-[28%] aspect-[1.58/1] w-[78%] rotate-3 overflow-hidden rounded-[1.6rem] bg-[#242343] p-6 text-white shadow-lift">
        <div className="absolute -right-16 -top-14 h-52 w-52 rounded-full border border-lime/20" />
        <div className="absolute -right-7 -top-6 h-36 w-36 rounded-full border border-lime/20" />
        <div className="flex items-center justify-between">
          <div className="grid h-9 w-11 place-items-center rounded-md bg-[#f89c3a]"><span className="h-5 w-6 rounded border border-black/20" /></div>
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
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <Image src="/landing-bg.webp" alt="" fill priority sizes="100vw" className="object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-r from-canvas/35 via-transparent to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-canvas/30" />
        </div>
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-24 pt-16 sm:px-8 sm:pt-24 lg:grid-cols-[1.06fr_0.94fr] lg:gap-16 lg:px-10 lg:pb-32 lg:pt-28">
          <div className="relative z-10 max-w-3xl">
            <p className="mb-6 font-grotesk text-sm font-medium uppercase tracking-[0.32em] text-moss">Crypto cards, matched</p>
            <h1 className="font-serif text-balance text-6xl font-normal leading-[0.98] tracking-[-0.01em] sm:text-7xl lg:text-[5.25rem]">
              The right card<br /><span className="italic">finds you.</span>
            </h1>
            <p className="mt-6 max-w-md font-grotesk text-base leading-7 text-muted sm:text-lg sm:leading-8">
              We read your on-chain life and surface the crypto cards that actually pay off — rewards, fees, perks, ranked for you.
            </p>
            <div className="mt-9 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <Button href="/quiz" showArrow className="w-full px-6 font-grotesk sm:w-auto">Find my card</Button>
              <Button href="/methodology" variant="ghost" className="font-grotesk">See how it works</Button>
            </div>
          </div>
          <CardStack />
        </div>
      </section>

    </PageShell>
  );
}
