/**
 * Conflict Resolver
 * 
 * Handles conflict resolution between local and server data.
 * Implements last-write-wins with timestamp comparison.
 * 
 * @module lib/unified-data-service/conflict-resolver
 */

import type { ConflictStrategy, ConflictResolution } from './types';

// ═══════════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════════

/**
 * Entity with conflict tracking fields
 */
interface ConflictTrackable {
  id: string;
  updated_at: string;
  client_timestamp?: string | null;
  device_id?: string | null;
}

// ═══════════════════════════════════════════════════════════════
// Conflict Resolution Functions
// ═══════════════════════════════════════════════════════════════

/**
 * Resolve a conflict between local and server data
 * 
 * Resolution strategies:
 * - server-wins: Always use server data
 * - client-wins: Always use local data
 * - latest-timestamp: Use whichever was modified more recently
 * - merge: Attempt to merge non-conflicting fields (advanced)
 */
export function resolveConflict<T extends ConflictTrackable>(
  local: T,
  server: T,
  strategy: ConflictStrategy = 'latest-timestamp'
): ConflictResolution<T> {
  switch (strategy) {
    case 'server-wins':
      return {
        winner: 'server',
        data: server,
        reason: 'Server-wins strategy applied',
        strategy,
      };
    
    case 'client-wins':
      return {
        winner: 'local',
        data: local,
        reason: 'Client-wins strategy applied',
        strategy,
      };
    
    case 'latest-timestamp':
    default:
      return resolveByTimestamp(local, server);
  }
}

/**
 * Resolve conflict by comparing timestamps
 * Priority: client_timestamp > updated_at
 */
function resolveByTimestamp<T extends ConflictTrackable>(
  local: T,
  server: T
): ConflictResolution<T> {
  // Use client_timestamp if available, fall back to updated_at
  const localTime = local.client_timestamp 
    ? new Date(local.client_timestamp).getTime()
    : new Date(local.updated_at).getTime();
  
  const serverTime = server.client_timestamp
    ? new Date(server.client_timestamp).getTime()
    : new Date(server.updated_at).getTime();
  
  // If local is newer
  if (localTime > serverTime) {
    return {
      winner: 'local',
      data: local,
      reason: `Local is more recent (${localTime} > ${serverTime})`,
      strategy: 'latest-timestamp',
    };
  }
  
  // If server is newer
  if (serverTime > localTime) {
    return {
      winner: 'server',
      data: server,
      reason: `Server is more recent (${serverTime} > ${localTime})`,
      strategy: 'latest-timestamp',
    };
  }
  
  // Exact same timestamp - prefer server (source of truth)
  return {
    winner: 'server',
    data: server,
    reason: 'Same timestamp, server preferred as source of truth',
    strategy: 'latest-timestamp',
  };
}

/**
 * Check if two records are conflicting
 * A conflict exists when:
 * 1. Both records have been modified after the last sync
 * 2. The modifications were made on different devices
 */
export function hasConflict<T extends ConflictTrackable>(
  local: T,
  server: T,
  lastSyncTime: string | null
): boolean {
  // If never synced, no conflict possible
  if (!lastSyncTime) {
    return false;
  }
  
  const lastSync = new Date(lastSyncTime).getTime();
  
  // Check if local was modified after last sync
  const localModified = local.client_timestamp
    ? new Date(local.client_timestamp).getTime()
    : new Date(local.updated_at).getTime();
  
  const localChangedAfterSync = localModified > lastSync;
  
  // Check if server was modified after last sync
  const serverModified = server.client_timestamp
    ? new Date(server.client_timestamp).getTime()
    : new Date(server.updated_at).getTime();
  
  const serverChangedAfterSync = serverModified > lastSync;
  
  // Both changed after last sync = conflict
  return localChangedAfterSync && serverChangedAfterSync;
}

/**
 * Detect field-level conflicts between two records
 */
export function detectFieldConflicts<T extends Record<string, unknown>>(
  local: T,
  server: T,
  lastSync: Partial<T> | null
): string[] {
  const conflictingFields: string[] = [];
  
  if (!lastSync) {
    return conflictingFields;
  }
  
  for (const key of Object.keys(local)) {
    // Skip metadata fields
    if (['id', 'created_at', 'updated_at', 'client_timestamp', 'device_id', 'user_id'].includes(key)) {
      continue;
    }
    
    const localValue = local[key];
    const serverValue = server[key];
    const lastSyncValue = lastSync[key];
    
    // Check if local changed from last sync
    const localChanged = JSON.stringify(localValue) !== JSON.stringify(lastSyncValue);
    
    // Check if server changed from last sync
    const serverChanged = JSON.stringify(serverValue) !== JSON.stringify(lastSyncValue);
    
    // Both changed = field conflict
    if (localChanged && serverChanged) {
      conflictingFields.push(key);
    }
  }
  
  return conflictingFields;
}

/**
 * Create a merged record from local and server data
 * Uses last sync state as baseline for field-level merging
 */
