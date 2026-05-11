/**
 * Realtime Manager
 * 
 * Manages Supabase Realtime subscriptions for live data updates.
 * Automatically syncs data across devices when changes occur.
 * 
 * Performance fixes:
 * - Reconnection removes stale channel before re-subscribing
 * - Reference counting prevents duplicate handler drops
 * - Handler multiplexing for same channel name
 * 
 * Security fixes:
 * - UUID validation for userId before subscription
 * - Correct filter column per table (user_id vs id)
 * - global_foods subscriptions use no user filter (shared data)
 * - Null/empty userId prevents subscription
 * 
 * @module lib/unified-data-service/realtime-manager
 */

import { getClient } from '@/lib/supabase/client';
import type { RealtimeChannel, RealtimePostgresChangesPayload } from '@supabase/supabase-js';
import type { TableName } from './types';

// ═══════════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════════

type ChangeHandler<T = any> = (payload: RealtimePostgresChangesPayload<any>) => void;

interface SubscriptionConfig {
  tableName: TableName;
  userId: string;
  onInsert?: ChangeHandler<unknown>;
  onUpdate?: ChangeHandler<unknown>;
  onDelete?: ChangeHandler<unknown>;
}

interface HandlerSet {
  onInsert: Set<ChangeHandler>;
  onUpdate: Set<ChangeHandler>;
  onDelete: Set<ChangeHandler>;
}

// ═══════════════════════════════════════════════════════════════
// UUID Validation
// ═══════════════════════════════════════════════════════════════

/**
 * UUID v4 regex pattern for validation
 */
const UUID_V4_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Validate that a string is a proper UUID v4 format.
 * Prevents injection attacks via malformed userId in realtime filters.
 */
function isValidUUID(id: string): boolean {
  return UUID_V4_REGEX.test(id);
}

// ═══════════════════════════════════════════════════════════════
// Table Filter Configuration
// ═══════════════════════════════════════════════════════════════

/**
 * Tables where the user's row is identified by `id` (the user's auth UUID).
 * For these tables, `id=eq.{userId}` is the correct filter.
 */
const ID_FILTER_TABLES: Set<string> = new Set([
  'profiles', // profiles.id = user's auth UUID
]);

/**
 * Tables that are shared/global data with no user-specific filtering.
 * These should NOT use a user_id or id filter — they are public reference data.
 */
const GLOBAL_TABLES: Set<string> = new Set([
  'global_foods', // Shared food database, no user_id column
  'communities', // Community metadata — filtered by membership at query level, not realtime
  'community_invite_codes', // Invite codes — filtered by community membership at query level
  'community_rank_snapshots', // Rankings — filtered by community membership at query level
]);

/**
 * Community tables where the user participates as a member.
 * These use `community_id` as the filter column instead of `user_id`.
 * The filter value is NOT the userId — it's a community_id the user belongs to.
 * These tables require special handling: the caller must provide the community_id.
 */
const COMMUNITY_MEMBER_TABLES: Set<string> = new Set([
  'community_members', // community_members.community_id
  'community_messages', // community_messages.community_id
  'community_remarks', // community_remarks.community_id
  'community_member_privacy', // community_member_privacy.community_id
]);

/**
 * Determine the correct Supabase Realtime filter for a given table and userId.
 * 
 * Security rules:
 * - `profiles`: Filter by `id=eq.{userId}` (profiles.id IS the user's auth UUID)
 * - `global_foods`, `communities`, etc.: No user filter (shared/reference data)
 * - Community member tables (`community_messages`, etc.): Filter by `community_id`
 *   NOTE: These require the caller to pass community_id via SubscriptionConfig.
 *   Currently these tables default to no filter for safety (RLS handles access control).
 * - All other tables: Filter by `user_id=eq.{userId}` (user-scoped data)
 */
