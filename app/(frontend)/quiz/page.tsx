"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, Badge as BadgeIcon, BadgePercent, Banknote, Bitcoin, Briefcase, Ban,
  CreditCard, Coins, Cpu, Landmark, Percent, Plane, Repeat, ShoppingBag, ShoppingCart,
  Smartphone, Sparkles, Utensils,
} from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { ProgressBar } from "@/components/ProgressBar";
import { QuestionCard, type QuestionOption } from "@/components/QuestionCard";
import { OptionGrid, type GridOption } from "@/components/OptionGrid";
import { OptionLogo } from "@/components/OptionLogo";
import { RegionCountryPicker } from "@/components/RegionCountryPicker";
import { SliderQuestionCard } from "@/components/SliderQuestionCard";
import { Button } from "@/components/ui";
import { QUIZ_STORAGE_KEY } from "@/lib/quizStorage";
import type { MonthlySpendBand, UserProfile } from "@/lib/types";
import { createEmptyUserProfile, normalizeUserProfile } from "@/lib/userProfile";
import {
  ASSET_OPTIONS, CHAIN_OPTIONS, MUST_HAVE_OPTIONS, TIER_OPTIONS, TIER_PREFERENCE_MAP,
  TOP_UP_OPTIONS, USE_CASE_OPTIONS, custodyPreferenceFromLevel,
} from "@/lib/profileMappings";

type QuestionKey =
  | "region"
  | "usPerson"
  | "useCases"
  | "monthlySpendBand"
  | "assets"
  | "chains"
  | "topUpMethods"
  | "mustHaves"
  | "priorities"
  | "benefitPreferences"
  | "rewardPreferences"
  | "tierPreference"
  | "lockupTolerance"
  | "custodyPreference";

/** Multi-select keys whose Skip resets the field to an empty array. */
const MULTI_KEYS: QuestionKey[] = ["useCases", "assets", "chains", "topUpMethods", "mustHaves", "priorities", "rewardPreferences"];

const icon = (Node: typeof Plane) => <Node className="h-5 w-5" />;

/**
 * Brushed-metal emblem for the "Metal card" must-have. A bold, embossed card
 * glyph sits on a silver gradient chip; on hover (driven by the option button's
 * `group`) a diagonal highlight sweeps across and a sparkle blings in.
 */
const MetalCardEmblem = () => (
  <span
    className="relative grid h-8 w-8 place-items-center overflow-hidden rounded-lg bg-[linear-gradient(135deg,#f6f7f9_0%,#c9ccd2_28%,#9aa0a8_52%,#dadde1_72%,#7e848d_100%)] ring-1 ring-inset ring-white/60 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),inset_0_-1px_2px_rgba(0,0,0,0.25),0_1px_2px_rgba(24,25,22,0.25)] transition-all duration-300 group-hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),inset_0_-1px_2px_rgba(0,0,0,0.3),0_2px_12px_rgba(150,160,175,0.6)]"
  >
    <CreditCard
      className="relative z-10 h-[18px] w-[18px] text-slate-700 [filter:drop-shadow(0_1px_0_rgba(255,255,255,0.7))]"
      strokeWidth={2.5}
    />
    <span className="pointer-events-none absolute inset-y-0 -left-full z-20 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/85 to-transparent transition-[left] duration-500 ease-out group-hover:left-full" />
    <Sparkles className="pointer-events-none absolute right-0.5 top-0.5 z-20 h-2.5 w-2.5 scale-50 text-white opacity-0 transition duration-300 group-hover:scale-100 group-hover:opacity-90" />
  </span>
);

const USE_CASE_ICONS: Record<string, ReactNode> = {
  daily_spending: icon(ShoppingBag), travel: icon(Plane), online_subscriptions: icon(Repeat),
  atm_withdrawals: icon(Banknote), business_expenses: icon(Briefcase), stablecoin_spending: icon(Coins),
};
const TOP_UP_ICONS: Record<string, ReactNode> = {
  stablecoins: icon(Coins), crypto: icon(Bitcoin), bank: icon(Landmark), card: icon(CreditCard),
};
const MUST_HAVE_ICONS: Record<string, ReactNode> = {
  physical_card: icon(CreditCard), apple_pay: icon(Smartphone), stablecoin_top_up: icon(Coins),
  metal_card: <MetalCardEmblem />,
};

