import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui";

export default function NotFound() {
  return (
    <PageShell>
      <section className="mx-auto max-w-2xl px-5 py-28 text-center sm:px-8">
        <p className="font-accent text-3xl font-semibold text-moss">404</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.05em]">That card is not in the deck.</h1>
        <p className="mt-4 text-muted">The page may have moved, or the card is not in our current dataset.</p>
        <Button href="/" className="mt-8">Return home</Button>
      </section>
    </PageShell>
  );
}
