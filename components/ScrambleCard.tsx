"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { Orbitron } from "next/font/google";

const orbitron = Orbitron({ subsets: ["latin"], weight: ["500", "700"], display: "swap" });

/* -------------------------------------------------------------------------- */
/* Text scramble effect (adapted from https://codepen.io/dssssewqes/pen/qPmLMr) */
/* -------------------------------------------------------------------------- */
class TextScramble {
  el: HTMLElement;
  chars = "!<>-_\\/[]{}—=+*^?#________";
  queue: { from: string; to: string; start: number; end: number; char?: string }[] = [];
  frame = 0;
  frameRequest = 0;
  resolve: () => void = () => { };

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
      const { from, to, start, end } = item;
      let char = item.char;
      if (this.frame >= end) {
        complete++;
        output += to;
      } else if (this.frame >= start) {
        if (!char || Math.random() < 0.28) {
          char = this.randomChar();
          item.char = char;
        }
        output += `<span class="cm-dud">${char}</span>`;
      } else {
        output += from;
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

  randomChar() {
    return this.chars[Math.floor(Math.random() * this.chars.length)];
  }
}

/* -------------------------------------------------------------------------- */
/* Crypto card data                                                           */
/* -------------------------------------------------------------------------- */
const NETWORKS = [
  "Bybit", "Coinbase", "Ether.fi", "Plasma",
  "Avici", "RedotPay", "Crypto.com", "Bitpanda",
];
const HOLDERS = [
  "CHENG YU", "JORDAN REEVE", "MIA CHEN", "SAM OKORO",
  "LENA VOSS", "OMAR HADID", "TARA BLUM", "NICO FERRARI",
];

const pad2 = (n: number) => String(n).padStart(2, "0");
const randInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

function randomNumber() {
  const groups: string[] = [];
  for (let g = 0; g < 4; g++) {
    let digits = "";
    for (let d = 0; d < 4; d++) digits += randInt(0, 9);
    groups.push(digits);
  }
  return groups.join(" ");
}

const THIS_YEAR = new Date().getFullYear() % 100;
const randomFrom = () => `${pad2(randInt(1, 12))}/${pad2(randInt(THIS_YEAR - 3, THIS_YEAR - 1))}`;
const randomThru = () => `${pad2(randInt(1, 12))}/${pad2(randInt(THIS_YEAR + 1, THIS_YEAR + 5))}`;

type CardData = { status: string; name: string; number: string; from: string; to: string };
function nextCard(i: number): CardData {
  return {
    status: NETWORKS[i % NETWORKS.length],
    name: HOLDERS[i % HOLDERS.length],
    number: randomNumber(),
    from: randomFrom(),
    to: randomThru(),
  };
}

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */
export function ScrambleCard() {
  const cardRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const numberRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const fromRef = useRef<HTMLDivElement>(null);
  const toRef = useRef<HTMLDivElement>(null);

  // Scramble cycle through crypto cards.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const fields = {
      status: new TextScramble(statusRef.current!),
      number: new TextScramble(numberRef.current!),
      name: new TextScramble(nameRef.current!),
      from: new TextScramble(fromRef.current!),
      to: new TextScramble(toRef.current!),
    };

    let counter = 0;
    let timer: ReturnType<typeof setTimeout>;
    let active = true;

    const cycle = () => {
      const card = nextCard(counter++);
      Promise.all(
        (Object.keys(fields) as (keyof typeof fields)[]).map((key) =>
          fields[key].setText(card[key])
        )
      ).then(() => {
        if (active) timer = setTimeout(cycle, 2200);
      });
    };
    cycle();

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  // Lightweight tilt + glare (replaces vanilla-tilt; no external dependency).
  useEffect(() => {
    const card = cardRef.current;
    const glare = glareRef.current;
    if (!card) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const MAX = 15; // degrees
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rotY = (px - 0.5) * 2 * MAX;
        const rotX = (0.5 - py) * 2 * MAX;
        card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
        if (glare) {
          glare.style.background = `radial-gradient(circle at ${px * 100}% ${py * 100}%, rgba(255, 179, 112, 0.65), rgba(255, 255, 255, 0.66) 60%)`;
          glare.style.opacity = "0.2";
        }
      });
    };

    const onLeave = () => {
      cancelAnimationFrame(raf);
      card.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
      if (glare) glare.style.opacity = "0";
    };

    card.addEventListener("pointermove", onMove);
    card.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      card.removeEventListener("pointermove", onMove);
      card.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      className={`relative mx-auto flex h-[410px] w-full max-w-[480px] items-center justify-center sm:h-[490px] ${orbitron.className}`}
      aria-label="Example crypto card"
    >

      <div
        ref={cardRef}
        className="relative aspect-[450/270] w-[88%] max-w-[450px] overflow-hidden rounded-[1.6rem] border-2 border-white/10 text-white shadow-lift will-change-transform"
        style={{
          background: "rgba(128, 115, 176, 0.32)",
          backdropFilter: "blur(2px)",
          WebkitBackdropFilter: "blur(2px)",
          transition: "transform 200ms ease-out",
        }}
      >
        {/* glare overlay */}
        <div
          ref={glareRef}
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10 opacity-0"
          style={{ transition: "opacity 200ms ease-out" }}
        />

        <div className="relative z-0 flex h-full flex-col justify-between p-6 sm:p-7">
          <div className="flex items-center justify-between">
            <div ref={statusRef} className="text-[0.7rem] font-bold uppercase tracking-[2px] text-white/80">
              BITCOIN
            </div>
            <Image src="/logo.png" alt="Card Match" width={44} height={44} className="rounded-[10px] opacity-90" />
          </div>

          <div
            className="relative h-8 w-11 rounded-md border border-white/40 bg-white/65 shadow-[0_1px_2px_rgba(0,0,0,0.16)]"
            aria-hidden
          >
            <div className="absolute inset-[6px] rounded-[4px] border border-black/10" />
          </div>

          <div ref={numberRef} className="text-lg font-bold uppercase tracking-[2px] text-white/90 sm:text-xl">
            1234 5678 9012 3456
          </div>

          <div ref={nameRef} className="text-[0.7rem] font-bold uppercase tracking-[2px] text-white/80">
            ALEX MORGAN
          </div>

          <div className="flex items-end justify-between">
            <div>
              <div className="mb-0.5 text-[0.5rem] uppercase tracking-[2px] text-white/45">Valid From</div>
              <div ref={fromRef} className="text-[0.7rem] font-bold uppercase tracking-[2px] text-white/80">
                09/24
              </div>
            </div>
            <div className="text-right">
              <div className="mb-0.5 text-[0.5rem] uppercase tracking-[2px] text-white/45">Valid Thru</div>
              <div ref={toRef} className="text-[0.7rem] font-bold uppercase tracking-[2px] text-white/80">
                11/29
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ScrambleCard;
