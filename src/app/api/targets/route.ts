/**
 * Targets API — Supabase-native
 * GET  /api/targets  — get active goals
 * POST /api/targets  — create/update goal
 *
 * Uses adminClient for ALL operations to bypass RLS.
 *
 * Key constraints:
 * - `goals` table has a UNIQUE constraint on (user_id, goal_type)
 *   so only one row per user per goal_type exists (any status).
 * - Wide columns (water_target_ml, calories_target, etc.) store
 *   target values directly on the goal row.
 * - `source` and `confidence` columns are required in the DB.
 */

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getSupabaseUser } from '@/lib/supabase/supabase-data'
import { createAdminClient } from '@/lib/supabase/server'

const GoalCreateSchema = z.object({
  goal_type: z.string().max(50),
  target_value: z.number().optional().nullable(),
  current_value: z.number().optional().nullable(),
  unit: z.string().max(20).optional(),
  target_date: z.string().optional().nullable(),
  deadline: z.string().optional().nullable(),
  status: z.enum(['active', 'achieved', 'paused', 'abandoned']).optional().default('active'),
})

/** Map goal_type to the corresponding WIDE column on the goals table. */
function getWideColumnName(goalType: string): string | null {
  const type = goalType.toLowerCase()
  if (type.includes('water') || type.includes('hydration')) return 'water_target_ml'
  if (type.includes('calorie') || type.includes('energy')) return 'calories_target'
  if (type.includes('protein')) return 'protein_target_g'
  if (type.includes('carb')) return 'carbs_target_g'
  if (type.includes('fat')) return 'fat_target_g'
  if (type.includes('step')) return 'steps_target'
  return null
}

/** Derive the correct unit for a goal_type if not explicitly provided. */
function getDefaultUnit(goalType: string): string | null {
  const type = goalType.toLowerCase()
  if (type.includes('water') || type.includes('hydration')) return 'ml'
  if (type.includes('calorie') || type.includes('energy')) return 'kcal'
  if (type.includes('protein') || type.includes('carb') || type.includes('fat')) return 'g'
  if (type.includes('step')) return 'steps'
  if (type.includes('weight')) return 'kg'
  return null
}

export async function GET(_request: NextRequest) {
  try {
    const { user } = await getSupabaseUser()
    const adminClient = createAdminClient()

    const { data, error } = await adminClient
      .from('goals')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      throw error
    }

    const response = NextResponse.json({ targets: data ?? [], goals: data ?? [] })
    // No caching — always return fresh data (critical for target persistence)
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate')
    response.headers.set('Pragma', 'no-cache')
    return response
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({ error: 'Failed to fetch targets', details: msg }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { user } = await getSupabaseUser()
    const adminClient = createAdminClient()
    const body = await request.json()
    // Validate input — NO default for `unit` (we derive it from goal_type)
    const parsed = GoalCreateSchema.safeParse({
      goal_type: body.goalType ?? body.goal_type,
      target_value: body.targetValue ?? body.target_value,
      current_value: body.currentValue ?? body.current_value,
      unit: body.unit,
      target_date: body.targetDate ?? body.target_date,
      deadline: body.deadline,
      status: body.status,
    })
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input', details: parsed.error.flatten() }, { status: 400 })
    }
    const validated = parsed.data
    const wideColumn = getWideColumnName(validated.goal_type)
    const resolvedUnit = validated.unit || getDefaultUnit(validated.goal_type) || 'kg'

    // ── Strategy: Find ANY existing row for this (user_id, goal_type) ──
    // The UNIQUE constraint `goals_user_goal_type_idx` means we can't INSERT
    // if a row already exists (even with a different status). So we must
    // UPDATE existing rows and only INSERT when no row exists at all.

    // 1) Look for an existing row with the SAME goal_type (any status)
    const { data: existingGoal, error: findError } = await adminClient
      .from('goals')
      .select('id, status')
      .eq('user_id', user.id)
      .eq('goal_type', validated.goal_type)
      .maybeSingle()

    if (findError) {
      return NextResponse.json({ error: 'Failed to find goal', details: String(findError.message || findError) }, { status: 500 })
    }

    // 2) Sync wide column across ALL active goal rows (cross-type propagation)
    //    e.g., if user sets water_target, update water_target_ml on the "calories" row too
    if (wideColumn && validated.target_value != null) {
      await adminClient
        .from('goals')
        .update({ [wideColumn]: validated.target_value, updated_at: new Date().toISOString() })
        .eq('user_id', user.id)
        .eq('status', 'active')
    }

    // 3) If a row with this goal_type exists → UPDATE it (re-activate, set wide column)
    if (existingGoal) {
      const updatePayload: Record<string, unknown> = {
        status: 'active',
        target_value: validated.target_value,
        updated_at: new Date().toISOString(),
        unit: resolvedUnit,
      }
      if (validated.current_value != null) {
        updatePayload.current_value = validated.current_value
      }
      if (wideColumn && validated.target_value != null) {
        updatePayload[wideColumn] = validated.target_value
      }
      const deadlineValue = validated.deadline ?? validated.target_date
      if (deadlineValue) {
        updatePayload.deadline = deadlineValue
      }

      const { data: updatedData, error: updateError } = await adminClient
        .from('goals')
        .update(updatePayload)
        .eq('id', existingGoal.id)
        .eq('user_id', user.id)
        .select()
        .single()

      if (updateError) {
        return NextResponse.json({ error: 'Failed to update target', details: String(updateError.message || updateError), hint: updateError.hint }, { status: 500 })
      }

      return NextResponse.json({ target: updatedData, goal: updatedData }, { status: 200 })
    }

    // 4) No existing row → INSERT a new one
    const goalPayload: Record<string, unknown> = {
      user_id: user.id,
      goal_type: validated.goal_type,
      target_value: validated.target_value,
      current_value: validated.current_value ?? 0,
      status: 'active',
      unit: resolvedUnit,
      source: 'manual',
      confidence: 1,
    }
    const deadlineValue = validated.deadline ?? validated.target_date
    if (deadlineValue) {
      goalPayload.deadline = deadlineValue
    }
    if (wideColumn && validated.target_value != null) {
      goalPayload[wideColumn] = validated.target_value
    }
    // Remove undefined keys (null is OK for Supabase, undefined is not)
    Object.keys(goalPayload).forEach(k => goalPayload[k] === undefined && delete goalPayload[k])

    const { data, error } = await adminClient.from('goals').insert(goalPayload).select().single()

    if (error) {
      return NextResponse.json({ error: 'Failed to create goal', details: error.message || String(error), hint: error.hint }, { status: 500 })
    }

    return NextResponse.json({ target: data, goal: data }, { status: 201 })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({ error: 'Failed to save target', details: msg }, { status: 500 })
  }
}
