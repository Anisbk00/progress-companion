/**
 * Plan Configurations
 *
 * Defines the three plan tiers (free, pro, elite) with their feature limits,
 * pricing, and capabilities. This is the single source of truth for plan
 * definitions used by the feature gate and subscription service.
 *
 * @module lib/subscription/plans
 */

import type { PlanConfig, PlanTier } from './types';

// ============================================================================
// Plan Tier Hierarchy
// ============================================================================

/**
 * Ordered from lowest to highest tier.
 * Used to compare plan levels programmatically.
 */
export const PLAN_HIERARCHY: PlanTier[] = ['free', 'pro', 'elite'];

/**
 * Returns true if `candidate` is at least as high as `required`.
 * Example: isPlanAtLeast('pro', 'free') → true
 *          isPlanAtLeast('pro', 'elite') → false
 */
export function isPlanAtLeast(candidate: PlanTier, required: PlanTier): boolean {
  const candidateRank = PLAN_HIERARCHY.indexOf(candidate);
  const requiredRank = PLAN_HIERARCHY.indexOf(required);
  return candidateRank >= requiredRank;
}

// ============================================================================
// Plan Configurations
// ============================================================================

export const PLANS: Record<PlanTier, PlanConfig> = {
  free: {
    tier: 'free',
    name: 'Free',
    price: null,
    currency: 'TND',
    interval: null,
    features: [
      'basic_food_logging',
      'basic_workout_logging',
      'basic_analytics',
      'community_read',
      'ai_messages_limited',
    ],
    limits: {
      ai_messages_per_day: 5,
      advanced_analytics: 0,
      community_remarks: 0,
      full_ranking: 0,
      nutrition_intelligence: 0,
      premium_insights: 0,
      workout_programs: 0,
      custom_reports: 0,
      priority_support: 0,
    },
  },

  pro: {
    tier: 'pro',
    name: 'Pro',
    price: 19.9,
    currency: 'TND',
    interval: 'month',
    features: [
      'basic_food_logging',
      'basic_workout_logging',
      'advanced_analytics',
      'community_read',
      'community_remarks',
      'full_ranking',
      'nutrition_intelligence',
      'premium_insights',
      'ai_messages_unlimited',
      'workout_programs',
      'high_ai_priority',
    ],
    limits: {
      ai_messages_per_day: null, // unlimited
      advanced_analytics: 1,
      community_remarks: 1,
      full_ranking: 1,
      nutrition_intelligence: 1,
      premium_insights: 1,
      workout_programs: 1,
      custom_reports: 0,
      priority_support: 0,
    },
  },

  elite: {
    tier: 'elite',
    name: 'Elite',
    price: 49.9,
    currency: 'TND',
    interval: 'month',
    features: [
      'basic_food_logging',
      'basic_workout_logging',
      'advanced_analytics',
      'community_read',
      'community_remarks',
      'full_ranking',
      'nutrition_intelligence',
      'premium_insights',
      'ai_messages_unlimited',
      'workout_programs',
      'priority_ai_priority',
      'custom_reports',
      'priority_support',
    ],
    limits: {
      ai_messages_per_day: null, // unlimited
      advanced_analytics: 1,
      community_remarks: 1,
      full_ranking: 1,
      nutrition_intelligence: 1,
      premium_insights: 1,
      workout_programs: 1,
      custom_reports: 1,
      priority_support: 1,
    },
  },
};

/**
 * Get a plan config by tier. Returns the free plan if tier is unrecognized.
 */
export function getPlanConfig(tier: PlanTier): PlanConfig {
  return PLANS[tier] ?? PLANS.free;
}

/**
 * Check if a feature is available in a given plan.
 */
export function hasFeature(tier: PlanTier, featureKey: string): boolean {
  const plan = getPlanConfig(tier);
  return plan.features.includes(featureKey);
}

/**
 * Check if a boolean limit is enabled for a given plan.
 * Boolean limits use 1 = enabled, 0 = disabled.
 */
export function isLimitEnabled(tier: PlanTier, limitKey: string): boolean {
  const plan = getPlanConfig(tier);
  const value = plan.limits[limitKey];
  return value !== undefined && value !== null && value > 0;
}

/**
 * Get the numeric limit for a given plan.
 * Returns null if unlimited, or the number if limited.
 */
export function getPlanLimit(tier: PlanTier, limitKey: string): number | null {
  const plan = getPlanConfig(tier);
  return plan.limits[limitKey] ?? 0;
}