const assetOptions: GridOption[] = ASSET_OPTIONS.map((option) => ({
  value: option.value, label: option.label,
  icon: option.value === "Other" ? icon(BadgeIcon) : <OptionLogo kind="asset" value={option.value} />,
}));
const chainOptions: GridOption[] = CHAIN_OPTIONS.map((option) => ({
  value: option.value, label: option.label,
  icon: option.value === "Other" ? icon(BadgeIcon) : <OptionLogo kind="chain" value={option.value} />,
}));
const useCaseOptions: GridOption[] = USE_CASE_OPTIONS.map((option) => ({ ...option, icon: USE_CASE_ICONS[option.value] }));
const topUpOptions: GridOption[] = TOP_UP_OPTIONS.map((option) => ({ value: option.value, label: option.label, icon: TOP_UP_ICONS[option.value] }));
const mustHaveOptions: GridOption[] = MUST_HAVE_OPTIONS.map((option) => ({ ...option, icon: MUST_HAVE_ICONS[option.value] }));
const priorityOptions: GridOption[] = [
  { value: "lowest_fees", label: "Lowest fees", icon: icon(Percent) },
  { value: "highest_cashback", label: "Highest cashback", icon: icon(BadgePercent) },
  { value: "travel_friendly", label: "Travel-friendly", icon: icon(Plane) },
];
const rewardOptions: GridOption[] = [
  { value: "general_cashback", label: "General cashback", icon: icon(BadgePercent) },
  { value: "ai_software", label: "AI / software", icon: icon(Cpu) },
  { value: "airlines_travel", label: "Airlines / travel", icon: icon(Plane) },
  { value: "dining", label: "Dining", icon: icon(Utensils) },
  { value: "groceries", label: "Groceries", icon: icon(ShoppingCart) },
  { value: "subscriptions", label: "Subscriptions", icon: icon(Repeat) },
  { value: "online_shopping", label: "Online shopping", icon: icon(ShoppingBag) },
  { value: "atm", label: "ATM benefits", icon: icon(Banknote) },
  { value: "no_rewards_needed", label: "I don't care about rewards", icon: icon(Ban) },
];

type Question =
  | { key: "region"; kind: "region"; title: string; helper: string }
  | { key: "custodyPreference"; kind: "custody"; title: string; helper: string }
  | { key: QuestionKey; kind: "single"; title: string; helper: string; options: QuestionOption[] }
  | { key: QuestionKey; kind: "grid"; title: string; helper: string; options: GridOption[]; multiple?: boolean; maxSelections?: number; columns?: 2 | 3; customTrigger?: string; customPlaceholder?: string };

const questions: Question[] = [
  { key: "region", kind: "region", helper: "start here", title: "Where do you live for card eligibility?" },
  {
    key: "usPerson", kind: "single", helper: "eligibility check", title: "Are you a US person for tax purposes?",
    options: [{ value: "yes", label: "Yes" }, { value: "no", label: "No" }],
  },
  { key: "useCases", kind: "grid", helper: "this shapes the fees & features we weight", title: "How will you use the card day to day?", options: useCaseOptions, multiple: true },
  {
    key: "monthlySpendBand", kind: "single", helper: "a rough range is enough", title: "Rough monthly card spend?",
    options: [
      { value: "under_500", label: "Under $500" }, { value: "500_1000", label: "$500–$1,000" },
      { value: "1000_3000", label: "$1,000–$3,000" }, { value: "3000_10000", label: "$3,000–$10,000" },
      { value: "10000_plus", label: "$10,000+" },
    ],
  },
  { key: "assets", kind: "grid", helper: "choose all that apply", title: "What do you mostly hold or spend from?", options: assetOptions, multiple: true, columns: 3 },
  { key: "chains", kind: "grid", helper: "your preferred rails", title: "Which networks do you prefer?", options: chainOptions, multiple: true, columns: 3, customTrigger: "Other", customPlaceholder: "e.g. Avalanche, zkSync, Sui…" },
  { key: "topUpMethods", kind: "grid", helper: "how you'll add funds", title: "How do you want to fund the card?", options: topUpOptions, multiple: true },
  { key: "mustHaves", kind: "grid", helper: "deal-breakers only", title: "Anything you absolutely need?", options: mustHaveOptions, multiple: true },
  { key: "priorities", kind: "grid", helper: "what to weight most", title: "What should matter most when we rank?", options: priorityOptions, multiple: true },
  {
    key: "benefitPreferences", kind: "single", helper: "for cash-equivalent perks", title: "Do you pay for AI tools or software?",
    options: [{ value: "ai_tools", label: "Yes, AI tools" }, { value: "none", label: "No" }],
  },
  { key: "rewardPreferences", kind: "grid", helper: "pick up to three — this drives reward matching", title: "Which cashback categories matter most?", options: rewardOptions, multiple: true, maxSelections: 3 },
  { key: "tierPreference", kind: "single", helper: "level of commitment", title: "What type of card tier are you open to?", options: TIER_OPTIONS.map((option) => ({ value: option.value, label: option.label, description: option.description })) },
  {
    key: "lockupTolerance", kind: "single", helper: "almost done", title: "Would you lock or stake a token for better rewards?",
    options: [{ value: "yes", label: "Yes, for better rewards" }, { value: "no", label: "No, keep it simple" }],
  },
  { key: "custodyPreference", kind: "custody", helper: "one last detail", title: "How important is self-custody to you?" },
];

