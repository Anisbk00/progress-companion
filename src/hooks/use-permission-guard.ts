'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  rememberGrantedPermission,
  forgetGrantedPermission,
  isPermissionRemembered,
  type RememberedPermissionType,
} from '@/lib/mobile-storage';

// ═══════════════════════════════════════════════════════════════
// Permission Guard Hook
// ═══════════════════════════════════════════════════════════════
// Persistent permission request system for Camera & Location.
// When a feature needs a permission and it's not granted,
// the dialog keeps showing until the user grants it.
//
// Platform behavior:
// - Web (desktop browser): Once denied, browser blocks re-prompting.
//   Dialog shows instructions to enable in browser settings.
// - Web PWA (iOS, added to Home Screen): Same as web, but cannot
//   open Safari settings programmatically. Shows step-by-step
//   instructions to go to iOS Settings > Location Services.
// - Web PWA (Android, added to Home Screen): Same as web, but
//   shows instructions for Chrome site settings.
// - Native (Capacitor): Can re-request unless permanently denied.
//   For permanently denied, directs user to app settings via
//   native AppSettingsPlugin (opens Android Settings directly).
//
// KEY FIX: forceRetry() now DIRECTLY calls getCurrentPosition()/
// getUserMedia() instead of going through request() which checks
// checkStatus() first. On PWA, the Permissions API may lag behind
// the actual OS-level permission change, so checkStatus() would
// still return 'denied' even after the user changed the setting.
// By calling the API directly, we let the browser re-evaluate
// the actual permission at the OS level.
// ═══════════════════════════════════════════════════════════════

export type PermissionType = 'camera' | 'geolocation';

/** Map PermissionType to RememberedPermissionType for storage. */
const PERM_STORAGE_MAP: Record<PermissionType, RememberedPermissionType> = {
  camera: 'camera',
  geolocation: 'geolocation',
};
export type PermissionStatus = 'prompt' | 'granted' | 'denied' | 'permanently_denied' | 'unavailable';

export interface UsePermissionGuardReturn {
  /** Current permission status */
  status: PermissionStatus;
  /** True while checking permission status */
  isChecking: boolean;
  /**
   * Request the permission. Returns true if granted.
   * If not granted, sets `showDialog = true` automatically.
   */
  request: () => Promise<boolean>;
  /** Whether the persistent permission dialog should be shown */
  showDialog: boolean;
  /** Re-check the current permission status */
  checkStatus: () => Promise<PermissionStatus>;
  /** Open the system app settings (native only, no-op on web) */
  openSettings: () => Promise<void>;
  /** Whether running on a native Capacitor platform */
  isNative: boolean;
  /** Whether running as a standalone PWA (Add to Home Screen) */
  isStandalone: boolean;
  /** Whether running on iOS */
  isIOSDevice: boolean;
  /** Whether running on Android (web/PWA) */
  isAndroidDevice: boolean;
  /** Dismiss the dialog (user chose to continue without permission) */
  dismiss: () => void;
  /**
   * Force a fresh re-attempt at the permission API.
   * DIRECTLY calls getCurrentPosition()/getUserMedia() without
   * first checking the Permissions API. This is crucial for PWA
   * where the Permissions API may not reflect OS-level changes
   * (e.g., user changed Location in iOS Settings). The actual
   * API call forces the browser to re-evaluate the real permission.
   */
  forceRetry: () => Promise<boolean>;
}

function isCapacitorNative(): boolean {
  if (typeof window === 'undefined') return false;
  return !!(window as any).Capacitor?.isNativePlatform?.();
}

function isStandalonePWA(): boolean {
  if (typeof window === 'undefined') return false;
  // iOS Safari standalone mode (Add to Home Screen)
  return !!(window as any).navigator?.standalone
    || window.matchMedia('(display-mode: standalone)').matches;
}

function isIOS(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent);
}

function isAndroid(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android/.test(navigator.userAgent);
}

