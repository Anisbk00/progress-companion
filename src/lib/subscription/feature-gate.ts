/**
 * Feature Gate — Centralized Access Control
 *
 * This is the most critical file in the subscription system.
 * Every feature check in the app should go through these functions.
 *
 * Usage (server-side):
 *   import { canAccessFeature, getEffectivePlan, checkRateLimit } from '@/lib/subscription'
 *
 *   const sub = await getSubscription(userId);
 *   if (!canAccessFeature(sub, 'advanced_analytics')) {
 *     throw new Error('Upgrade required');
 *   }
 *
 * @module lib/subscription/feature-gate
 */

import type {
  PlanTier,
  Subscription,
  RateLimitResult,
  FeatureFlag,
} from './types';
import { getPlanLimit, isPlanAtLeast, PLAN_HIERARCHY } from './plans';

// ============================================================================
// Feature Flags Registry
// ============================================================================

/**
 * Maps feature keys to the minimum plan tier required.
 * To gate a feature, add it here with the required plan.
 */
export const FEATURE_FLAGS: Record<string, FeatureFlag> = {
  // ── AI Features ────────────────────────────────────────────────
  ai_messages_limited: {
    feature_key: 'ai_messages_limited',
    required_plan: 'free',
    description: 'Basic AI chat with daily message limit',
  },
  ai_messages_unlimited: {
    feature_key: 'ai_messages_unlimited',
    required_plan: 'pro',
    description: 'Unlimited AI chat messages',
  },
  high_ai_priority: {
    feature_key: 'high_ai_priority',
    required_plan: 'pro',
    description: 'High priority AI response queue',
  },
  priority_ai_priority: {
    feature_key: 'priority_ai_priority',
    required_plan: 'elite',
    description: 'Top priority AI response queue',
  },

  // ── Analytics ──────────────────────────────────────────────────
  basic_analytics: {
    feature_key: 'basic_analytics',
    required_plan: 'free',
    description: 'Basic charts and progress tracking',
  },
  advanced_analytics: {
    feature_key: 'advanced_analytics',
    required_plan: 'pro',
    description: 'Advanced analytics with trends and comparisons',
  },
  premium_insights: {
    feature_key: 'premium_insights',
    required_plan: 'pro',
    description: 'AI-generated insights and recommendations',
  },
  custom_reports: {
    feature_key: 'custom_reports',
    required_plan: 'elite',
    description: 'Custom exportable reports and data exports',
  },

  // ── Community ──────────────────────────────────────────────────
  community_read: {
    feature_key: 'community_read',
    required_plan: 'free',
    description: 'Read community posts and messages',
  },
  community_remarks: {
    feature_key: 'community_remarks',
    required_plan: 'pro',
    description: 'Leave remarks and tips on member profiles',
  },
  full_ranking: {
    feature_key: 'full_ranking',
    required_plan: 'pro',
    description: 'Full community ranking with detailed scores',
  },

  // ── Nutrition ──────────────────────────────────────────────────
  nutrition_intelligence: {
    feature_key: 'nutrition_intelligence',
    required_plan: 'pro',
    description: 'AI-powered nutrition analysis and suggestions',
  },

  // ── Workouts ───────────────────────────────────────────────────
  workout_programs: {
    feature_key: 'workout_programs',
    required_plan: 'pro',
    description: 'AI-generated workout programs and plans',
  },

  // ── Support ────────────────────────────────────────────────────
  priority_support: {
    feature_key: 'priority_support',
    required_plan: 'elite',
    description: 'Priority customer support channel',
  },

  // ── Logging ────────────────────────────────────────────────────
  basic_food_logging: {
    feature_key: 'basic_food_logging',
    required_plan: 'free',
    description: 'Basic food and calorie logging',
  },
  basic_workout_logging: {
    feature_key: 'basic_workout_logging',
    required_plan: 'free',
    description: 'Basic workout logging and tracking',
  },
};

// ============================================================================
// Plan Tier Resolution
// ============================================================================

/**
 * Determine the effective plan for a subscription, accounting for
 * status edge cases.
 *
 * Rules:
 * - null subscription → 'free'
 * - 'active' / 'trialing' → stored plan
 * - 'canceled' + still in billing period → stored plan (grace period)
 * - 'canceled' + past billing period → 'free'
 * - 'expired' → 'free'
 * - 'past_due' → 'free' (downgrade until payment succeeds)
 */
export function getEffectivePlan(subscription: Subscription | null): PlanTier {
  if (!subscription) {
    return 'free';
  }

  const now = new Date();

  // Active and trialing are straightforward
  if (subscription.status === 'active' || subscription.status === 'trialing') {
    return subscription.plan_id ?? 'free';
  }

  // Canceled but still within the billing period — grant access
  if (subscription.status === 'canceled') {
    if (subscription.current_period_end) {
      const periodEnd = new Date(subscription.current_period_end);
      if (periodEnd > now) {
        return subscription.plan_id ?? 'free';
      }
    }
    // Period expired — downgrade
    return 'free';
  }

  // Expired or past_due → downgrade to free
  return 'free';
}