function getSubscriptionFilter(tableName: TableName, userId: string): string | undefined {
  // Global/shared tables: no user filter
  if (GLOBAL_TABLES.has(tableName)) {
    // For shared tables, we don't filter by user. 
    // Return undefined to subscribe to all changes.
    // SECURITY: Only use this for truly public/shared reference data.
    // RLS policies enforce access control at the database level.
    return undefined;
  }

  // Community member tables: filtered by community_id, not user_id
  // Since we don't have community_id in the subscribe() signature yet,
  // we rely on RLS policies for access control.
  // These tables will subscribe to all changes the user can see (RLS-filtered).
  if (COMMUNITY_MEMBER_TABLES.has(tableName)) {
    // Community tables use community-based filtering.
    // RLS policies ensure users only see data from communities they belong to.
    // No additional filter needed — Supabase applies RLS automatically.
    return undefined;
  }

  // Tables where id column IS the user's auth UUID
  if (ID_FILTER_TABLES.has(tableName)) {
    return `id=eq.${userId}`;
  }

  // All other tables: filter by user_id (standard user-scoped data)
  return `user_id=eq.${userId}`;
}

// ═══════════════════════════════════════════════════════════════
// Realtime Manager Class
// ═══════════════════════════════════════════════════════════════

export class RealtimeManager {
  private channels: Map<string, RealtimeChannel> = new Map();
  private handlers: Map<string, HandlerSet> = new Map();
  private supabaseUrl: string;
  private supabaseKey: string;
  private client: ReturnType<typeof getClient> | null = null;
  
  // Reconnection with exponential backoff
  private reconnectAttempts: Map<string, number> = new Map();
  private maxReconnectAttempts: number = 5;
  private baseReconnectDelay: number = 1000;
  private reconnectTimers: Map<string, ReturnType<typeof setTimeout>> = new Map();
  
  // Reference counting for proper cleanup
  private refCounts: Map<string, number> = new Map();
  
  constructor() {
    this.supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    this.supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  }
  
  /**
   * Calculate reconnection delay with exponential backoff and jitter
   */
  private getReconnectDelay(channelName: string): number {
    const attempts = this.reconnectAttempts.get(channelName) || 0;
    const delay = Math.min(
      this.baseReconnectDelay * Math.pow(2, attempts),
      30000
    );
    const jitter = delay * 0.25 * (Math.random() * 2 - 1);
    return Math.round(delay + jitter);
  }
  
  /**
   * Schedule a reconnection attempt with exponential backoff
   * FIX: Fully remove stale channel and await before re-subscribing.
   * Previous bug: removeChannel() was not awaited, so subscribe() ran
   * while the old channel was still in Supabase's registry, causing
   * "cannot add postgres_changes callbacks after subscribe()" errors.
   */
  private scheduleReconnect(channelName: string, config: SubscriptionConfig): void {
    const attempts = this.reconnectAttempts.get(channelName) || 0;
    
    if (attempts >= this.maxReconnectAttempts) {
      return;
    }
    
    const existingTimer = this.reconnectTimers.get(channelName);
    if (existingTimer) {
      clearTimeout(existingTimer);
    }
    
    const delay = this.getReconnectDelay(channelName);
    this.reconnectAttempts.set(channelName, attempts + 1);
    
    const timer = setTimeout(async () => {
      this.reconnectTimers.delete(channelName);
      // CRITICAL FIX: Fully await channel removal before re-subscribing.
      // removeChannel() now uses client.removeChannel() to clear Supabase's
      // internal registry, preventing the "after subscribe()" error.
      await this.removeChannel(channelName);
      this.subscribe(config);
    }, delay);
    
    this.reconnectTimers.set(channelName, timer);
  }
  
  /**
   * Reset reconnection attempts on successful connection
   */
  private resetReconnectAttempts(channelName: string): void {
    this.reconnectAttempts.delete(channelName);
    const timer = this.reconnectTimers.get(channelName);
    if (timer) {
      clearTimeout(timer);
      this.reconnectTimers.delete(channelName);
    }
  }
  
  /**
   * Get or create Supabase client
   */
  private getClient() {
    if (!this.client && typeof window !== 'undefined') {
      this.client = getClient();
    }
    return this.client;
  }
  
