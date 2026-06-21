"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const links = [["All Cards", "/cards"], ["Methodology", "/methodology"], ["Disclosure", "/disclosure"]];

export function PrimaryNavigation() {
  const pathname = usePathname();
  return (
    <nav className="hidden items-center gap-6 text-sm font-medium text-muted md:flex lg:gap-8" aria-label="Primary navigation">
      {links.map(([label, href]) => {
        const active = href === "/cards" ? pathname === href || pathname.startsWith(`${href}/`) : pathname === href;
        return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={cn("border-b py-1 transition hover:border-ink/25 hover:text-ink", active ? "border-ink text-ink" : "border-transparent")}>{label}</Link>;
      })}
    </nav>
  );
}
