"use client";

import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui";

/**
 * Catalogue read failures (e.g. the card database is unreachable) land here
 * instead of rendering a misleading zero-card catalogue. Covers /cards and
 * /cards/[slug]. The cause is logged server-side; Next.js redacts it from the
 * client in production, so nothing internal is shown here.
 */
export default function CardsError({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <PageShell>
      <section className="mx-auto max-w-2xl px-5 py-28 text-center sm:px-8">
        <p className="font-accent text-2xl font-semibold text-moss">Card data is temporarily unavailable</p>
        <h1 className="mt-3 text-balance text-4xl font-semibold tracking-[-0.05em]">We could not load the card catalog.</h1>
        <p className="mx-auto mt-5 max-w-lg leading-7 text-muted">This is a problem on our side. Try again in a moment.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button onClick={() => retry()}>Try again</Button>
          <Button href="/" variant="secondary">Return home</Button>
        </div>
      </section>
    </PageShell>
  );
}
