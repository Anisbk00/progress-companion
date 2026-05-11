"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useSupabaseAuth } from '@/lib/supabase/auth-context';
import { apiFetch } from '@/lib/mobile-api';
import { contextRegistry } from './context-registry';

import type {
  Subscription,
  PlanTier,
} from '@/lib/subscription/types';
import { getEffectivePlan, canAccessFeature, getLimit as getFeatureLimit } from '@/lib/subscription/feature-gate';

// ═══════════════════════════════════════════════════════════════
// Constants
// ═══════════════════════════════════════════════════════════════

const CACHE_KEY = 'subscription-cache';
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

// ═══════════════════════════════════════════════════════════════
// Context Type
// ═══════════════════════════════════════════════════════════════

interface SubscriptionContextType {
  // State
  subscription: Subscription | null;
  plan: PlanTier;
  isLoading: boolean;

  // Actions
  refetchSubscription: () => Promise<void>;

  // Feature access (client-side convenience)
  canAccess: (feature: string) => boolean;
  getLimit: (key: string) => number | null;

  // Upgrade flow
  showUpgradeModal: boolean;
  setUpgradeModal: (open: boolean) => void;
  upgradeTrigger: string | null;
  triggerUpgrade: (reason: string) => void;
}

// ═══════════════════════════════════════════════════════════════
// Context (exported for use-subscription.ts)
// ═══════════════════════════════════════════════════════════════

export const SubscriptionContext = createContext<SubscriptionContextType | null>(null);

// ═══════════════════════════════════════════════════════════════
// Helpers
// ═══════════════════════════════════════════════════════════════

function readCachedSubscription(): Subscription | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = { subscription: JSON.parse(raw) as Subscription, cachedAt: 0 };
    if (!parsed.subscription) return null;
    return parsed.subscription;
  } catch {
    return null;
  }
}

function writeCachedSubscription(subscription: Subscription): void {
  try {
    const cache = { subscription, cachedAt: Date.now() };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // localStorage full or unavailable — silently fail
  }
}

function clearCachedSubscription(): void {
  try {
    localStorage.removeItem(CACHE_KEY);
  } catch {
    // ignore
  }
}

// Removed duplicate getEffectivePlan — now imported from feature-gate

