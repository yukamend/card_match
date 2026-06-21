"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

function domainFrom(website?: string | null): string | null {
  if (!website) return null;
  try {
    return new URL(website).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

function initials(name: string): string {
  const cleaned = name.replace(/[^a-zA-Z0-9 ]/g, " ").trim().split(/\s+/);
  return (cleaned.slice(0, 2).map((word) => word[0]).join("") || "?").toUpperCase();
}

/**
 * Provider logo derived from the card website. Tries Clearbit, then a favicon
 * service, then falls back to a clean monogram tile — no bundled assets needed.
 */
export function CardLogo({ name, website, className }: { name: string; website?: string | null; className?: string }) {
  const domain = domainFrom(website);
  const sources = domain
    ? [`https://logo.clearbit.com/${domain}`, `https://www.google.com/s2/favicons?domain=${domain}&sz=128`]
    : [];
  const [index, setIndex] = useState(0);
  const exhausted = index >= sources.length;

  return (
    <span
      className={cn(
        "grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-2xl border border-line bg-white",
        className,
      )}
    >
      {exhausted ? (
        <span className="text-sm font-semibold tracking-tight text-moss">{initials(name)}</span>
      ) : (
        <img
          key={sources[index]}
          src={sources[index]}
          alt={`${name} logo`}
          loading="lazy"
          onError={() => setIndex((value) => value + 1)}
          className="h-7 w-7 object-contain"
        />
      )}
    </span>
  );
}
