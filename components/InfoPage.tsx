import type { ReactNode } from "react";
import { PageShell } from "@/components/PageShell";
import { Badge, Card } from "@/components/ui";

export function InfoPage({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <PageShell>
      <section className="mx-auto max-w-4xl px-5 pb-20 pt-12 sm:px-8 sm:pt-20">
        <Badge>{eyebrow}</Badge>
        <h1 className="mt-5 text-balance text-4xl font-semibold tracking-[-0.05em] sm:text-6xl">{title}</h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-muted">{intro}</p>
        <Card className="mt-12 p-6 sm:p-10">
          <div className="prose-content">{children}</div>
        </Card>
      </section>
    </PageShell>
  );
}
