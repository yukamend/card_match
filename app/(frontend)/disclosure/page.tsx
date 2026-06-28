import Link from "next/link";
import { InfoPage } from "@/components/InfoPage";

export default function DisclosurePage() {
  return (
    <InfoPage
      eyebrow="Referral disclosure"
      title="How Card Match may get paid."
      intro="Some apply buttons may use referral links. If you apply through one, Card Match may receive a fee from the provider at no additional cost to you."
    >
      <div className="space-y-9">
        <section><h2 className="text-xl font-semibold tracking-[-0.025em]">Fit determines ranking</h2><p className="mt-3 text-sm leading-6 text-muted">Recommendation order is based on eligibility and match score—not referral payout. A card does not rank higher because it has a commercial program.</p></section>
        <section><h2 className="text-xl font-semibold tracking-[-0.025em]">Referral links are labeled</h2><p className="mt-3 text-sm leading-6 text-muted">When an apply button uses a referral link, the card result includes a short disclosure. Some recommended cards may have no referral program at all.</p></section>
        <section><h2 className="text-xl font-semibold tracking-[-0.025em]">Sponsored placements</h2><p className="mt-3 text-sm leading-6 text-muted">If sponsored placements are added later, they will be clearly labeled and kept separate from the organic recommendation ranking.</p></section>
        <section className="rounded-2xl bg-canvas p-5"><h2 className="font-semibold">Questions or corrections?</h2><p className="mt-2 text-sm leading-6 text-muted">You can <Link href="/report-correction" className="font-semibold text-ink underline underline-offset-4">report outdated information</Link> with a primary provider source.</p></section>
      </div>
    </InfoPage>
  );
}
