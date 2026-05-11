/**
 * Account Deletion API Route
 * 
 * Permanently deletes a user account including:
 * - All user data across ALL tables (57 user tables)
 * - All storage files (progress photos, avatars, food images)
 * - Supabase Auth user record
 * - All sessions are revoked
 * 
 * SECURITY: This is a destructive, irreversible operation.
 * Requires authentication, password confirmation, and uses service role key.
 * 
 * FIX: Complete table list from actual schema, proper FK deletion order,
 * correct audit_logs columns, signOut API, admin client error handling.
 * 
 * @module api/auth/delete
 */

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import {
  withDistributedRateLimit,
  DISTRIBUTED_RATE_LIMITS,
} from '@/lib/distributed-rate-limit'
import { logger } from '@/lib/logger'

// ═══════════════════════════════════════════════════════════════
// TABLE LISTS — Ordered by FK dependency (children first)
// ═══════════════════════════════════════════════════════════════
// All tables use `user_id` column unless noted.
// Order matters: leaf tables deleted first to avoid FK violations.

// Level 1: Leaf tables with user_id — no outgoing FKs to other user tables
const LEAF_TABLES: string[] = [
  // AI leaf tables
  'ai_action_outcomes',       // FK → ai_actions
  'ai_agent_outputs',         // FK → ai_agents (global), ai_insights, ai_recommendations, ai_plans
  'ai_body_predictions',      // standalone
  'ai_coaching_summaries',    // standalone
  'ai_embeddings',            // standalone
  'ai_energy_balance',        // standalone
  'ai_experiments',           // standalone
  'ai_feature_store',         // standalone
  'ai_training_signals',      // standalone
  'ai_usage',                 // standalone
  // Body & health leaf tables
  'body_composition',         // standalone
  'measurements',             // standalone
  // Chat leaf tables
  'chat_messages',            // FK → chat_sessions (delete before sessions)
  // Food leaf tables
  'food_disputes',            // standalone
  'food_logs',                // FK → foods (delete before foods)
  // Nutrition leaf tables
  'supplement_logs',          // FK → supplements (global, no user_id)
  // Notification leaf tables
  'notification_analytics',   // FK → notifications (delete before notifications)
  // Workout leaf tables (no user_id — deleted via workout_id subquery)
  // handled separately below
  // Other leaf tables
  'daily_plan_completions',   // FK → weekly_plans (delete before plans)
  'user_events',              // standalone
  'user_files',               // standalone
  'user_habits',              // standalone
  'weight_progress_logs',     // FK → auth.users (has user_id)
  'xp_transactions',          // FK → auth.users (has user_id)
]

// Level 2: Mid-level tables — referenced by leaf tables
const MID_TABLES: string[] = [
  'ai_agent_tasks',           // FK → ai_agents (global)
  'ai_feedback',              // FK → ai_messages, ai_recommendations
  'ai_messages',              // FK → ai_conversations (delete before conversations)
  'ai_planning_queue',        // standalone
  'foods',                    // referenced by food_logs (user's custom foods)
  'notifications',            // referenced by notification_analytics
  'routes',                   // referenced by workouts
  'settings_audit',           // standalone
  'settings_exports',         // standalone
  'sleep_logs',               // standalone
  'sync_metadata',            // standalone
  'sync_queue',               // standalone
  'user_devices',             // standalone
  'weekly_plans',             // referenced by daily_plan_completions
]

// Level 3: Top-level tables — referenced by mid tables
const TOP_TABLES: string[] = [
  'ai_actions',               // referenced by ai_action_outcomes
  'ai_conversations',         // referenced by ai_messages
  'ai_coaching_state',        // PK = user_id
  'ai_generated_workouts',    // standalone
  'ai_insights',              // standalone
  'ai_memory',                // standalone
  'ai_metabolic_profile',     // PK = user_id
  'ai_plans',                 // standalone
  'ai_recommendations',       // standalone
  'ai_user_state',            // PK = user_id
  'body_metrics',             // standalone
  'chat_sessions',            // referenced by chat_messages
  'goals',                    // standalone
  'notification_preferences', // standalone
  'offline_map_regions',      // standalone
  'setup_tracking',           // standalone
  'user_behavior_profile',    // standalone
  'user_profiles',            // standalone
  'user_settings',            // standalone
  'wearable_devices',         // standalone
  'workouts',                 // referenced by workout_exercises/laps
]

