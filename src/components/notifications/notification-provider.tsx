'use client';

import { useState, useEffect, useCallback, createContext, useContext, useRef } from 'react';
import { NotificationCenter, NotificationBadge } from '@/components/notifications/notification-center';
import { apiFetch } from '@/lib/mobile-api';
import type { Notification } from '@/lib/notifications/notification-types';
import { usePushSubscription } from '@/hooks/use-push-subscription';

// ═══════════════════════════════════════════════════════════════════
// Context
// ═══════════════════════════════════════════════════════════════════

interface NotificationContextValue {
  unreadCount: number;
  pushPermission: 'default' | 'granted' | 'denied';
  isPushSubscribed: boolean;
  requestPushPermission: () => Promise<'default' | 'granted' | 'denied'>;
  openNotificationCenter: () => void;
  closeNotificationCenter: () => void;
}

const NotificationContext = createContext<NotificationContextValue>({
  unreadCount: 0,
  pushPermission: 'default',
  isPushSubscribed: false,
  requestPushPermission: async () => 'default',
  openNotificationCenter: () => {},
  closeNotificationCenter: () => {},
});

export function useNotificationContext() {
  return useContext(NotificationContext);
}

// ═══════════════════════════════════════════════════════════════════
// Provider
// ═══════════════════════════════════════════════════════════════════

/**
 * Interval for triggering notification processing (5 minutes).
 * In production (Vercel), the cron job handles this every minute.
 * This client-side trigger serves as a fallback for local dev
 * and ensures notifications are processed even if the cron is delayed.
 */
