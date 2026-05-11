/**
 * Mobile Storage Utility
 * 
 * Uses Capacitor Preferences API for native mobile storage with localStorage fallback.
 * This prevents data loss on mobile devices where localStorage can be cleared by OS
 * during storage pressure.
 * 
 * On web, falls back to localStorage for compatibility.
 */

/**
 * Check if we're running in a native Capacitor environment
 * Capacitor is available on web but Preferences API is not implemented there
 */
function isCapacitorNative(): boolean {
  if (typeof window === 'undefined') return false;
  
  // Check for Capacitor global and native platform
  const capacitor = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean; getPlatform?: () => string } }).Capacitor;
  
  if (!capacitor) return false;
  
  // Check if running on native platform (ios, android) vs web
  if (typeof capacitor.isNativePlatform === 'function') {
    return capacitor.isNativePlatform();
  }
  
  // Fallback: check platform string
  if (typeof capacitor.getPlatform === 'function') {
    const platform = capacitor.getPlatform();
    return platform === 'ios' || platform === 'android';
  }
  
  return false;
}

// Cache for whether we've determined capacitor is native
let _isNative: boolean | null = null;

/**
 * Get the appropriate storage implementation
 */
function getStorage() {
  return {
    async get(key: string): Promise<string | null> {
      return localStorage.getItem(key);
    },
    async set(key: string, value: string): Promise<void> {
      localStorage.setItem(key, value);
    },
    async remove(key: string): Promise<void> {
      localStorage.removeItem(key);
    },
  };
}

/**
 * Get item from storage (Capacitor Preferences or localStorage fallback)
 */
export async function getItem(key: string): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  
  // Cache the native check result
  if (_isNative === null) {
    _isNative = isCapacitorNative();
  }
  
  // On web, always use localStorage
  if (!_isNative) {
    return localStorage.getItem(key);
  }
  
  // On native, try Capacitor Preferences (loaded lazily)
  try {
    // Use type assertion to avoid compilation issues with Turbopack
    const preferencesModule = await import('@capacitor/preferences' as string) as {
      Preferences?: {
        get: (opts: { key: string }) => Promise<{ value: string | null }>;
      };
    };
    if (preferencesModule?.Preferences) {
      const { value } = await preferencesModule.Preferences.get({ key });
      return value;
    }
  } catch {
    // Fallback to localStorage on error
  }
  
  return localStorage.getItem(key);
}

/**
 * Set item in storage (Capacitor Preferences or localStorage fallback)
 */
export async function setItem(key: string, value: string): Promise<void> {
  if (typeof window === 'undefined') return;
  
  // Cache the native check result
  if (_isNative === null) {
    _isNative = isCapacitorNative();
  }
  
  // On web, always use localStorage
  if (!_isNative) {
    localStorage.setItem(key, value);
    return;
  }
  
  // On native, try Capacitor Preferences (loaded lazily)
  try {
    const preferencesModule = await import('@capacitor/preferences' as string) as {
      Preferences?: {
        set: (opts: { key: string; value: string }) => Promise<void>;
      };
    };
    if (preferencesModule?.Preferences) {
      await preferencesModule.Preferences.set({ key, value });
    }
  } catch {
    // Fallback to localStorage on error
  }
  
  // Always save to localStorage as backup
  localStorage.setItem(key, value);
}

/**
 * Remove item from storage (Capacitor Preferences or localStorage fallback)
 */
export async function removeItem(key: string): Promise<void> {
  if (typeof window === 'undefined') return;
  
  // Cache the native check result
  if (_isNative === null) {
    _isNative = isCapacitorNative();
  }
  
  // On web, always use localStorage
  if (!_isNative) {
    localStorage.removeItem(key);
    return;
  }
  
  // On native, try Capacitor Preferences (loaded lazily)
  try {
    const preferencesModule = await import('@capacitor/preferences' as string) as {
      Preferences?: {
        remove: (opts: { key: string }) => Promise<void>;
      };
    };
    if (preferencesModule?.Preferences) {
      await preferencesModule.Preferences.remove({ key });
    }
  } catch {
    // Ignore errors
  }
  
  // Always remove from localStorage too
  localStorage.removeItem(key);
}

/**
 * Check if we're running in a native Capacitor environment
 */