// Level 4: Root — profiles must be last (referenced by everything)
const ROOT_TABLES: string[] = [
  'audit_logs',               // FK → profiles
  'profiles',                 // FK → auth.users, PK = auth.users.id
]

// Tables that reference workouts.id instead of having user_id directly
// These must be deleted BEFORE workouts
const WORKOUT_CHILD_TABLES: string[] = [
  'workout_exercises',        // FK → workouts.id (no user_id column)
  'workout_laps',             // FK → workouts.id (no user_id column)
]

// Storage buckets to clean up user files from
const STORAGE_BUCKETS = [
  'progress-photos',
  'food-images',
  'avatars',
]

// ═══════════════════════════════════════════════════════════════
// DELETE /api/auth/delete
// ═══════════════════════════════════════════════════════════════

export async function DELETE(request: NextRequest) {
  const startTime = Date.now()
  
  // Rate limit check — destructive operation needs protection
  const rateCheck = await withDistributedRateLimit(request, DISTRIBUTED_RATE_LIMITS.AUTH_STRICT);
  if (!rateCheck.allowed) return rateCheck.response;

  try {
    // ─── Authenticate User ─────────────────────────────────────
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Authentication required', code: 'UNAUTHORIZED' },
        { status: 401 }
      )
    }

    // ─── P0: Require Password Confirmation ─────────────────────
    let body: { password?: string; confirmPhrase?: string } = {}
    try {
      body = await request.json()
    } catch {
      // Body might be empty for legacy calls
    }
    
    const { password, confirmPhrase } = body
    
    // Require password for email/password users
    if (user.app_metadata?.provider === 'email' || !user.app_metadata?.provider) {
      if (!password) {
        return NextResponse.json(
          { 
            error: 'Password confirmation required', 
            code: 'PASSWORD_REQUIRED',
            message: 'Please provide your password to confirm account deletion'
          },
          { status: 400 }
        )
      }
      
      // Verify password by attempting sign-in
      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: user.email!,
        password,
      })
      
      if (verifyError) {
        return NextResponse.json(
          { 
            error: 'Invalid password', 
            code: 'INVALID_PASSWORD',
            message: 'The password you entered is incorrect'
          },
          { status: 401 }
        )
      }
    }
    
    // Require confirmation phrase "DELETE MY ACCOUNT"
    if (confirmPhrase !== 'DELETE MY ACCOUNT') {
      return NextResponse.json(
        { 
          error: 'Confirmation required', 
          code: 'CONFIRMATION_REQUIRED',
          message: 'Please type "DELETE MY ACCOUNT" to confirm'
        },
        { status: 400 }
      )
    }

    const userId = user.id
    const userEmail = user.email

    logger.info('Account deletion confirmed', { userId })

    // ─── Create Admin Client ────────────────────────────────────
    let adminClient: ReturnType<typeof createAdminClient>
    try {
      adminClient = createAdminClient()
    } catch (adminError) {
      logger.error('Admin client creation failed — service role key may be missing', adminError instanceof Error ? adminError : new Error(String(adminError)))
      return NextResponse.json(
        { 
          error: 'Account deletion is temporarily unavailable. Please contact support.', 
          code: 'SERVICE_UNAVAILABLE' 
        },
        { status: 503 }
      )
    }
    
    // ─── Audit Log: Record Deletion Request ────────────────────
    try {
      await adminClient.from('audit_logs').insert({
        user_id: userId,
        action: 'account_deletion',
        entity_type: 'user',
        entity_id: userId,
        success: true,
        metadata: { email: userEmail, timestamp: new Date().toISOString() },
      })
    } catch {
      // Audit log failure shouldn't block deletion
    }

    // ─── Step 0: Clean Up Storage Files ────────────────────────
    let storageFilesDeleted = 0
    
    for (const bucket of STORAGE_BUCKETS) {
      try {
        const { data: files, error: listError } = await adminClient.storage
          .from(bucket)
          .list(userId)
        
        if (!listError && files && files.length > 0) {
          const filePaths = files.map(file => `${userId}/${file.name}`)
          const { error: deleteError } = await adminClient.storage
            .from(bucket)
            .remove(filePaths)
          
          if (!deleteError) {
            storageFilesDeleted += files.length
          }
        }
      } catch {
        // Bucket might not exist or be empty
      }
    }
    
    logger.info('Storage files deleted', { count: storageFilesDeleted })

    // ─── Step 1: Delete All User Data (ordered by FK dependency) ──
    const deletionResults: Record<string, number | string> = {}

    // Helper: delete from a table by user_id
    const deleteByUserId = async (table: string) => {
      try {
        const { data, error } = await adminClient
          .from(table as any)
          .delete()
          .eq('user_id', userId)
          .select('id')
        
        if (error) {
          deletionResults[table] = `error: ${error.message}`
        } else {
          deletionResults[table] = data?.length || 0
        }
      } catch (err: any) {
        deletionResults[table] = `error: ${err?.message || 'unknown'}`
      }
    }

    // 1a: Delete workout child tables first (no user_id — use workout_id IN subquery)
    // Get all workout IDs for this user
    try {
      const { data: userWorkouts } = await adminClient
        .from('workouts')
        .select('id')
        .eq('user_id', userId)
      
      const workoutIds = (userWorkouts || []).map((w: any) => w.id)
      
      if (workoutIds.length > 0) {
        for (const table of WORKOUT_CHILD_TABLES) {
          try {
            const { data, error } = await adminClient
              .from(table as any)
              .delete()
              .in('workout_id', workoutIds)
              .select('id')
            
            if (error) {
              deletionResults[table] = `error: ${error.message}`
            } else {
              deletionResults[table] = data?.length || 0
            }
          } catch (err: any) {
            deletionResults[table] = `error: ${err?.message || 'unknown'}`
          }
        }
      }
    } catch (err: any) {
      deletionResults['workout_children_lookup'] = `error: ${err?.message || 'unknown'}`
    }

    // 1b: Delete leaf tables (Level 1)
    for (const table of LEAF_TABLES) {
      await deleteByUserId(table)
    }

    // 1c: Delete mid-level tables (Level 2)
    for (const table of MID_TABLES) {
      await deleteByUserId(table)
    }

    // 1d: Delete top-level tables (Level 3) — includes workouts
    for (const table of TOP_TABLES) {
      await deleteByUserId(table)
    }

    // 1e: Delete root tables (Level 4) — profiles last
    // audit_logs first (FK → profiles)
    await deleteByUserId('audit_logs')
    // profiles uses `id` not `user_id`
    try {
      const { data, error } = await adminClient
        .from('profiles')
        .delete()
        .eq('id', userId)
        .select('id')
      
      if (error) {
        deletionResults['profiles'] = `error: ${error.message}`
      } else {
        deletionResults['profiles'] = data?.length || 0
      }
    } catch (err: any) {
      deletionResults['profiles'] = `error: ${err?.message || 'unknown'}`
    }

    logger.info('User data deleted', deletionResults)

    // ─── Step 2: Revoke All Sessions ───────────────────────────
    try {
      const { error: signOutError } = await adminClient.auth.admin.signOut(userId)
      
      if (signOutError) {
        const errMsg = signOutError instanceof Error ? signOutError.message : String(signOutError)
        logger.warn('Failed to revoke sessions', { error: errMsg })
      }
    } catch (err) {
      logger.warn('Session revocation error', { error: err instanceof Error ? err.message : String(err) })
    }

    // ─── Step 3: Delete Auth User ─────────────────────────────
    const { error: deleteError } = await adminClient.auth.admin.deleteUser(userId)
    
    if (deleteError) {
      logger.error('Failed to delete auth user', deleteError.message)
      
      return NextResponse.json(
        { error: 'Failed to delete account. Please try again or contact support.' },
        { status: 500 }
      )
    }

    logger.info('Account deleted successfully', { userId, duration: Date.now() - startTime })

    return NextResponse.json({
      success: true,
      message: 'Account deleted successfully',
    })

  } catch (error) {
    logger.error('Account deletion error', error instanceof Error ? error : new Error(String(error)))
    
    return NextResponse.json(
      { error: 'Failed to delete account. Please try again or contact support.' },
      { status: 500 }
    )
  }
}
