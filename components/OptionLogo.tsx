"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

/**
 * Remote logos for assets and networks with a graceful monogram fallback —
 * mirrors the favicon/monogram approach in CardLogo so no assets are bundled.
 */
const ASSET_ICONS: Record<string, string> = {
  BTC: "https://assets.coingecko.com/coins/images/1/small/bitcoin.png",
  ETH: "https://assets.coingecko.com/coins/images/279/small/ethereum.png",
  USDT: "https://assets.coingecko.com/coins/images/325/small/Tether.png",
  USDC: "https://assets.coingecko.com/coins/images/6319/small/usdc.png",
  SOL: "https://assets.coingecko.com/coins/images/4128/small/solana.png",
};

const CHAIN_ICONS: Record<string, string> = {
  Ethereum: "https://icons.llamao.fi/icons/chains/rsz_ethereum?w=48&h=48",
  Base: "https://icons.llamao.fi/icons/chains/rsz_base?w=48&h=48",
  Arbitrum: "https://icons.llamao.fi/icons/chains/rsz_arbitrum?w=48&h=48",
  Optimism: "https://icons.llamao.fi/icons/chains/rsz_optimism?w=48&h=48",
  Polygon: "https://icons.llamao.fi/icons/chains/rsz_polygon?w=48&h=48",
  Solana: "https://icons.llamao.fi/icons/chains/rsz_solana?w=48&h=48",
  "BNB Chain": "https://icons.llamao.fi/icons/chains/rsz_binance?w=48&h=48",
  Tron: "https://icons.llamao.fi/icons/chains/rsz_tron?w=48&h=48",
  "Gnosis Chain": "https://icons.llamao.fi/icons/chains/rsz_gnosis?w=48&h=48",
};

function iconFor(kind: "asset" | "chain", value: string): string | undefined {
  return kind === "asset" ? ASSET_ICONS[value] : CHAIN_ICONS[value];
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
