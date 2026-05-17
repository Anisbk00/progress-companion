import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { ThemeProvider, ThemeSync } from "@/components/theme-provider-wrapper";
import { SupabaseAuthProvider } from "@/lib/supabase/auth-context";
import { AppProvider } from "@/contexts/app-context";
import { SetupProvider } from "@/contexts/setup-context";
import { SetupModalManager } from "@/components/setup/setup-modal-manager";
import { AuthErrorBoundary } from "@/components/auth/auth-error-boundary";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { SyncProvider } from "@/components/sync-provider";

import { NotificationProvider } from "@/components/notifications/notification-provider";
import { CapacitorInit } from "@/components/CapacitorInit";
import { LocaleBridge } from "@/components/i18n/LocaleBridge";
import { CommunityProvider } from '@/contexts/community-context';
import { SubscriptionProvider } from '@/contexts/subscription-context';

// Font CSS variables are defined in globals.css using system font stacks.
// This avoids next/font CDN dependency in restricted network environments.

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export const metadata: Metadata = {
  title: "Progress Companion",
  description: "Your AI fitness companion - Photo-first, privacy-first, explainable",
  authors: [{ name: "Progress Companion" }],
  icons: {
    icon: "/favicon-icon.png",
    apple: "/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Progress",
  },
  formatDetection: {
    telephone: false,
  },
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // lang/dir are managed imperatively by LocaleProvider after hydration.
    // Default to en/ltr — overridden immediately once user settings load.
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="mobile-web-app-capable" content="yes" />
        {/* iOS PWA standalone detection — Safari doesn't support display-mode media query,
            so we inject a class that the CSS targets to collapse safe-area spacers */}
        <script
          dangerouslySetInnerHTML={{
            __html: `if(window.navigator&&window.navigator.standalone===true){document.documentElement.classList.add('ios-standalone');}`,
          }}
        />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        {/* CSP is enforced via HTTP headers in next.config.ts (primary).
            A static meta tag cannot be dev-aware (Vercel Live requires
            script-src exceptions in development), so we omit the meta
            fallback to avoid conflicting with the dynamic HTTP header. */}
        {/* FOUC prevention: apply saved theme class before React hydrates.
            This reads next-themes' localStorage key and sets the class on <html>
            so there's zero flash of the wrong theme on refresh/navigation. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function(){
                try {
                  var t = localStorage.getItem('theme');
                  if (t) document.documentElement.className = t;
                } catch(e){}
                // Theme-reactive: set theme-color meta tag from saved theme
                // This controls browser toolbar color and PWA splash bg
                try {
                  var theme = localStorage.getItem('theme') || 'dark';
                  var themeColorMap = {
                    dark: '#0a0f0d',
                    gymbro: '#050607',
                    gymgirl: '#12102B',
                    light: '#FFFFFF',
                    white: '#FFFFFF'
                  };
                  var tc = themeColorMap[theme] || '#0a0f0d';
                  var meta = document.querySelector('meta[name="theme-color"]');
                  if (meta) meta.setAttribute('content', tc);
                  // Set --splash-bg CSS variable so the SSR splash container
                  // has the correct background BEFORE React hydrates (zero flash)
                  document.documentElement.style.setProperty('--splash-bg', tc);
                } catch(e){}
                // Splash screen skip: check storage BEFORE React hydrates.
                // Prevents splash flash on back-navigation, and on resume-from-background
                // where the WebView is recreated and sessionStorage is empty but localStorage
                // still has the pc-splash-shown flag.
                // Uses BOTH a CSS class AND an injected <style> tag for maximum reliability.
                // IMPORTANT: We clear localStorage pc-splash-shown on cold start so the
                // splash ALWAYS plays on a fresh app launch. It only persists within a
                // session via sessionStorage (for resume-from-background).
                try {
                  var coldStart = !sessionStorage.getItem('pc-session-active');
                  if (coldStart) {
                    // Fresh app launch — clear the persistent flag so splash plays
                    localStorage.removeItem('pc-splash-shown');
                  }
                  sessionStorage.setItem('pc-session-active', 'true');
                  var skipSplash = sessionStorage.getItem('return-to-profile') === 'true'
                    || sessionStorage.getItem('skip-splash') === 'true'
                    || sessionStorage.getItem('pc-splash-shown') === 'true';
                  if (skipSplash) {
                    document.documentElement.classList.add('no-splash');
                    // Inject an inline <style> tag as the strongest possible CSS guard.
                    // This works even if globals.css hasn't loaded yet or is overridden.
                    var s = document.createElement('style');
                    s.id = 'splash-skip-guard';
                    s.textContent = '[data-splash-overlay]{display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important;}';
                    document.head.appendChild(s);
                  }
                } catch(e){}
              })();
            `,
          }}
        />
        {/* Service Worker registration for offline support (skip in Capacitor native shell) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator && !(window.Capacitor && window.Capacitor.isNativePlatform())) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js', { scope: '/' })
                    .then(function(reg) {
                      // Service worker registered successfully
                      // Check for updates on load
                      reg.update();
                      // Check for updates when user returns to the tab
                      document.addEventListener('visibilitychange', function() {
                        if (document.visibilityState === 'visible') {
                          reg.update();
                        }
                      });
                    })
                    .catch(function() { /* SW registration failed silently */ });
                  // When a new SW takes control, do NOT force-reload the page.
                  // This preserves user state and prevents losing work.
                  // The new SW content will be served on the next natural page load.
                  // Previous behavior (unconditional reload) caused the app to restart
                  // every time the user returned from background, losing all in-progress state.
                  navigator.serviceWorker.addEventListener('controllerchange', function() {
                    // New controller activated — will serve new content on next page load
                  });
                });
              }
            `,
          }}
        />
      </head>
      <body className="antialiased bg-background text-foreground">
        {/* Global error handler for production debugging */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.onerror = function(msg, url, line, col, error) {
                // Force hide splash after error
                try { localStorage.setItem('p-c-error', JSON.stringify({msg, url, line, col, time: Date.now()})); } catch(e) {}
              };
              window.onunhandledrejection = function(e) {
              };
              // Force hide splash after 8 seconds max (matches page.tsx safety timeout)
              setTimeout(function() {
                document.body.style.opacity = '1';
              }, 8000);

              // ═══════════════════════════════════════════════════════════
              // DISABLE ALL ZOOM — prevent zoom on every platform
              // ═══════════════════════════════════════════════════════════
              // Block Ctrl+wheel zoom (desktop browsers)
              document.addEventListener('wheel', function(e) {
                if (e.ctrlKey) e.preventDefault();
              }, { passive: false });
              // Block pinch-to-zoom gesture (trackpads & touch screens)
              document.addEventListener('gesturestart', function(e) { e.preventDefault(); });
              document.addEventListener('gesturechange', function(e) { e.preventDefault(); });
              document.addEventListener('gestureend', function(e) { e.preventDefault(); });
              // Block keyboard zoom shortcuts: Ctrl+/-/0, Cmd+/-/0
              document.addEventListener('keydown', function(e) {
                if ((e.ctrlKey || e.metaKey) && (e.key === '+' || e.key === '-' || e.key === '=' || e.key === '0')) {
                  e.preventDefault();
                }
              });
              // Block double-tap-to-zoom on touch devices
              var lastTouchEnd = 0;
              document.addEventListener('touchend', function(e) {
                var now = Date.now();
                if (now - lastTouchEnd <= 300) e.preventDefault();
                lastTouchEnd = now;
              }, { passive: false });
            `,
          }}
        />
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
          themes={['light', 'dark', 'gymbro', 'gymgirl']}
          value={{
            light: 'light',
            dark: 'dark',
            gymbro: 'gymbro',
            gymgirl: 'gymgirl',
          }}
        >
          <AuthErrorBoundary>
            <SupabaseAuthProvider>
              <SyncProvider>
                <AppProvider>
                  {/* ThemeSync must be inside AppProvider to use useApp() */}
                  <ThemeSync>
                    {/* LocaleBridge must be inside AppProvider to read userSettings.language */}
                    <LocaleBridge>
                      <CommunityProvider>
                        <SubscriptionProvider>
                          <SetupProvider>
                            <NotificationProvider>
                              <ErrorBoundary>
                                {children}
                              </ErrorBoundary>
                              <SetupModalManager />
                            </NotificationProvider>
                          </SetupProvider>
                        </SubscriptionProvider>
                      </CommunityProvider>
                    </LocaleBridge>
                  </ThemeSync>
                </AppProvider>
              </SyncProvider>
            </SupabaseAuthProvider>
          </AuthErrorBoundary>
          <Toaster />
          <SonnerToaster />
          <CapacitorInit />
        </ThemeProvider>
      </body>
    </html>
  );
}
