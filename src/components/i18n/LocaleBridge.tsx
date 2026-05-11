'use client';

/**
 * LocaleBridge
 *
 * Connects AppContext.userSettings.language → LocaleProvider.
 * Placed inside <AppProvider> so it always has access to the latest
 * language setting, including optimistic updates from the Settings page.
 *
 * Handles:
 * - Initial locale from localStorage cache (synchronous — no EN→FR flash)
 * - Server-fetched user settings override (async)
 * - Immediate re-render when language changes in Settings
 * - Auto-detection of browser/device language on first visit
 *
 * Startup flow (hydration-safe):
 * 1. SSR + client hydration both start with 'en' (no hydration mismatch)
 * 2. useSyncExternalStore reads localStorage 'locale_cache' on client
 * 3. React re-renders with cached locale (FR/AR) before paint — no flash
 * 4. When userSettings arrives from API, override cache if different
 * 5. Write updated locale back to localStorage for next cold start
 *
 * Auto-detection flow:
 * 1. Check localStorage flag 'locale_explicitly_set'
 * 2. If NOT set: detect browser language, apply it, persist to DB
 * 3. If set: use userSettings.language (user's explicit or previous auto-detected choice)
 *
 * @module components/i18n/LocaleBridge
 */

import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { useApp } from '@/contexts/app-context';
import { LocaleProvider } from '@/lib/i18n/locale-context';
import type { Locale } from '@/lib/i18n/translations';
import {
  detectBrowserLocale,
  isLocaleExplicitlySet,
  markLocaleAutoDetected,
  writeCachedLocale,
  subscribeToLocaleCache,
  getLocaleCacheSnapshot,
  getLocaleCacheServerSnapshot,
} from '@/lib/i18n/detect-locale';
import { apiFetch } from '@/lib/mobile-api';

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

const VALID_LOCALES = new Set<Locale>(['en', 'fr', 'ar']);

function toLocale(raw: string | null | undefined): Locale {
  if (raw && VALID_LOCALES.has(raw as Locale)) return raw as Locale;
  return 'en';
}

interface LocaleBridgeProps {
  children: React.ReactNode;
}

export function LocaleBridge({ children }: LocaleBridgeProps) {
  const { userSettings, setUserSettings } = useApp();
  const autoDetectRan = useRef(false);

  // Read cached locale from localStorage via useSyncExternalStore.
  // During SSR: returns 'en' (getServerSnapshot) — matches server render.
  // During client hydration: returns actual cached value (getSnapshot).
  // React reconciles the difference with a synchronous re-render,
  // which is the intended behavior — no hydration error #418.
  const cachedLocale = useSyncExternalStore(
    subscribeToLocaleCache,
    getLocaleCacheSnapshot,
    getLocaleCacheServerSnapshot,
  );

  // Derive the resolved locale: prefer server-fetched userSettings,
  // fall back to the localStorage cache.
  // This is computed (not state), so no setState-in-effect lint issue.
  const settingsLanguage = userSettings?.language ?? null;
  const resolvedLocale = useMemo<Locale>(() => {
    if (settingsLanguage) {
      return toLocale(settingsLanguage);
    }
    return cachedLocale;
  }, [settingsLanguage, cachedLocale]);

  // Persist resolved locale to cache whenever it changes.
  // writeCachedLocale() now also notifies same-tab useSyncExternalStore
  // listeners, so the explicit notifyLocaleCacheChange() call is no longer
  // needed here.
  useEffect(() => {
    writeCachedLocale(resolvedLocale);
  }, [resolvedLocale]);

  // Auto-detect browser language on first visit
  // This effect runs once when userSettings becomes available
  useEffect(() => {
    // Guard: only run once, and only after settings are loaded
    if (autoDetectRan.current) return;
    if (!userSettings) return; // Settings not loaded yet — wait

    autoDetectRan.current = true;

    // If user has explicitly set their language (or auto-detect already ran), never override
    if (isLocaleExplicitlySet()) return;

    // Detect browser language
    const detected = detectBrowserLocale();

    // Only apply if it differs from current setting
    if (detected !== userSettings.language) {
      // Optimistic update so LocaleProvider re-renders immediately
      setUserSettings(prev => prev ? { ...prev, language: detected } : null);

      // Persist to Supabase in the background (non-blocking, fire-and-forget)
      apiFetch('/api/settings', {
        method: 'PUT',
        body: JSON.stringify({ language: detected }),
      }).catch(() => {
        // Silently ignore — the optimistic update is already applied
        // If the DB write fails, the user still sees the detected language
        // Next app load may try again since we haven't marked the flag
      });
    }

    // Mark that auto-detection has completed
    // This prevents re-detection on subsequent page loads
    markLocaleAutoDetected();
  }, [userSettings, setUserSettings]);

  // NOTE: No `key` prop on LocaleProvider. The `key` was previously used to
  // force a remount on locale change, but it caused two critical issues:
  // 1. Hydration mismatch (React #418): server renders key="en", client key="fr"
  // 2. Full subtree remount on language change, destroying all component state
  // Context updates propagate naturally — all useLocale() consumers re-render
  // when the context value changes (memoized on `locale`).
  return (
    <LocaleProvider locale={resolvedLocale}>
      {children}
    </LocaleProvider>
  );
}
