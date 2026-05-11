/**
 * Next.js Proxy — Session Refresh & Route Protection
 *
 * Refreshes Supabase session cookies on every navigation to prevent
 * silent session expiry mid-session. Without this, SSR cookie-based
 * auth (createServerClient) never refreshes tokens.
 *
 * @module proxy
 */

import { updateSession } from '@/lib/supabase/auth-middleware'
import type { NextRequest } from 'next/server'

export async function proxy(request: NextRequest) {
  return await updateSession(request)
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
