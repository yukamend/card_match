"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { ProgressBar } from "@/components/ProgressBar";
import { QuestionCard, type QuestionOption } from "@/components/QuestionCard";
import { Button } from "@/components/ui";
import { QUIZ_STORAGE_KEY } from "@/lib/quizStorage";
import type { MonthlySpendBand, UserProfile } from "@/lib/types";
import { createEmptyUserProfile, normalizeUserProfile } from "@/lib/userProfile";

type QuestionKey =
  | "country"
  | "usPerson"
  | "useCases"
  | "monthlySpendBand"
  | "assets"
  | "chains"
  | "topUpMethods"
  | "priorities"
  | "rewardPreferences"
  | "tierPreference"
  | "lockupTolerance"
  | "custodyPreference";

type Question = {
  key: QuestionKey;
  title: string;
  helper: string;
  options: QuestionOption[];
  multiple?: boolean;
  maxSelections?: number;
};

const questions: Question[] = [
  {
    key: "country",
    helper: "start here",
    title: "Where do you live for card eligibility?",
    options: ["Germany", "United Kingdom", "United States", "Hong Kong", "Singapore", "UAE", "Other"].map((label) => ({ value: label, label })),
  },
  {
    key: "usPerson",
    helper: "eligibility check",
    title: "Are you a US person?",
    options: [
      { value: "yes", label: "Yes" },
      { value: "no", label: "No" },
      { value: "unknown", label: "Unsure" },
    ],
  },
  {
    key: "useCases",
    helper: "choose all that apply",
    title: "What do you mainly want the card for?",
    multiple: true,
    options: [
      { value: "daily_spending", label: "Daily spending" },
      { value: "travel", label: "Travel" },
      { value: "online_subscriptions", label: "Online subscriptions" },
      { value: "atm_withdrawals", label: "ATM withdrawals" },
      { value: "business_expenses", label: "Business expenses" },
      { value: "stablecoin_spending", label: "Stablecoin spending" },
    ],
  },
  {
    key: "monthlySpendBand",
    helper: "a rough range is enough",
    title: "Rough monthly card spend?",
    options: [
      { value: "under_500", label: "Under $500" },
      { value: "500_1000", label: "$500–$1,000" },
      { value: "1000_3000", label: "$1,000–$3,000" },
      { value: "3000_10000", label: "$3,000–$10,000" },
      { value: "10000_plus", label: "$10,000+" },
    ],
  },
  {
    key: "assets",
    helper: "choose all that apply",
    title: "What do you mostly hold or want to spend from?",
    multiple: true,
    options: ["USDT", "USDC", "BTC", "ETH", "SOL", "EUR stablecoins", "Other"].map((label) => ({ value: label, label })),
  },
  {
    key: "chains",
    helper: "your preferred rails",
    title: "Which networks do you prefer?",
    multiple: true,
    options: ["Ethereum", "Base", "Arbitrum", "Solana", "BNB Chain", "Tron", "Gnosis Chain", "Other"].map((label) => ({ value: label, label })),
  },
  {
    key: "topUpMethods",
    helper: "Choose the funding methods you would actually use.",
    title: "How do you want to top up the card?",
    multiple: true,
    options: [
      { value: "bank_transfer", label: "Bank transfer" },
      { value: "stablecoins", label: "Stablecoins" },
      { value: "crypto_assets", label: "Crypto assets" },
      { value: "fiat_balance", label: "Fiat currency balance" },
      { value: "card_transfer", label: "Card transfer" },
      { value: "other", label: "Other" },
    ],
  },
  {
    key: "priorities",
    helper: "pick your top three",
    title: "What matters most?",
    multiple: true,
    maxSelections: 3,
    options: [
      { value: "lowest_fees", label: "Lowest fees" },
      { value: "highest_cashback", label: "Highest cashback" },
      { value: "mobile_wallet", label: "Apple Pay / Google Pay" },
      { value: "no_lockup", label: "No token lockup" },
      { value: "stablecoin_support", label: "Stablecoin support" },
      { value: "self_custody", label: "Self-custody" },
      { value: "travel_friendly", label: "Travel-friendly" },
      { value: "atm_withdrawals", label: "ATM withdrawals" },
      { value: "physical_card", label: "Physical card" },
      { value: "fast_setup", label: "Fast setup" },
    ],
  },
  {
    key: "rewardPreferences",
    helper: "Pick the categories where cashback would actually be useful.",
    title: "Which rewards matter most?",
    multiple: true,
    maxSelections: 3,
    options: [
      { value: "general_cashback", label: "General cashback" },
      { value: "ai_software", label: "AI/software spend" },
      { value: "airlines_travel", label: "Airlines/travel" },
      { value: "dining", label: "Dining" },
      { value: "groceries", label: "Groceries" },
      { value: "subscriptions", label: "Subscriptions" },
      { value: "online_shopping", label: "Online shopping" },
      { value: "atm", label: "ATM-related benefits" },
      { value: "no_rewards_needed", label: "I do not care about rewards" },
    ],
  },
  {
    key: "tierPreference",
    helper: "Choose the level of commitment that feels reasonable.",
    title: "What type of card tier are you open to?",
    options: [
      { value: "free_only", label: "Free/basic tier only" },
      { value: "paid_ok", label: "Paid tier is fine" },
      { value: "lockup_ok", label: "Token lockup is fine" },
      { value: "subscription_ok", label: "Subscription is fine" },
      { value: "highest_available", label: "Show me the best available tier" },
      { value: "no_preference", label: "No preference" },
    ],
  },
  {
    key: "lockupTolerance",
    helper: "almost done",
    title: "Would you buy or lock a token for better rewards?",
    options: [
      { value: "yes", label: "Yes" },
      { value: "maybe", label: "Maybe" },
      { value: "no", label: "No" },
    ],
  },
  {
    key: "custodyPreference",
    helper: "one last detail",
    title: "Are you comfortable keeping funds with the card provider?",
    options: [
      { value: "provider_custody_ok", label: "Yes" },
      { value: "prefer_self_custody", label: "Prefer self-custody" },
      { value: "depends", label: "Depends" },
    ],
  },
];

