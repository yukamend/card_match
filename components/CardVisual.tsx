"use client";

import { useEffect, useRef, type MouseEvent, type RefObject } from "react";
import type { CryptoCard } from "@/lib/types";
import { CardLogo } from "@/components/CardLogo";
import { cn } from "@/lib/cn";

/**
 * CardVisual renders a glassmorphism crypto card whose fields (network, number,
 * holder, expiry) "scramble" into view on mount. The card number and expiry are
 * decorative but deterministic per card (seeded from the card id) so they are
 * stable across renders and safe for SSR/hydration. Honours prefers-reduced-motion.
 */

const SCRAMBLE_CHARS = "!<>-_\\/[]{}—=+*^?#________";

class TextScramble {
  el: HTMLElement;
  chars = SCRAMBLE_CHARS;
  queue: Array<{ from: string; to: string; start: number; end: number; char?: string }> = [];
  frame = 0;
  frameRequest = 0;
  resolve: () => void = () => {};

  constructor(el: HTMLElement) {
    this.el = el;
    this.update = this.update.bind(this);
  }

  setText(newText: string) {
    const oldText = this.el.innerText;
    const length = Math.max(oldText.length, newText.length);
    const promise = new Promise<void>((resolve) => (this.resolve = resolve));
    this.queue = [];
    for (let i = 0; i < length; i++) {
      const from = oldText[i] || "";
      const to = newText[i] || "";
      const start = Math.floor(Math.random() * 40);
      const end = start + Math.floor(Math.random() * 40);
      this.queue.push({ from, to, start, end });
    }
    cancelAnimationFrame(this.frameRequest);
    this.frame = 0;
    this.update();
    return promise;
  }

  update() {
    let output = "";
    let complete = 0;
    for (let i = 0, n = this.queue.length; i < n; i++) {
      const item = this.queue[i];
      if (this.frame >= item.end) {
        complete++;
        output += item.to;
      } else if (this.frame >= item.start) {
        if (!item.char || Math.random() < 0.28) {
          item.char = this.chars[Math.floor(Math.random() * this.chars.length)];
        }
        output += `<span class="opacity-40">${item.char}</span>`;
      } else {
        output += item.from;
      }
    }
    this.el.innerHTML = output;
    if (complete === this.queue.length) {
      this.resolve();
    } else {
      this.frameRequest = requestAnimationFrame(this.update);
      this.frame++;
    }
  }

  stop() {
    cancelAnimationFrame(this.frameRequest);
  }
}

// --- Deterministic, seeded values (stable per card, SSR-safe) ---------------

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildCardData(seedKey: string) {
  const rng = mulberry32(hashSeed(seedKey));
  const int = (min: number, max: number) => Math.floor(rng() * (max - min + 1)) + min;
  const pad2 = (n: number) => String(n).padStart(2, "0");

  const groups: string[] = [];
  for (let g = 0; g < 4; g++) {
    let digits = "";
    for (let d = 0; d < 4; d++) digits += int(0, 9);
    groups.push(digits);
  }

  const thisYear = new Date().getFullYear() % 100;
  return {
    number: groups.join(" "),
    from: `${pad2(int(1, 12))}/${pad2(int(thisYear - 3, thisYear - 1))}`,
    thru: `${pad2(int(1, 12))}/${pad2(int(thisYear + 1, thisYear + 5))}`,
  };
}

// --- Per-card colour accents (keeps cards distinguishable in lists) ---------

type Accent = { from: string; to: string; glow: string };

// Legacy named colors mapped to their representative hex, so cards authored
// before the free-form hex field still render their original look.
const LEGACY_HEX: Record<string, string> = {
  mint: "#7ee79f",
  blue: "#5694ff",
  navy: "#7896dc",
  orange: "#f19a58",
  purple: "#9679ff",
};

const DEFAULT_HEX = "#5694ff";