  /**
   * Remove a channel from the map and fully remove it from Supabase's registry.
   *
   * CRITICAL FIX: Using `client.removeChannel()` instead of `channel.unsubscribe()`
   * to fully remove the channel from Supabase's internal map. Without this,
   * `client.channel(name)` returns the existing (stale) channel, causing
   * "cannot add postgres_changes callbacks after subscribe()" errors.
   */
  private async removeChannel(channelName: string): Promise<void> {
    const channel = this.channels.get(channelName);
    if (channel) {
      try {
        const client = this.getClient();
        if (client) {
          // Fully remove from Supabase client's internal registry
          await client.removeChannel(channel);
        } else {
          // Fallback: just unsubscribe if client not available
          await channel.unsubscribe();
        }
      } catch {
        // Channel may already be closed/removed
      }
      this.channels.delete(channelName);
    }
  }
  
  /**
   * Create a unified handler that dispatches to all registered handlers
   */
  private createDispatcher(channelName: string): (payload: RealtimePostgresChangesPayload<any>) => void {
    return (payload) => {
      const handlerSet = this.handlers.get(channelName);
      if (!handlerSet) return;
      
      const { eventType } = payload;
      const targetSet = eventType === 'INSERT' ? handlerSet.onInsert
        : eventType === 'UPDATE' ? handlerSet.onUpdate
        : eventType === 'DELETE' ? handlerSet.onDelete
        : null;
      
      if (targetSet) {
        for (const handler of targetSet) {
          try {
            handler(payload);
          } catch (err) {
          }
        }
      }
    };
  }
  
  /**
   * Subscribe to table changes for a user
   * FIX: Reference counting + handler multiplexing for dedup
   * SECURITY: UUID validation, correct filter per table
   */
  subscribe(
    config: SubscriptionConfig
  ): () => void {
    const client = this.getClient();
    if (!client) {
      return () => {};
    }
    if (!config.userId) {
      return () => {};
    }
    
    // SECURITY: Validate userId is a proper UUID format before using in filter
    if (!isValidUUID(config.userId)) {
      return () => {};
    }
    
    const channelName = `${config.tableName}:${config.userId}`;
    
    // Register handlers (always add to handler set)
    if (!this.handlers.has(channelName)) {
      this.handlers.set(channelName, {
        onInsert: new Set(),
        onUpdate: new Set(),
        onDelete: new Set(),
      });
    }
    
    const handlerSet = this.handlers.get(channelName)!;
    if (config.onInsert) handlerSet.onInsert.add(config.onInsert);
    if (config.onUpdate) handlerSet.onUpdate.add(config.onUpdate);
    if (config.onDelete) handlerSet.onDelete.add(config.onDelete);
    
    // If channel already exists, increment ref count and return cleanup
    if (this.channels.has(channelName)) {
      this.refCounts.set(channelName, (this.refCounts.get(channelName) ?? 0) + 1);
      return () => {
        // Remove this subscriber's handlers
        if (config.onInsert) handlerSet.onInsert.delete(config.onInsert);
        if (config.onUpdate) handlerSet.onUpdate.delete(config.onUpdate);
        if (config.onDelete) handlerSet.onDelete.delete(config.onDelete);
        
        // Decrement ref count, only unsubscribe when last subscriber leaves
        const count = (this.refCounts.get(channelName) ?? 1) - 1;
        if (count <= 0) {
          this.unsubscribe(channelName);
          this.refCounts.delete(channelName);
          this.handlers.delete(channelName);
        } else {
          this.refCounts.set(channelName, count);
        }
      };
    }
    
    // SECURITY: Get the correct filter for this table
    const filter = getSubscriptionFilter(config.tableName, config.userId);
    
    // Create new channel with dispatcher
    const dispatcher = this.createDispatcher(channelName);
    
    // Build the subscription config
    const channelConfig: any = {
      event: '*',
      schema: 'public',
      table: config.tableName,
    };
    
    // Only add filter if one is defined (global tables have no filter)
    if (filter) {
      channelConfig.filter = filter;
    }
    
    const channel = client
      .channel(channelName)
      .on(
        'postgres_changes' as const,
        channelConfig,
        dispatcher
      )
      .subscribe((status) => {
        if (status === 'CLOSED' || status === 'CHANNEL_ERROR') {
          this.scheduleReconnect(channelName, config);
        } else if (status === 'SUBSCRIBED') {
          this.resetReconnectAttempts(channelName);
        }
      });
    
    this.channels.set(channelName, channel);
    this.refCounts.set(channelName, 1);
    
    // Return cleanup function
    return () => {
      if (config.onInsert) handlerSet.onInsert.delete(config.onInsert);
      if (config.onUpdate) handlerSet.onUpdate.delete(config.onUpdate);
      if (config.onDelete) handlerSet.onDelete.delete(config.onDelete);
      
      const count = (this.refCounts.get(channelName) ?? 1) - 1;
      if (count <= 0) {
        this.unsubscribe(channelName);
        this.refCounts.delete(channelName);
        this.handlers.delete(channelName);
      } else {
        this.refCounts.set(channelName, count);
      }
    };
  }
  
