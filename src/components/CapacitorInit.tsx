'use client';

/**
 * CapacitorInit – Client component that bootstraps Capacitor-specific
 * behaviour when the app is running inside a native shell.
 *
 * Drop this component into the root layout so it runs once on mount.
 * On web it's a no-op (renders nothing).
 */

import { useEffect } from 'react';
import { isNative, isAndroid, isIOS } from '@/lib/capacitor';
import { rememberGrantedPermission, isPermissionRemembered } from '@/lib/mobile-storage';

/**
 * Determine if the current theme has a light background.
 * Used to switch StatusBar between dark/light icons accordingly.
 */
function isLightTheme(): boolean {
  if (typeof document === 'undefined') return false;
  const html = document.documentElement;
  const theme = html.getAttribute('data-theme') || html.className;
  return ['light', 'gymgirl', 'white'].some(t => theme.includes(t));
}

/**
 * Update StatusBar style and background color to match the active theme.
 * On native platforms the WebView extends behind the status bar (overlaysWebView: true),
 * so we keep the status bar background transparent to let the web content show through.
 */
async function syncStatusBar(): Promise<void> {
  try {
    const { StatusBar, Style } = await import('@capacitor/status-bar');
    const light = isLightTheme();
    // Style.Light = white icons (for dark backgrounds)
    // Style.Dark = dark icons (for light backgrounds)
    await StatusBar.setStyle({ style: light ? Style.Dark : Style.Light });
    // Set overlaysWebView so web content extends behind the status bar — true edge-to-edge feel
    await StatusBar.setOverlaysWebView({ overlay: true });
    // Always transparent — web content shows through
    if (isAndroid) {
      await StatusBar.setBackgroundColor({ color: '#00000000' }); // transparent
    }
  } catch {
    // StatusBar not available (web)
  }
}