export function usePermissionGuard(type: PermissionType): UsePermissionGuardReturn {
  const [status, setStatus] = useState<PermissionStatus>('prompt');
  const [isChecking, setIsChecking] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const isNative = isCapacitorNative();
  const isStandalone = isStandalonePWA();
  const isIOSDevice = isIOS();
  const isAndroidDevice = isAndroid();
  const mountedRef = useRef(true);
  // Track if we've already gotten an instant PERMISSION_DENIED rejection.
  // Prevents infinite retry loop when Permissions API is unavailable
  // (e.g., iOS Safari) and checkStatus() incorrectly returns 'prompt'.
  const webDeniedRef = useRef(false);

  // Cleanup on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  // ── Persist granted status & clean up revoked status ───────
  // Called whenever we definitively know the OS-level permission state.
  const persistGrantedStatus = useCallback(async (currentStatus: PermissionStatus) => {
    if (currentStatus === 'granted') {
      // User accepted — remember it
      await rememberGrantedPermission(PERM_STORAGE_MAP[type]);
    } else if (currentStatus === 'denied' || currentStatus === 'permanently_denied') {
      // OS says not granted — if we previously remembered it, forget it
      // (user may have revoked at OS level)
      const remembered = await isPermissionRemembered(PERM_STORAGE_MAP[type]);
      if (remembered) {
        await forgetGrantedPermission(PERM_STORAGE_MAP[type]);
      }
    }
  }, [type]);

  // ── Check permission status ──────────────────────────────
  const checkStatus = useCallback(async (): Promise<PermissionStatus> => {
    // Native (Capacitor) path
    if (isNative) {
      try {
        if (type === 'geolocation') {
          const { Geolocation } = await import('@capacitor/geolocation');
          const result = await Geolocation.checkPermissions();
          const locState = result.location;

          // Permission granted — either fine or coarse location is enough
          if (locState === 'granted' || result.coarseLocation === 'granted') {
            if (mountedRef.current) {
              setStatus('granted');
              setShowDialog(prev => prev ? false : prev);
            }
            persistGrantedStatus('granted');
            return 'granted';
          }

          // On Android, 'denied' from checkPermissions() means permanently denied.
          // The user cannot be re-asked — they must go to app Settings.
          if (locState === 'denied') {
            if (mountedRef.current) setStatus('permanently_denied');
            return 'permanently_denied';
          }

          // 'prompt-with-rationale' = user denied once but can be asked again.
          // This is NOT permanent — the system dialog CAN be shown again.
          // Map it to 'denied' so the dialog shows but still allows re-request.
          if (locState === 'prompt-with-rationale') {
            if (mountedRef.current) setStatus('denied');
            return 'denied';
          }

          // 'prompt' = never asked, can request
          if (mountedRef.current) setStatus('prompt');
          return 'prompt';
        }

        if (type === 'camera') {
          const { Camera } = await import('@capacitor/camera');
          const result = await Camera.checkPermissions();
          const camState = result.camera;
          if (camState === 'granted') {
            if (mountedRef.current) {
              setStatus('granted');
              setShowDialog(prev => prev ? false : prev);
            }
            persistGrantedStatus('granted');
            return 'granted';
          }
          // On Android, 'denied' from checkPermissions() means permanently denied.
          if (camState === 'denied') {
            if (mountedRef.current) setStatus('permanently_denied');
            return 'permanently_denied';
          }
          // 'prompt-with-rationale' = user denied once but can be asked again
          if (camState === 'prompt-with-rationale') {
            if (mountedRef.current) setStatus('denied');
            return 'denied';
          }
          // 'prompt' — can request
          if (mountedRef.current) setStatus('prompt');
          return 'prompt';
        }
      } catch {
        // Fallback to web API
      }
    }

    // If we've already detected a web denial via API rejection,
    // trust that over the Permissions API (which may be unreliable on iOS).
    if (webDeniedRef.current) {
      if (mountedRef.current) setStatus('denied');
      return 'denied';
    }

    // Web path — use Permissions API
    if (typeof navigator !== 'undefined' && navigator.permissions) {
      try {
        const permissionName = type === 'camera' ? 'camera' : 'geolocation';
        const result = await navigator.permissions.query({ name: permissionName as PermissionName });
        const state = result.state as 'prompt' | 'granted' | 'denied';

        if (state === 'granted') {
          if (mountedRef.current) {
            setStatus('granted');
            setShowDialog(prev => prev ? false : prev);
          }
          persistGrantedStatus('granted');
          return 'granted';
        }

        if (state === 'denied') {
          if (mountedRef.current) setStatus('denied');
          persistGrantedStatus('denied');
          return 'denied';
        }

        if (mountedRef.current) setStatus('prompt');
        return 'prompt';
      } catch {
        // Permissions API not supported for this type (Safari + camera)
        // Fall through to 'prompt' — we'll find out when we try to request
      }
    }

    if (mountedRef.current) setStatus('prompt');
    return 'prompt';
  }, [type, isNative, persistGrantedStatus]);

  // ── Directly attempt the web permission API ──────────────
  // This bypasses checkStatus() and directly calls
  // getCurrentPosition()/getUserMedia(). Used by forceRetry()
  // because on PWA, the Permissions API may not reflect OS-level
  // changes (e.g., user changed Location in iOS Settings) until
  // the page is refreshed. The actual API call forces the browser
  // to re-evaluate the real OS-level permission.
  const directWebAttempt = useCallback(async (): Promise<boolean> => {
    if (type === 'camera') {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
        stream.getTracks().forEach(track => track.stop());
        if (mountedRef.current) {
          setStatus('granted');
          setShowDialog(false);
        }
        webDeniedRef.current = false;
        persistGrantedStatus('granted');
        return true;
      } catch (err: any) {
        if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
          webDeniedRef.current = true;
          if (mountedRef.current) {
            setStatus('denied');
            setShowDialog(true);
          }
          return false;
        }
        if (mountedRef.current) {
          setStatus('unavailable');
          setShowDialog(true);
        }
        return false;
      }
    }

    if (type === 'geolocation') {
      try {
        await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0,
          });
        });
        if (mountedRef.current) {
          setStatus('granted');
          setShowDialog(false);
        }
        webDeniedRef.current = false;
        persistGrantedStatus('granted');
        return true;
      } catch (err: any) {
        if (err?.code === err?.PERMISSION_DENIED || err?.code === 1) {
          webDeniedRef.current = true;
          if (mountedRef.current) {
            setStatus('denied');
            setShowDialog(true);
          }
          persistGrantedStatus('denied');
          return false;
        }
        // Timeout or position unavailable — permission was likely granted
        if (mountedRef.current) {
          setStatus('granted');
          setShowDialog(false);
        }
        webDeniedRef.current = false;
        persistGrantedStatus('granted');
        return true;
      }
    }

    return false;
  }, [type, persistGrantedStatus]);

  // ── Open system settings ──────────────────────────────────
  // Declared before `request` because `request` calls openSettings()
  // when the user permanently denies a permission on native.
  const openSettings = useCallback(async () => {
    if (isNative) {
      try {
        // Primary: Use our native AppSettings plugin which directly
        // fires the Android intent via native Java code.
        const AppSettings = (await import('@/plugins/AppSettings')).default;
        await AppSettings.open();
      } catch {
        // Fallback for iOS: app-settings: URL scheme
        try {
          const { Capacitor } = await import('@capacitor/core');
          const platform = Capacitor.getPlatform();
          if (platform === 'ios') {
            window.open('app-settings:', '_system');
          }
        } catch {
          // Cannot open settings — no-op
        }
      }
      return;
    }

    // ── PWA / Web path ──
    // Once location is denied on PWA, getCurrentPosition() will ALWAYS
    // instantly reject. The ONLY way to re-enable is through OS/browser settings.
    if (isAndroidDevice) {
      try {
        const origin = window.location.origin;
        // Open in Chrome browser — the user can then tap the lock/icon
        // in the address bar → Site settings → Location → Allow
        window.open(origin, '_blank', 'noopener');
      } catch {
        // Can't open — show instructions instead
      }
    } else if (isIOSDevice) {
      // iOS PWA: open the site in Safari where the user can manage
      // permissions. From Safari they can tap the AA/lock icon → 
      // Website Settings → Location → Allow.
      try {
        const origin = window.location.origin;
        window.open(origin, '_blank');
      } catch {
        // Can't open — show instructions instead
      }
    }
  }, [isNative, isAndroidDevice, isIOSDevice]);

  // ── Request permission ───────────────────────────────────
  const request = useCallback(async (): Promise<boolean> => {
    setIsChecking(true);

    try {
      // ── Fast path: if we previously remembered this permission as granted,
      // verify with the OS first. If OS confirms granted, skip the prompt entirely.
      // This prevents re-prompting the user for a permission they already accepted.
      const remembered = await isPermissionRemembered(PERM_STORAGE_MAP[type]);
      if (remembered) {
        const osStatus = await checkStatus();
        if (osStatus === 'granted') {
          // OS confirms still granted — no need to re-prompt
          if (mountedRef.current) setShowDialog(false);
          return true;
        }
        // OS says not granted anymore (user revoked at system level).
        // Fall through to normal request flow and forget the stale memory.
        // persistGrantedStatus will clean up the memory when the new result comes in.
      }

      // ── Native (Capacitor) path ──
      if (isNative) {
        try {
          if (type === 'geolocation') {
            const { Geolocation } = await import('@capacitor/geolocation');
            const result = await Geolocation.requestPermissions();
            if (result.location === 'granted' || result.coarseLocation === 'granted') {
              if (mountedRef.current) {
                setStatus('granted');
                setShowDialog(false);
              }
              persistGrantedStatus('granted');
              return true;
            }
            if (result.location === 'denied') {
              // CRITICAL: 'denied' from requestPermissions() is AMBIGUOUS on Android.
              // It could be a first denial (can ask again) or permanent (cannot ask).
              // Use checkPermissions() to disambiguate:
              // - 'denied' from checkPermissions() = truly permanent → open Settings directly
              // - 'prompt-with-rationale' from checkPermissions() = can ask again → retry once
              const checkResult = await Geolocation.checkPermissions();
              if (checkResult.location === 'denied') {
                // Permanently denied — open Settings directly so the user can grant.
                // Do NOT show the custom dialog — it blocks the user without giving
                // them any way to grant. Opening Settings is the ONLY way to grant
                // a permanently denied permission on Android.
                if (mountedRef.current) {
                  setStatus('permanently_denied');
                }
                // Open settings directly — gives the user the ability to grant
                openSettings();
                return false;
              } else {
                // First denial (prompt-with-rationale) — can re-request.
                // Try requesting ONE more time — the system dialog will show again.
                const retryResult = await Geolocation.requestPermissions();
                if (retryResult.location === 'granted' || retryResult.coarseLocation === 'granted') {
                  if (mountedRef.current) {
                    setStatus('granted');
                    setShowDialog(false);
                  }
                  persistGrantedStatus('granted');
                  return true;
                }
                // Second denial — now permanently denied, open Settings directly
                const recheck = await Geolocation.checkPermissions();
                if (recheck.location === 'denied') {
                  if (mountedRef.current) {
                    setStatus('permanently_denied');
                  }
                  openSettings();
                  return false;
                }
                // Still prompt-with-rationale — open Settings so user can grant
                if (mountedRef.current) {
                  setStatus('denied');
                }
                openSettings();
                return false;
              }
            }
            // 'prompt-with-rationale' — user denied but can be asked again
            // Try requesting again — the system dialog should show
            const retryResult = await Geolocation.requestPermissions();
            if (retryResult.location === 'granted' || retryResult.coarseLocation === 'granted') {
              if (mountedRef.current) {
                setStatus('granted');
                setShowDialog(false);
              }
              persistGrantedStatus('granted');
              return true;
            }
            // Still denied — open Settings
            if (mountedRef.current) {
              setStatus('denied');
            }
            openSettings();
            return false;
          }

          if (type === 'camera') {
            const { Camera } = await import('@capacitor/camera');
            const result = await Camera.requestPermissions();
            if (result.camera === 'granted') {
              if (mountedRef.current) {
                setStatus('granted');
                setShowDialog(false);
              }
              persistGrantedStatus('granted');
              return true;
            }
            if (result.camera === 'denied') {
              // Same disambiguation as geolocation — check if truly permanent
              const checkResult = await Camera.checkPermissions();
              if (checkResult.camera === 'denied') {
                // Truly permanently denied
                if (mountedRef.current) {
                  setStatus('permanently_denied');
                  setShowDialog(true);
                }
              } else {
                // First denial — can re-request
                if (mountedRef.current) {
                  setStatus('denied');
                  setShowDialog(true);
                }
              }
              return false;
            }
            if (mountedRef.current) {
              setStatus('denied');
              setShowDialog(true);
            }
            return false;
          }
        } catch {
          // Capacitor API failed — fall through to web
        }
      }

      // ── Web path ──
      // On PWA (standalone mode), call getCurrentPosition()/getUserMedia()
      // IMMEDIATELY without any preceding await. Chrome requires these APIs
      // to be called within a user gesture context (transient activation).
      // Even a single await (like checkStatus()) breaks the gesture chain,
      // causing the browser to silently reject instead of showing the prompt.
      if (isStandalone && !isNative) {
        webDeniedRef.current = false;
        return directWebAttempt();
      }

      // Non-PWA web: check status first (gesture context isn't critical here
      // since desktop Chrome shows the prompt even with a slight delay)
      const currentStatus = await checkStatus();
      if (currentStatus === 'granted') {
        if (mountedRef.current) setShowDialog(false);
        return true;
      }

      // On regular web (desktop Chrome), if permission is 'denied', the
      // browser will NOT re-show the permission prompt. getCurrentPosition/
      // getUserMedia silently fail immediately. So we must NOT try to request
      // again — instead the dialog shows instructions for the user to change
      // the setting manually in their browser, then use forceRetry.
      if (currentStatus === 'denied') {
        if (mountedRef.current) {
          setStatus('denied');
          setShowDialog(true);
        }
        return false;
      }

      // If we previously got an instant rejection and the Permissions API
      // doesn't work (returns 'prompt' even though it's denied), don't
      // try the API call again — it will just instantly reject again.
      // EXCEPTION: For geolocation, always try when the user explicitly
      // clicks "Grant Permission" — on some PWA/device combos, the
      // browser may re-show the prompt even after a previous denial.
      if (webDeniedRef.current && type !== 'geolocation') {
        if (mountedRef.current) {
          setStatus('denied');
          setShowDialog(true);
        }
        return false;
      }
      // For geolocation with webDeniedRef, reset and try direct attempt.
      // The user explicitly clicked "Grant Permission" — give the browser
      // a chance to show the prompt again.
      if (webDeniedRef.current && type === 'geolocation') {
        webDeniedRef.current = false;
        return directWebAttempt();
      }

      // Status is 'prompt' — the browser SHOULD show a permission prompt.
      // Try to request by actually calling the API (triggers browser prompt)
      return directWebAttempt();
    } finally {
      if (mountedRef.current) setIsChecking(false);
    }
  }, [type, isNative, isStandalone, checkStatus, directWebAttempt, persistGrantedStatus, openSettings]);

  // ── Force Retry (directly re-attempt the API call) ────────
  // This is the key fix for PWA (iOS & Android): when the user
  // changes the permission setting in OS Settings and comes back,
  // the browser's Permissions API may still report 'denied' because
  // it hasn't refreshed. But the actual API call (getCurrentPosition/
  // getUserMedia) forces the browser to re-check at the OS level.
  // So we BYPASS checkStatus() and directly try the API.
  const forceRetry = useCallback(async (): Promise<boolean> => {
    setIsChecking(true);
    try {
      // For native platforms, use the normal request path
      if (isNative) {
        return request();
      }

      // For web/PWA: directly attempt the API call.
      // Reset the cached denial state first.
      webDeniedRef.current = false;
      return directWebAttempt();
    } finally {
      if (mountedRef.current) setIsChecking(false);
    }
  }, [isNative, request, directWebAttempt]);

  // ── Dismiss dialog ────────────────────────────────────────
  const dismiss = useCallback(() => {
    if (mountedRef.current) setShowDialog(false);
  }, []);

  // ── Check on mount ───────────────────────────────────────
  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  // ── Listen for permission state changes (web) ──────────────
  // The Permissions API fires a 'change' event when the user changes
  // the permission setting in the browser. This lets us auto-detect
  // when the user grants the permission after seeing the instructions.
  useEffect(() => {
    if (isNative) return;
    if (typeof navigator === 'undefined' || !navigator.permissions) return;

    const permissionName = type === 'camera' ? 'camera' : 'geolocation';
    let domPermissionStatus: globalThis.PermissionStatus | null = null;

    navigator.permissions.query({ name: permissionName as PermissionName })
      .then(permStatus => {
        domPermissionStatus = permStatus;
        const handler = () => {
          checkStatus().then(newStatus => {
            if (newStatus === 'granted' && mountedRef.current) {
              setShowDialog(false);
            }
          });
        };
        permStatus.addEventListener('change', handler);
      })
      .catch(() => {
        // Permissions API not supported for this type
      });

    return () => {
      // Note: we can't properly remove the handler since we don't keep
      // a reference, but the PermissionStatus object gets GC'd anyway
      // when the effect cleans up and nothing references it.
      domPermissionStatus = null;
    };
  }, [type, isNative, checkStatus]);

  // ── Re-check on visibility change (user may have changed settings) ──
  // On PWA, we must NOT call forceRetry() here because getCurrentPosition()
  // called without user gesture consumes the browser's one-time permission
  // prompt opportunity. On PWA restart, the browser is willing to re-show
  // the prompt, but only for user-initiated calls. Background calls get
  // instantly rejected and waste the chance.
  // Instead, use checkStatus() which only queries the Permissions API —
  // it won't trigger a browser prompt but will detect if the user already
  // granted the permission in Chrome site settings.
  useEffect(() => {
    // For geolocation: listen when status is denied (not just showDialog)
    // For camera: listen when dialog is open
    const shouldListen = type === 'geolocation'
      ? (status === 'denied' || status === 'permanently_denied')
      : showDialog;
    if (!shouldListen) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        // Always use checkStatus() — it only reads the Permissions API
        // and won't consume the browser's permission prompt opportunity.
        // The Permissions API 'change' event listener handles detection
        // when the user grants in Chrome settings.
        checkStatus().then(newStatus => {
          if (newStatus === 'granted' && mountedRef.current) {
            setStatus('granted');
            setShowDialog(false);
          }
        });
      }
    };

    // Also listen for focus (desktop browser where user changed settings in another tab)
    const handleFocus = () => {
      checkStatus().then(newStatus => {
        if (newStatus === 'granted' && mountedRef.current) {
          setStatus('granted');
          setShowDialog(false);
        }
      });
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [showDialog, status, type, checkStatus]);

  // ── Periodic re-check when permission is needed ──────────────
  // Uses checkStatus() (Permissions API only) — NOT forceRetry().
  // Calling getCurrentPosition()/getUserMedia() in the background
  // consumes the browser's permission prompt opportunity on PWA.
  // The prompt must only be triggered by user interaction.
  useEffect(() => {
    // For geolocation: poll when status is denied
    // For camera: poll when dialog is open
    const shouldPoll = type === 'geolocation'
      ? (status === 'denied' || status === 'permanently_denied')
      : showDialog;
    if (!shouldPoll) return;

    const interval = setInterval(() => {
      // Only use checkStatus() — reads Permissions API without
      // triggering a browser permission prompt.
      checkStatus().then(newStatus => {
        if (newStatus === 'granted' && mountedRef.current) {
          setStatus('granted');
          setShowDialog(false);
        }
      });
    }, 3000); // Re-check every 3 seconds

    return () => clearInterval(interval);
  }, [showDialog, status, type, checkStatus]);

  // ── Native geolocation: detect when user grants permission in Settings ──
  // For native geolocation, we open Settings directly instead of showing a dialog.
  // This effect detects when the user comes back from Settings and checks if
  // they granted the permission. If they did, update status. If not, just
  // update the status — the next time they try to use the feature, request()
  // will open Settings again.
  useEffect(() => {
    // Only for native geolocation where permission is not granted
    if (!isNative || type !== 'geolocation') return;
    if (status === 'granted') return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        // User came back from Settings — check if they granted the permission
        checkStatus().then(newStatus => {
          if (newStatus === 'granted' && mountedRef.current) {
            setStatus('granted');
            setShowDialog(false);
          }
          // If still not granted, don't auto-open Settings again.
          // The user will be prompted next time they try to use the feature.
        });
      }
    };

    const handleFocus = () => {
      checkStatus().then(newStatus => {
        if (newStatus === 'granted' && mountedRef.current) {
          setStatus('granted');
          setShowDialog(false);
        }
      });
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [isNative, type, status, checkStatus]);

  return {
    status,
    isChecking,
    request,
    showDialog,
    checkStatus,
    openSettings,
    isNative,
    isStandalone,
    isIOSDevice,
    isAndroidDevice,
    dismiss,
    forceRetry,
  };
}