  /**
   * Unsubscribe from a channel and fully remove from Supabase's registry.
   * FIX: Use client.removeChannel() to prevent stale channels from being
   * returned by client.channel(name) on re-subscribe.
   */
  private async unsubscribe(channelName: string): Promise<void> {
    const channel = this.channels.get(channelName);
    if (!channel) return;
    
    try {
      const client = this.getClient();
      if (client) {
        await client.removeChannel(channel);
      } else {
        await channel.unsubscribe();
      }
      this.channels.delete(channelName);
    } catch (error) {
      // Still remove from map even if unsubscribe fails
      this.channels.delete(channelName);
    }
  }
  
  /**
   * Unsubscribe from all channels and fully remove from Supabase's registry.
   */
  async unsubscribeAll(): Promise<void> {
    const client = this.getClient();
    if (!client) return;
    
    // Collect keys first to avoid mutating during iteration
    const channelNames = [...this.channels.keys()];
    
    for (const name of channelNames) {
      try {
        const channel = this.channels.get(name);
        if (channel) {
          // Use client.removeChannel() for full cleanup from Supabase registry
          await client.removeChannel(channel);
          this.channels.delete(name);
        }
      } catch (error) {
        this.channels.delete(name);
      }
    }
    
    this.handlers.clear();
    this.refCounts.clear();
  }
  
  /**
   * Get connection status
   */
  getStatus(): 'connected' | 'disconnected' | 'connecting' {
    for (const channel of this.channels.values()) {
      const state = channel.state;
      if (state === 'joined') return 'connected';
      if (state === 'joining') return 'connecting';
    }
    return 'disconnected';
  }
  
  /**
   * Get active subscriptions count
   */
  getActiveSubscriptions(): number {
    return this.channels.size;
  }
  
  /**
   * Subscribe to multiple tables at once
   */
  subscribeToTables(
    userId: string,
    tableNames: TableName[],
    handlers: {
      onInsert?: ChangeHandler<unknown>;
      onUpdate?: ChangeHandler<unknown>;
      onDelete?: ChangeHandler<unknown>;
    }
  ): () => void {
    const unsubscribers: Array<() => void> = [];
    
    for (const tableName of tableNames) {
      const unsub = this.subscribe({
        tableName,
        userId,
        ...handlers,
      });
      unsubscribers.push(unsub);
    }
    
    return () => {
      for (const unsub of unsubscribers) {
        unsub();
      }
    };
  }
}

// Export singleton instance
export const realtimeManager = new RealtimeManager();

// ═══════════════════════════════════════════════════════════════
// Hook for React components
// ═══════════════════════════════════════════════════════════════

/**
 * React hook for realtime subscriptions
 * Usage:
 * 
 * useRealtimeSubscription({
 *   tableName: 'food_logs',
 *   userId: user.id,
 *   onInsert: (payload) => { // handle insert },
 *   onUpdate: (payload) => { // handle update },
 *   onDelete: (payload) => { // handle delete },
 * });
 */
export function useRealtimeSubscription(config: SubscriptionConfig | null) {
  // This is a placeholder - the actual hook implementation
  // should be in a separate hooks file for React components
  // to avoid importing React in this service module
}
