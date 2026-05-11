/**
 * Nutrition Summary API — Lightweight (No AI dependency)
 *
 * GET /api/nutrition?period=today — get today's nutrition summary
 * GET /api/nutrition?period=week  — get last 7 days summary
 * GET /api/nutrition?date=YYYY-MM-DD — get specific date
 *
 * This route is the fast-path for tab prefetching.
 * For AI-powered meal recommendations, use /api/ai/nutrition instead.
 *
 * @module api/nutrition
 */

import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseUser } from '@/lib/supabase/supabase-data'

// ═══════════════════════════════════════════════════════════════
// Typed row shapes (replaces `as any` casts)
// ═══════════════════════════════════════════════════════════════

interface FoodLogRow {
  id: string;
  food_name: string | null;
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
  fiber: number | null;
  meal_type: string | null;
  logged_at: string | null;
}

interface GoalRow {
  id: string;
  calories_target: number | null;
  protein_target_g: number | null;
  carbs_target_g: number | null;
  fat_target_g: number | null;
  water_target_ml: number | null;
  steps_target: number | null;
  [key: string]: unknown;
}

interface BodyMetricRow {
  id: string;
  metric_type: string | null;
  value: number | null;
  unit: string | null;
  captured_at: string | null;
  source: string | null;
}

export async function GET(request: NextRequest) {
  try {
    const { supabase, user } = await getSupabaseUser()

    const { searchParams } = new URL(request.url)
    const period = searchParams.get('period') || 'today'
    const dateParam = searchParams.get('date')

    // Calculate date range based on period
    let startDate: string
    let endDate: string

    if (dateParam) {
      startDate = `${dateParam}T00:00:00.000Z`
      endDate = `${dateParam}T23:59:59.999Z`
    } else if (period === 'week') {
      const now = new Date()
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      startDate = weekAgo.toISOString()
      endDate = now.toISOString()
    } else {
      // today
      const now = new Date()
      const todayStr = now.toISOString().split('T')[0]
      startDate = `${todayStr}T00:00:00.000Z`
      endDate = `${todayStr}T23:59:59.999Z`
    }

    // Fetch food logs, active goals, water metrics, and steps metrics in parallel
    const [
      { data: foodLogs, error: logsError },
      { data: goals, error: goalsError },
      { data: waterMetrics, error: waterError },
      { data: stepsMetrics, error: stepsError },
    ] = await Promise.all([
      supabase
        .from('food_logs')
        .select('id, food_name, calories, protein, carbs, fat, fiber, meal_type, logged_at')
        .eq('user_id', user.id)
        .gte('logged_at', startDate)
        .lte('logged_at', endDate)
        .order('logged_at', { ascending: true }),
      supabase
        .from('goals')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
      // Water intake from body_metrics (metric_type = 'water')
      supabase
        .from('body_metrics')
        .select('id, metric_type, value, unit, captured_at, source')
        .eq('user_id', user.id)
        .eq('metric_type', 'water')
        .gte('captured_at', startDate)
        .lte('captured_at', endDate),
      // Steps from body_metrics (metric_type = 'steps')
      supabase
        .from('body_metrics')
        .select('id, metric_type, value, unit, captured_at, source')
        .eq('user_id', user.id)
        .eq('metric_type', 'steps')
        .gte('captured_at', startDate)
        .lte('captured_at', endDate),
    ])

    if (goalsError) {
    }
    if (stepsError) {
    }

    // Calculate totals from food logs (typed)
    const logs = (foodLogs ?? []) as unknown as FoodLogRow[]
    const totals = logs.reduce(
      (acc, log) => ({
        calories: acc.calories + (Number(log.calories) || 0),
        protein: acc.protein + (Number(log.protein) || 0),
        carbs: acc.carbs + (Number(log.carbs) || 0),
        fat: acc.fat + (Number(log.fat) || 0),
        fiber: acc.fiber + (Number(log.fiber) || 0),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
    )

    // Target macros from active goal (typed)
    const goal = goals as unknown as GoalRow | null
    const targets = {
      calories: Number(goal?.calories_target) || 2200,
      protein: Number(goal?.protein_target_g) || 150,
      carbs: Number(goal?.carbs_target_g) || 250,
      fat: Number(goal?.fat_target_g) || 70,
      waterMl: Number(goal?.water_target_ml) || 2500,
      steps: Number(goal?.steps_target) || 8000,
    }

    // Calculate adherence percentages
    const adherence = {
      calories: targets.calories > 0 ? Math.min(100, Math.round((totals.calories / targets.calories) * 100)) : 0,
      protein: targets.protein > 0 ? Math.min(100, Math.round((totals.protein / targets.protein) * 100)) : 0,
      carbs: targets.carbs > 0 ? Math.min(100, Math.round((totals.carbs / targets.carbs) * 100)) : 0,
      fat: targets.fat > 0 ? Math.min(100, Math.round((totals.fat / targets.fat) * 100)) : 0,
    }

    // Group logs by meal type (typed)
    const byMeal: Record<string, { calories: number; protein: number; carbs: number; fat: number; count: number }> = {}
    for (const log of logs) {
      const meal = log.meal_type || 'snack'
      if (!byMeal[meal]) byMeal[meal] = { calories: 0, protein: 0, carbs: 0, fat: 0, count: 0 }
      byMeal[meal].calories += Number(log.calories) || 0
      byMeal[meal].protein += Number(log.protein) || 0
      byMeal[meal].carbs += Number(log.carbs) || 0
      byMeal[meal].fat += Number(log.fat) || 0
      byMeal[meal].count++
    }

    // Calculate water intake from body_metrics (metric_type = 'water')
    const waterRows = (waterMetrics ?? []) as unknown as BodyMetricRow[]
    const consumedMl = waterRows.reduce((sum, m) => sum + (Number(m.value) || 0), 0)

    // Calculate steps from body_metrics (metric_type = 'steps')
    const stepsRows = (stepsMetrics ?? []) as unknown as BodyMetricRow[]
    const currentSteps = stepsRows.reduce((sum, m) => sum + (Number(m.value) || 0), 0)

    const response = NextResponse.json({
      period,
      startDate,
      endDate,
      current: totals,
      targets,
      adherence,
      byMeal,
      logCount: logs.length,
      hydration: {
        targetMl: targets.waterMl,
        consumedMl,
      },
      steps: {
        target: targets.steps,
        current: currentSteps,
      },
    })

    // Cache for 15s on client (private, authenticated)
    response.headers.set('Cache-Control', 'private, max-age=15, stale-while-revalidate=60')
    return response
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({ error: 'Failed to fetch nutrition data', details: msg }, { status: 500 })
  }
}
