/**
 * Module-level registry for cross-context coordination.
 *
 * Sub-contexts register their fetch functions and utilities here on mount.
 * The composite AppContext reads from this registry for cross-cutting
 * effects (realtime, profile events, network status, refreshAll, etc.).
 *
 * Using a module-level mutable object avoids prop-drilling and prevents
 * the composite from re-rendering on every sub-context state change.
 * Since the app has exactly one instance of each provider, this is safe.
 */

// ═══════════════════════════════════════════════════════════════
// Fetch function registry
// ═══════════════════════════════════════════════════════════════

export const contextRegistry = {
  // UserContext fetch functions
  fetchUser: null as ((showLoading?: boolean) => Promise<void>) | null,
  fetchWeeklyPlanner: null as (() => Promise<void>) | null,
  fetchNotifications: null as (() => Promise<void>) | null,
  fetchUserFoods: null as (() => Promise<void>) | null,
  fetchProgressPhotos: null as (() => Promise<void>) | null,
  fetchSupplementCatalog: null as (() => Promise<void>) | null,
  fetchXP: null as (() => Promise<void>) | null,
  fetchSupplementLogs: null as ((showLoading?: boolean) => Promise<void>) | null,
  fetchHomeInsights: null as (() => Promise<void>) | null,

  // NutritionContext fetch functions
  fetchTargets: null as (() => Promise<void>) | null,
  fetchNutrition: null as ((showLoading?: boolean) => Promise<void>) | null,
  fetchFoodLog: null as ((showLoading?: boolean) => Promise<void>) | null,

  // FitnessContext fetch functions
  fetchWorkouts: null as ((showLoading?: boolean) => Promise<void>) | null,
  fetchMeasurements: null as ((showLoading?: boolean) => Promise<void>) | null,
  fetchAnalytics: null as (() => Promise<void>) | null,

  // WellnessContext fetch functions
  fetchHydration: null as ((showLoading?: boolean) => Promise<void>) | null,
  fetchSteps: null as ((showLoading?: boolean) => Promise<void>) | null,

  // CommunityContext fetch functions
  fetchCommunities: null as (() => Promise<void>) | null,

  // SubscriptionContext fetch functions
  fetchSubscription: null as ((showLoading?: boolean) => Promise<void>) | null,

  // Composite
  refreshAll: null as (() => Promise<void>) | null,

  // Shared dedup utilities
  shouldSkipDuplicateFetch: null as ((source: string) => boolean) | null,
  markActionTaken: null as ((source: string) => void) | null,
  incrementDataVersion: null as (() => void) | null,

  // Force stop all loading states (for timeout safety net)
  forceStopAllLoading: null as (() => void) | null,

  // Cross-context data accessors (registered by sub-contexts)
  getCurrentTargets: null as (() => import('@/lib/personalized-targets').PersonalizedTargets | null) | null,
};

// ═══════════════════════════════════════════════════════════════
// Shared dedup map (module-level singleton)
// ═══════════════════════════════════════════════════════════════

const lastActionMap = new Map<string, number>();
export const DEDUP_WINDOW_MS = 3000; // 3 seconds

export function shouldSkipDuplicateFetch(source: string): boolean {
  const lastTime = lastActionMap.get(source) || 0;
  if (Date.now() - lastTime < DEDUP_WINDOW_MS) {
    return true;
  }
  return false;
}

export function markActionTaken(source: string): void {
  lastActionMap.set(source, Date.now());
}

// ═══════════════════════════════════════════════════════════════
// Analytics debounce (shared across realtime + profile events)
// ═══════════════════════════════════════════════════════════════

let lastAnalyticsFetchTime = 0;
export const ANALYTICS_DEBOUNCE_MS = 10000;

export function shouldFetchAnalytics(): boolean {
  const now = Date.now();
  if (now - lastAnalyticsFetchTime >= ANALYTICS_DEBOUNCE_MS) {
    lastAnalyticsFetchTime = now;
    return true;
  }
  return false;
}

// ═══════════════════════════════════════════════════════════════
// Data version ref (module-level singleton)
// ═══════════════════════════════════════════════════════════════

let dataVersion = 0;

export function incrementDataVersion(): void {
  dataVersion += 1;
}

export function getDataVersion(): number {
  return dataVersion;
}