const PROCESS_INTERVAL_MS = 5 * 60 * 1000;

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Web Push subscription
  const {
    permission: pushPermission,
    isSubscribed: isPushSubscribed,
    requestPermission: requestPushPermission,
  } = usePushSubscription();

  // Use a ref for the polling interval so we can stop/start it cleanly
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Start polling for unread count (includes an immediate first fetch)
  const startPolling = useCallback(() => {
    if (pollingRef.current) return; // already running
    pollingRef.current = setInterval(() => {
      apiFetch('/api/notifications?limit=1')
        .then(res => res.ok ? res.json() : null)
        .then(data => { if (data) setUnreadCount(data.unreadCount || 0); })
        .catch(() => {});
    }, 60000);
  }, []);

  // Stop polling
  const stopPolling = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
  }, []);

  // Start polling on mount, stop on unmount.
  // When the panel closes, refetch the count by restarting polling.
  useEffect(() => {
    startPolling();
    return () => stopPolling();
  }, [isOpen, startPolling, stopPolling]);

  // Fetch unread count immediately on mount for first paint
  useEffect(() => {
    apiFetch('/api/notifications?limit=1')
      .then(res => res.ok ? res.json() : null)
      .then(data => { if (data) setUnreadCount(data.unreadCount || 0); })
      .catch(() => {});
  }, []);

  // ═══════════════════════════════════════════════════════════════════
  // Client-side notification processing trigger
  // ═══════════════════════════════════════════════════════════════════
  // Pings /api/notifications/process periodically while the app is open.
  // This is a FALLBACK for environments where Vercel crons don't run
  // (local dev, other hosting). In production on Vercel, the cron
  // configured in vercel.json handles this every minute.
  //
  // This ensures that:
  // 1. Pending notifications are created (Phase 1: trigger evaluation)
  // 2. Pending notifications are delivered via Web Push (Phase 2)
  //
  // The Web Push delivery is what makes notifications reach the user
  // even when the app is closed — the service worker handles incoming
  // push events regardless of whether the app tab is open.
  // ═══════════════════════════════════════════════════════════════════
  const processIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Trigger once after a 30s delay (don't block initial page load)
    const initialTimer = setTimeout(() => {
      apiFetch('/api/notifications/process', { method: 'POST' })
        .then(res => res.ok ? res.json() : null)
        .then(() => {})
        .catch(() => {});
    }, 30000);

    // Then trigger periodically every 5 minutes
    processIntervalRef.current = setInterval(() => {
      apiFetch('/api/notifications/process', { method: 'POST' })
        .then(res => res.ok ? res.json() : null)
        .then(() => {})
        .catch(() => {});
    }, PROCESS_INTERVAL_MS);

    return () => {
      clearTimeout(initialTimer);
      if (processIntervalRef.current) {
        clearInterval(processIntervalRef.current);
        processIntervalRef.current = null;
      }
    };
  }, []);

  // Auto-request push permission for first-time web users.
  // Only prompts if: supported, permission is 'default' (never asked),
  // and user is authenticated (checked by the fact this provider is rendered).
  // Delayed 8s to avoid interrupting the initial app experience.
  useEffect(() => {
    if (!pushPermission || pushPermission !== 'default') return;

    const timer = setTimeout(() => {
      // Only prompt if the browser supports the Permissions API
      if ('permissions' in navigator) {
        navigator.permissions.query({ name: 'notifications' }).then(result => {
          if (result.state === 'prompt') {
            // User has never been asked — show the browser permission prompt
            requestPushPermission();
          }
        }).catch(() => {
          // Permissions API not supported — don't auto-prompt
        });
      }
    }, 8000);

    return () => clearTimeout(timer);
  }, [pushPermission, requestPushPermission]);

  // Handle notification click – navigate via client-side routing, never full reload
  // Uses a custom DOM event (progress-companion:navigate) for same-tab navigation.
  // BroadcastChannel is also used for cross-tab sync.
  const navigateToDeepLink = useCallback((deepLink: string) => {
    const TAB_IDS = ['home', 'workouts', 'foods', 'analytics', 'profile'];
    const link = deepLink.replace(/^\//, '');
    // '/' deep link maps to the 'home' tab
    const tab = link === '' ? 'home' : link;

    if (TAB_IDS.includes(tab)) {
      // Same-tab: dispatch custom DOM event that page.tsx listens for
      try {
        window.dispatchEvent(new CustomEvent('progress-companion:navigate', {
          detail: { tab },
        }));
      } catch {
        // CustomEvent not available
      }
      // Cross-tab: also broadcast for other open tabs
      try {
        const channel = new BroadcastChannel('progress-companion-sync');
        channel.postMessage({ type: 'TAB_CHANGE', payload: { tab } });
        channel.close();
      } catch {
        // BroadcastChannel not available
      }
    } else if (deepLink.startsWith('/')) {
      // Non-tab routes (e.g., /coach) — dispatch custom event with path.
      // page.tsx handles specific paths like /coach → open coach panel.
      try {
        window.dispatchEvent(new CustomEvent('progress-companion:navigate', {
          detail: { path: deepLink },
        }));
      } catch {
        // CustomEvent not available
      }
    }
  }, []);

  const handleNotificationClick = useCallback((notification: Notification) => {
    // Navigate to deep link, or default to home if no deep link
    navigateToDeepLink(notification.deep_link || '/');
    setIsOpen(false);
  }, [navigateToDeepLink]);

  // Listen for NOTIFICATION_CLICK messages from the service worker
  // (sent when a push notification is clicked while the app is in the background)
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;

    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'NOTIFICATION_CLICK' && event.data?.deepLink) {
        navigateToDeepLink(event.data.deepLink);
      }
    };

    navigator.serviceWorker.addEventListener('message', handleMessage);
    return () => {
      navigator.serviceWorker.removeEventListener('message', handleMessage);
    };
  }, [navigateToDeepLink]);

  // Sync unread count from NotificationCenter to provider state
  const handleUnreadCountChange = useCallback((count: number) => {
    setUnreadCount(count);
  }, []);

  // Refetch unread count from server when panel closes to ensure accuracy
  useEffect(() => {
    if (!isOpen) {
      // Panel just closed — refetch the true count from the server
      apiFetch('/api/notifications?limit=1')
        .then(res => res.ok ? res.json() : null)
        .then(data => { if (data) setUnreadCount(data.unreadCount || 0); })
        .catch(() => {});
    }
  }, [isOpen]);

  const openNotificationCenter = useCallback(() => setIsOpen(true), []);
  const closeNotificationCenter = useCallback(() => setIsOpen(false), []);

  return (
    <NotificationContext.Provider value={{
      unreadCount,
      pushPermission,
      isPushSubscribed,
      requestPushPermission,
      openNotificationCenter,
      closeNotificationCenter,
    }}>
      {children}
      <NotificationCenter
        isOpen={isOpen}
        onClose={closeNotificationCenter}
        onNotificationClick={handleNotificationClick}
        onUnreadCountChange={handleUnreadCountChange}
      />
    </NotificationContext.Provider>
  );
}
