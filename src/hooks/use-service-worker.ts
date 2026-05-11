/**
 * Service Worker Registration
 * 
 * Registers and manages the service worker for offline functionality.
 * 
 * @module hooks/use-service-worker
 */

'use client';

import { useEffect, useCallback, useState } from 'react';

interface ServiceWorkerStatus {
  isRegistered: boolean;
  isUpdateAvailable: boolean;
  registration: ServiceWorkerRegistration | null;
  error: string | null;
  update: () => Promise<void>;
  unregister: () => Promise<void>;
}

export function useServiceWorker(): ServiceWorkerStatus {
  const [isRegistered, setIsRegistered] = useState(false);
  const [isUpdateAvailable, setIsUpdateAvailable] = useState(false);
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Register service worker
  useEffect(() => {
    // Skip on Capacitor native — the app bundles all assets and has no service worker.
    // SW registration would fail or cause errors in the WebView environment.
    const isCapacitorNative = typeof window !== 'undefined' &&
      // @ts-expect-error - Capacitor global
      window.Capacitor?.isNativePlatform?.();
    
    if (isCapacitorNative || typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    const registerSW = async () => {
      try {

        const reg = await navigator.serviceWorker.register('/sw.js', {
          scope: '/',
          updateViaCache: 'none', // Always check for SW updates
        });

        setRegistration(reg);
        setIsRegistered(true);

        // Force check for updates immediately
        reg.update().catch(() => {});

        // Check for updates
        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                // Auto-activate the new service worker
                newWorker.postMessage({ type: 'SKIP_WAITING' });
                setIsUpdateAvailable(true);
              }
            });
          }
        });

        // Check for existing waiting worker
        if (reg.waiting) {
          reg.waiting.postMessage({ type: 'SKIP_WAITING' });
          setIsUpdateAvailable(true);
        }

        // Handle messages from service worker
        navigator.serviceWorker.addEventListener('message', (event) => {
          const { type, payload } = event.data || {};
          
          switch (type) {
            case 'QUEUE_MUTATION':
              // The sync provider will handle this
              break;

            case 'PROCESS_SYNC_QUEUE':
              // Dispatch custom event for sync provider
              window.dispatchEvent(new CustomEvent('sw:sync-request'));
              break;
          }
        });

      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to register service worker';
        setError(message);
      }
    };

    // Register after page load
    if (document.readyState === 'complete') {
      registerSW();
    } else {
      window.addEventListener('load', registerSW);
    }

    return () => {
      window.removeEventListener('load', registerSW);
    };
  }, []);

  // Update service worker
  const update = useCallback(async () => {
    if (!registration) return;

    try {
      if (registration.waiting) {
        // Tell the waiting worker to activate
        registration.waiting.postMessage({ type: 'SKIP_WAITING' });
        setIsUpdateAvailable(false);
      } else {
        // Check for updates
        await registration.update();
      }
    } catch (err) {
    }
  }, [registration]);

  // Unregister service worker
  const unregister = useCallback(async () => {
    if (!registration) return;

    try {
      await registration.unregister();
      setIsRegistered(false);
      setRegistration(null);
    } catch (err) {
    }
  }, [registration]);

  // Handle controller change (new version activated)
  // NOTE: The inline script in layout.tsx already handles controllerchange → reload.
  // We do NOT add a second listener here to avoid double-reload.
  // Instead, we expose `isUpdateAvailable` so the UI can prompt the user.
  // The layout.tsx script will handle the actual reload when the new SW takes control.

  return {
    isRegistered,
    isUpdateAvailable,
    registration,
    error,
    update,
    unregister,
  };
}
