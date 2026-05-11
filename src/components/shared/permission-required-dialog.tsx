'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera,
  MapPin,
  Settings,
  Loader2,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { PermissionType, PermissionStatus } from '@/hooks/use-permission-guard';

// ═══════════════════════════════════════════════════════════════
// Permission Required Dialog
// ═══════════════════════════════════════════════════════════════
// Non-dismissable dialog that keeps showing until the user
// grants the required permission.
//
// Platform-specific behavior:
// - Native (permanently denied): "Open Settings" as primary action
// - Web (desktop Chrome): "I Changed the Setting" re-requests permission
// - PWA (iOS/Android, denied): "Close and reopen the app" — the
//   browser permission prompt will appear again on fresh app open,
//   matching the same flow as camera permission.
// ═══════════════════════════════════════════════════════════════

interface PermissionRequiredDialogProps {
  isOpen: boolean;
  permissionType: PermissionType;
  status: PermissionStatus;
  isChecking: boolean;
  onRetry: () => void;
  onOpenSettings: () => void;
  onForceRetry: () => void;
  isNative: boolean;
  isStandalone: boolean;
  isIOSDevice: boolean;
  isAndroidDevice: boolean;
  onDismiss: () => void;
}

const PERMISSION_CONFIG: Record<PermissionType, {
  icon: typeof Camera;
  title: string;
  description: string;
  deniedWebInstructions: string[];
  featureLabel: string;
}> = {
  camera: {
    icon: Camera,
    title: 'Camera Access Required',
    description: 'To use this feature, Progress Companion needs access to your camera.',
    deniedWebInstructions: [
      'Click the lock/icon next to the address bar',
      'Find "Camera" in the permissions list',
      'Change it to "Allow"',
      'Reload the page',
    ],
    featureLabel: 'camera',
  },
  geolocation: {
    icon: MapPin,
    title: 'Location Access Required',
    description: 'To track your workout route, Progress Companion needs access to your location.',
    deniedWebInstructions: [
      'Click the lock/icon next to the address bar',
      'Find "Location" in the permissions list',
      'Change it to "Allow"',
      'Reload the page',
    ],
    featureLabel: 'location',
  },
};

