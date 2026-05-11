/**
 * Mobile API Configuration
 *
 * This module provides API URL resolution for both web and mobile environments.
 *
 * PERFORMANCE: Includes request deduplication — concurrent calls to the same
 * endpoint reuse the same in-flight promise. This prevents duplicate network
 * requests when multiple components fetch the same data simultaneously.
 *
 * Web (Development): Uses relative URLs (same server)
 * Mobile (Production): Uses absolute URLs pointing to deployed backend
 */

import { getSession } from '@/lib/supabase/client';
import { getCachedAuthSession } from '@/lib/offline-auth';

// ═══════════════════════════════════════════════════════════════
// Request Deduplication
// ═══════════════════════════════════════════════════════════════
// When multiple components call apiFetch('/api/profile') at the same time,
// only ONE network request is made — the others reuse the same promise.
// This is how Instagram/Spotify avoid duplicate API calls on page load.

const inFlightRequests = new Map<string, Promise<Response>>();

function getDedupeKey(path: string, options: RequestInit): string {
  // Only deduplicate GET requests (POST/PUT/DELETE are mutations)
  const method = (options.method || 'GET').toUpperCase();
  if (method !== 'GET') return '';
  return `${method}:${path}`;
}

/**
 * Check if we're running in a Capacitor native mobile app
 */
export function isMobileApp(): boolean {
  if (typeof window === 'undefined') return false;
  // @ts-expect-error - Capacitor global
  return !!window.Capacitor?.isNativePlatform?.();
}

/**
 * Get the base URL for API calls
 *
 * - In web browser: Returns '' (relative URLs)
 * - In mobile app: Returns deployed backend URL
 */
export function getApiBaseUrl(): string {
  if (isMobileApp()) {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) {
      if (typeof document !== 'undefined' && !document.getElementById('mobile-api-error')) {
        const banner = document.createElement('div');
        banner.id = 'mobile-api-error';
        banner.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99999;background:#dc2626;color:#fff;text-align:center;padding:12px 16px;font-size:14px;font-weight:500;';
        banner.textContent = '⚠️ Configuration error: API URL not set. Please rebuild with NEXT_PUBLIC_API_URL.';
        document.body.appendChild(banner);
      }
      return '';
    }
    return apiUrl;
  }

  return '';
}

/**
 * Build full API URL for mobile or web
 */
export function getApiUrl(path: string): string {
  const baseUrl = getApiBaseUrl();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${baseUrl}${normalizedPath}`;
}

/**
 * Get the current access token for authentication
 */
export async function getAccessToken(): Promise<string | null> {
  try {
    const session = await getSession();
    if (session?.access_token) {
      return session.access_token;
    }

    const cachedSession = await getCachedAuthSession();
    if (cachedSession.success && cachedSession.session?.access_token) {
      return cachedSession.session.access_token;
    }
  } catch (error) {
  }

  return null;
}

/**
 * Fetch wrapper with request deduplication for GET requests.
 *
 * PERFORMANCE: If the same GET URL is already being fetched, the second
 * caller receives the SAME promise — zero duplicate network requests.
 * This eliminates the duplicate /api/profile call from refreshAll
 * where fetchUser and fetchTargets both call it concurrently.
 *
 * Non-GET requests are never deduplicated (mutations must always execute).
 *
 * @example
 * const response = await apiFetch('/api/profile', { method: 'GET' });
 */
export async function apiFetch(
  path: string,
  options: RequestInit = {}
): Promise<Response> {
  const url = getApiUrl(path);
  const mobile = isMobileApp();

  // Check for in-flight deduplication (GET requests only)
  const dedupeKey = getDedupeKey(path, options);
  if (dedupeKey) {
    const existing = inFlightRequests.get(dedupeKey);
    if (existing) {
      // Clone the response so each caller gets an independent stream
      // (Response body can only be consumed once)
      const response = await existing;
      return response.clone();
    }
  }

  // Setup headers
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body && typeof options.body === 'string') {
    headers.set('Content-Type', 'application/json');
  }

  // On mobile, add Authorization header with access token
  if (mobile) {
    const token = await getAccessToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const fetchPromise = fetch(url, {
    ...options,
    headers,
    // On native, cookies don't flow cross-origin (WebView at localhost → p-c-five.vercel.app).
    // Authorization: Bearer header handles auth instead. Sending credentials: 'include'
    // on cross-origin requests without proper CORS config causes silent failures.
    credentials: mobile ? 'same-origin' : 'include',
  });

  // Register in-flight for deduplication (GET only)
  if (dedupeKey) {
    inFlightRequests.set(dedupeKey, fetchPromise);

    // Auto-cleanup when request completes
    fetchPromise.finally(() => {
      inFlightRequests.delete(dedupeKey);
    }).catch(() => {
      inFlightRequests.delete(dedupeKey);
    });
  }

  return fetchPromise;
}

/**
 * GET request helper
 */
export async function apiGet<T>(path: string): Promise<T> {
  const response = await apiFetch(path, { method: 'GET' });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

/**
 * POST request helper
 */
export async function apiPost<T>(path: string, data: unknown): Promise<T> {
  const response = await apiFetch(path, {
    method: 'POST',
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

/**
 * PUT request helper
 */
export async function apiPut<T>(path: string, data: unknown): Promise<T> {
  const response = await apiFetch(path, {
    method: 'PUT',
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

/**
 * DELETE request helper
 */
export async function apiDelete<T>(path: string): Promise<T> {
  const response = await apiFetch(path, { method: 'DELETE' });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

// Export constants for direct use
export const API_BASE_URL = typeof window !== 'undefined'
  ? (isMobileApp()
      ? (process.env.NEXT_PUBLIC_API_URL || '')
      : '')
  : '';
