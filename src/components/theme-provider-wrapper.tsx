"use client";

import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import { useEffect, useRef } from "react";
import { useApp } from "@/contexts/app-context";

/** Map theme names to their background colors for meta/theme-color */
const THEME_BG_COLORS: Record<string, string> = {
  dark: '#0a0f0d',
  gymbro: '#050607',
  gymgirl: '#12102B',
  light: '#FFFFFF',
  white: '#FFFFFF',
};

function updateThemeColorMeta(theme: string) {
  try {
    const color = THEME_BG_COLORS[theme] || '#0a0f0d';
    // Update all theme-color meta tags (viewport + apple-mobile-web-app)
    document.querySelectorAll('meta[name="theme-color"]').forEach(meta => {
      meta.setAttribute('content', color);
    });
  } catch {}
}

export function ThemeProvider({ children, ...props }: any) {
  return (
    <NextThemesProvider {...props}>
      {children}
    </NextThemesProvider>
  );
}

/**
 * ThemeSync - Syncs theme between AppContext and next-themes
 *
 * ARCHITECTURE:
 * - next-themes controls the <html> class (source of truth for rendering)
 * - AppContext.userSettings.theme is the app-wide state
 * - fetchUser() in AppContext has a 10s guard to not overwrite recently-changed themes
 *
 * FLOW:
 * 1. User clicks theme → setTheme() (next-themes) → HTML class changes → visual update
 * 2. This ThemeSync detects currentTheme change → propagates to AppContext.userSettings
 * 3. AppContext detects userSettings.theme change → records lastThemeChangeAt timestamp
 * 4. If fetchUser() fires during the guard window → preserves local theme (in AppContext)
 * 5. After guard window expires → server theme can be applied normally (multi-device sync)
 */
export function ThemeSync({ children }: { children: React.ReactNode }) {
  const { setTheme, theme: currentTheme } = useTheme();
  const { userSettings, setUserSettings } = useApp();
  const lastSyncedTheme = useRef<string | null>(null);

  // Sync FROM AppContext → next-themes (server-driven updates)
  // This applies the server's theme on initial load and after the guard window expires.
  useEffect(() => {
    if (!userSettings?.theme) return;
    if (userSettings.theme !== lastSyncedTheme.current) {
      setTheme(userSettings.theme);
      lastSyncedTheme.current = userSettings.theme;
    }
  }, [userSettings?.theme, setTheme]);

  // Sync FROM next-themes → AppContext (user-driven theme changes)
  // When the user selects a theme via next-themes setTheme(), propagate
  // the change back to AppContext so the entire app stays consistent.
  useEffect(() => {
    if (!currentTheme) return;
    if (currentTheme !== lastSyncedTheme.current) {
      lastSyncedTheme.current = currentTheme;
      setUserSettings(prev =>
        prev && prev.theme !== currentTheme
          ? { ...prev, theme: currentTheme as any }
          : prev
      );
    }
  }, [currentTheme, setUserSettings]);

  // Update theme-color meta tag whenever the resolved theme changes
  // This keeps the browser toolbar and PWA splash in sync with the theme
  useEffect(() => {
    if (currentTheme) {
      updateThemeColorMeta(currentTheme);
    }
  }, [currentTheme]);

  return <>{children}</>;
}
