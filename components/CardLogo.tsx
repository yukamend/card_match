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

const SIZE_STYLES = {
  md: { container: "h-12 w-12 rounded-2xl", img: "h-7 w-7", text: "text-sm" },
  sm: { container: "h-9 w-9 rounded-xl", img: "h-6 w-6", text: "text-xs" },
  xs: { container: "h-7 w-7 rounded-lg", img: "h-5 w-5", text: "text-[10px]" },
} as const;

/**
 * Provider logo derived from the card website. Tries Clearbit, then a favicon
 * service, then falls back to a clean monogram tile — no bundled assets needed.
 */
export function CardLogo({
  name,
  website,
  className,
  size = "md",
}: {
  name: string;
  website?: string | null;
  className?: string;
  size?: keyof typeof SIZE_STYLES;
}) {
  const styles = SIZE_STYLES[size];
  const domain = domainFrom(website);
  const sources = domain
    ? [`https://logo.clearbit.com/${domain}`, `https://www.google.com/s2/favicons?domain=${domain}&sz=128`]
    : [];
  const [index, setIndex] = useState(0);
  const exhausted = index >= sources.length;

  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center overflow-hidden border border-line bg-white",
        styles.container,
        className,
      )}
    >
      {exhausted ? (
        <span className={cn("font-semibold tracking-tight text-moss", styles.text)}>{initials(name)}</span>
      ) : (
        <img
          key={sources[index]}
          src={sources[index]}
          alt={`${name} logo`}
          loading="lazy"
          onError={() => setIndex((value) => value + 1)}
          className={cn("object-contain", styles.img)}
        />
      )}
    </span>
  );
}