// ═══════════════════════════════════════════════════════════════
// Provider
// ═══════════════════════════════════════════════════════════════

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading: authLoading } = useSupabaseAuth();

  // State
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [upgradeTrigger, setUpgradeTrigger] = useState<string | null>(null);

  // Track if mounted
  const isMounted = useRef(true);
  useEffect(() => { return () => { isMounted.current = false; }; }, []);

  // Store volatile deps in refs
  const isAuthenticatedRef = useRef(isAuthenticated);
  useEffect(() => { isAuthenticatedRef.current = isAuthenticated; }, [isAuthenticated]);

  // ═══════════════════════════════════════════════════════════════
  // Stop loading for unauthenticated users
  // ═══════════════════════════════════════════════════════════════
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      setIsLoading(false);
      setSubscription(null);
      clearCachedSubscription();
    }
  }, [authLoading, isAuthenticated]);

  // ═══════════════════════════════════════════════════════════════
  // Fetch Subscription
  // ═══════════════════════════════════════════════════════════════
  const fetchSubscription = useCallback(async (showLoading = true) => {
    if (!isAuthenticatedRef.current) {
      setIsLoading(false);
      return;
    }

    if (showLoading) setIsLoading(true);

    try {
      const response = await apiFetch('/api/subscription', {
        credentials: 'include',
      });

      if (!response.ok) {
        if (response.status === 401) return;
        // 404 means no subscription — that's fine, plan = 'free'
        if (response.status === 404) {
          if (isMounted.current) {
            setSubscription(null);
          }
          return;
        }
        return;
      }

      const data = await response.json();

      if (isMounted.current) {
        if (data.subscription) {
          setSubscription(data.subscription as Subscription);
          writeCachedSubscription(data.subscription as Subscription);
        } else {
          setSubscription(null);
          clearCachedSubscription();
        }
      }
    } catch (err) {
      // On failure, try to use cache
      if (isMounted.current) {
        const cached = readCachedSubscription();
        if (cached) {
          setSubscription(cached);
        }
      }
    } finally {
      if (isMounted.current) setIsLoading(false);
    }
  }, []);

  // ═══════════════════════════════════════════════════════════════
  // Feature access helpers
  // ═══════════════════════════════════════════════════════════════
  const canAccess = useCallback((feature: string): boolean => {
    return canAccessFeature(subscription, feature);
  }, [subscription]);

  const getLimit = useCallback((key: string): number | null => {
    const limit = getFeatureLimit(subscription, key);
    return limit === 0 ? null : limit;
  }, [subscription]);

  // ═══════════════════════════════════════════════════════════════
  // Upgrade flow
  // ═══════════════════════════════════════════════════════════════
  const triggerUpgrade = useCallback((reason: string) => {
    setUpgradeTrigger(reason);
    setShowUpgradeModal(true);
  }, []);

  // ═══════════════════════════════════════════════════════════════
  // Initial load — bootstrap from cache immediately, then fetch
  // ═══════════════════════════════════════════════════════════════
  useEffect(() => {
    if (!isAuthenticated || authLoading) return;

    // Immediately hydrate from cache for instant plan info
    const cached = readCachedSubscription();
    if (cached) {
      setSubscription(cached);
      setIsLoading(false);
    }

    // Then fetch fresh data from the server
    fetchSubscription(!cached);
  }, [isAuthenticated, authLoading, fetchSubscription]);

  // ═══════════════════════════════════════════════════════════════
  // Network reconnect — revalidate cache
  // ═══════════════════════════════════════════════════════════════
  useEffect(() => {
    const handleBackOnline = () => {
      if (isAuthenticatedRef.current) {
        fetchSubscription(false);
      }
    };

    window.addEventListener('online', handleBackOnline);
    return () => {
      window.removeEventListener('online', handleBackOnline);
    };
  }, [fetchSubscription]);

  // ═══════════════════════════════════════════════════════════════
  // Register fetch function in context registry
  // ═══════════════════════════════════════════════════════════════
  useEffect(() => {
    contextRegistry.fetchSubscription = fetchSubscription;
  }, [fetchSubscription]);

  // ═══════════════════════════════════════════════════════════════
  // Loading timeout safety net
  // ═══════════════════════════════════════════════════════════════
  useEffect(() => {
    const LOADING_TIMEOUT_MS = 10_000;
    const timer = setTimeout(() => {
      if (!isMounted.current) return;
      setIsLoading(prev => {
        return false;
      });
    }, LOADING_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, []);

  // ═══════════════════════════════════════════════════════════════
  // Reset on sign-out
  // ═══════════════════════════════════════════════════════════════
  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      setSubscription(null);
      setIsLoading(false);
      setShowUpgradeModal(false);
      setUpgradeTrigger(null);
      clearCachedSubscription();
    }
  }, [isAuthenticated, authLoading]);

  // ═══════════════════════════════════════════════════════════════
  // Computed values
  // ═══════════════════════════════════════════════════════════════
  const plan = useMemo(() => getEffectivePlan(subscription), [subscription]);

  const value = useMemo<SubscriptionContextType>(() => ({
    subscription,
    plan,
    isLoading,
    refetchSubscription: () => fetchSubscription(false),
    canAccess,
    getLimit,
    showUpgradeModal,
    setUpgradeModal: setShowUpgradeModal,
    upgradeTrigger,
    triggerUpgrade,
  }), [
    subscription,
    plan,
    isLoading,
    fetchSubscription,
    canAccess,
    getLimit,
    showUpgradeModal,
    upgradeTrigger,
    triggerUpgrade,
  ]);

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  );
}

// ═══════════════════════════════════════════════════════════════
// Hook (full context)
// ═══════════════════════════════════════════════════════════════

export function useSubscriptionContext() {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscriptionContext must be used within a SubscriptionProvider');
  }
  return context;
}
