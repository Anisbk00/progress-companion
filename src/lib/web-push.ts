/**
 * Web Push Server Utility
 *
 * Handles VAPID-signed Web Push message delivery using the web-push library.
 * This runs SERVER-SIDE only — never import in client components.
 *
 * Architecture:
 * - Uses VAPID (RFC 8292) for application-server authentication
 * - Encrypts payloads per RFC 8291
 * - Delivers to push services (FCM, Mozilla, etc.) via subscription endpoints
 *
 * @module lib/web-push
 */

import webpush from 'web-push';
import { logger } from '@/lib/logger';

// ═══════════════════════════════════════════════════════════════════════════════
// VAPID Configuration
// ═══════════════════════════════════════════════════════════════════════════════

const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY;
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || 'mailto:progress-companion@app.dev';

let vapidConfigured = false;

/**
 * Configure web-push with VAPID credentials.
 * Called once at module load; safe to call multiple times (idempotent).
 */
function configureVapid(): boolean {
  if (vapidConfigured) return true;

  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
    logger.warn('WebPush: VAPID keys not configured — web push disabled');
    return false;
  }

  try {
    webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
    vapidConfigured = true;
    logger.info('WebPush: VAPID configured successfully');
    return true;
  } catch (error) {
    logger.error('WebPush: VAPID configuration failed', error);
    return false;
  }
}

// Configure on module load
configureVapid();

// ═══════════════════════════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════════════════════════

export interface PushSubscription {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export interface SendWebPushOptions {
  title: string;
  body: string;
  data?: Record<string, unknown>;
  tag?: string;
  requireInteraction?: boolean;
  actions?: Array<{ action: string; title: string }>;
  ttl?: number; // Time-to-live in seconds (default: 24h)
}

export interface WebPushResult {
  success: boolean;
  statusCode?: number;
  error?: string;
  subscriptionExpired?: boolean;
}

// ═══════════════════════════════════════════════════════════════════════════════
// Web Push Delivery
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Send a Web Push notification to a single subscription.
 *
 * The payload is JSON-encoded and sent as the push message body.
 * The service worker's `push` event listener receives and displays it.
 *
 * @param subscription - The PushSubscription object from pushManager.subscribe()
 * @param options - Notification content and display options
 * @returns Delivery result with success status and error details
 */
export async function sendWebPush(
  subscription: PushSubscription,
  options: SendWebPushOptions
): Promise<WebPushResult> {
  if (!vapidConfigured && !configureVapid()) {
    return {
      success: false,
      error: 'VAPID not configured',
    };
  }

  // Construct the payload that the service worker push handler expects
  const payload = JSON.stringify({
    title: options.title,
    body: options.body,
    tag: options.tag || 'progress-companion',
    data: options.data || {},
    actions: options.actions || [
      { action: 'open', title: 'Open App' },
      { action: 'dismiss', title: 'Dismiss' },
    ],
    requireInteraction: options.requireInteraction || false,
  });

  try {
    const result = await webpush.sendNotification(subscription, payload, {
      TTL: options.ttl || 86400, // 24 hours default
      urgency: 'normal',
      topic: options.tag, // Allows the push service to replace older notifications with same tag
    });

    return {
      success: true,
      statusCode: result.statusCode,
    };
  } catch (error: any) {
    const statusCode = error?.statusCode;
    const isExpired = statusCode === 404 || statusCode === 410;

    if (isExpired) {
      logger.info('WebPush: Subscription expired', { endpoint: subscription.endpoint?.slice(0, 50) });
    } else {
      logger.error('WebPush: Delivery failed', { statusCode, error: error?.message });
    }

    return {
      success: false,
      statusCode,
      error: error?.message || 'Unknown web push error',
      subscriptionExpired: isExpired,
    };
  }
}

/**
 * Send a Web Push notification to multiple subscriptions in parallel.
 * Returns per-subscription results for tracking.
 *
 * @param subscriptions - Array of PushSubscription objects
 * @param options - Notification content and display options
 * @returns Array of results with the same order as subscriptions
 */
export async function sendWebPushBatch(
  subscriptions: PushSubscription[],
  options: SendWebPushOptions
): Promise<WebPushResult[]> {
  if (subscriptions.length === 0) return [];

  const results = await Promise.allSettled(
    subscriptions.map(sub => sendWebPush(sub, options))
  );

  return results.map(result =>
    result.status === 'fulfilled'
      ? result.value
      : { success: false, error: result.reason?.message || 'Unknown error' }
  );
}

/**
 * Check if Web Push is properly configured.
 */
export function isWebPushConfigured(): boolean {
  return vapidConfigured;
}

/**
 * Parse a device_token string from user_devices into a PushSubscription.
 * Web push tokens are stored as JSON strings containing {endpoint, keys}.
 *
 * @param deviceToken - The JSON-encoded push subscription from user_devices
 * @returns Parsed PushSubscription or null if invalid
 */
export function parseWebPushSubscription(deviceToken: string): PushSubscription | null {
  try {
    const parsed = JSON.parse(deviceToken);
    if (parsed.endpoint && parsed.keys?.p256dh && parsed.keys?.auth) {
      return parsed as PushSubscription;
    }
    return null;
  } catch {
    return null;
  }
}