export function mergeRecords<T extends ConflictTrackable & Record<string, unknown>>(
  local: T,
  server: T,
  lastSync: Partial<T> | null,
  preferLocal = true
): T {
  if (!lastSync) {
    // No baseline, just prefer one
    return preferLocal ? local : server;
  }
  
  const merged = { ...server } as T;
  let didMerge = false;
  
  for (const key of Object.keys(local)) {
    // Skip metadata fields
    if (['id', 'created_at', 'user_id'].includes(key)) {
      continue;
    }
    
    const localValue = local[key];
    const serverValue = server[key];
    const lastSyncValue = lastSync[key];
    
    const localChanged = JSON.stringify(localValue) !== JSON.stringify(lastSyncValue);
    const serverChanged = JSON.stringify(serverValue) !== JSON.stringify(lastSyncValue);
    
    if (localChanged && !serverChanged) {
      // Only local changed - use local
      (merged as Record<string, unknown>)[key] = localValue;
      didMerge = true;
    } else if (!localChanged && serverChanged) {
      // Only server changed - keep server (already in merged)
    } else if (localChanged && serverChanged) {
      // Both changed - use preferred source
      (merged as Record<string, unknown>)[key] = preferLocal ? localValue : serverValue;
      didMerge = true;
    }
    // If neither changed, keep server value
  }
  
  // Only update timestamps if the merge actually changed something.
  // Unconditionally stamping timestamps on an identical record overwrites
  // the server's timestamp and causes cascading conflicts on multi-device sync.
  if (didMerge) {
    merged.updated_at = new Date().toISOString();
    merged.client_timestamp = new Date().toISOString();
  }
  
  return didMerge ? merged : server;
}

/**
 * Create a conflict report for logging/debugging
 */
export function createConflictReport<T extends ConflictTrackable>(
  local: T,
  server: T,
  resolution: ConflictResolution<T>
): {
  recordId: string;
  tableName: string;
  localTimestamp: string;
  serverTimestamp: string;
  winner: 'local' | 'server';
  reason: string;
  strategy: ConflictStrategy;
  localDeviceId: string | null;
  serverDeviceId: string | null;
  timestamp: string;
} {
  return {
    recordId: local.id,
    tableName: (local as unknown as Record<string, unknown>).table_name as string || 'unknown',
    localTimestamp: local.client_timestamp || local.updated_at,
    serverTimestamp: server.client_timestamp || server.updated_at,
    winner: resolution.winner,
    reason: resolution.reason,
    strategy: resolution.strategy,
    localDeviceId: local.device_id || null,
    serverDeviceId: server.device_id || null,
    timestamp: new Date().toISOString(),
  };
}

// ═══════════════════════════════════════════════════════════════
// Community-Specific Conflict Resolution
// ═══════════════════════════════════════════════════════════════

/**
 * Recommended conflict strategies for community tables.
 * 
 * - community_messages: server-wins (soft-delete pattern, server is source of truth)
 * - community_remarks: server-wins (same as messages)
 * - community_member_privacy: latest-timestamp (user's own settings, last write wins)
 * - community_members: server-wins (role/membership managed by admins, server is authority)
 * - community_invite_codes: server-wins (codes managed server-side)
 * - community_rank_snapshots: server-wins (computed server-side, never client-modified)
 * - communities: latest-timestamp (metadata changes, last write wins)
 */
export const COMMUNITY_CONFLICT_STRATEGIES: Record<string, ConflictStrategy> = {
  community_messages: 'server-wins',
  community_remarks: 'server-wins',
  community_member_privacy: 'latest-timestamp',
  community_members: 'server-wins',
  community_invite_codes: 'server-wins',
  community_rank_snapshots: 'server-wins',
  communities: 'latest-timestamp',
};

/**
 * Get the recommended conflict strategy for a community table.
 * Falls back to 'latest-timestamp' for unknown tables.
 */
export function getCommunityConflictStrategy(tableName: string): ConflictStrategy {
  return COMMUNITY_CONFLICT_STRATEGIES[tableName] ?? 'latest-timestamp';
}

/**
 * Resolve a community-specific conflict.
 * Uses the appropriate strategy based on the table type.
 * 
 * For community_messages and community_remarks:
 * - If the server version has deleted_at set, the message was soft-deleted → server wins
 * - If the server version has edited_at, it was edited → server wins (latest content)
 * - Otherwise, use the configured strategy
 * 
 * For community_member_privacy:
 * - Use latest-timestamp since it's the user's own settings
 * 
 * For community_members:
 * - Server is always the authority (role/membership changes)
 */
export function resolveCommunityConflict<T extends ConflictTrackable>(
  local: T,
  server: T,
  tableName: string
): ConflictResolution<T> {
  const strategy = getCommunityConflictStrategy(tableName);
  
  // Special handling for soft-deleted messages/remarks
  if (tableName === 'community_messages' || tableName === 'community_remarks') {
    const serverRecord = server as Record<string, unknown>;
    // If server has soft-deleted, server wins unconditionally
    if (serverRecord.deleted_at !== null && serverRecord.deleted_at !== undefined) {
      return {
        winner: 'server',
        data: server,
        reason: 'Server has soft-deleted this record',
        strategy: 'server-wins',
      };
    }
    // If server has edited content, prefer server version
    if (serverRecord.edited_at !== null && serverRecord.edited_at !== undefined) {
      return {
        winner: 'server',
        data: server,
        reason: 'Server has the latest edited version',
        strategy: 'server-wins',
      };
    }
  }
  
  // For community_members, server is always authoritative
  if (tableName === 'community_members') {
    return {
      winner: 'server',
      data: server,
      reason: 'Membership and role changes are server-authoritative',
      strategy: 'server-wins',
    };
  }
  
  // For invite codes and rank snapshots, server is always authoritative
  if (tableName === 'community_invite_codes' || tableName === 'community_rank_snapshots') {
    return {
      winner: 'server',
      data: server,
      reason: 'This data is managed server-side',
      strategy: 'server-wins',
    };
  }
  
  // For privacy settings and community metadata, use the configured strategy
  return resolveConflict(local, server, strategy);
}

/**
 * Check if a table name is a community table
 */
export function isCommunityTable(tableName: string): boolean {
  return tableName in COMMUNITY_CONFLICT_STRATEGIES;
}
