import { AlertTriangle, Ban, Scale, ShieldCheck } from "lucide-react";
import { InfoPage } from "@/components/InfoPage";

const scoringCategories = [
  ["Eligibility", "Region and account eligibility"],
  ["Cost", "Known card and usage fees"],
  ["Asset / chain fit", "Compatibility with your holdings"],
  ["Features", "Wallets, custody, and card format"],
  ["Rewards", "Cashback and reward mechanics"],
  ["Data quality", "Completeness and verification"],
];

export default function MethodologyPage() {
  return (
    <InfoPage
      eyebrow="How matching works"
      title="Exclusions first. Match score second."
      intro="Card Match uses your quiz answers to remove incompatible cards, then ranks the remaining options against the preferences that matter to you."
    >
      <div className="space-y-10">
        <section className="grid gap-4 sm:grid-cols-[48px_1fr]">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-lime"><Ban className="h-5 w-5" /></span>
          <div>
            <h2 className="text-xl font-semibold tracking-[-0.025em]">Hard exclusions</h2>
            <p className="mt-2 text-sm leading-6 text-muted">A card is excluded when it conflicts with your region, US-person restrictions, lockup tolerance, custody requirement, or a feature you explicitly marked as required.</p>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-[48px_1fr]">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-lime"><Scale className="h-5 w-5" /></span>
          <div>
            <h2 className="text-xl font-semibold tracking-[-0.025em]">Fit scoring</h2>
            <p className="mt-2 text-sm leading-6 text-muted">Eligible cards are scored across six categories. Your priorities adjust the weight of relevant factors without changing the underlying card data.</p>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              {scoringCategories.map(([title, description]) => (
                <div key={title} className="rounded-xl border border-line bg-canvas px-4 py-3"><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-xs text-muted">{description}</p></div>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-[48px_1fr]">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-lime"><ShieldCheck className="h-5 w-5" /></span>
          <div><h2 className="text-xl font-semibold tracking-[-0.025em]">Commercially neutral ranking</h2><p className="mt-2 text-sm leading-6 text-muted">Referral availability and potential payout do not affect ranking. Scores are based on user fit and the card information in our dataset.</p></div>
        </section>

        <section className="grid gap-4 sm:grid-cols-[48px_1fr]">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#fef3e6]"><AlertTriangle className="h-5 w-5 text-[#944f05]" /></span>
          <div><h2 className="text-xl font-semibold tracking-[-0.025em]">Confidence and verification</h2><p className="mt-2 text-sm leading-6 text-muted">Skipped questions and unknown card data reduce confidence. Crypto card terms change often, so verify eligibility, fees, and rewards directly with the provider before applying.</p></div>
        </section>
      </div>
    </InfoPage>
  );
}