function topUpOptionValues(profile: UserProfile): string[] {
  return TOP_UP_OPTIONS.filter((option) => option.methods.some((method) => profile.topUpMethods.includes(method))).map((option) => option.value);
}

function mustHaveValues(profile: UserProfile): string[] {
  const allowed = new Set(MUST_HAVE_OPTIONS.map((option) => option.value));
  return profile.requiredFeatures.filter((feature) => allowed.has(feature));
}

function tierOptionValue(profile: UserProfile): string | undefined {
  if (profile.preferredTier === "entry") return "free_only";
  if (profile.preferredTier === "mid") return "paid_ok";
  if (profile.preferredTier === "highest_available") return "highest_available";
  return undefined;
}

function valueForQuestion(profile: UserProfile, key: QuestionKey): string | string[] | undefined {
  switch (key) {
    case "usPerson": return profile.usPerson === true ? "yes" : profile.usPerson === false ? "no" : undefined;
    case "monthlySpendBand": return profile.monthlySpendBand;
    case "useCases": return profile.useCases;
    case "assets": return profile.assets;
    case "chains": return profile.chains;
    case "topUpMethods": return topUpOptionValues(profile);
    case "mustHaves": return mustHaveValues(profile);
    case "priorities": return profile.priorities;
    case "benefitPreferences": return profile.benefitPreferenceAnswer;
    case "rewardPreferences": return profile.rewardPreferences;
    case "tierPreference": return tierOptionValue(profile);
    case "lockupTolerance": return profile.lockupTolerance === "no" ? "no" : profile.lockupTolerance === "yes" ? "yes" : undefined;
    default: return undefined;
  }
}

function hasSelection(value: string | string[] | undefined): boolean {
  return Array.isArray(value) ? value.length > 0 : Boolean(value);
}

function clearQuestion(profile: UserProfile, key: QuestionKey): UserProfile {
  const next = { ...profile };
  if (MULTI_KEYS.includes(key)) {
    if (key === "topUpMethods") next.topUpMethods = [];
    else if (key === "mustHaves") next.requiredFeatures = [];
    else next[key as "useCases" | "assets" | "chains" | "priorities" | "rewardPreferences"] = [];
  } else if (key === "tierPreference") {
    delete next.preferredTier;
    delete next.tierTolerance;
  } else if (key === "region") {
    delete next.region;
    delete next.country;
  } else if (key === "custodyPreference") {
    delete next.custodyPreferenceLevel;
    delete next.custodyPreference;
  } else if (key === "benefitPreferences") {
    next.benefitPreferences = [];
    delete next.benefitPreferenceAnswer;
  } else {
    delete next[key as "usPerson" | "monthlySpendBand" | "lockupTolerance"];
  }
  return next;
}

