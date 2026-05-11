'use client';

import { useState, useEffect, useRef } from 'react';

// ═══════════════════════════════════════════════════════════════
// Singleton MutationObserver for theme detection
// Avoids creating duplicate observers when both IronCoach Chat
// and WeeklyPlanner are mounted simultaneously.
// ═══════════════════════════════════════════════════════════════

type ThemeListener = (theme: string) => void;

let sharedObserver: MutationObserver | null = null;
let sharedTheme: string | null = null;
let listeners: Set<ThemeListener> = new Set();
let observerRefCount = 0;

function detectTheme(): string {
  if (typeof window === 'undefined') return 'dark';
  const html = document.documentElement;
  if (html.classList.contains('gymbro')) return 'gymbro';
  if (html.classList.contains('gymgirl')) return 'gymgirl';
  if (html.classList.contains('light') || html.classList.contains('white')) return 'light';
  if (html.classList.contains('dark')) return 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function ensureObserver() {
  if (sharedObserver) return;
  sharedTheme = detectTheme();
  sharedObserver = new MutationObserver(() => {
    const newTheme = detectTheme();
    if (newTheme !== sharedTheme) {
      sharedTheme = newTheme;
      listeners.forEach(fn => fn(newTheme));
    }
  });
  sharedObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}

function disconnectObserver() {
  if (sharedObserver && listeners.size === 0) {
    sharedObserver.disconnect();
    sharedObserver = null;
    sharedTheme = null;
  }
}

/**
 * Shared theme detection hook.
 * Uses a singleton MutationObserver so that multiple consumers
 * (IronCoach Chat + WeeklyPlanner) don't create duplicate observers.
 */
export function useCurrentTheme(): string {
  const [theme, setTheme] = useState(() => sharedTheme ?? detectTheme());

  useEffect(() => {
    // If we already have a cached theme value, sync state immediately
    if (sharedTheme && sharedTheme !== theme) {
      setTheme(sharedTheme);
    }

    const listener: ThemeListener = (newTheme) => setTheme(newTheme);
    listeners.add(listener);
    observerRefCount++;

    ensureObserver();

    return () => {
      listeners.delete(listener);
      observerRefCount--;
      if (observerRefCount <= 0) {
        observerRefCount = 0;
        disconnectObserver();
      }
    };
  }, []);

  return theme;
}