export function PermissionRequiredDialog({
  isOpen,
  permissionType,
  status,
  isChecking,
  onRetry,
  onOpenSettings,
  onForceRetry,
  isNative,
  isStandalone,
  isIOSDevice,
  isAndroidDevice,
  onDismiss,
}: PermissionRequiredDialogProps) {
  const config = PERMISSION_CONFIG[permissionType];
  const Icon = config.icon;

  const isPermanentlyDenied = status === 'permanently_denied';
  const isDenied = status === 'denied' || isPermanentlyDenied;
  const isUnavailable = status === 'unavailable';

  // iOS PWA context: standalone mode + denied + not native Capacitor
  const isIOSPWA = isIOSDevice && isStandalone && !isNative && isDenied;

  // Android PWA context: standalone mode + denied + not native Capacitor
  const isAndroidPWA = isAndroidDevice && isStandalone && !isNative && isDenied && !isIOSDevice;

  // Any PWA with denied permission (iOS or Android)
  const isPWADenied = (isIOSPWA || isAndroidPWA);

  // Can the system permission prompt actually be shown?
  const canRequest = !isUnavailable && (
    status === 'prompt' ||
    (isNative && !isPermanentlyDenied)
  );

  // Can we re-check the permission status?
  const canRecheck = !isUnavailable;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Backdrop — not clickable (non-dismissable) */}
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Dialog */}
          <motion.div
            className={`
              relative w-full max-w-sm bg-background rounded-3xl
              border border-border/50 shadow-2xl p-6
              max-h-[90vh] overflow-y-auto
            `}
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="permission-dialog-title"
            aria-describedby="permission-dialog-desc"
          >
            {/* Icon with glow */}
            <div className="flex justify-center mb-5">
              <div className="relative">
                <div className="absolute inset-0 rounded-full bg-amber-500/20 blur-xl scale-150 animate-pulse" />
                <div className={`
                  relative w-16 h-16 rounded-full flex items-center justify-center
                  ${isUnavailable
                    ? 'bg-gradient-to-br from-gray-400 to-gray-500'
                    : 'bg-gradient-to-br from-amber-500 to-orange-500'
                  }
                  shadow-lg
                  ${isUnavailable
                    ? 'shadow-gray-500/25'
                    : 'shadow-amber-500/25'
                  }
                `}>
                  {isUnavailable ? (
                    <AlertTriangle className="w-7 h-7 text-white" />
                  ) : (
                    <Icon className="w-7 h-7 text-white" />
                  )}
                </div>
              </div>
            </div>

            {/* Title */}
            <h3 id="permission-dialog-title" className="text-lg font-semibold text-center mb-2">
              {isUnavailable
                ? `${config.featureLabel.charAt(0).toUpperCase() + config.featureLabel.slice(1)} Not Available`
                : config.title
              }
            </h3>

            {/* Description */}
            <p id="permission-dialog-desc" className="text-sm text-muted-foreground text-center leading-relaxed mb-5">
              {isUnavailable
                ? `No ${config.featureLabel} was found on your device. This feature requires a ${config.featureLabel} to work.`
                : isPermanentlyDenied
                  ? `${config.description} You've permanently denied ${config.featureLabel} access. Please enable it in your device settings.`
                  : isDenied
                    ? `${config.description} You previously denied ${config.featureLabel} access.`
                    : config.description
              }
            </p>

            {/* ═══ PWA denied: explanation message ═══ */}
            {isPWADenied && (
              <div className="bg-amber-500/10 rounded-xl p-4 mb-5 border border-amber-500/20">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  You previously denied {config.featureLabel} access. Tap the button below to grant permission.
                </p>
              </div>
            )}

            {/* ═══ Web (non-PWA) instructions when denied ═══ */}
            {!isNative && isDenied && !isUnavailable && !isPWADenied && (
              <div className="bg-amber-500/10 rounded-xl p-4 mb-5 border border-amber-500/20">
                <>
                  <p className="text-xs font-medium text-amber-600 dark:text-amber-400 mb-1">
                    If the permission prompt doesn&apos;t appear:
                  </p>
                  <p className="text-xs text-muted-foreground mb-2">
                    Follow these steps to re-enable {config.featureLabel}:
                  </p>
                  <ol className="space-y-1">
                    {config.deniedWebInstructions.map((step, i) => (
                      <li key={i} className="text-xs text-muted-foreground flex gap-2">
                        <span className="font-medium text-foreground/70 shrink-0">{i + 1}.</span>
                        {step}
                      </li>
                    ))}
                  </ol>
                </>
              </div>
            )}

            {/* ═══ Native: permanently denied instructions ═══ */}
            {isNative && isPermanentlyDenied && (
              <div className="bg-amber-500/10 rounded-xl p-4 mb-5 border border-amber-500/20">
                <p className="text-xs font-medium text-amber-600 dark:text-amber-400 mb-2">
                  Permission was denied
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  You previously denied {config.featureLabel} access. To use this feature, tap the button below to open your device settings and enable {config.featureLabel} for Progress Companion.
                </p>
              </div>
            )}

            {/* ═══ Action buttons ═══ */}
            <div className="space-y-3">

              {/* ── Native permanently denied: Open Settings is PRIMARY ── */}
              {isNative && isPermanentlyDenied ? (
                <>
                  <Button
                    onClick={onOpenSettings}
                    className={`
                      w-full h-11 rounded-xl font-medium
                      bg-gradient-to-r from-emerald-500 to-teal-500
                      hover:from-emerald-600 hover:to-teal-600
                    `}
                  >
                    <span className="flex items-center gap-2">
                      <Settings className="w-4 h-4" />
                      Open Settings
                    </span>
                  </Button>
                  <p className="text-xs text-muted-foreground text-center leading-relaxed">
                    Grant {config.featureLabel} access in Settings, then come back to this app.
                  </p>
                </>
              ) : isPWADenied ? (
                /* ── PWA + denied: call getCurrentPosition() DIRECTLY in onClick ── */
                <>
                  <Button
                    onClick={() => {
                      // CRITICAL: Call getCurrentPosition() DIRECTLY in the onClick
                      // handler with ZERO async operations or state updates before it.
                      // On PWA, the browser requires getCurrentPosition() to be called
                      // synchronously within a user gesture (click). ANY async operation
                      // (even React setState) before the call breaks the gesture context
                      // and causes silent rejection instead of showing the prompt.
                      if (permissionType === 'geolocation' && navigator.geolocation) {
                        navigator.geolocation.getCurrentPosition(
                          () => {
                            // Permission granted — update state through the hook
                            onForceRetry();
                          },
                          (err) => {
                            if (err.code === err.PERMISSION_DENIED) {
                              // Still denied — update state through the hook
                              onForceRetry();
                            } else {
                              // Timeout or other error — might be granted, recheck
                              onForceRetry();
                            }
                          },
                          { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
                        );
                      } else if (permissionType === 'camera' && navigator.mediaDevices) {
                        navigator.mediaDevices.getUserMedia({ video: true, audio: false })
                          .then(stream => {
                            stream.getTracks().forEach(t => t.stop());
                            onForceRetry();
                          })
                          .catch(() => {
                            onForceRetry();
                          });
                      }
                    }}
                    className={`
                      w-full h-11 rounded-xl font-medium
                      bg-gradient-to-r from-emerald-500 to-teal-500
                      hover:from-emerald-600 hover:to-teal-600
                    `}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="w-4 h-4" />
                      Grant Permission
                    </span>
                  </Button>
                </>
              ) : canRequest ? (
                /* ── Grant Permission — system prompt CAN appear ── */
                <Button
                  onClick={onRetry}
                  disabled={isChecking}
                  className={`
                    w-full h-11 rounded-xl font-medium
                    bg-gradient-to-r from-emerald-500 to-teal-500
                    hover:from-emerald-600 hover:to-teal-600
                    disabled:opacity-50
                  `}
                >
                  {isChecking ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Checking...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Grant Permission
                    </span>
                  )}
                </Button>
              ) : canRecheck && !isNative && isDenied ? (
                /* ── Web + denied (non-PWA): can't re-prompt, but can force retry ── */
                <Button
                  onClick={onForceRetry}
                  disabled={isChecking}
                  className={`
                    w-full h-11 rounded-xl font-medium
                    bg-gradient-to-r from-emerald-500 to-teal-500
                    hover:from-emerald-600 hover:to-teal-600
                    disabled:opacity-50
                  `}
                >
                  {isChecking ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Checking...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      I Changed the Setting
                    </span>
                  )}
                </Button>
              ) : null}

              {/* ── Open Settings as secondary for native denied (not permanent) ── */}
              {isNative && isDenied && !isPermanentlyDenied && (
                <Button
                  onClick={onOpenSettings}
                  variant="outline"
                  className="w-full h-11 rounded-xl font-medium border-border/50"
                >
                  <span className="flex items-center gap-2">
                    <Settings className="w-4 h-4" />
                    Open Settings
                  </span>
                </Button>
              )}

              {/* ── Dismiss button — always available as escape hatch ── */}
              <Button
                onClick={onDismiss}
                variant="ghost"
                className="w-full h-10 rounded-xl text-muted-foreground text-sm"
              >
                Continue Without
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default PermissionRequiredDialog;