export function CapacitorInit() {
  useEffect(() => {
    if (!isNative) return;

    let cleanupFns: Array<() => void> = [];

    async function bootstrap() {
      // ── Hide native splash AFTER React splash is visible ─────
      // The native splash screen is already showing from app launch
      // (capacitor.config.ts: launchAutoHide: false).
      // We do NOT call SplashScreen.show() again — that would re-show
      // the native splash with autoHide:false, and if .hide() fails,
      // the native splash covers the WebView permanently (stuck logo).
      // Instead, we just wait for React to render its themed splash,
      // then hide the native one to reveal it underneath.
      await new Promise(resolve => setTimeout(resolve, 300));
      try {
        const { SplashScreen } = await import('@capacitor/splash-screen');
        await SplashScreen.hide({ fadeOutDuration: 0 }); // Instant swap — React splash is underneath
      } catch (e) {
        // Silently ignore on web or if already hidden
      }

      // ── Safety: Force-hide native splash after 5s (prevents stuck logo) ──
      // If the first hide() call failed for any reason, this backup call
      // ensures the native splash doesn't cover the WebView forever.
      setTimeout(async () => {
        try {
          const { SplashScreen } = await import('@capacitor/splash-screen');
          await SplashScreen.hide({ fadeOutDuration: 0 });
        } catch {
          // Already hidden or not available — ignore
        }
      }, 5000);

      // ── Configure status bar (dynamic — adapts to theme changes) ──
      await syncStatusBar();

      // Watch for theme changes (class mutations on <html>) to update StatusBar
      try {
        const observer = new MutationObserver(() => syncStatusBar());
        observer.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ['class', 'data-theme'],
        });
        cleanupFns.push(() => observer.disconnect());
      } catch {
        // MutationObserver not available
      }

      // ── Handle Android hardware back button ────────────────
      try {
        const { App } = await import('@capacitor/app');
        const listener = await App.addListener('backButton', ({ canGoBack }) => {
          if (canGoBack) {
            window.history.back();
          } else {
            App.exitApp();
          }
        });
        cleanupFns.push(() => listener.remove());
      } catch (e) {
      }

      // ── Handle incoming deep links (email confirmations, magic links) ──
      try {
        const { App } = await import('@capacitor/app');
        const deepLinkListener = await App.addListener('appUrlOpen', ({ url }) => {
          // Parse the URL and extract the path + query to route within the app
          try {
            const parsed = new URL(url);
            const path = parsed.pathname + parsed.search + parsed.hash;
            // Use history API so Next.js router picks it up
            window.history.pushState({}, '', path);
            window.dispatchEvent(new PopStateEvent('popstate'));
          } catch {
          }
        });
        cleanupFns.push(() => deepLinkListener.remove());
      } catch (e) {
      }

      // ── Register for push notifications ────────────────────
      try {
        const { PushNotifications } = await import('@capacitor/push-notifications');

        // Android: create notification channels (required for Android 13+)
        if (isAndroid) {
          try {
            const { LocalNotifications } = await import('@capacitor/local-notifications');
            const channelIds = ['default', 'workout_reminder', 'meal_reminder', 'streak_protection', 'achievement', 'daily_summary', 'motivational', 'hydration_reminder'];
            const channelNames = {
              default: 'General',
              workout_reminder: 'Workout Reminders',
              meal_reminder: 'Meal Reminders',
              streak_protection: 'Streak Alerts',
              achievement: 'Achievements',
              daily_summary: 'Daily Summary',
              motivational: 'Motivation',
              hydration_reminder: 'Hydration Reminders',
            };
            await LocalNotifications.createChannel({
              id: 'default',
              name: 'General',
              importance: 4, // HIGH
              visibility: 1, // PUBLIC
              vibration: true,
              sound: 'default',
              description: 'General notifications',
            });
            for (const id of channelIds) {
              await LocalNotifications.createChannel({
                id,
                name: channelNames[id as keyof typeof channelNames] || id,
                importance: 4,
                visibility: 1,
                vibration: true,
                sound: 'default',
                description: `${channelNames[id as keyof typeof channelNames] || id} notifications`,
              });
            }
          } catch (e) {
          }
        }

        // Request permission and register
        // If user previously granted notifications, skip re-requesting (avoid re-prompt)
        const notificationsRemembered = await isPermissionRemembered('notifications');
        let permStatus: { receive: string };

        if (notificationsRemembered) {
          // Already granted before — just check current status without prompting
          const checkResult = await PushNotifications.checkPermissions();
          if (checkResult.receive === 'granted') {
            permStatus = checkResult;
          } else {
            // OS says not granted anymore — re-request
            permStatus = await PushNotifications.requestPermissions();
          }
        } else {
          permStatus = await PushNotifications.requestPermissions();
        }

        if (permStatus.receive === 'granted') {
          // Remember that user granted notifications
          await rememberGrantedPermission('notifications');

          PushNotifications.addListener('registration', async (token) => {
            try {
              const { notificationService } = await import('@/lib/notifications/service');
              const { Device } = await import('@capacitor/device');
              const deviceInfo = await Device.getInfo();

              await notificationService.registerDevice({
                device_token: token.value,
                device_type: isAndroid ? 'android' : 'ios',
                device_name: `${deviceInfo.platform} ${deviceInfo.osVersion}`,
              });
            } catch (err) {
            }
          });

          PushNotifications.addListener('registrationError', (error) => {
          });

          PushNotifications.addListener('pushNotificationReceived', async (notification) => {
            // P0 FIX: When a push notification arrives while the app is in the
            // foreground, Android/iOS do NOT automatically display it as a
            // system notification. We must manually show it via LocalNotifications
            // so it appears on the home screen / lock screen.
            try {
              const { LocalNotifications: LN } = await import('@capacitor/local-notifications');
              const deepLink = notification.data?.deepLink as string || '/';
              const notifType = notification.data?.type as string || 'default';
              await LN.schedule({
                notifications: [{
                  title: notification.title || 'Progress Companion',
                  body: notification.body || '',
                  id: Date.now(),
                  extra: { deepLink },
                  channelId: notifType === 'workout_reminder' ? 'workout_reminder'
                    : notifType === 'meal_reminder' ? 'meal_reminder'
                    : notifType === 'streak_protection' ? 'streak_protection'
                    : notifType === 'hydration_reminder' ? 'hydration_reminder'
                    : notifType === 'daily_summary' ? 'daily_summary'
                    : notifType === 'motivational' ? 'motivational'
                    : notifType === 'achievement' ? 'achievement'
                    : 'default',
                  smallIcon: isAndroid ? 'ic_stat_icon_config_sample' : undefined,
                }],
              });
            } catch (e) {
              // Fallback: if LocalNotifications fails, at least the in-app
              // notification center still shows it via Supabase Realtime
            }
          });

          PushNotifications.addListener('pushNotificationActionPerformed', (action) => {
            // Handle notification tap — navigate via client-side routing, never full reload
            const deepLink = action.notification.data?.deepLink;
            if (deepLink) {
              const TAB_IDS = ['home', 'workouts', 'foods', 'analytics', 'profile'];
              const link = deepLink.replace(/^\//, '');
              const tab = link === '' ? 'home' : link;

              if (TAB_IDS.includes(tab)) {
                // Tab navigation — dispatch custom event + broadcast
                try {
                  window.dispatchEvent(new CustomEvent('progress-companion:navigate', {
                    detail: { tab },
                  }));
                } catch {}
                try {
                  const channel = new BroadcastChannel('progress-companion-sync');
                  channel.postMessage({ type: 'TAB_CHANGE', payload: { tab } });
                  channel.close();
                } catch {
                  // BroadcastChannel not available
                }
              } else if (deepLink.startsWith('/')) {
                // Non-tab route (e.g., /coach) — dispatch custom event
                try {
                  window.dispatchEvent(new CustomEvent('progress-companion:navigate', {
                    detail: { path: deepLink },
                  }));
                } catch {}
              }
            }
          });

          await PushNotifications.register();
        } else {
        }
      } catch (e) {
      }

      // ── Listen to app state changes (pause / resume) ──────
      try {
        const { App } = await import('@capacitor/app');
        const listener = await App.addListener('appStateChange', async ({ isActive }) => {

          if (isActive) {
            // App returned to foreground — trigger sync and data refresh
            window.dispatchEvent(new CustomEvent('capacitor-resume'));

            // Safety: Ensure native splash is hidden on resume.
            // On some devices, the native splash can reappear when
            // the app returns from background. This force-hides it.
            try {
              const { SplashScreen } = await import('@capacitor/splash-screen');
              await SplashScreen.hide({ fadeOutDuration: 0 });
            } catch {
              // Not available or already hidden — ignore
            }
          }
        });
        cleanupFns.push(() => listener.remove());
      } catch (e) {
      }

      // ── Low memory handler — flush sync queue ───────────
      try {
        const { App } = await import('@capacitor/app');
        const memListener = await (App.addListener as any)('lowMemory', () => {
          window.dispatchEvent(new CustomEvent('capacitor-low-memory'));
        });
        cleanupFns.push(() => memListener.remove());
      } catch (e) {
      }

      // ── Keyboard adjustments on iOS ────────────────────────
      if (isIOS) {
        try {
          const { Keyboard, KeyboardResize } = await import('@capacitor/keyboard');
          await Keyboard.setResizeMode({ mode: KeyboardResize.Body });
          await Keyboard.setScroll({ isDisabled: false });
        } catch (e) {
        }
      }

      // ── Keyboard adjustments on Android ────────────────────
      // Hide the form navigation accessory bar (up/down arrows + OK)
      // that appears above the keyboard when an input is focused.
      if (isAndroid) {
        try {
          const { Keyboard } = await import('@capacitor/keyboard');
          await Keyboard.setAccessoryBarVisible({ isVisible: false });
        } catch (e) {
        }
      }

      // ── Local Notifications (home screen alerts on both iOS & Android) ──
      // Schedules time-based notifications locally on the device so they
      // appear on the home screen / lock screen even when the app is in
      // the background.  This is the PRIMARY delivery mechanism for
      // scheduled reminders (workout, meal, hydration, etc.) and works
      // without any server-side push infrastructure (FCM / APNs).
      try {
        const { LocalNotifications } = await import('@capacitor/local-notifications');
        const { notificationService } = await import('@/lib/notifications/service');

        // Request local notification permission
        // If push notifications were already granted, local notifications
        // are implicitly granted — skip re-requesting
        const notifRemembered = await isPermissionRemembered('notifications');
        let localPerm: { display: string };

        if (notifRemembered) {
          const checkResult = await LocalNotifications.checkPermissions();
          if (checkResult.display === 'granted') {
            localPerm = checkResult;
          } else {
            localPerm = await LocalNotifications.requestPermissions();
          }
        } else {
          localPerm = await LocalNotifications.requestPermissions();
        }

        if (localPerm.display !== 'granted') {
        } else {
          // Fetch user preferences to know what to schedule
          const prefs = await notificationService.getPreferences();
          const p = prefs.preferences;

          const notificationsToSchedule: Array<{
            id: string;
            title: string;
            body: string;
            schedule: { at: Date };
            extra?: Record<string, string>;
            channelId?: string;
            sound?: string;
            smallIcon?: string;
          }> = [];

          if (p && p.notifications_enabled) {
            const now = new Date();
            const todayStr = now.toISOString().split('T')[0];

            // Workout reminder
            if (p.workout_reminders_enabled) {
              const h = parseInt((p.preferred_morning_time || '08:00').split(':')[0], 10) || 8;
              const scheduled = new Date(now); scheduled.setHours(h, 0, 0, 0);
              if (scheduled > now) {
                notificationsToSchedule.push({
                  id: `local-workout-${todayStr}`,
                  title: 'Time to Workout! 💪',
                  body: "Don't break your streak! Your workout is waiting.",
                  schedule: { at: scheduled },
                  extra: { deepLink: '/workouts' },
                  channelId: 'workout_reminder',
                  smallIcon: isAndroid ? 'ic_stat_icon_config_sample' : undefined,
                });
              }
            }

            // Meal reminders
            if (p.meal_reminders_enabled) {
              const meals = [
                { id: 'breakfast', title: 'Log Your Breakfast 🍽️', body: "Don't forget to track your breakfast.", hour: 8, link: '/foods' },
                { id: 'lunch', title: 'Log Your Lunch 🍽️', body: "Don't forget to track your lunch.", hour: 12, link: '/foods' },
                { id: 'dinner', title: 'Log Your Dinner 🍽️', body: "Don't forget to track your dinner.", hour: 19, link: '/foods' },
              ];
              for (const meal of meals) {
                const scheduled = new Date(now); scheduled.setHours(meal.hour, 0, 0, 0);
                if (scheduled > now) {
                  notificationsToSchedule.push({
                    id: `local-meal-${meal.id}-${todayStr}`,
                    title: meal.title,
                    body: meal.body,
                    schedule: { at: scheduled },
                    extra: { deepLink: meal.link },
                    channelId: 'meal_reminder',
                    smallIcon: isAndroid ? 'ic_stat_icon_config_sample' : undefined,
                  });
                }
              }
            }

            // Hydration reminders
            if (p.hydration_reminders_enabled) {
              for (const h of [9, 11, 13, 15, 17, 19]) {
                const scheduled = new Date(now); scheduled.setHours(h, 0, 0, 0);
                if (scheduled > now) {
                  notificationsToSchedule.push({
                    id: `local-hydration-${h}-${todayStr}`,
                    title: 'Stay Hydrated! 💧',
                    body: "Time for a glass of water. You're doing great!",
                    schedule: { at: scheduled },
                    extra: { deepLink: '/' },
                    channelId: 'hydration_reminder',
                    smallIcon: isAndroid ? 'ic_stat_icon_config_sample' : undefined,
                  });
                }
              }
            }

            // Daily summary
            if (p.daily_summary_enabled) {
              const scheduled = new Date(now); scheduled.setHours(21, 0, 0, 0);
              if (scheduled > now) {
                notificationsToSchedule.push({
                  id: `local-summary-${todayStr}`,
                  title: 'Daily Summary 📊',
                  body: 'Check out your progress for today!',
                  schedule: { at: scheduled },
                  extra: { deepLink: '/' },
                  channelId: 'daily_summary',
                  smallIcon: isAndroid ? 'ic_stat_icon_config_sample' : undefined,
                });
              }
            }

            // Streak protection
            if (p.streak_protection_enabled) {
              const scheduled = new Date(now); scheduled.setHours(20, 0, 0, 0);
              if (scheduled > now) {
                notificationsToSchedule.push({
                  id: `local-streak-${todayStr}`,
                  title: 'Streak at Risk! 🔥',
                  body: 'Log an activity now to protect your streak!',
                  schedule: { at: scheduled },
                  extra: { deepLink: '/workouts' },
                  channelId: 'streak_protection',
                  smallIcon: isAndroid ? 'ic_stat_icon_config_sample' : undefined,
                });
              }
            }

            // Motivational
            if (p.motivational_enabled) {
              const msgs = [
                "You're stronger than you think! 💪", "Every step counts. Keep going! 🚀",
                "Consistency is the key to results! 🔑", "Your future self will thank you! 🌟",
                "Small progress is still progress! 📈", "Champions are made in the quiet hours! 🏆",
                "Believe in the process! 💎", "Today is a great day to push harder! ⚡",
                "You're one workout away from a good mood! 😊",
              ];
              const idx = now.getDate() % msgs.length;
              const scheduled = new Date(now); scheduled.setHours(10 + (now.getDate() % 9), 0, 0, 0);
              if (scheduled > now) {
                notificationsToSchedule.push({
                  id: `local-motivational-${todayStr}`,
                  title: 'Daily Motivation 💪',
                  body: msgs[idx],
                  schedule: { at: scheduled },
                  extra: { deepLink: '/' },
                  channelId: 'motivational',
                  smallIcon: isAndroid ? 'ic_stat_icon_config_sample' : undefined,
                });
              }
            }
          }

          // Cancel any existing local notifications first (to avoid duplicates)
          await LocalNotifications.cancel({ notifications: [] });

          // Schedule all pending ones for today
          if (notificationsToSchedule.length > 0) {
            await LocalNotifications.schedule({ notifications: notificationsToSchedule as any });
          }

          // Handle tap on local notification → navigate to deep link
          LocalNotifications.addListener('localNotificationActionPerformed', (action) => {
            const deepLink = action.notification.extra?.deepLink;
            if (deepLink) {
              const TAB_IDS = ['home', 'workouts', 'foods', 'analytics', 'profile'];
              const link = deepLink.replace(/^\//, '');
              const tab = link === '' ? 'home' : link;

              if (TAB_IDS.includes(tab)) {
                // Tab navigation — dispatch custom event for same-tab + broadcast for cross-tab
                try {
                  window.dispatchEvent(new CustomEvent('progress-companion:navigate', {
                    detail: { tab },
                  }));
                } catch {}
                try {
                  const channel = new BroadcastChannel('progress-companion-sync');
                  channel.postMessage({ type: 'TAB_CHANGE', payload: { tab } });
                  channel.close();
                } catch {}
              } else if (deepLink.startsWith('/')) {
                // Non-tab route (e.g., /coach) — dispatch custom event
                try {
                  window.dispatchEvent(new CustomEvent('progress-companion:navigate', {
                    detail: { path: deepLink },
                  }));
                } catch {}
              }
            }
          });
        }
      } catch (e) {
      }
    }

    bootstrap();

    return () => {
      cleanupFns.forEach(fn => fn());
    };
  }, []);

  // This component renders nothing
  return null;
}
