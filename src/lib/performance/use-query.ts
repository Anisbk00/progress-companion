/**
 * Performance Kernel — Layer 3: useQuery Hook
 *
 * React hook that integrates the query cache into components.
 * Provides stale-while-revalidate semantics at the component level.
 *
 * Usage:
 *   const { data, loading, isStale } = useQuery('profile:me', () => fetchProfile());
 *
 * On first call: loading=true, data=null (if no cache)
 * On subsequent calls: loading=false, data=cached (even if stale)
 * Background revalidation happens automatically
 *
 * @module lib/performance/use-query
 */

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { queryCache, type QueryPreset } from './query-cache';

// ═══════════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════════

interface UseQueryOptions {
  /** Query preset for TTL configuration */
  preset?: QueryPreset;
  /** Custom stale time in ms (overrides preset) */
  staleTime?: number;
  /** Custom max age in ms (overrides preset) */
  maxAge?: number;
  /** Whether to enable stale-while-revalidate (default: true) */
  staleWhileRevalidate?: boolean;
  /** Whether to skip this query (e.g. no user ID yet) */
  enabled?: boolean;
}

interface UseQueryResult<T> {
  /** The data (from cache or fresh) */
  data: T | null;
  /** True only when there's NO cached data and we're fetching for the first time */
  loading: boolean;
  /** True when data is from cache but may be stale (background refresh in progress) */
  isStale: boolean;
  /** Error if the fetch failed and no cached data is available */
  error: Error | null;
  /** Manually refetch (bypasses cache freshness check) */
  refetch: () => Promise<void>;
}

// ═══════════════════════════════════════════════════════════════
// Hook
// ═══════════════════════════════════════════════════════════════

export function useQuery<T>(
  key: string,
  fetcher: () => Promise<T>,
  options: UseQueryOptions = {}
): UseQueryResult<T> {
  const { preset, staleTime, maxAge, staleWhileRevalidate = true, enabled = true } = options;

  const [data, setData] = useState<T | null>(() => {
    if (!enabled) return null;
    const cached = queryCache.get<T>(key);
    return cached?.data ?? null;
  });

  const [loading, setLoading] = useState(() => {
    if (!enabled) return false;
    const cached = queryCache.get<T>(key);
    return cached === null; // Only loading if NO cache
  });

  const [isStale, setIsStale] = useState(() => {
    if (!enabled) return false;
    const cached = queryCache.get<T>(key);
    return cached?.isStale ?? false;
  });

  const [error, setError] = useState<Error | null>(null);
  const fetcherRef = useRef(fetcher);
  useEffect(() => { fetcherRef.current = fetcher; });

  const config = {
    ...(preset ? { staleTime: queryCache['getStaleTimeForKey'] ? undefined : undefined } : {}),
    ...(staleTime ? { staleTime } : {}),
    ...(maxAge ? { maxAge } : {}),
    staleWhileRevalidate,
  };

  // Subscribe to cache updates for this key
  useEffect(() => {
    if (!enabled) return;

    const unsubscribe = queryCache.subscribe<T>(key, (newData, newIsStale) => {
      setData(newData);
      setIsStale(newIsStale);
      setLoading(false);
      setError(null);
    });

    return unsubscribe;
  }, [key, enabled]);

  // Initial fetch or revalidate
  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;

    const fetchData = async () => {
      try {
        const result = await queryCache.query<T>(
          key,
          () => fetcherRef.current(),
          config
        );

        if (cancelled) return;

        setData(result.data);
        setLoading(result.loading);
        setIsStale(result.isStale);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err : new Error(String(err)));
        setLoading(false);
      }
    };

    fetchData();

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled]);

  // Manual refetch — bypasses cache freshness
  const refetch = useCallback(async () => {
    if (!enabled) return;

    queryCache.invalidate(key);

    try {
      setLoading(true);
      const result = await queryCache.query<T>(
        key,
        () => fetcherRef.current(),
        config
      );

      setData(result.data);
      setLoading(result.loading);
      setIsStale(result.isStale);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled]);

  return { data, loading, isStale, error, refetch };
}

/**
 * usePrefetch — Prefetch data for a key without consuming it.
 * Call this when user hovers over a tab or button.
 */
export function usePrefetch<T>(
  key: string,
  fetcher: () => Promise<T>
): () => void {
  const fetcherRef = useRef(fetcher);
  useEffect(() => { fetcherRef.current = fetcher; });

  return useCallback(() => {
    queryCache.prefetch(key, () => fetcherRef.current()).catch(() => {
      // Prefetch failure is non-critical
    });
  }, [key]);
}
