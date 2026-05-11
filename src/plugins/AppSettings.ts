import { registerPlugin } from '@capacitor/core';

/**
 * Native plugin that opens the system app settings page.
 * On Android, this opens the "App Info" page where the user
 * can manage permissions (Location, Camera, etc.).
 * On iOS, this opens the Settings app to this app's page.
 *
 * This is a local-only plugin — no npm package needed.
 * The native Android implementation is in:
 *   android/app/src/main/java/com/progresscompanion/app/AppSettingsPlugin.java
 */
export interface AppSettingsPlugin {
  /**
   * Open the system settings page for this app.
   * On Android: Opens ACTION_APPLICATION_DETAILS_SETTINGS
   * On iOS: Uses the app-settings: URL scheme
   */
  open(): Promise<{ opened: boolean }>;
}

const AppSettings = registerPlugin<AppSettingsPlugin>('AppSettings');

export default AppSettings;
