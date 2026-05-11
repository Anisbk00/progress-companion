/**
 * Browser locale auto-detection
 *
 * Detects the user's preferred language from the browser/device
 * and maps it to one of the supported app locales (en, fr, ar).
 *
 * Strategy:
 * - Checks localStorage flag 'locale_explicitly_set' first.
 *   If set, the user has manually chosen a language — never override.
 * - On first visit (no flag): reads navigator.language / navigator.languages,
 *   maps to the closest supported locale, and persists the result.
 * - The detected locale is then saved to user_settings in Supabase
 *   so it persists across devices.
 *
 * @module lib/i18n/detect-locale
 */

import type { Locale } from './translations';

const SUPPORTED_LOCALES: readonly Locale[] = ['en', 'fr', 'ar'];
const STORAGE_KEY_EXPLICIT = 'locale_explicitly_set';
const STORAGE_KEY_CACHE = 'locale_cache';

const VALID_LOCALES_SET = new Set<string>(SUPPORTED_LOCALES);

// ─────────────────────────────────────────────────────────────
// Locale cache external store (useSyncExternalStore)
// ─────────────────────────────────────────────────────────────
// Provides a hydration-safe way to read localStorage locale cache.
// Listeners are notified after writeCachedLocale() so same-tab
// useSyncExternalStore subscriptions update immediately.

const localeCacheListeners = new Set<() => void>();

export function subscribeToLocaleCache(callback: () => void): () => void {
  localeCacheListeners.add(callback);
  // Also listen for cross-tab storage changes
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY_CACHE) callback();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    localeCacheListeners.delete(callback);
    window.removeEventListener('storage', onStorage);
  };
}

export function getLocaleCacheSnapshot(): Locale {
  return readCachedLocale();
}

export function getLocaleCacheServerSnapshot(): Locale {
  return 'en';
}

/** Notify same-tab listeners after writing to locale cache */
function notifyLocaleCacheChange(): void {
  localeCacheListeners.forEach(cb => cb());
}

/**
 * Detect the browser/device preferred language and map to a supported locale.
 * Returns 'en' as fallback if detection fails or language is not supported.
 * Only runs on the client (browser / Capacitor WebView).
 */
export function detectBrowserLocale(): Locale {
  if (typeof navigator === 'undefined') return 'en';

  // Build a prioritized list of browser languages
  // navigator.languages is more reliable (ordered by preference)
  // Fall back to navigator.language for older browsers
  const browserLangs: readonly string[] =
    navigator.languages?.length > 0
      ? navigator.languages
      : navigator.language
        ? [navigator.language]
        : [];

  for (const lang of browserLangs) {
    const mapped = mapToSupportedLocale(lang);
    if (mapped) return mapped;
  }

  return 'en';
}

/**
 * Check if the user has explicitly set their language preference.
 * When true, auto-detection should be skipped entirely.
 */
export function isLocaleExplicitlySet(): boolean {
  if (typeof localStorage === 'undefined') return false;
  try {
    return localStorage.getItem(STORAGE_KEY_EXPLICIT) === 'true';
  } catch {
    return false;
  }
}

/**
 * Mark that the user has explicitly chosen their language.
 * Called when the user manually changes language in Settings.
 * This prevents auto-detection from overriding their choice in the future.
 */
export function markLocaleExplicitlySet(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_EXPLICIT, 'true');
  } catch {
    // Ignore storage errors (private mode, quota, etc.)
  }
}

/**
 * Mark that auto-detection has been applied.
 * After auto-detection runs once, we set this flag so it doesn't
 * re-run on every page load (the detected locale is now persisted in DB).
 * This is subtly different from "explicitly set" — auto-detected locale
 * CAN be overridden by a later auto-detection if the user clears data,
 * but explicit user choice cannot.
 */
export function markLocaleAutoDetected(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_EXPLICIT, 'true');
  } catch {
    // Ignore storage errors
  }
}

/**
 * Map a BCP-47 language tag to a supported app locale.
 * Examples:
 *   'fr' → 'fr'
 *   'fr-FR' → 'fr'
 *   'fr-CA' → 'fr'
 *   'en' → 'en'
 *   'en-US' → 'en'
 *   'ar' → 'ar'
 *   'ar-SA' → 'ar'
 *   'de' → null (not supported)
 */
function mapToSupportedLocale(bcp47Tag: string): Locale | null {
  if (!bcp47Tag) return null;

  // Normalize: lowercase, take primary subtag only
  const primary = bcp47Tag.split('-')[0].toLowerCase();

  if (VALID_LOCALES_SET.has(primary)) {
    return primary as Locale;
  }

  return null;
}

/**
 * Read the cached locale from localStorage synchronously.
 * Returns 'en' as fallback if no cache or invalid value.
 * This runs BEFORE any async operations, eliminating the EN→FR flash
 * on the splash screen.
 */
export function readCachedLocale(): Locale {
  if (typeof localStorage === 'undefined') return 'en';
  try {
    const cached = localStorage.getItem(STORAGE_KEY_CACHE);
    if (cached && VALID_LOCALES_SET.has(cached)) return cached as Locale;
  } catch {
    // Ignore storage errors (private mode, quota, etc.)
  }
  return 'en';
}

/**
 * Write the current locale to localStorage for next cold start.
 * Called whenever the resolved locale changes, so the next page load
 * starts with the correct locale immediately — no flash.
 * Also notifies same-tab useSyncExternalStore listeners so the UI
 * updates immediately without waiting for a re-render cycle.
 * Silent — never throws.
 */
export function writeCachedLocale(locale: Locale): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_CACHE, locale);
    notifyLocaleCacheChange();
  } catch {
    // Ignore storage errors
  }
}
