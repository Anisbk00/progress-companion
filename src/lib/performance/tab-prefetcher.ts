/**
 * Performance Kernel — Layer 2: Tab Prefetcher
 *
 * How Instagram/Spotify make navigation feel instant:
 *   1. When user hovers/touches a tab, prefetch that tab's data
 *   2. On tab switch, data is already in cache → instant render
 *   3. Prioritized loading: critical data first, decorative data later
 *
 * This module intercepts tab transitions and prefetches data
 * using the query cache before the target component even mounts.
 *
 * @module lib/performance/tab-prefetcher
 */

import { queryCache } from './query-cache';
import { apiFetch } from '@/lib/mobile-api';

// ═══════════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════════

type TabId = 'home' | 'workouts' | 'foods' | 'analytics' | 'profile' | 'coach' | 'settings';

interface PrefetchConfig {
  /** Keys to prefetch when this tab is about to be shown */
  criticalKeys: string[];
  /** Keys to prefetch after a short delay (non-blocking) */
  backgroundKeys: string[];
  /** Delay in ms before starting background prefetch */
  backgroundDelay: number;
}

// ═══════════════════════════════════════════════════════════════
// Tab Prefetch Configuration
// ═══════════════════════════════════════════════════════════════

const TAB_PREFETCH_MAP: Record<TabId, PrefetchConfig> = {
  home: {
    criticalKeys: ['nutrition:today', 'hydration:today', 'steps:today', 'workouts:today'],
    backgroundKeys: ['profile:me', 'targets:current', 'aiInsights:home'],
    backgroundDelay: 200,
  },
  workouts: {
    criticalKeys: ['workouts:today', 'workouts:recent'],
    backgroundKeys: ['workouts:weekly-summary'],
    backgroundDelay: 300,
  },
  foods: {
    criticalKeys: ['foodLog:today', 'nutrition:today'],
    backgroundKeys: ['foodLog:recent'],
    backgroundDelay: 200,
  },
  analytics: {
    criticalKeys: ['analytics:overview', 'measurements:recent'],
    backgroundKeys: ['analytics:body-composition', 'analytics:nutrition-trends'],
    backgroundDelay: 500,
  },
  profile: {
    criticalKeys: ['profile:me', 'measurements:recent'],
    backgroundKeys: ['profile:stats', 'profile:photos', 'profile:milestones'],
    backgroundDelay: 300,
  },
  coach: {
    criticalKeys: ['chat:recent'],
    backgroundKeys: ['weeklyPlan:current'],
    backgroundDelay: 400,
  },
  settings: {
    criticalKeys: ['profile:me'],
    backgroundKeys: [],
    backgroundDelay: 0,
  },
};

// ═══════════════════════════════════════════════════════════════
// Fetcher Registry — Maps cache keys to actual fetch functions
// ═══════════════════════════════════════════════════════════════

type FetcherFactory = () => Promise<unknown>;

const fetcherRegistry = new Map<string, FetcherFactory>();

/**
 * Register a fetcher for a cache key.
 * Called during app initialization to wire up the prefetch system.
 */
export function registerFetcher(key: string, fetcher: FetcherFactory): void {
  fetcherRegistry.set(key, fetcher);
}

/**
 * Batch register multiple fetchers at once.
 */
export function registerFetchers(fetchers: Record<string, FetcherFactory>): void {
  for (const [key, fetcher] of Object.entries(fetchers)) {
    fetcherRegistry.set(key, fetcher);
  }
}

// ═══════════════════════════════════════════════════════════════
// Prefetch Engine
// ═══════════════════════════════════════════════════════════════

let prefetchInProgress = false;

/**
 * Prefetch data for a tab — called when user is ABOUT to navigate.
 * This is the key to instant tab switches.
 *
 * @param tabId The tab the user is navigating to
 * @param userId The current user ID (for auth-gated fetches)
 */
export async function prefetchTab(tabId: TabId, userId?: string): Promise<void> {
  if (!userId || prefetchInProgress) return;

  const config = TAB_PREFETCH_MAP[tabId];
  if (!config) return;

  prefetchInProgress = true;

  try {
    // Phase 1: Critical keys — prefetch immediately in parallel
    const criticalPromises = config.criticalKeys
      .map(key => {
        const fetcher = fetcherRegistry.get(key);
        if (!fetcher) return null;
        return queryCache.prefetch(key, fetcher);
      })
      .filter(Boolean);

    await Promise.allSettled(criticalPromises);

    // Phase 2: Background keys — prefetch after a delay (non-blocking)
    if (config.backgroundKeys.length > 0) {
      setTimeout(() => {
        const bgPromises = config.backgroundKeys
          .map(key => {
            const fetcher = fetcherRegistry.get(key);
            if (!fetcher) return null;
            return queryCache.prefetch(key, fetcher);
          })
          .filter(Boolean);

        Promise.allSettled(bgPromises).finally(() => {
          prefetchInProgress = false;
        });
      }, config.backgroundDelay);
    } else {
      prefetchInProgress = false;
    }
  } catch {
    prefetchInProgress = false;
  }
}

/**
 * Check if data for a tab is already cached.
 * Useful for determining whether to show skeleton or cached content.
 */
export function isTabDataReady(tabId: TabId): { critical: boolean; background: boolean } {
  const config = TAB_PREFETCH_MAP[tabId];
  if (!config) return { critical: false, background: false };

  const criticalReady = config.criticalKeys.every(key => {
    const cached = queryCache.get(key);
    return cached !== null;
  });

  const backgroundReady = config.backgroundKeys.every(key => {
    const cached = queryCache.get(key);
    return cached !== null;
  });

  return { critical: criticalReady, background: backgroundReady };
}

// ═══════════════════════════════════════════════════════════════
// Default Fetcher Registration
// ═══════════════════════════════════════════════════════════════

/**
 * Register all default API fetchers for the app.
 * Called once during app initialization.
 */
export function registerDefaultFetchers(): void {
  registerFetchers({
    'profile:me': () => apiFetch('/api/profile').then(r => r.json()),
    'nutrition:today': () => apiFetch('/api/nutrition?period=today').then(r => r.json()).catch(() => null),
    'foodLog:today': () => apiFetch('/api/food-logs?period=today').then(r => r.json()).catch(() => []),
    'workouts:today': () => apiFetch('/api/workouts?period=today').then(r => r.json()).catch(() => []),
    'workouts:recent': () => apiFetch('/api/workouts?limit=10').then(r => r.json()).catch(() => []),
    'hydration:today': () => apiFetch('/api/nutrition?period=today').then((r: Response) => r.json()).then((d: any) => d?.hydration ?? null).catch(() => null),
    'steps:today': () => apiFetch('/api/targets').then((r: Response) => r.json()).then((d: any) => d?.goals?.[0] ?? null).catch(() => null),
    'measurements:recent': () => apiFetch('/api/body-metrics?limit=30').then(r => r.json()).catch(() => []),
    'targets:current': () => apiFetch('/api/targets').then(r => r.json()).catch(() => null),
    'analytics:overview': () => apiFetch('/api/analytics?period=30d').then(r => r.json()).catch(() => null),
    'chat:recent': () => apiFetch('/api/iron-coach/history?limit=5').then(r => r.json()).catch(() => []),
    'weeklyPlan:current': () => apiFetch('/api/iron-coach/weekly-planner').then(r => r.json()).catch(() => null),
    'aiInsights:home': () => apiFetch('/api/ai/home-insights').then(r => r.json()).catch(() => null),
  });
}