const countryRegions: Record<string, string> = {
  Germany: "EU",
  "United Kingdom": "UK",
  "United States": "US",
  "Hong Kong": "APAC",
  Singapore: "APAC",
  UAE: "Other",
  Other: "Other",
};

function valueForQuestion(profile: UserProfile, key: QuestionKey): string | string[] | undefined {
  if (key === "usPerson") {
    if (profile.usPerson === true) return "yes";
    if (profile.usPerson === false) return "no";
    return profile.usPerson === "unknown" ? "unknown" : undefined;
  }
  if (key === "tierPreference") {
    if (profile.preferredTier === "highest_available") return "highest_available";
    return profile.tierTolerance;
  }
  return profile[key];
}

function hasSelection(value: string | string[] | undefined): boolean {
  return Array.isArray(value) ? value.length > 0 : Boolean(value);
}

function clearQuestion(profile: UserProfile, key: QuestionKey): UserProfile {
  const next = { ...profile };
  if (key === "useCases" || key === "assets" || key === "chains" || key === "topUpMethods" || key === "priorities" || key === "rewardPreferences") next[key] = [];
  else if (key === "tierPreference") {
    delete next.preferredTier;
    delete next.tierTolerance;
  }
  else delete next[key];
  if (key === "country") delete next.region;
  return next;
}

export default function QuizPage() {
  const router = useRouter();
  const [current, setCurrent] = useState(0);
  const [profile, setProfile] = useState<UserProfile>(() => createEmptyUserProfile());
  const [hydrated, setHydrated] = useState(false);
  const question = questions[current];
  const value = valueForQuestion(profile, question.key);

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

  function updateAnswer(nextValue: string | string[]) {
    setProfile((previous) => {
      const next: UserProfile = {
        ...previous,
        skippedQuestions: previous.skippedQuestions.filter((key) => key !== question.key),
      };

      if (question.key === "country" && typeof nextValue === "string") {
        next.country = nextValue;
        next.region = countryRegions[nextValue];
      } else if (question.key === "usPerson" && typeof nextValue === "string") {
        next.usPerson = nextValue === "yes" ? true : nextValue === "no" ? false : "unknown";
      } else if (question.key === "monthlySpendBand" && typeof nextValue === "string") {
        next.monthlySpendBand = nextValue as MonthlySpendBand;
      } else if (question.key === "lockupTolerance" && typeof nextValue === "string") {
        next.lockupTolerance = nextValue as UserProfile["lockupTolerance"];
      } else if (question.key === "custodyPreference" && typeof nextValue === "string") {
        next.custodyPreference = nextValue as UserProfile["custodyPreference"];
      } else if (question.key === "tierPreference" && typeof nextValue === "string") {
        const tierMap: Record<string, [UserProfile["preferredTier"], UserProfile["tierTolerance"]]> = {
          free_only: ["entry", "free_only"],
          paid_ok: ["mid", "paid_ok"],
          lockup_ok: ["premium", "lockup_ok"],
          subscription_ok: ["premium", "subscription_ok"],
          highest_available: ["highest_available", "no_preference"],
          no_preference: ["no_preference", "no_preference"],
        };
        [next.preferredTier, next.tierTolerance] = tierMap[nextValue];
      } else if (question.key === "useCases" && Array.isArray(nextValue)) next.useCases = nextValue;
      else if (question.key === "assets" && Array.isArray(nextValue)) next.assets = nextValue;
      else if (question.key === "chains" && Array.isArray(nextValue)) next.chains = nextValue;
      else if (question.key === "topUpMethods" && Array.isArray(nextValue)) next.topUpMethods = nextValue as UserProfile["topUpMethods"];
      else if (question.key === "priorities" && Array.isArray(nextValue)) next.priorities = nextValue;
      else if (question.key === "rewardPreferences" && Array.isArray(nextValue)) {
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

  return (
    <PageShell>
      <section className="mx-auto min-h-[calc(100vh-76px)] max-w-[720px] px-5 py-10 sm:px-8 sm:py-16">
        <ProgressBar current={current + 1} total={questions.length} />
        <div key={question.key} className="quiz-step-enter mt-6">
          <QuestionCard
            title={question.title}
            hint={question.helper}
            options={question.options}
            value={value}
            multiple={question.multiple}
            maxSelections={question.maxSelections}
            onChange={updateAnswer}
          />
        </div>
        <div className="mt-6 flex items-center justify-between gap-3 px-1">
          <Button
            variant="ghost"
            onClick={() => current === 0 ? router.push("/") : setCurrent((index) => index - 1)}
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={skip}>Skip</Button>
            <Button disabled={!hasSelection(value)} onClick={() => moveForward()}>
              {current === questions.length - 1 ? "See my matches" : "Continue"}
            </Button>
          </div>
        </div>
        <p className="mt-8 text-center text-xs text-muted">Answers are stored only for this browser session.</p>
      </section>
    </PageShell>
  );
}
