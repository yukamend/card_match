import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui";
import { Footer } from "@/components/Footer";
import { PrimaryNavigation } from "@/components/PrimaryNavigation";
import { cn } from "@/lib/cn";

export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2" aria-label="Card Match home">
      <Image src="/logo.png" alt="" aria-hidden width={32} height={32} className="h-8 w-8 rotate-[-4deg] rounded-[10px] transition group-hover:rotate-0" />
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
          <PrimaryNavigation />
          <Button href="/quiz" className="min-h-10 px-4 py-2">Find my card</Button>
        </div>
      </header>
      <main className={cn("relative", className)}>{children}</main>
      <Footer />
    </div>
  );
}
