"use client";

import { useId, useState } from "react";
import { Check } from "lucide-react";
import { Card } from "@/components/ui";
import { cn } from "@/lib/cn";
import { COUNTRIES, REGION_LABELS, REGIONS, regionForCountry, type Region } from "@/lib/profileMappings";

const COUNTRY_NAMES = new Set(COUNTRIES.map((country) => country.name.toLowerCase()));

/**
 * Hybrid location input: pick a broad region, or type an exact country. A typed
 * country derives its region (for availability matching) and is also matched
 * against card exclusion lists. The two stay consistent: choosing a region clears
 * a previously typed country, and a recognised country selects its region.
 */
export function RegionCountryPicker({
  title,
  hint,
  region,
  country,
  onChange,
}: {
  title: string;
  hint?: string;
  region?: string;
  country?: string;
  onChange: (next: { region?: string; country?: string }) => void;
}) {
  const listId = useId();
  const [text, setText] = useState(country ?? "");

  function pickRegion(next: Region) {
    setText("");
    onChange(region === next ? {} : { region: next });
  }

  function commitCountry(rawValue: string) {
    const trimmed = rawValue.trim();
    if (!trimmed) {
      onChange({});
      return;
    }
    const match = COUNTRIES.find((entry) => entry.name.toLowerCase() === trimmed.toLowerCase());
    // Recognised countries derive a region; anything else is kept verbatim so it
    // can still match card exclusion lists, with region inferred when possible.
    onChange({ country: match?.name ?? trimmed, region: regionForCountry(match?.name ?? trimmed) });
  }

  const typedRecognised = COUNTRY_NAMES.has(text.trim().toLowerCase());

  return (
    <Card className="border-line/90 bg-white/95 p-5 shadow-[0_1px_2px_rgba(24,25,22,0.02),0_10px_30px_rgba(24,25,22,0.035)] sm:p-9">
      <div className="mb-7">
        {hint ? <p className="mb-2 font-accent text-xl font-semibold text-moss">{hint}</p> : null}
        <h1 className="text-balance text-[1.7rem] font-semibold leading-tight tracking-[-0.04em] sm:text-3xl">{title}</h1>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {REGIONS.map((value) => {
          const selected = region === value && !country;
          return (
            <button
              key={value}
              type="button"
              onClick={() => pickRegion(value)}
              aria-pressed={selected}
              className={cn(
                "flex min-h-[56px] items-center justify-between gap-2 rounded-2xl border px-3.5 py-3 text-left text-sm font-semibold transition duration-200",
                selected ? "border-moss/55 bg-[#efeef6] shadow-[inset_0_0_0_1px_rgba(72,70,134,0.08)]" : "border-line bg-[#f9f8f8] hover:-translate-y-px hover:border-moss/30 hover:bg-white hover:shadow-card",
              )}
            >
              {REGION_LABELS[value]}
              {selected ? <Check className="h-4 w-4 text-moss" strokeWidth={3} /> : null}
            </button>
          );
        })}
      </div>

      <div className="mt-5 border-t border-line/80 pt-5">
        <label htmlFor={listId} className="block text-sm font-semibold">Or enter your exact country</label>
        <p className="mt-1 text-xs text-muted">More precise — also checks country-specific restrictions.</p>
        <input
          id={listId}
          list={`${listId}-options`}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onBlur={(event) => commitCountry(event.target.value)}
          onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); commitCountry(text); } }}
          placeholder="Start typing a country…"
          autoComplete="off"
          className="mt-3 w-full rounded-2xl border border-line bg-[#f9f8f8] px-4 py-3 text-sm outline-none transition focus:border-moss/45 focus:bg-white"
        />
        <datalist id={`${listId}-options`}>
          {COUNTRIES.map((entry) => <option key={entry.name} value={entry.name} />)}
        </datalist>
        {country ? (
          <p className="mt-3 text-xs font-semibold text-moss">
            {country}{regionForCountry(country) ? ` · ${regionForCountry(country)}` : ""}
            {!typedRecognised ? " (unlisted — we’ll verify availability)" : ""}
          </p>
        ) : null}
      </div>
    </Card>
  );
}
