"use client";

import { SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/cn";
import type { CardFilterState, FilterKey } from "@/lib/cardFilters";

// Full set — kept for URL parsing, label lookups, and the active-filter chips.
export const FILTER_GROUPS: Array<{ key: FilterKey; label: string; options: Array<[string, string]> }> = [
  { key: "type", label: "Card type", options: [["debit", "Debit"], ["prepaid", "Prepaid"], ["credit", "Credit"], ["charge", "Charge"], ["unknown", "Unknown"]] },
  { key: "network", label: "Network", options: [["visa", "Visa"], ["mastercard", "Mastercard"], ["other", "Other"], ["unknown", "Unknown"]] },
  { key: "custody", label: "Custody model", options: [["provider_custody", "Provider custody"], ["self_custody", "Self custody"], ["hybrid", "Hybrid"], ["unknown", "Unknown"]] },
  { key: "region", label: "Availability region", options: [["eu", "EU"], ["uk", "UK"], ["us", "US"], ["hong_kong", "Hong Kong"], ["singapore", "Singapore"], ["uae", "UAE"], ["other", "Other"]] },
  { key: "topup", label: "Top-up method", options: [["bank_transfer", "Bank transfer"], ["stablecoins", "Stablecoins"], ["crypto_assets", "Crypto assets"], ["fiat_balance", "Fiat balance"], ["card_transfer", "Card transfer"], ["other", "Other"]] },
  { key: "stablecoin", label: "Stablecoin support", options: [["usdt", "USDT"], ["usdc", "USDC"], ["eur", "EUR stablecoins"], ["other", "Other"]] },
  { key: "chain", label: "Chain support", options: [["ethereum", "Ethereum"], ["base", "Base"], ["arbitrum", "Arbitrum"], ["solana", "Solana"], ["bnb_chain", "BNB Chain"], ["tron", "Tron"], ["gnosis_chain", "Gnosis Chain"], ["other", "Other"]] },
  { key: "feature", label: "Features", options: [["apple_pay", "Apple Pay"], ["google_pay", "Google Pay"], ["virtual_card", "Virtual card"], ["physical_card", "Physical card"], ["atm_withdrawals", "ATM withdrawals"], ["metal_card", "Metal card"]] },
  { key: "reward", label: "Rewards", options: [["general", "General cashback"], ["ai_software", "AI/software cashback"], ["travel", "Travel cashback"], ["airlines", "Airline cashback"], ["hotels", "Hotel cashback"], ["dining", "Dining cashback"], ["subscriptions", "Subscription cashback"], ["online_shopping", "Online shopping cashback"]] },
  { key: "requirement", label: "Requirements", options: [["no_lockup", "No token lockup"], ["lockup_required", "Token lockup required"], ["no_subscription", "No subscription"], ["subscription_required", "Subscription required"], ["free_tier", "Free/basic tier available"], ["premium_tier", "Premium/elite tier available"]] },
  { key: "quality", label: "Data quality", options: [["official_sources", "Official sources"], ["needs_verification", "Needs verification"], ["last_verified", "Last verified available"]] },
];

// What the panel actually shows — the essentials, trimmed to the choices that matter most.
const VISIBLE_GROUPS: Array<{ key: FilterKey; label: string; options: Array<[string, string]> }> = [
  { key: "type", label: "Type", options: [["debit", "Debit"], ["prepaid", "Prepaid"], ["credit", "Credit"], ["charge", "Charge"]] },
  { key: "network", label: "Network", options: [["visa", "Visa"], ["mastercard", "Mastercard"]] },
  { key: "custody", label: "Custody", options: [["self_custody", "Self-custody"], ["provider_custody", "Provider"], ["hybrid", "Hybrid"]] },
  { key: "reward", label: "Rewards", options: [["general", "Cashback"], ["travel", "Travel"], ["ai_software", "AI / software"], ["dining", "Dining"]] },
  { key: "feature", label: "Features", options: [["apple_pay", "Apple Pay"], ["virtual_card", "Virtual"], ["metal_card", "Metal"], ["atm_withdrawals", "ATM"]] },
];

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "min-h-9 rounded-full px-3.5 text-sm transition",
        active
          ? "bg-ink text-white shadow-sm"
          : "border border-line bg-white text-muted hover:border-ink/30 hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}

export function CardFilters({ filters, onToggle, onClear, activeCount }: { filters: CardFilterState; onToggle: (key: FilterKey, value: string) => void; onClear: () => void; activeCount: number }) {
  const content = (
    <div className="space-y-7">
      {VISIBLE_GROUPS.map((group) => (
        <div key={group.key}>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted">{group.label}</p>
          <div className="flex flex-wrap gap-2">
            {group.options.map(([value, label]) => (
              <Pill key={value} active={filters[group.key].includes(value)} onClick={() => onToggle(group.key, value)}>
                {label}
              </Pill>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  const header = (
    <div className="flex items-center justify-between">
      <p className="flex items-center gap-2 text-base font-semibold">
        <SlidersHorizontal className="h-4 w-4 text-muted" /> Filters
        {activeCount ? <span className="grid h-5 min-w-5 place-items-center rounded-full bg-moss px-1 text-[11px] font-semibold text-white">{activeCount}</span> : null}
      </p>
      {activeCount ? (
        <button onClick={onClear} className="text-xs font-semibold text-muted underline underline-offset-4 hover:text-ink">Clear</button>
      ) : null}
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block">
        <div className="sticky top-6 space-y-6">
          {header}
          {content}
        </div>
      </aside>
      <details className="group rounded-2xl border border-line bg-white shadow-card lg:hidden">
        <summary className="flex min-h-14 cursor-pointer list-none items-center px-5">{header}</summary>
        <div className="border-t border-line px-5 py-5">{content}</div>
      </details>
    </>
  );
}
