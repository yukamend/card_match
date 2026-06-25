"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

/**
 * Vector (SVG) logos for assets and networks with a graceful monogram fallback.
 * SVG stays crisp at any size / device-pixel-ratio; the monogram covers anything
 * unmapped, so no assets are bundled and there is never a broken/blurry image.
 *
 * Sources: spothq/cryptocurrency-icons (archived → stable) for asset symbols, and
 * 0xa3k5/web3icons (pinned to a commit) for branded network marks, both via jsDelivr.
 */
const WEB3ICONS_REF = "fbb8a6ca7b18badfccca44f4b9a3770033bd92cc";

// Asset symbol → spothq icon slug.
const ASSET_SLUGS: Record<string, string> = {
  USDC: "usdc", USDT: "usdt", BTC: "btc", ETH: "eth", SOL: "sol",
};

// Network label → web3icons network id.
const CHAIN_IDS: Record<string, string> = {
  Ethereum: "ethereum", Base: "base", Arbitrum: "arbitrum-one", Optimism: "optimism",
  Polygon: "polygon", Solana: "solana", "BNB Chain": "binance-smart-chain",
  Tron: "tron", "Gnosis Chain": "gnosis", Hyperliquid: "hyper-evm",
};

function web3icon(category: "networks" | "tokens", id: string): string {
  return `https://cdn.jsdelivr.net/gh/0xa3k5/web3icons@${WEB3ICONS_REF}/packages/core/src/svgs/${category}/branded/${id}.svg`;
}

// Asset symbols web3icons carries no token mark for, mapped to their network brand instead.
const ASSET_NETWORK_MARKS: Record<string, string> = {
  HYPE: "hyper-evm",
};

function iconFor(kind: "asset" | "chain", value: string): string | undefined {
  if (kind === "asset") {
    const slug = ASSET_SLUGS[value];
    if (slug) return `https://cdn.jsdelivr.net/gh/spothq/cryptocurrency-icons/svg/color/${slug}.svg`;
    const networkMark = ASSET_NETWORK_MARKS[value];
    return networkMark && web3icon("networks", networkMark);
  }
  const id = CHAIN_IDS[value];
  return id && web3icon("networks", id);
}

function monogram(value: string): string {
  const cleaned = value.replace(/[^a-zA-Z0-9 ]/g, " ").trim();
  return (cleaned.slice(0, 3) || "?").toUpperCase();
}

export function OptionLogo({ kind, value, className }: { kind: "asset" | "chain"; value: string; className?: string }) {
  const src = iconFor(kind, value);
  const [failed, setFailed] = useState(false);

  return (
    <span
      className={cn(
        "grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-white text-[10px] font-semibold tracking-tight text-moss",
        className,
      )}
    >
      {src && !failed ? (
        <img
          src={src}
          alt=""
          aria-hidden
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-6 w-6 object-contain"
        />
      ) : (
        monogram(value)
      )}
    </span>
  );
}
