/**
 * Setup Complete API — Supabase-native
 *
 * POST  /api/setup/complete — save setup choices and mark done
 * PATCH /api/setup/complete — skip setup
 */

import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseUser } from '@/lib/supabase/supabase-data'
import { createAdminClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const { user } = await getSupabaseUser()
    const adminClient = createAdminClient()
    const body = await request.json()
    const { primaryGoal, activityLevel, coachingTone, timezone, unitSystem, biologicalSex, birthDate, heightCm, targetWeightKg, fitnessLevel, currentWeight, weightUnit } = body

    const parsedCurrentWeight = Number(currentWeight)
    if (!Number.isFinite(parsedCurrentWeight) || parsedCurrentWeight <= 0) {
      return NextResponse.json(
        {
          error: 'Current weight is required',
          details: 'Insert a valid current weight to finish setup.',
        },
        { status: 400 }
      )
    }

    // ── 1. Update profile (main identity) ──
    // Use adminClient to bypass RLS.
    // The profiles table has id as PK (same as auth.users.id).
    // Include defensive defaults for all NOT NULL columns.
    const { error: profileErr } = await adminClient.from('profiles').upsert({
      id: user.id,
      email: user.email ?? '',
      timezone: timezone ?? 'UTC',
      locale: 'en', // Always use short locale code ('en', 'fr', 'ar')
      coaching_tone: coachingTone ?? 'encouraging',
      privacy_mode: false, // Defensive: ensure NOT NULL column has a value
    }, { onConflict: 'id' })
    if (profileErr) {
      return NextResponse.json({ error: 'Failed to save profile', details: profileErr.message, code: profileErr.code }, { status: 500 })
    }

    // ── 2. Upsert user_profiles ──
    const profilePayload: Record<string, unknown> = {
      user_id: user.id,
      primary_goal: primaryGoal,
      activity_level: activityLevel ?? 'moderate',
    }
    if (biologicalSex) profilePayload.biological_sex = biologicalSex
    if (birthDate) profilePayload.birth_date = birthDate
    if (heightCm) profilePayload.height_cm = parseFloat(heightCm)
    if (targetWeightKg) profilePayload.target_weight_kg = parseFloat(targetWeightKg)
    if (fitnessLevel) profilePayload.fitness_level = fitnessLevel
    const { error: userProfileErr } = await adminClient.from('user_profiles').upsert(profilePayload, { onConflict: 'user_id' })
    if (userProfileErr) {
      return NextResponse.json({ error: 'Failed to save user profile', details: userProfileErr.message, code: userProfileErr.code }, { status: 500 })
    }

    // ── 3. Store initial current weight measurement ──
    // Non-blocking: weight insert failure shouldn't block setup completion.
    const { error: weightInsertError } = await adminClient.from('body_metrics').insert({
      user_id: user.id,
      metric_type: 'weight',
      value: parsedCurrentWeight,
      unit: weightUnit === 'lb' || weightUnit === 'lbs' ? 'lb' : 'kg',
      source: 'manual',
      confidence: 1,
      captured_at: new Date().toISOString(),
    })
    if (weightInsertError) {
      // Duplicate entry is possible if user retries — log but continue
    }

    // ── 4. Mark setup complete in user_settings ──
    const { error: settingsErr } = await adminClient.from('user_settings').upsert({
      user_id: user.id,
      setup_completed: true,
      setup_completed_at: new Date().toISOString(),
      setup_skipped: false,
      units: unitSystem ?? 'metric',
    }, { onConflict: 'user_id' })
    if (settingsErr) {
      return NextResponse.json({ error: 'Failed to save settings', details: settingsErr.message, code: settingsErr.code }, { status: 500 })
    }

    // ── 5. Upsert active goal ──
    if (primaryGoal) {
      try {
        const { data: existingGoal } = await adminClient
          .from('goals').select('id').eq('user_id', user.id).eq('status', 'active').maybeSingle()
        if (existingGoal) {
          const goalUpdates: Record<string, unknown> = { goal_type: primaryGoal }
          if (targetWeightKg !== undefined && targetWeightKg !== null && `${targetWeightKg}` !== '') {
            goalUpdates.target_value = parseFloat(targetWeightKg)
          }
          const { error: goalUpdateErr } = await adminClient.from('goals').update(goalUpdates).eq('id', existingGoal.id)
        } else {
          const { error: goalInsertErr } = await adminClient.from('goals').insert({
            user_id: user.id,
            goal_type: primaryGoal,
            status: 'active',
            unit: 'kg',
            target_value: targetWeightKg !== undefined && targetWeightKg !== null && `${targetWeightKg}` !== ''
              ? parseFloat(targetWeightKg)
              : null,
          })
        }
      } catch (goalErr) {
        // Goal operations are non-critical — don't block setup
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        profile: { primaryGoal, activityLevel, timezone, coachingTone, unitSystem, biologicalSex, birthDate, heightCm, targetWeightKg, fitnessLevel, currentWeight: parsedCurrentWeight },
        settings: { setupCompleted: true, setupCompletedAt: new Date().toISOString() },
      },
    })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({ error: 'Failed to complete setup', details: msg }, { status: 500 })
  }
}

export async function PATCH() {
  try {
    const { user } = await getSupabaseUser()
    const adminClient = createAdminClient()
    const { error: skipErr } = await adminClient.from('user_settings').upsert({
      user_id: user.id,
      setup_skipped: true,
    }, { onConflict: 'user_id' })
    if (skipErr) { /* silent */ }
    return NextResponse.json({ success: true, message: 'Setup skipped' })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({ error: 'Failed to skip setup' }, { status: 500 })
  }
}