export default function QuizPage() {
  const router = useRouter();
  const [current, setCurrent] = useState(0);
  const [profile, setProfile] = useState<UserProfile>(() => createEmptyUserProfile());
  const [hydrated, setHydrated] = useState(false);
  const question = questions[current];
  const custodyLevel = profile.custodyPreferenceLevel;

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(QUIZ_STORAGE_KEY);
      // Client-only session storage is intentionally hydrated after mount.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setProfile(normalizeUserProfile(JSON.parse(saved)));
    } catch {
      sessionStorage.removeItem(QUIZ_STORAGE_KEY);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (hydrated) sessionStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(profile));
  }, [hydrated, profile]);

  function answered(): boolean {
    if (question.kind === "region") return Boolean(profile.region || profile.country);
    if (question.kind === "custody") return custodyLevel !== undefined;
    return hasSelection(valueForQuestion(profile, question.key));
  }

  function clearSkipped(previous: UserProfile, key: QuestionKey): string[] {
    return previous.skippedQuestions.filter((skipped) => skipped !== key);
  }

  function updateRegion(next: { region?: string; country?: string }) {
    setProfile((previous) => ({
      ...previous,
      region: next.region,
      country: next.country,
      skippedQuestions: clearSkipped(previous, "region"),
    }));
  }

  function updateCustody(level: number) {
    setProfile((previous) => ({
      ...previous,
      custodyPreferenceLevel: level,
      custodyPreference: custodyPreferenceFromLevel(level),
      skippedQuestions: clearSkipped(previous, "custodyPreference"),
    }));
  }

  function updateAnswer(nextValue: string | string[]) {
    if (question.kind === "region" || question.kind === "custody") return;
    const key = question.key;
    setProfile((previous) => {
      const next: UserProfile = { ...previous, skippedQuestions: clearSkipped(previous, key) };
      if (key === "usPerson" && typeof nextValue === "string") next.usPerson = nextValue === "yes";
      else if (key === "monthlySpendBand" && typeof nextValue === "string") next.monthlySpendBand = nextValue as MonthlySpendBand;
      else if (key === "lockupTolerance" && typeof nextValue === "string") next.lockupTolerance = nextValue as UserProfile["lockupTolerance"];
      else if (key === "tierPreference" && typeof nextValue === "string") [next.preferredTier, next.tierTolerance] = TIER_PREFERENCE_MAP[nextValue];
      else if (key === "benefitPreferences" && typeof nextValue === "string") {
        next.benefitPreferenceAnswer = nextValue === "ai_tools" ? "ai_tools" : "none";
        next.benefitPreferences = nextValue === "ai_tools" ? ["ai_tools"] : [];
      }
      else if (key === "useCases" && Array.isArray(nextValue)) next.useCases = nextValue;
      else if (key === "assets" && Array.isArray(nextValue)) next.assets = nextValue;
      else if (key === "chains" && Array.isArray(nextValue)) next.chains = nextValue;
      else if (key === "priorities" && Array.isArray(nextValue)) next.priorities = nextValue;
      else if (key === "topUpMethods" && Array.isArray(nextValue)) {
        next.topUpMethods = [...new Set(TOP_UP_OPTIONS.filter((option) => nextValue.includes(option.value)).flatMap((option) => option.methods))];
      } else if (key === "mustHaves" && Array.isArray(nextValue)) {
        next.requiredFeatures = nextValue;
      } else if (key === "rewardPreferences" && Array.isArray(nextValue)) {
        const hadNoRewards = previous.rewardPreferences.includes("no_rewards_needed");
        const selectedNoRewards = nextValue.includes("no_rewards_needed");
        next.rewardPreferences = (selectedNoRewards && !hadNoRewards
          ? ["no_rewards_needed"]
          : nextValue.filter((value) => value !== "no_rewards_needed")) as UserProfile["rewardPreferences"];
      }
      return next;
    });
  }

  function moveForward(nextProfile = profile) {
    sessionStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(nextProfile));
    if (current === questions.length - 1) router.push("/results");
    else setCurrent((index) => index + 1);
  }

  function skip() {
    const cleared = clearQuestion(profile, question.key);
    const next = {
      ...cleared,
      skippedQuestions: Array.from(new Set([...profile.skippedQuestions, question.key])),
    };
    setProfile(next);
    moveForward(next);
  }

  function renderQuestion() {
    if (question.kind === "region") {
      return <RegionCountryPicker title={question.title} hint={question.helper} region={profile.region} country={profile.country} onChange={updateRegion} />;
    }
    if (question.kind === "custody") {
      return <SliderQuestionCard value={custodyLevel} onChange={updateCustody} />;
    }
    if (question.kind === "grid") {
      return (
        <OptionGrid
          title={question.title}
          hint={question.helper}
          options={question.options}
          value={valueForQuestion(profile, question.key)}
          multiple={question.multiple}
          maxSelections={question.maxSelections}
          columns={question.columns}
          customTrigger={question.customTrigger}
          customPlaceholder={question.customPlaceholder}
          onChange={updateAnswer}
        />
      );
    }
    return (
      <QuestionCard
        title={question.title}
        hint={question.helper}
        options={question.options}
        value={valueForQuestion(profile, question.key)}
        onChange={updateAnswer}
      />
    );
  }

  return (
    <PageShell>
      <section className="mx-auto min-h-[calc(100vh-76px)] max-w-[720px] px-5 py-10 sm:px-8 sm:py-16">
        <ProgressBar current={current + 1} total={questions.length} />
        <div key={question.key} className="quiz-step-enter mt-6">{renderQuestion()}</div>
        <div className="mt-6 flex items-center justify-between gap-3 px-1">
          <Button variant="ghost" onClick={() => current === 0 ? router.push("/") : setCurrent((index) => index - 1)}>
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={skip}>Skip</Button>
            <Button disabled={!answered()} onClick={() => moveForward()}>
              {current === questions.length - 1 ? "See my matches" : "Continue"}
            </Button>
          </div>
        </div>
        <p className="mt-6 text-center text-xs text-muted">
          Every question is optional — <button type="button" onClick={skip} className="font-semibold text-moss underline-offset-2 hover:underline">skip</button> any you’re unsure about and we’ll mark it for verification.
        </p>
        <p className="mt-2 text-center text-xs text-muted">Answers are stored only for this browser session.</p>
      </section>
    </PageShell>
  );
}
