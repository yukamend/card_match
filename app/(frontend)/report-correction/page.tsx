"use client";

import { useState, type FormEvent } from "react";
import { Check, Send, ShieldCheck } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { Badge, Card } from "@/components/ui";

type CorrectionPayload = {
  cardName: string;
  outdatedField: string;
  correctedInformation: string;
  sourceUrl: string;
  email: string | null;
};

const fieldClassName = "rounded-xl border-line bg-[#f9f8f8] px-4 py-3 text-sm placeholder:text-muted/55 focus:border-moss focus:ring-moss";

export default function ReportCorrectionPage() {
  const [submitted, setSubmitted] = useState(false);

  function submitCorrection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const payload: CorrectionPayload = {
      cardName: String(formData.get("cardName") ?? "").trim(),
      outdatedField: String(formData.get("outdatedField") ?? "").trim(),
      correctedInformation: String(formData.get("correctedInformation") ?? "").trim(),
      sourceUrl: String(formData.get("sourceUrl") ?? "").trim(),
      email: email || null,
    };

    console.log("[Card Match correction]", payload);
    setSubmitted(true);
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-5xl px-5 pb-20 pt-12 sm:px-8 sm:pt-20">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <Badge>Data quality</Badge>
            <h1 className="mt-5 text-balance text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">Report a correction.</h1>
            <p className="mt-5 text-lg leading-8 text-muted">Crypto card terms change often. Send us a source if something looks outdated.</p>
            <div className="mt-8 flex items-start gap-3 rounded-2xl border border-line bg-white/60 p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-moss" />
              <p className="text-sm leading-6 text-muted">Please use a primary provider source where possible. Do not include account details, wallet addresses, or identity documents.</p>
            </div>
          </div>

          <Card className="min-h-[520px] p-5 sm:p-8">
            {submitted ? (
              <div className="flex h-full min-h-[450px] flex-col items-center justify-center text-center">
                <span className="grid h-14 w-14 place-items-center rounded-full bg-lime"><Check className="h-6 w-6" strokeWidth={3} /></span>
                <p className="mt-5 font-accent text-2xl font-semibold text-moss">thank you</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.035em]">Thanks for flagging it.</h2>
                <p className="mt-3 max-w-sm text-sm leading-6 text-muted">The V1 form payload was logged locally. No data was sent to a database or external service.</p>
                <button type="button" onClick={() => setSubmitted(false)} className="mt-7 rounded-full border border-line bg-white px-5 py-2.5 text-sm font-semibold transition hover:border-ink/30">Submit another correction</button>
              </div>
            ) : (
              <form onSubmit={submitCorrection} className="grid gap-5">
                <label className="grid gap-2 text-sm font-semibold">Card name<input name="cardName" required placeholder="e.g. Gnosis Pay" className={fieldClassName} /></label>
                <label className="grid gap-2 text-sm font-semibold">Field that seems outdated<input name="outdatedField" required placeholder="e.g. Apple Pay support" className={fieldClassName} /></label>
                <label className="grid gap-2 text-sm font-semibold">Corrected information<textarea name="correctedInformation" required rows={5} placeholder="Describe the current information and what it should say instead" className={`${fieldClassName} resize-y`} /></label>
                <label className="grid gap-2 text-sm font-semibold">Source URL<input name="sourceUrl" type="url" required placeholder="https://provider.com/official-source" className={fieldClassName} /></label>
                <label className="grid gap-2 text-sm font-semibold">Email <span className="text-xs font-normal text-muted">Optional</span><input name="email" type="email" placeholder="you@example.com" className={fieldClassName} /></label>
                <button type="submit" className="mt-1 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-moss">
                  <Send className="h-4 w-4" /> Submit correction
                </button>
                <p className="text-center text-xs leading-5 text-muted">V1 does not transmit or persist this form. Submissions are logged to the browser console only.</p>
              </form>
            )}
          </Card>
        </div>
      </section>
    </PageShell>
  );
}