function parseHex(value: string): { r: number; g: number; b: number } | null {
  let hex = value.trim().replace(/^#/, "");
  if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("");
  if (!/^[0-9a-fA-F]{6}$/.test(hex)) return null;
  return {
    r: parseInt(hex.slice(0, 2), 16),
    g: parseInt(hex.slice(2, 4), 16),
    b: parseInt(hex.slice(4, 6), 16),
  };
}

// Mix an RGB color toward black by the given factor (0 = black, 1 = unchanged).
function darken({ r, g, b }: { r: number; g: number; b: number }, factor: number): string {
  const c = (n: number) => Math.round(n * factor);
  return `rgb(${c(r)}, ${c(g)}, ${c(b)})`;
}

// Derive a deep two-stop gradient + glow from a single signature color.
// Accepts hex (`#5694ff`, `#abc`) or a legacy color name (`blue`).
function resolveAccent(value: string): Accent {
  const hex = LEGACY_HEX[value?.trim().toLowerCase()] ?? value;
  const rgb = parseHex(hex) ?? parseHex(DEFAULT_HEX)!;
  return {
    from: darken(rgb, 0.22),
    to: darken(rgb, 0.08),
    glow: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.4)`,
  };
}

export function CardVisual({ card, compact = false }: { card: CryptoCard; compact?: boolean }) {
  const accent = resolveAccent(card.editorial.color);
  const cardEl = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const numberRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const fromRef = useRef<HTMLDivElement>(null);
  const toRef = useRef<HTMLDivElement>(null);

  const network = (card.basics.network || card.basics.issuer || "Crypto").toUpperCase();
  const holder = card.name.toUpperCase();

  useEffect(() => {
    const data = buildCardData(card.id || card.slug || card.name);
    const fields: Array<{ ref: RefObject<HTMLDivElement | null>; text: string }> = [
      { ref: statusRef, text: network },
      { ref: numberRef, text: data.number },
      { ref: nameRef, text: holder },
      { ref: fromRef, text: data.from },
      { ref: toRef, text: data.thru },
    ];

    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const scramblers: TextScramble[] = [];
    fields.forEach(({ ref, text }) => {
      const el = ref.current;
      if (!el) return;
      if (reduceMotion) {
        el.textContent = text;
        return;
      }
      const fx = new TextScramble(el);
      fx.setText(text);
      scramblers.push(fx);
    });

    return () => scramblers.forEach((s) => s.stop());
    // Re-run only when the underlying card changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card.id]);

  // Lightweight, dependency-free pointer tilt (full mode only).
  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    if (compact) return;
    const el = cardEl.current;
    if (!el) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${px * 12}deg) rotateX(${-py * 12}deg)`;
    el.style.setProperty("--glare-x", `${(px + 0.5) * 100}%`);
    el.style.setProperty("--glare-y", `${(py + 0.5) * 100}%`);
  };
  const onLeave = () => {
    const el = cardEl.current;
    if (el) el.style.transform = "perspective(900px) rotateY(0) rotateX(0)";
  };

  return (
    <div
      ref={cardEl}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={cn(
        "card-noise group relative aspect-[1.58/1] w-full overflow-hidden rounded-[1.2rem] border border-white/10 shadow-card transition-transform duration-200 ease-out will-change-transform",
        compact && "max-w-[220px] rounded-2xl",
      )}
      style={{
        backgroundImage: `radial-gradient(120% 120% at 80% 0%, ${accent.from} 0%, ${accent.to} 70%)`,
      }}
    >
      {/* coloured glow + pointer glare */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background: `radial-gradient(60% 60% at var(--glare-x, 80%) var(--glare-y, 0%), ${accent.glow} 0%, transparent 60%)`,
        }}
      />

      <div className={cn("relative flex h-full flex-col justify-between text-white", compact ? "p-4" : "p-5")}>
        <div className="flex items-start justify-between">
          <div
            ref={statusRef}
            className={cn(
              "font-semibold uppercase tracking-[0.18em] text-white/85",
              compact ? "text-[9px]" : "text-xs",
            )}
          >
            {network}
          </div>
          {/* Provider logo for the card's issuer/company */}
          <CardLogo
            name={card.name}
            website={card.links.website}
            size={compact ? "xs" : "md"}
            className="border-white/20 bg-white/95 shadow-sm"
          />
        </div>

        {!compact && (
          <div className="grid h-8 w-11 place-items-center rounded-md bg-gradient-to-br from-[#e6cd84] to-[#b9923f] shadow-inner">
            <span className="h-4 w-6 rounded-[3px] border border-black/30" />
          </div>
        )}

        <div className="space-y-2">
          <div
            ref={numberRef}
            className={cn(
              "font-mono tracking-[0.18em] text-white/90",
              compact ? "text-[11px]" : "text-lg",
            )}
          >
            •••• •••• •••• ••••
          </div>

          <div className="flex items-end justify-between gap-3">
            <div
              ref={nameRef}
              className={cn(
                "min-w-0 truncate font-semibold uppercase tracking-[0.08em]",
                compact ? "text-sm" : "text-xl",
              )}
            >
              {holder}
            </div>

            {compact ? (
              <div className="text-right">
                <div ref={toRef} className="font-mono text-[10px] tracking-[0.18em] text-white/70">
                  ••/••
                </div>
                {/* keep both refs mounted so the effect can target them */}
                <div ref={fromRef} className="hidden" />
              </div>
            ) : (
              <div className="flex gap-4 text-right">
                <div>
                  <div className="text-[8px] uppercase tracking-[0.2em] text-white/45">Valid From</div>
                  <div ref={fromRef} className="font-mono text-[11px] tracking-[0.18em] text-white/75">
                    ••/••
                  </div>
                </div>
                <div>
                  <div className="text-[8px] uppercase tracking-[0.2em] text-white/45">Valid Thru</div>
                  <div ref={toRef} className="font-mono text-[11px] tracking-[0.18em] text-white/75">
                    ••/••
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
