import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui";
import { Footer } from "@/components/Footer";
import { cn } from "@/lib/cn";

export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2" aria-label="Card Match home">
      <span className="relative grid h-8 w-8 rotate-[-4deg] place-items-center rounded-[10px] bg-ink text-xs font-bold text-lime transition group-hover:rotate-0">CM</span>
      <span className="font-accent text-[1.7rem] font-bold leading-none tracking-tight">card match</span>
    </Link>
  );
}

export function PageShell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="min-h-screen overflow-hidden">
      <header className="relative z-40 border-b border-line/70 bg-canvas/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm font-medium text-muted md:flex" aria-label="Primary navigation">
            <Link className="border-b border-transparent py-1 transition hover:border-ink/25 hover:text-ink" href="/methodology">Methodology</Link>
            <Link className="border-b border-transparent py-1 transition hover:border-ink/25 hover:text-ink" href="/disclosure">Disclosure</Link>
          </nav>
          <Button href="/quiz" className="min-h-10 px-4 py-2">Find my card</Button>
        </div>
      </header>
      <main className={cn("relative", className)}>{children}</main>
      <Footer />
    </div>
  );
}
