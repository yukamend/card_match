import type { UserProfile } from "@/lib/types";
import { custodyLevelFromPreference } from "@/lib/profileMappings";

export function createEmptyUserProfile(): UserProfile {
  return {
    useCases: [],
    assets: [],
    chains: [],
    topUpMethods: [],
    priorities: [],
    rewardPreferences: [],
    benefitPreferences: [],
    requiredFeatures: [],
    skippedQuestions: [],
  };
}

export function normalizeUserProfile(value: unknown): UserProfile {
  const empty = createEmptyUserProfile();
  if (typeof value !== "object" || value === null || Array.isArray(value)) return empty;

  const candidate = value as Partial<UserProfile>;
  const legacyCustodyLevel = custodyLevelFromPreference(candidate.custodyPreference);
  return {
    ...candidate,
    useCases: Array.isArray(candidate.useCases) ? candidate.useCases : [],
    assets: Array.isArray(candidate.assets) ? candidate.assets : [],
    chains: Array.isArray(candidate.chains) ? candidate.chains : [],
    topUpMethods: Array.isArray(candidate.topUpMethods) ? candidate.topUpMethods : [],
    priorities: Array.isArray(candidate.priorities) ? candidate.priorities : [],
    rewardPreferences: Array.isArray(candidate.rewardPreferences) ? candidate.rewardPreferences : [],
    benefitPreferences: Array.isArray(candidate.benefitPreferences) ? candidate.benefitPreferences : [],
    benefitPreferenceAnswer: candidate.benefitPreferenceAnswer === "ai_tools" || candidate.benefitPreferenceAnswer === "none"
      ? candidate.benefitPreferenceAnswer
      : undefined,
    requiredFeatures: Array.isArray(candidate.requiredFeatures) ? candidate.requiredFeatures : [],
    skippedQuestions: Array.isArray(candidate.skippedQuestions) ? candidate.skippedQuestions : [],
    custodyPreferenceLevel: typeof candidate.custodyPreferenceLevel === "number"
      ? Math.max(0, Math.min(4, Math.round(candidate.custodyPreferenceLevel)))
      : legacyCustodyLevel,
  };
}

export function hasUserProfileAnswers(profile: UserProfile): boolean {
  return Boolean(
    profile.country
    || profile.usPerson !== undefined
    || profile.monthlySpendBand
    || profile.lockupTolerance
    || profile.custodyPreference
    || profile.custodyPreferenceLevel !== undefined
    || profile.useCases.length
    || profile.assets.length
    || profile.chains.length
    || profile.topUpMethods.length
    || profile.priorities.length
    || profile.rewardPreferences.length
    || profile.benefitPreferences.length
    || profile.benefitPreferenceAnswer !== undefined,
  );
}
