/**
 * Next.js Proxy — Session Refresh, Route Protection & CSRF Cookie Sync
 *
 * Refreshes Supabase session cookies on every navigation to prevent
 * silent session expiry mid-session. Without this, SSR cookie-based
 * auth (createServerClient) never refreshes tokens.
 *
 * Also synchronizes the CSRF token from the client's X-CSRF-Token header
 * into a cookie, enabling the double-submit cookie pattern for CSRF
 * validation on the server.
 *
 * @module proxy
 */

import { updateSession } from '@/lib/supabase/auth-middleware'
import type { NextRequest } from 'next/server'

export async function proxy(request: NextRequest) {
  const response = await updateSession(request)

  // ── CSRF Cookie Synchronization ─────────────────────────────
  // The client generates a CSRF token in sessionStorage (see security-utils.ts).
  // For the double-submit cookie pattern to work, the same token must also be
  // present as a cookie so the server can compare header ↔ cookie.
  //
  // When the client sends its token via X-CSRF-Token header on a
  // page-navigation request, we ensure it's also set as a cookie
  // so it persists for future API calls.
  const csrfHeader = request.headers.get('X-CSRF-Token')
  const csrfCookie = request.cookies.get('csrf-token')?.value

  if (csrfHeader && !csrfCookie) {
    // Client has a token but no cookie yet — set it
    response.cookies.set('csrf-token', csrfHeader, {
      httpOnly: false, // Must be readable by the client for double-submit
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 30, // 30 days
    })
  } else if (csrfHeader && csrfCookie && csrfHeader !== csrfCookie) {
    // Token rotated on client side — update cookie to match
    response.cookies.set('csrf-token', csrfHeader, {
      httpOnly: false,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    })
  }

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - manifest.json (PWA manifest)
     * - sw.js (service worker)
     * - Public assets (icons, images)
     */
    '/((?!_next/static|_next/image|favicon.ico|manifest.json|sw.js|icons/|logo.svg|robots.txt|apple-touch-icon|icon-192|icon-512|favicon-icon|app-icon|play-store-banner|offline.html).*)',
  ],
}
