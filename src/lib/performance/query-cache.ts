/**
 * Performance Kernel — Layer 1: Stale-While-Revalidate Query Cache
 *
 * How premium apps (Instagram, Spotify, Strava) feel instant:
 *   1. Show cached data immediately (even if stale)
 *   2. Fetch fresh data in the background
 *   3. Silently update when fresh data arrives
 *   4. Never block the UI waiting for network
 *
 * This module provides:
 *   - Stale-while-revalidate (SWR) caching
 *   - Request deduplication (in-flight promise reuse)
 *   - Configurable TTL per query key
 *   - Background refresh without loading states
 *   - Memory-bounded cache with LRU eviction
 *
 * @module lib/performance/query-cache
 */

// ═══════════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════════

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  staleAt: number;
  expiresAt: number;
  key: string;
}

interface QueryConfig {
  /** Time in ms before data is considered stale (default: 15_000) */
  staleTime: number;
  /** Time in ms before data is considered expired and must re-fetch (default: 300_000) */
  maxAge: number;
  /** Whether to return stale data while revalidating (default: true) */
  staleWhileRevalidate: boolean;
}

type QueryFetcher<T> = () => Promise<T>;

type Listener<T> = (data: T, isStale: boolean) => void;

// ═══════════════════════════════════════════════════════════════
// Constants
// ═══════════════════════════════════════════════════════════════

const MAX_CACHE_SIZE = 100;
const DEFAULT_STALE_TIME = 15_000;     // 15 seconds
const DEFAULT_MAX_AGE = 300_000;       // 5 minutes

/** Pre-configured TTLs for known query domains */
export const QUERY_PRESETS = {
  /** User profile data — changes rarely */
  profile: { staleTime: 30_000, maxAge: 600_000 },
  /** Nutrition/food data — changes when user logs food */
  nutrition: { staleTime: 10_000, maxAge: 120_000 },
  /** Workout data — changes after workout completion */
  workouts: { staleTime: 15_000, maxAge: 180_000 },
  /** Analytics — computed data, expensive to recalculate */
  analytics: { staleTime: 60_000, maxAge: 600_000 },
  /** Hydration/steps — changes frequently */
  hydration: { staleTime: 5_000, maxAge: 60_000 },
  /** Food log entries — changes when user logs/edits food */
  foodLog: { staleTime: 10_000, maxAge: 120_000 },
  /** Body measurements — changes rarely */
  measurements: { staleTime: 30_000, maxAge: 600_000 },
  /** Targets — changes only when profile updates */
  targets: { staleTime: 30_000, maxAge: 600_000 },
  /** AI insights — expensive, changes infrequently */
  aiInsights: { staleTime: 120_000, maxAge: 900_000 },
  /** Chat conversations — moderate staleness */
  chat: { staleTime: 20_000, maxAge: 300_000 },
  /** Weekly plans — changes on plan generation */
  weeklyPlan: { staleTime: 60_000, maxAge: 600_000 },
} as const;

export type QueryPreset = keyof typeof QUERY_PRESETS;

// ═══════════════════════════════════════════════════════════════
// QueryCache — Singleton
// ═══════════════════════════════════════════════════════════════

class QueryCache {
  private cache = new Map<string, CacheEntry<unknown>>();
  private inFlight = new Map<string, Promise<unknown>>();
  private listeners = new Map<string, Set<Listener<unknown>>>();
  private accessOrder: string[] = [];

  // ─── Read ──────────────────────────────────────────────────

  get<T>(key: string): { data: T; isStale: boolean; isExpired: boolean } | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    const now = Date.now();
    const isStale = now > entry.staleAt;
    const isExpired = now > entry.expiresAt;

    if (isExpired) {
      this.cache.delete(key);
      return null;
    }

