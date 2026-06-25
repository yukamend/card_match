import Image from "next/image";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui";
import { ScrambleCard } from "@/components/ScrambleCard";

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
            <p className="mb-6 font-grotesk text-sm font-medium uppercase tracking-[0.32em] text-moss">Crypto cards matching engine</p>
            <h1 className="font-serif text-balance text-6xl font-normal leading-[0.98] tracking-[-0.01em] sm:text-7xl lg:text-[5.25rem]">
              The right card<br /><span className="italic">finds you.</span>
            </h1>
            
            <div className="mt-9 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <Button href="/quiz" showArrow className="w-full px-6 font-grotesk sm:w-auto">Match me a card</Button>
              <Button href="/methodology" variant="ghost" className="font-grotesk">See how it works</Button>
            </div>
          </div>
          <ScrambleCard />
        </div>
      </section>

    </PageShell>
  );
}
