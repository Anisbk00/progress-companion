import type { CapacitorConfig } from '@capacitor/cli';
import { KeyboardResize } from '@capacitor/keyboard';

/**
 * Capacitor Configuration for Production Mobile App
 * 
 * 📱 PRODUCTION MODE (bundled assets):
 *    - App bundles all static assets
 *    - Works offline with cached data
 *    - API calls go to deployed backend (set NEXT_PUBLIC_API_URL)
 *    - No server dependency for UI
 * 
 * 🔧 DEVELOPMENT:
 *    - Set CAPACITOR_DEV=true environment variable
 *    - Or use: npx cap run android --livereload
 */

const isDev = process.env.CAPACITOR_DEV === 'true';

// Auto-detect LAN IP for dev server (works on real devices & emulators).
// Falls back to 10.0.2.2 for Android emulator if detection fails.
// Set LAN_IP env var to your machine's local IP (e.g. 192.168.1.100) for real-device testing.
const LAN_IP = process.env.LAN_IP || '10.0.2.2';

// Supabase URL from environment
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
let supabaseDomain = 'supabase.co';
try {
  if (SUPABASE_URL) supabaseDomain = new URL(SUPABASE_URL).hostname;
} catch { /* malformed URL — keep default */ }

// API URL for mobile - the deployed backend
const API_URL = process.env.NEXT_PUBLIC_API_URL || '';
function safeExtractHostname(url: string): string {
  try { return new URL(url).hostname; } catch { return ''; }
}

const config: CapacitorConfig = {
  appId: 'com.progresscompanion.app',
  appName: 'Progress Companion',
  
  // Static assets output folder (from Next.js static export)
  webDir: 'out',

  // ══════════════════════════════════════════════════════════════
  // Server Configuration
  // ══════════════════════════════════════════════════════════════
  ...(isDev
    ? {
        // DEVELOPMENT: Load from dev server on LAN (works on real devices & emulators)
        server: {
          url: `http://${LAN_IP}:3000`,
          androidScheme: 'https',
          iosScheme: 'https',
          cleartext: true,
          allowNavigation: [
            supabaseDomain,
            '*.supabase.co',
          ],
        },
      }
    : {
        // PRODUCTION: Use bundled assets, allow navigation to API servers
        server: {
          androidScheme: 'https',
          iosScheme: 'https',
          allowNavigation: [
            // Your deployed backend (guard against empty/invalid API_URL)
            ...(API_URL ? (() => { const h = safeExtractHostname(API_URL); return h ? [h] : []; })() : []),
            // Supabase
            supabaseDomain,
            '*.supabase.co',
            // Google AI
            '*.googleapis.com',
          ],
        },
      }),

  // ══════════════════════════════════════════════════════════════
  // Android-specific
  // ══════════════════════════════════════════════════════════════
  android: {
    buildOptions: {
      keystorePath: 'android/app/release.keystore',
      keystoreAlias: 'pc-release',
    },
    allowMixedContent: isDev,
    backgroundColor: '#0a0f0d',
  },

  // ══════════════════════════════════════════════════════════════
  // iOS-specific
  // ══════════════════════════════════════════════════════════════
  ios: {
    contentInset: 'automatic',
    preferredContentMode: 'mobile',
    backgroundColor: '#0a0f0d',
    scheme: 'ProgressCompanion',
    buildOptions: {
      developmentTeam: undefined, // Set your Apple Team ID here
      automaticSigning: true,
    },
  },

  // ══════════════════════════════════════════════════════════════
  // Plugin Configuration
  // ══════════════════════════════════════════════════════════════
  plugins: {
    SplashScreen: {
      launchShowDuration: 0,
      launchAutoHide: false,
      backgroundColor: '#0a0f0d',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      style: 'LIGHT',
      backgroundColor: '#00000000',
      overlaysWebView: true,
    },
    Keyboard: {
      resize: KeyboardResize.Body,
      resizeOnFullScreen: true,
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_icon_config_sample',
      iconColor: '#488AFF',
    },
    Camera: {
      permissions: ['camera'],
    },
    Geolocation: {
      permissions: ['location'],
    },
  },
};

export default config;
