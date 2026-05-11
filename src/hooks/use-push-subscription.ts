/**
 * Web Push Subscription Hook
 *
 * Manages the browser push notification lifecycle:
 * 1. Requests notification permission from the user
 * 2. Subscribes to push via pushManager.subscribe() with VAPID key
 * 3. Sends the subscription to the backend (user_devices table)
 * 4. Handles subscription renewal and expiration
 *
 * This hook integrates with the existing notification infrastructure:
 * - Service worker (sw.js) handles incoming push events
 * - /api/notifications/register-device stores the subscription
 * - /api/notifications/process delivers push messages via web-push
 *
 * @module hooks/use-push-subscription
 */

'use client';

import { useEffect, useCallback, useRef, useState } from 'react';
import { apiFetch } from '@/lib/mobile-api';
import { rememberGrantedPermission, isPermissionRemembered, forgetGrantedPermission } from '@/lib/mobile-storage';

// ═══════════════════════════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════════════════════════

export type PushPermissionStatus = 'default' | 'granted' | 'denied';

/** Serializable push subscription data (from PushSubscription.toJSON()) */
interface PushSubscriptionData {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

interface PushSubscriptionState {
  isSupported: boolean;
  permission: PushPermissionStatus;
  isSubscribed: boolean;
  isSubscribing: boolean;
  error: string | null;
}

// ═══════════════════════════════════════════════════════════════════════════════
// VAPID Public Key
// ═══════════════════════════════════════════════════════════════════════════════

function getVapidPublicKey(): string | null {
  if (typeof window === 'undefined') return null;
  return process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || null;
}

/**
 * Convert a base64 string to Uint8Array for the applicationServerKey.
 * VAPID keys are base64url-encoded; this handles both standard and url-safe base64.
 */
function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

// ═══════════════════════════════════════════════════════════════════════════════
// Hook
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Hook to manage Web Push subscriptions.
 *
 * Automatically subscribes after the service worker is registered
 * and the user has granted notification permission.
 *
 * Usage:
 * ```tsx
 * const { isSubscribed, permission, requestPermission, subscribe } = usePushSubscription();
 * ```
 */
export function usePushSubscription() {
  const [state, setState] = useState<PushSubscriptionState>({
    isSupported: false,
    permission: 'default',
    isSubscribed: false,
    isSubscribing: false,
    error: null,
  });

  const subscriptionRef = useRef<globalThis.PushSubscription | null>(null);
  const subscribeAttemptedRef = useRef(false);

  // Check support and current permission on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Skip on Capacitor native — push uses FCM/APNs there, not Web Push
    const isCapacitorNative = 
      // @ts-expect-error - Capacitor global
      window.Capacitor?.isNativePlatform?.();

    const isSupported = !isCapacitorNative && 
      'serviceWorker' in navigator && 
      'PushManager' in window && 
      'Notification' in window;

    setState(prev => ({
      ...prev,
      isSupported,
      permission: isSupported ? Notification.permission as PushPermissionStatus : 'denied',
    }));
  }, []);

  /**
   * Send the push subscription to the backend for storage.
   * The subscription is stored as a JSON string in user_devices.device_token.
   */
  const sendSubscriptionToServer = useCallback(async (
    subscription: PushSubscriptionData
  ): Promise<boolean> => {
    try {
      const response = await apiFetch('/api/notifications/register-device', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          device_token: JSON.stringify(subscription),
          device_type: 'web',
          device_name: `${navigator.userAgent.includes('Chrome') ? 'Chrome' : 
                        navigator.userAgent.includes('Firefox') ? 'Firefox' : 
                        navigator.userAgent.includes('Safari') ? 'Safari' : 'Browser'} (${navigator.platform})`,
        }),
      });

      const result = await response.json();
      return result.success === true;
    } catch (error) {
      return false;
    }
  }, []);

  /**
   * Subscribe to push notifications.
   * Called after permission is granted and service worker is ready.
   */
  const subscribe = useCallback(async (): Promise<boolean> => {
    const vapidKey = getVapidPublicKey();
    if (!vapidKey) {
      setState(prev => ({ ...prev, error: 'Push notifications not configured' }));
      return false;
    }

    if (!state.isSupported) {
      return false;
    }

    setState(prev => ({ ...prev, isSubscribing: true, error: null }));

    try {
      // Wait for service worker to be ready
      const registration = await navigator.serviceWorker.ready;

      // Subscribe with VAPID key
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true, // Required: all push messages must show a notification
        applicationServerKey: urlBase64ToUint8Array(vapidKey) as BufferSource,
      });

      // Convert to serializable format
      const subscriptionJSON = subscription.toJSON();

      if (!subscriptionJSON.endpoint || !subscriptionJSON.keys?.p256dh || !subscriptionJSON.keys?.auth) {
        throw new Error('Incomplete push subscription received');
      }

      // Store locally for renewal checks
      subscriptionRef.current = subscription;

      // Send to backend
      const sent = await sendSubscriptionToServer(subscriptionJSON as PushSubscriptionData);

      if (sent) {
        setState(prev => ({
          ...prev,
          isSubscribed: true,
          isSubscribing: false,
          permission: 'granted',
        }));
        return true;
      } else {
        setState(prev => ({
          ...prev,
          isSubscribing: false,
          error: 'Failed to register push subscription',
        }));
        return false;
      }
    } catch (error: any) {
      // Handle specific errors
      if (error.name === 'NotAllowedError') {
        setState(prev => ({
          ...prev,
          isSubscribing: false,
          permission: 'denied',
          error: 'Notification permission denied',
        }));
      } else if (error.name === 'AbortError') {
        setState(prev => ({
          ...prev,
          isSubscribing: false,
          error: 'Subscription aborted',
        }));
      } else {
        setState(prev => ({
          ...prev,
          isSubscribing: false,
          error: error.message || 'Failed to subscribe to push',
        }));
      }
      return false;
    }
  }, [state.isSupported, sendSubscriptionToServer]);

  /**
   * Request notification permission from the user.
   * On grant, automatically subscribes to push.
   */
  const requestPermission = useCallback(async (): Promise<PushPermissionStatus> => {
    if (!state.isSupported) return 'denied';

    try {
      // If user previously granted notifications, verify with OS first
      // to avoid re-prompting
      const remembered = await isPermissionRemembered('notifications');
      if (remembered && Notification.permission === 'granted') {
        setState(prev => ({ ...prev, permission: 'granted' }));
        return 'granted';
      }

      const permission = await Notification.requestPermission();
      const status = permission as PushPermissionStatus;

      setState(prev => ({ ...prev, permission: status }));

      if (status === 'granted') {
        // User accepted — remember it
        await rememberGrantedPermission('notifications');
        // Auto-subscribe after permission is granted
        await subscribe();
      } else if (status === 'denied') {
        // User denied at OS level — forget any stale memory
        await forgetGrantedPermission('notifications');
      }

      return status;
    } catch (error) {
      setState(prev => ({ ...prev, permission: 'denied' }));
      return 'denied';
    }
  }, [state.isSupported, subscribe]);

  /**
   * Unsubscribe from push notifications.
   */
  const unsubscribe = useCallback(async (): Promise<boolean> => {
    try {
      if (subscriptionRef.current) {
        await subscriptionRef.current.unsubscribe();
        subscriptionRef.current = null;
      }

      setState(prev => ({
        ...prev,
        isSubscribed: false,
        permission: Notification.permission as PushPermissionStatus,
      }));

      return true;
    } catch (error) {
      return false;
    }
  }, []);

  // ═════════════════════════════════════════════════════════════════════════
  // Auto-subscribe: When permission is already granted and SW is ready,
  // subscribe automatically on mount. This handles returning users who
  // already granted permission in a previous session.
  // ═════════════════════════════════════════════════════════════════════════
  useEffect(() => {
    if (!state.isSupported || subscribeAttemptedRef.current) return;
    if (state.permission !== 'granted') return;

    // Check if already subscribed via the service worker
    const checkAndSubscribe = async () => {
      subscribeAttemptedRef.current = true;

      try {
        const registration = await navigator.serviceWorker.ready;
        const existingSubscription = await registration.pushManager.getSubscription();

        if (existingSubscription) {
          // Already subscribed — verify with server
          const subJSON = existingSubscription.toJSON();
          subscriptionRef.current = existingSubscription;

          // Refresh the subscription with the server (in case it expired/changed)
          await sendSubscriptionToServer(subJSON as PushSubscriptionData);

          setState(prev => ({ ...prev, isSubscribed: true }));
        } else {
          // Permission granted but not subscribed — subscribe now
          await subscribe();
        }
      } catch (error) {
      }
    };

    // Small delay to ensure SW is fully activated
    const timer = setTimeout(checkAndSubscribe, 2000);
    return () => clearTimeout(timer);
  }, [state.isSupported, state.permission, subscribe, sendSubscriptionToServer]);

  // ═════════════════════════════════════════════════════════════════════════
  // Subscription renewal: Listen for pushsubscriptionchange events.
  // Browsers may rotate subscription keys; we need to update the server.
  // ═════════════════════════════════════════════════════════════════════════
  useEffect(() => {
    if (!state.isSupported) return;
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;

    const handleSubscriptionChange = async () => {
      try {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();

        if (subscription) {
          const subJSON = subscription.toJSON();
          subscriptionRef.current = subscription;
          await sendSubscriptionToServer(subJSON as PushSubscriptionData);
        }
      } catch (error) {
      }
    };

    // Listen for the event on the service worker registration
    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data?.type === 'PUSH_SUBSCRIPTION_CHANGE') {
        handleSubscriptionChange();
      }
    });

    // Also listen directly (some browsers fire this on the navigator)
    if ('onpushsubscriptionchange' in navigator) {
      // @ts-expect-error - non-standard but supported in some browsers
      navigator.addEventListener('pushsubscriptionchange', handleSubscriptionChange);
    }
  }, [state.isSupported, sendSubscriptionToServer]);

  return {
    isSupported: state.isSupported,
    permission: state.permission,
    isSubscribed: state.isSubscribed,
    isSubscribing: state.isSubscribing,
    error: state.error,
    requestPermission,
    subscribe,
    unsubscribe,
  };
}