/**
 * Get the rank index of a plan tier in the hierarchy.
 * Returns -1 for unrecognized tiers.
 */
function getPlanRank(tier: PlanTier): number {
  return PLAN_HIERARCHY.indexOf(tier);
}

// ============================================================================
// Feature Access
// ============================================================================

/**
 * Check if a subscription can access a given feature.
 *
 * This is the primary function to use for gating features.
 * It handles all edge cases including canceled subscriptions in grace period.
 *
 * @param subscription - User's subscription record (null = free tier)
 * @param featureKey - The feature to check access for
 * @returns true if the user can access the feature
 */
export function canAccessFeature(
  subscription: Subscription | null,
  featureKey: string
): boolean {
  const flag = FEATURE_FLAGS[featureKey];

  // Unknown features default to free (permissive — avoids blocking on typos)
  if (!flag) {
    return true;
  }

  const effectivePlan = getEffectivePlan(subscription);
  return isPlanAtLeast(effectivePlan, flag.required_plan);
}

/**
 * Get all features that a subscription currently has access to.
 * Returns an array of feature keys.
 */
export function getAccessibleFeatures(
  subscription: Subscription | null
): string[] {
  const effectivePlan = getEffectivePlan(subscription);
  const planRank = getPlanRank(effectivePlan);

  return Object.values(FEATURE_FLAGS)
    .filter((flag) => {
      const requiredRank = getPlanRank(flag.required_plan);
      return planRank >= requiredRank;
    })
    .map((flag) => flag.feature_key);
}

/**
 * Get all features that require a higher plan than the user currently has.
 * Useful for upsell prompts.
 */
export function getUpgradeFeatures(
  subscription: Subscription | null
): FeatureFlag[] {
  const effectivePlan = getEffectivePlan(subscription);
  const planRank = getPlanRank(effectivePlan);

  return Object.values(FEATURE_FLAGS).filter((flag) => {
    const requiredRank = getPlanRank(flag.required_plan);
    return planRank < requiredRank;
  });
}

// ============================================================================
// Limits & Rate Limiting
// ============================================================================

/**
 * Get the effective limit for a given limit key.
 *
 * Uses the effective plan to resolve the limit value.
 * Returns null if the limit is unlimited for this plan.
 * Returns 0 if the feature is not available at all.
 *
 * @param subscription - User's subscription record (null = free tier)
 * @param limitKey - The limit to check (e.g., 'ai_messages_per_day')
 * @returns The numeric limit or null (unlimited)
 */
export function getLimit(
  subscription: Subscription | null,
  limitKey: string
): number {
  const effectivePlan = getEffectivePlan(subscription);
  const limit = getPlanLimit(effectivePlan, limitKey);
  return limit ?? 0;
}

/**
 * Check if a user is within their rate limit for a given resource.
 *
 * @param subscription - User's subscription record (null = free tier)
 * @param limitKey - The limit to check (e.g., 'ai_messages_per_day')
 * @param currentUsage - How many times the user has already used this resource
 * @returns RateLimitResult with allowed status, remaining count, and reset time
 */
export function checkRateLimit(
  subscription: Subscription | null,
  limitKey: string,
  currentUsage: number
): RateLimitResult {
  const effectivePlan = getEffectivePlan(subscription);
  const limit = getPlanLimit(effectivePlan, limitKey);

  // null means unlimited
  if (limit === null) {
    return {
      allowed: true,
      remaining: null,
      resetAt: getResetTime(subscription),
    };
  }

  // 0 means feature not available at all
  if (limit === 0) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: null,
    };
  }

  const remaining = Math.max(0, limit - currentUsage);

  return {
    allowed: currentUsage < limit,
    remaining,
    resetAt: getResetTime(subscription),
  };
}

/**
 * Determine when the rate limit resets.
 *
 * For active subscriptions, this is the end of the current billing period.
 * For free users, this is the start of the next day (midnight UTC).
 * For expired/canceled users, returns null.
 */
function getResetTime(subscription: Subscription | null): Date | null {
  if (!subscription) {
    // Free tier: reset at midnight UTC
    const tomorrow = new Date();
    tomorrow.setUTCHours(24, 0, 0, 0);
    return tomorrow;
  }

  const effectivePlan = getEffectivePlan(subscription);

  // If they're on the free tier despite having a subscription record
  if (effectivePlan === 'free') {
    const tomorrow = new Date();
    tomorrow.setUTCHours(24, 0, 0, 0);
    return tomorrow;
  }

  // Paid plan: reset at billing period end
  if (subscription.current_period_end) {
    return new Date(subscription.current_period_end);
  }

  // Fallback: next day
  const tomorrow = new Date();
  tomorrow.setUTCHours(24, 0, 0, 0);
  return tomorrow;
}