    this.updateAccessOrder(key);
    return { data: entry.data as T, isStale, isExpired };
  }

  set<T>(key: string, data: T, config?: Partial<QueryConfig>): void {
    const staleTime = config?.staleTime ?? this.getStaleTimeForKey(key);
    const maxAge = config?.maxAge ?? this.getMaxAgeForKey(key);
    const now = Date.now();

    this.cache.set(key, {
      data,
      timestamp: now,
      staleAt: now + staleTime,
      expiresAt: now + maxAge,
      key,
    });

    this.enforceSizeLimit();
    this.notifyListeners(key, data, false);
  }

  /**
   * Query with stale-while-revalidate pattern.
   *
   * - Fresh cache → return immediately, no fetch
   * - Stale cache + SWR → return stale, fetch in background
   * - No cache → fetch (show loading), but deduplicate in-flight requests
   */
  async query<T>(
    key: string,
    fetcher: QueryFetcher<T>,
    config?: Partial<QueryConfig>
  ): Promise<{ data: T | null; loading: boolean; isStale: boolean }> {
    const cached = this.get<T>(key);
    const swr = config?.staleWhileRevalidate ?? true;

    // Fresh cache — return immediately
    if (cached && !cached.isStale) {
      return { data: cached.data, loading: false, isStale: false };
    }

    // Stale cache + SWR enabled — return stale, revalidate in background
    if (cached && swr) {
      this.revalidate(key, fetcher, config);
      return { data: cached.data, loading: false, isStale: true };
    }

    // No cache — check for in-flight deduplication
    const existing = this.inFlight.get(key);
    if (existing) {
      try {
        const data = await existing as T;
        return { data, loading: true, isStale: false };
      } catch {
        return { data: null, loading: true, isStale: false };
      }
    }

    // Must fetch — create deduplicated promise
    const fetchPromise = this.deduplicatedFetch(key, fetcher, config);
    this.inFlight.set(key, fetchPromise);

    try {
      const data = await fetchPromise;
      return { data, loading: true, isStale: false };
    } catch {
      if (cached) {
        return { data: cached.data, loading: false, isStale: true };
      }
      return { data: null, loading: true, isStale: false };
    }
  }

  // ─── Background Revalidation ───────────────────────────────

  private revalidate<T>(
    key: string,
    fetcher: QueryFetcher<T>,
    config?: Partial<QueryConfig>
  ): void {
    if (this.inFlight.has(key)) return;

    const fetchPromise = this.deduplicatedFetch(key, fetcher, config);
    this.inFlight.set(key, fetchPromise);

    fetchPromise.catch(() => {
      // Silent — background revalidation failure is non-critical
    });
  }

  private async deduplicatedFetch<T>(
    key: string,
    fetcher: QueryFetcher<T>,
    config?: Partial<QueryConfig>
  ): Promise<T> {
    try {
      const data = await fetcher();
      this.set(key, data, config);
      return data;
    } finally {
      this.inFlight.delete(key);
    }
  }

  // ─── Invalidation ──────────────────────────────────────────

  invalidate(key: string): void {
    this.cache.delete(key);
    this.inFlight.delete(key);
    this.accessOrder = this.accessOrder.filter(k => k !== key);
  }

  invalidatePrefix(prefix: string): void {
    const keysToDelete: string[] = [];
    for (const key of this.cache.keys()) {
      if (key.startsWith(prefix)) keysToDelete.push(key);
    }
    keysToDelete.forEach(key => this.invalidate(key));
  }

  invalidateAll(): void {
    this.cache.clear();
    this.inFlight.clear();
    this.accessOrder = [];
  }

  /**
   * Prefetch data into cache without returning it.
   * Used for tab preloading — fetch data BEFORE user navigates.
   */
  async prefetch<T>(
    key: string,
    fetcher: QueryFetcher<T>,
    config?: Partial<QueryConfig>
  ): Promise<void> {
    const cached = this.get<T>(key);
    if (cached && !cached.isStale) return;
    if (this.inFlight.has(key)) return;
    await this.deduplicatedFetch(key, fetcher, config);
  }

  // ─── Listeners ─────────────────────────────────────────────

  subscribe<T>(key: string, listener: Listener<T>): () => void {
    if (!this.listeners.has(key)) {
      this.listeners.set(key, new Set());
    }
    const keyListeners = this.listeners.get(key)!;
    (keyListeners as Set<Listener<unknown>>).add(listener as Listener<unknown>);

    return () => {
      keyListeners.delete(listener as Listener<unknown>);
      if (keyListeners.size === 0) this.listeners.delete(key);
    };
  }

  private notifyListeners<T>(key: string, data: T, isStale: boolean): void {
    const keyListeners = this.listeners.get(key);
    if (!keyListeners) return;

    queueMicrotask(() => {
      for (const listener of keyListeners) {
        try {
          (listener as Listener<T>)(data, isStale);
        } catch {
          // Listener errors must not break the cache
        }
      }
    });
  }

  // ─── LRU Eviction ──────────────────────────────────────────

  private updateAccessOrder(key: string): void {
    this.accessOrder = this.accessOrder.filter(k => k !== key);
    this.accessOrder.push(key);
  }

  private enforceSizeLimit(): void {
    while (this.cache.size > MAX_CACHE_SIZE && this.accessOrder.length > 0) {
      const oldestKey = this.accessOrder.shift();
      if (oldestKey) {
        this.cache.delete(oldestKey);
        this.listeners.delete(oldestKey);
      }
    }
  }

  // ─── TTL Helpers ───────────────────────────────────────────

  private getStaleTimeForKey(key: string): number {
    const prefix = key.split(':')[0];
    const preset = QUERY_PRESETS[prefix as QueryPreset];
    return preset?.staleTime ?? DEFAULT_STALE_TIME;
  }

  private getMaxAgeForKey(key: string): number {
    const prefix = key.split(':')[0];
    const preset = QUERY_PRESETS[prefix as QueryPreset];
    return preset?.maxAge ?? DEFAULT_MAX_AGE;
  }

  getStats(): { size: number; inFlight: number; keys: string[] } {
    return {
      size: this.cache.size,
      inFlight: this.inFlight.size,
      keys: Array.from(this.cache.keys()),
    };
  }
}

export const queryCache = new QueryCache();