export async function isNativeEnvironment(): Promise<boolean> {
  if (_isNative === null) {
    _isNative = isCapacitorNative();
  }
  return _isNative;
}

/**
 * Synchronous get for initial render (uses localStorage)
 * Use async getItem for Capacitor when possible
 */
export function getItemSync(key: string): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(key);
}

/**
 * Synchronous set for initial render (uses localStorage)
 */
export function setItemSync(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, value);
}

/**
 * Storage keys used by the app
 */
export const STORAGE_KEYS = {
  ONBOARDING: 'progress-companion-onboarding',
  BIOMETRIC_ENABLED: 'progress-companion-biometric-enabled',
  BIOMETRIC_VERIFIED: 'progress-companion-biometric-verified',
  LAST_SAFE_AREA: 'progress-companion-last-safe-area',
  INDEXEDDB_WARNING_SHOWN: 'progress-companion-indexeddb-warning',
  GRANTED_PERMISSIONS: 'progress-companion-granted-permissions',
} as const;

// ═══════════════════════════════════════════════════════════════
// GRANTED PERMISSION MEMORY
// ═══════════════════════════════════════════════════════════════
// Persists the fact that a user ACCEPTED a permission so the app
// never re-prompts for it. Denials are NEVER stored — they
// remain re-askable. Only acceptances are remembered.
//
// Storage format (JSON): { geolocation: "2025-01-01T00:00:00Z", camera: "..." }
// The value is the ISO timestamp of when the permission was granted.
// ═══════════════════════════════════════════════════════════════

export type RememberedPermissionType = 'geolocation' | 'camera' | 'notifications';

type GrantedPermissionsMap = Record<RememberedPermissionType, string>;

/**
 * Read the granted permissions map from storage.
 * Returns an empty object if nothing is stored or the data is corrupt.
 */
export async function getGrantedPermissions(): Promise<GrantedPermissionsMap> {
  try {
    const raw = await getItem(STORAGE_KEYS.GRANTED_PERMISSIONS);
    if (!raw) return {} as GrantedPermissionsMap;
    const parsed = JSON.parse(raw);
    if (typeof parsed === 'object' && parsed !== null) return parsed as GrantedPermissionsMap;
    return {} as GrantedPermissionsMap;
  } catch {
    return {} as GrantedPermissionsMap;
  }
}

/**
 * Synchronous read for initial render (uses localStorage only).
 */
export function getGrantedPermissionsSync(): GrantedPermissionsMap {
  try {
    const raw = getItemSync(STORAGE_KEYS.GRANTED_PERMISSIONS);
    if (!raw) return {} as GrantedPermissionsMap;
    const parsed = JSON.parse(raw);
    if (typeof parsed === 'object' && parsed !== null) return parsed as GrantedPermissionsMap;
    return {} as GrantedPermissionsMap;
  } catch {
    return {} as GrantedPermissionsMap;
  }
}

/**
 * Remember that a permission was granted by the user.
 * Stores the ISO timestamp of when it was granted.
 */
export async function rememberGrantedPermission(type: RememberedPermissionType): Promise<void> {
  const map = await getGrantedPermissions();
  map[type] = new Date().toISOString();
  await setItem(STORAGE_KEYS.GRANTED_PERMISSIONS, JSON.stringify(map));
}

/**
 * Check if a permission was previously granted (remembered).
 * This does NOT verify with the OS — it only checks our local memory.
 * Always cross-verify with the actual OS permission status before
 * skipping a prompt.
 */
export async function isPermissionRemembered(type: RememberedPermissionType): Promise<boolean> {
  const map = await getGrantedPermissions();
  return typeof map[type] === 'string' && map[type].length > 0;
}

/**
 * Synchronous check for initial render.
 */
export function isPermissionRememberedSync(type: RememberedPermissionType): boolean {
  const map = getGrantedPermissionsSync();
  return typeof map[type] === 'string' && map[type].length > 0;
}

/**
 * Remove a permission from memory.
 * Used when the OS reports the permission is no longer granted
 * (user revoked at system level).
 */
export async function forgetGrantedPermission(type: RememberedPermissionType): Promise<void> {
  const map = await getGrantedPermissions();
  delete map[type];
  await setItem(STORAGE_KEYS.GRANTED_PERMISSIONS, JSON.stringify(map));
}
