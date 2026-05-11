/**
 * Ranking Engine v3 — Competitive-Grade
 *
 * Inspired by competitive ranking systems (ELO, TrueSkill, Strava, League of Legends).
 *
 * Key design principles:
 * ─────────────────────────────────
 * 1. HARD CURVES: Power-law scaling makes top scores genuinely elite.
 *    50% of target → ~25% of max points. 100% → ~60%. 200% → ~90%.
 *    Reaching 80+ in any component requires extraordinary, sustained effort.
 *
 * 2. ACTIVITY FLOOR: Minimum activity required to earn rank points.
 *    Prevents gaming via 1 lucky workout or 1 message.
 *
 * 3. PERCENTILE-BASED: Components score relative to community performance,
 *    not absolute targets. Fair across different community sizes/activity levels.
 *
 * 4. RECENCY WEIGHTING: Recent activity (last 30% of period) gets 1.3x weight.
 *    Rewards consistent recent effort over early spikes.
 *
 * 5. CONSISTENCY MULTIPLIER: Rewards steady daily activity over binge patterns.
 *    7 days × 1 workout > 2 days × 3.5 workouts.
 *
 * 6. ANTI-GAMING: PRs and remarks are bonus signals, not primary drivers.
 *    Volume and adherence dominate; vanity metrics are capped.
 *
 * Score distribution target:
 *   0-10  → Starter/Iron (most casual users)
 *   10-20 → Steel/Bronze (active but inconsistent)
 *   20-35 → Silver (consistent effort, building habits)
 *   35-50 → Gold/Platinum (dedicated, multi-week commitment)
 *   50-65 → Diamond (serious athletes, 2-3+ months consistency)
 *   65-80 → Master (elite performers, 6+ months dedication)
 *   80-100 → Legend/Transcend (top 1%, year+ of sustained excellence)
 *
 * Composite Score = ACTIVITY_FLOOR × (
 *   0.30 × workout       (frequency × intensity × volume, percentile-ranked)
 *   0.25 × nutrition     (tracking adherence × macro targets, percentile-ranked)
 *   0.25 × consistency   (active days ratio × streak, percentile-ranked)
 *   0.20 × engagement    (community interaction, percentile-ranked)
 * )
 *
 * @module lib/community/ranking-engine
 */

import { createAdminClient } from '@/lib/supabase/server'
import type { CommunityRankSnapshot } from './types'

// ─── Constants ────────────────────────────────────────────────────

const DEFAULT_CALORIE_TARGET = 2000
const DEFAULT_PROTEIN_TARGET = 120

const SCORE_WEIGHTS = {
  workout: 0.30,
  nutrition: 0.25,
  consistency: 0.25,
  engagement: 0.20,
} as const

// Minimum active days to qualify for full ranking (prevents gaming)
const MIN_ACTIVE_DAYS_WEEKLY = 2
const MIN_ACTIVE_DAYS_MONTHLY = 5

// Activity floor: fraction of max score a completely inactive user gets
const ACTIVITY_FLOOR = 0.0 // Must do something to rank

// ─── Types ────────────────────────────────────────────────────────

interface PeriodDates {
  start: Date
  end: Date
}

interface MemberRankData {
  userId: string
  communityId: string
  joinedAt: string
  workoutScore: number
  nutritionScore: number
  progressScore: number
  engagementScore: number
  compositeScore: number
  scoreBreakdown: Record<string, unknown>
}

interface ComputeAllResult {
  communitiesProcessed: number
  errors: Array<{ communityId: string; error: string }>
}

// ─── Utility ──────────────────────────────────────────────────────

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function toISO(date: Date): string {
  return date.toISOString()
}

function dateOnly(date: Date): string {
  return date.toISOString().split('T')[0]
}

function daysBetween(start: Date, end: Date): number {
  const msPerDay = 86_400_000
  return Math.max(1, Math.round((end.getTime() - start.getTime()) / msPerDay))
}

/**
 * Competitive power-law scaling with cap.
 * Uses x^0.5 (square root) relative to cap — much harder than log.
 *
 * Distribution examples (value/cap → score):
 *   0.25 → 0.50   0.50 → 0.71   0.75 → 0.87
 *   1.00 → 1.00   1.25 → 1.12   1.50 → 1.22   2.00 → 1.41
 *
 * When value < cap, returns (value/cap)^0.5 — score grows slowly.
 * When value >= cap, returns 1 + overage penalty — extra effort yields diminishing returns.
 * Over-cap uses softer 0.35 exponent to avoid punishing dedication.
 */
function compScale(value: number, cap: number): number {
  if (cap <= 0) return 0
  if (value <= 0) return 0
  if (value < cap) {
    return Math.pow(value / cap, 0.5)
  }
  // Over-cap: diminishing returns with 0.35 exponent
  const overage = value - cap
  return 1 + Math.pow(overage / cap, 0.35)
}

/**
 * Percentile rank of a value within an array (0-1).
 * Returns how this value compares to all values in the distribution.
 * 1.0 = best, 0.0 = worst.
 */
function percentileRank(value: number, allValues: number[]): number {
  if (allValues.length === 0) return value > 0 ? 0.5 : 0
  let below = 0
  for (let i = 0; i < allValues.length; i++) {
    if (allValues[i] < value) below++
  }
  // Average rank for ties
  let equal = 0
  for (let i = 0; i < allValues.length; i++) {
    if (allValues[i] === value) equal++
  }
  return (below + equal / 2) / allValues.length
}

/**
 * Compute consistency score (0-1) from a set of active day counts.
 * Uses the ratio of active days to total days, with a bonus for streaks.
 */
function consistencyFromDays(activeDays: number, totalDays: number): number {
  if (totalDays <= 0) return 0
  const ratio = activeDays / totalDays
  // Slightly reward high ratios more (square root curve)
  return Math.sqrt(ratio)
}

/**
 * Recency weight: activities in the last 30% of the period get 1.3x,
 * middle 40% gets 1.0x, early 30% gets 0.7x.
 */
function recencyWeight(dateStr: string, periodStart: Date, periodEnd: Date): number {
  const time = new Date(dateStr).getTime()
  const start = periodStart.getTime()
  const end = periodEnd.getTime()
  const total = end - start
  if (total <= 0) return 1
  const position = (time - start) / total // 0 = start, 1 = end
  if (position >= 0.7) return 1.3 // Recent 30%
  if (position >= 0.3) return 1.0 // Middle 40%
  return 0.7 // Early 30%
}

// ─── RankingEngine Class ──────────────────────────────────────────

export class RankingEngine {
  // ═══════════════════════════════════════════════════════════════
  // PUBLIC API
  // ═══════════════════════════════════════════════════════════════

  /**
   * Compute rankings for all active members of a community for a given period.
   * Upserts results into community_rank_snapshots.
   */
  static async computeCommunityRankings(
    communityId: string,
    period: 'weekly' | 'monthly'
  ): Promise<MemberRankData[]> {
    const supabase = createAdminClient()
    const { start: periodStart, end: periodEnd } = RankingEngine.getPeriodDates(period)

    const { data: members, error: membersError } = await supabase
      .from('community_members')
      .select('user_id, joined_at')
      .eq('community_id', communityId)
      .eq('status', 'active')

    if (membersError) {
      throw new Error(`Failed to fetch community members: ${membersError.message}`)
    }

    if (!members || members.length === 0) {
      return []
    }

    const memberIds = members.map((m: { user_id: string }) => m.user_id)

    const prefetched = await RankingEngine.prefetchCommunityData(
      supabase,
      communityId,
      memberIds,
      periodStart,
      periodEnd
    )

    const daysInPeriod = daysBetween(periodStart, periodEnd)
    const minActiveDays = period === 'weekly' ? MIN_ACTIVE_DAYS_WEEKLY : MIN_ACTIVE_DAYS_MONTHLY

    // ── Phase 1: Compute raw component scores for ALL members ──
    const rawScores = new Map<string, {
      workoutRaw: number
      nutritionRaw: number
      consistencyRaw: number
      engagementRaw: number
      activeDays: number
      activityFloor: number
    }>()

    for (const member of members) {
      const uid = member.user_id
      const workoutRaw = RankingEngine.computeWorkoutScoreV2(uid, prefetched, period)
      const nutritionRaw = RankingEngine.computeNutritionScoreV2(uid, prefetched, period)
      const consistencyRaw = RankingEngine.computeConsistencyScoreV2(uid, prefetched, period, daysInPeriod)
      const engagementRaw = RankingEngine.computeEngagementScoreV2(uid, prefetched, period, daysInPeriod)

      // Count active days (union of workout days, food log days, message days)
      const workoutDays = new Set(
        (prefetched.workoutsByUser.get(uid) ?? []).map(w => (w.started_at as string).split('T')[0])
      )
      const foodDays = new Set(
        (prefetched.foodLogsByUser.get(uid) ?? []).map(f => (f.logged_at as string).split('T')[0])
      )
      const messageDays = new Set(
        prefetched.allMessages.filter(m => m.sender_id === uid).map(m => (m.created_at as string).split('T')[0])
      )
      const activeDays = new Set([...workoutDays, ...foodDays, ...messageDays]).size

      // Activity floor: must have minimum active days to qualify for full score
      // Below minimum: linearly scale down. At 0 days: ACTIVITY_FLOOR.
      let activityFloor = 1
      if (activeDays < minActiveDays) {
        activityFloor = ACTIVITY_FLOOR + (1 - ACTIVITY_FLOOR) * (activeDays / minActiveDays)
      }

      rawScores.set(uid, { workoutRaw, nutritionRaw, consistencyRaw, engagementRaw, activeDays, activityFloor })
    }

    // ── Phase 2: Percentile-normalize each component ──
    // Collect all raw scores for each component
    const workoutValues: number[] = []
    const nutritionValues: number[] = []
    const consistencyValues: number[] = []
    const engagementValues: number[] = []

    for (const scores of rawScores.values()) {
      workoutValues.push(scores.workoutRaw)
      nutritionValues.push(scores.nutritionRaw)
      consistencyValues.push(scores.consistencyRaw)
      engagementValues.push(scores.engagementRaw)
    }

    // ── Phase 3: Compute final scores ──
    // Percentile normalization is meaningless with < 3 members — use raw scores only.
    // With 1-2 members, everyone is automatically 50th or 100th percentile,
    // which inflates scores for zero-activity members.
    const usePercentile = members.length >= 3

    const memberScores: MemberRankData[] = members.map((member) => {
      const uid = member.user_id
      const raw = rawScores.get(uid)!

      // Percentile-normalize (relative to community) — only when community is large enough
      const workoutPct = usePercentile ? percentileRank(raw.workoutRaw, workoutValues) : 0
      const nutritionPct = usePercentile ? percentileRank(raw.nutritionRaw, nutritionValues) : 0
      const consistencyPct = usePercentile ? percentileRank(raw.consistencyRaw, consistencyValues) : 0
      const engagementPct = usePercentile ? percentileRank(raw.engagementRaw, engagementValues) : 0

      // Blend raw score (absolute quality) with percentile (relative standing)
      // 60% raw + 40% percentile gives a balanced view
      // When percentile is disabled (small community), use 100% raw scores
      const pctWeight = usePercentile ? 0.4 : 0
      const rawWeight = usePercentile ? 0.6 : 1.0
      const workoutFinal = rawWeight * raw.workoutRaw + pctWeight * workoutPct * 100
      const nutritionFinal = rawWeight * raw.nutritionRaw + pctWeight * nutritionPct * 100
      const consistencyFinal = rawWeight * raw.consistencyRaw + pctWeight * consistencyPct * 100
      const engagementFinal = rawWeight * raw.engagementRaw + pctWeight * engagementPct * 100

      // Apply activity floor
      const flooredWorkout = workoutFinal * raw.activityFloor
      const flooredNutrition = nutritionFinal * raw.activityFloor
      const flooredConsistency = consistencyFinal * raw.activityFloor
      const flooredEngagement = engagementFinal * raw.activityFloor

      const compositeScore =
        SCORE_WEIGHTS.workout * flooredWorkout +
        SCORE_WEIGHTS.nutrition * flooredNutrition +
        SCORE_WEIGHTS.consistency * flooredConsistency +
        SCORE_WEIGHTS.engagement * flooredEngagement

      return {
        userId: uid,
        communityId,
        joinedAt: member.joined_at,
        workoutScore: Math.round(clamp(flooredWorkout, 0, 100) * 100) / 100,
        nutritionScore: Math.round(clamp(flooredNutrition, 0, 100) * 100) / 100,
        progressScore: Math.round(clamp(flooredConsistency, 0, 100) * 100) / 100,
        engagementScore: Math.round(clamp(flooredEngagement, 0, 100) * 100) / 100,
        compositeScore: Math.round(clamp(compositeScore, 0, 100) * 100) / 100,
        scoreBreakdown: {
          workout: {
            raw: Math.round(raw.workoutRaw * 100) / 100,
            percentile: Math.round(workoutPct * 100) / 100,
            final: Math.round(flooredWorkout * 100) / 100,
            weight: SCORE_WEIGHTS.workout,
          },
          nutrition: {
            raw: Math.round(raw.nutritionRaw * 100) / 100,
            percentile: Math.round(nutritionPct * 100) / 100,
            final: Math.round(flooredNutrition * 100) / 100,
            weight: SCORE_WEIGHTS.nutrition,
          },
          consistency: {
            raw: Math.round(raw.consistencyRaw * 100) / 100,
            percentile: Math.round(consistencyPct * 100) / 100,
            final: Math.round(flooredConsistency * 100) / 100,
            weight: SCORE_WEIGHTS.consistency,
          },
          engagement: {
            raw: Math.round(raw.engagementRaw * 100) / 100,
            percentile: Math.round(engagementPct * 100) / 100,
            final: Math.round(flooredEngagement * 100) / 100,
            weight: SCORE_WEIGHTS.engagement,
          },
          activityFloor: Math.round(raw.activityFloor * 100) / 100,
          activeDays: raw.activeDays,
          period,
          periodStart: toISO(periodStart),
          periodEnd: toISO(periodEnd),
        },
      }
    })

    // Rank members (higher composite = lower rank_position)
    memberScores.sort((a, b) => {
      if (b.compositeScore !== a.compositeScore) {
        return b.compositeScore - a.compositeScore
      }
      return new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime()
    })

    memberScores.forEach((m, index) => {
      (m.scoreBreakdown as any).rank_position = index + 1
    })

    // Upsert into community_rank_snapshots
    const upsertRows = memberScores.map((m, index) => ({
      community_id: communityId,
      user_id: m.userId,
      period,
      period_start: dateOnly(periodStart),
      period_end: dateOnly(periodEnd),
      workout_score: m.workoutScore,
      nutrition_score: m.nutritionScore,
      progress_score: m.progressScore,
      engagement_score: m.engagementScore,
      composite_score: m.compositeScore,
      rank_position: index + 1,
      score_breakdown: m.scoreBreakdown,
    }))

    const BATCH_SIZE = 50
    for (let i = 0; i < upsertRows.length; i += BATCH_SIZE) {
      const batch = upsertRows.slice(i, i + BATCH_SIZE)
      const { error: upsertError } = await supabase
        .from('community_rank_snapshots')
        .upsert(batch, { onConflict: 'community_id,user_id,period,period_start,period_end' })
    }

    return memberScores
  }

  /**
   * Compute rankings for all active communities.
   */
  static async computeAllCommunities(
    period: 'weekly' | 'monthly'
  ): Promise<ComputeAllResult> {
    const supabase = createAdminClient()

    const { data: communities, error: communitiesError } = await supabase
      .from('communities')
      .select('id')
      .eq('status', 'active')

    if (communitiesError) {
      throw new Error(`Failed to fetch communities: ${communitiesError.message}`)
    }

    if (!communities || communities.length === 0) {
      return { communitiesProcessed: 0, errors: [] }
    }

    const errors: Array<{ communityId: string; error: string }> = []
    let communitiesProcessed = 0

    for (const community of communities) {
      try {
        await RankingEngine.computeCommunityRankings(community.id, period)
        communitiesProcessed++
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error occurred'
        errors.push({ communityId: community.id, error: message })
      }
    }

    return { communitiesProcessed, errors }
  }

  // ═══════════════════════════════════════════════════════════════
  // V2 SCORE COMPONENTS
  // ═══════════════════════════════════════════════════════════════

  /**
   * WORKOUT SCORE V3 (0-100) — Competitive-Grade
   *
   * Components:
   * - Frequency: How often they trained (power-scaled, recency-weighted)
   * - Volume: Total duration (power-scaled, recency-weighted)
   * - Intensity: PRs as a modest bonus (capped at 12 points)
   * - Variety: Unique activity types (minor bonus, max 8pts)
   *
   * Targets are aspirational — hitting 100% of target earns ~60% of max points.
   * Hitting 150% earns ~78%. True 90+ requires ~250%+ of target.
   */
  private static computeWorkoutScoreV2(
    userId: string,
    data: Awaited<ReturnType<typeof RankingEngine.prefetchCommunityData>>,
    period: 'weekly' | 'monthly'
  ): number {
    const workoutList = data.workoutsByUser.get(userId) ?? []
    if (workoutList.length === 0) return 0

    // Targets = what a "good" week looks like.
    // Caps = what's needed to MAX OUT points (2-3x target).
    // Hitting target = ~55-60% of max. Hitting cap = 100%. Over cap = diminishing.
    const targetWorkouts = period === 'weekly' ? 5 : 20
    const capWorkouts = period === 'weekly' ? 14 : 50
    const targetDurationMin = period === 'weekly' ? 180 : 720
    const capDurationMin = period === 'weekly' ? 500 : 1800

    // Recency-weighted frequency
    let weightedWorkoutCount = 0
    for (const w of workoutList) {
      weightedWorkoutCount += recencyWeight(w.started_at, data.periodStart, data.periodEnd)
    }

    // Recency-weighted duration
    let weightedDuration = 0
    for (const w of workoutList) {
      const rw = recencyWeight(w.started_at, data.periodStart, data.periodEnd)
      weightedDuration += (w.duration_minutes ?? 0) * rw
    }

    // PRs — modest bonus, capped contribution
    const prCount = workoutList.filter(w => w.is_pr === true).length
    const maxPrs = period === 'weekly' ? 3 : 10
    const prBonus = 12 * Math.min(1, prCount / maxPrs)

    // Variety
    const uniqueTypes = new Set(workoutList.map(w => w.activity_type))
    let communityTypes = 1
    const allTypes = new Set<string>()
    for (const ws of data.workoutsByUser.values()) {
      for (const w of ws) allTypes.add(w.activity_type)
    }
    communityTypes = Math.max(1, allTypes.size)
    const varietyBonus = 8 * Math.min(1, uniqueTypes.size / Math.max(1, communityTypes))

    // Core: frequency + volume (power-scaled against much higher caps)
    const freqScore = 42 * compScale(weightedWorkoutCount, capWorkouts)
    const volumeScore = 38 * compScale(weightedDuration, capDurationMin)

    return clamp(freqScore + volumeScore + prBonus + varietyBonus, 0, 100)
  }

  /**
   * NUTRITION SCORE V3 (0-100) — Competitive-Grade
   *
   * Components:
   * - Tracking consistency: Days with food logs (power-scaled)
   * - Macro adherence: Protein hit rate (linear but strict — requires ≥85% of target)
   * - Calorie discipline: Calorie adherence (within ±15% of target)
   *
   * Tracking every day gets you ~60% of max points. Hitting protein & calorie
   * targets consistently on top of that is what separates Gold from Diamond.
   */
  private static computeNutritionScoreV2(
    userId: string,
    data: Awaited<ReturnType<typeof RankingEngine.prefetchCommunityData>>,
    period: 'weekly' | 'monthly'
  ): number {
    const daysInPeriod = daysBetween(data.periodStart, data.periodEnd)
    const logs = data.foodLogsByUser.get(userId) ?? []
    if (logs.length === 0) return 0

    const userProfile = data.userProfileMap.get(userId)
    let calorieTarget = userProfile?.daily_calorie_target ?? DEFAULT_CALORIE_TARGET
    let proteinTarget = userProfile?.daily_protein_target ?? DEFAULT_PROTEIN_TARGET
    if (!calorieTarget) calorieTarget = DEFAULT_CALORIE_TARGET
    if (!proteinTarget) proteinTarget = DEFAULT_PROTEIN_TARGET

    // Days with at least 1 log
    const logsByDate = new Map<string, number>()
    for (const log of logs) {
      const dateStr = (log.logged_at as string).split('T')[0]
      logsByDate.set(dateStr, (logsByDate.get(dateStr) ?? 0) + 1)
    }
    const daysWithLogs = logsByDate.size

    // Tracking consistency (power-scaled — cap is 2.5x the days in period,
    // so logging every day only gets ~63% of max points)
    const trackingCap = daysInPeriod * 2.5
    const trackingScore = 32 * compScale(daysWithLogs, trackingCap)

    // Daily aggregates
    const dailyAggregates = new Map<string, { totalCalories: number; totalProtein: number }>()
    for (const log of logs) {
      const dateStr = (log.logged_at as string).split('T')[0]
      const existing = dailyAggregates.get(dateStr) ?? { totalCalories: 0, totalProtein: 0 }
      existing.totalCalories += log.calories ?? 0
      existing.totalProtein += log.protein ?? 0
      dailyAggregates.set(dateStr, existing)
    }

    // Protein hit rate: what % of logged days hit ≥85% of protein target?
    let proteinHitDays = 0
    for (const agg of dailyAggregates.values()) {
      if (agg.totalProtein >= proteinTarget * 0.85) proteinHitDays++
    }
    const proteinHitRate = daysWithLogs > 0 ? proteinHitDays / daysWithLogs : 0

    // Calorie discipline: what % of logged days were within ±15% of target?
    let calorieDisciplineDays = 0
    for (const agg of dailyAggregates.values()) {
      const deviation = Math.abs(agg.totalCalories - calorieTarget) / calorieTarget
      if (deviation <= 0.15) calorieDisciplineDays++
    }
    const calorieDiscipline = daysWithLogs > 0 ? calorieDisciplineDays / daysWithLogs : 0

    // Use power scaling on adherence rates — 100% hit rate = 100%, but 70% = only ~84%
    const proteinScore = 36 * Math.pow(proteinHitRate, 1.2)
    const calorieScore = 32 * Math.pow(calorieDiscipline, 1.2)

    return clamp(trackingScore + proteinScore + calorieScore, 0, 100)
  }

  /**
   * CONSISTENCY SCORE V3 (0-100) — Competitive-Grade
   *
   * Components:
   * - Active days ratio: What % of days had at least 1 logged activity (power-scaled)
   * - Streak contribution: Current streak as a bonus (capped at 20pts)
   * - Weight logging: Whether they logged weight at least once (max 10pts)
   * - Goal engagement: Active goals exist and being tracked (max 18pts)
   *
   * Being active every day gets ~60% of max active-days points.
   * A full 7-day streak only adds 20pts — consistency alone doesn't dominate.
   */
  private static computeConsistencyScoreV2(
    userId: string,
    data: Awaited<ReturnType<typeof RankingEngine.prefetchCommunityData>>,
    period: 'weekly' | 'monthly',
    daysInPeriod: number
  ): number {
    // Active days: union of workout days, food log days
    const workoutDays = new Set(
      (data.workoutsByUser.get(userId) ?? []).map(w => (w.started_at as string).split('T')[0])
    )
    const foodDays = new Set(
      (data.foodLogsByUser.get(userId) ?? []).map(f => (f.logged_at as string).split('T')[0])
    )
    const activityDays = new Set([...workoutDays, ...foodDays])
    const activeDaysCount = activityDays.size

    // Active days ratio (power-scaled — cap is 2.2x period days,
    // so being active every day = ~67% of 52pts)
    const activeDaysCap = daysInPeriod * 2.2
    const activeDaysScore = 52 * compScale(activeDaysCount, activeDaysCap)

    // Streak bonus (linear, capped — streak helps but doesn't dominate)
    let streakScore = 0
    const profile = data.profileMap.get(userId)
    if (profile && typeof profile.streak_count === 'number' && profile.streak_count > 0) {
      const maxStreak = period === 'weekly' ? 7 : 30
      streakScore = 20 * Math.min(1, profile.streak_count / maxStreak)
    } else {
      // Fallback: count consecutive active days from end of period
      const xpData = data.xpByUser.get(userId) ?? []
      if (xpData.length > 0) {
        const activeXpDays = new Set(xpData.map(x => (x.created_at as string).split('T')[0]))
        const maxStreak = period === 'weekly' ? 7 : 30
        streakScore = 20 * Math.min(1, activeXpDays.size / maxStreak)
      }
    }

    // Weight logging awareness bonus
    let weightLogScore = 0
    const weightLogs = data.metricsByUser.get(userId) ?? []
    if (weightLogs.length > 0) {
      const uniqueWeightDays = new Set(weightLogs.map(m => (m.captured_at as string).split('T')[0])).size
      const targetWeightLogs = period === 'weekly' ? 3 : 8
      weightLogScore = 10 * Math.min(1, uniqueWeightDays / targetWeightLogs)
    }

    // Goal engagement: having active goals shows commitment
    let goalScore = 0
    const userGoals = data.goalsByUser.get(userId) ?? []
    if (userGoals.length > 0) {
      const completedGoals = userGoals.filter(g => g.status === 'completed').length
      goalScore = 18 * (0.35 * Math.min(1, userGoals.length / 3) + 0.65 * (userGoals.length > 0 ? completedGoals / userGoals.length : 0))
    }

    return clamp(activeDaysScore + streakScore + weightLogScore + goalScore, 0, 100)
  }

  /**
   * ENGAGEMENT SCORE V3 (0-100) — Competitive-Grade
   *
   * Components:
   * - Community messages: Participation in chat (power-scaled, recency-weighted)
   * - Remarks given: Encouragement to others (power-scaled)
   * - Active days in community: Days with any community interaction
   *
   * Engagement is the lowest-weighted component (20%) because fitness
   * outcomes matter more than chat activity. But being social still helps.
   */
  private static computeEngagementScoreV2(
    userId: string,
    data: Awaited<ReturnType<typeof RankingEngine.prefetchCommunityData>>,
    period: 'weekly' | 'monthly',
    daysInPeriod: number
  ): number {
    // Messages sent by this user (recency-weighted)
    const userMessages = data.allMessages.filter((m: any) => m.sender_id === userId)
    let weightedMessageCount = 0
    for (const msg of userMessages) {
      weightedMessageCount += recencyWeight(msg.created_at, data.periodStart, data.periodEnd)
    }

    // Remarks given (recency-weighted)
    const userRemarks = data.allRemarks.filter((r: any) => r.author_id === userId)
    let weightedRemarkCount = 0
    for (const r of userRemarks) {
      weightedRemarkCount += recencyWeight(r.created_at, data.periodStart, data.periodEnd)
    }

    // Community interaction days
    const messageDays = new Set(userMessages.map((m: any) => (m.created_at as string).split('T')[0]))
    const remarkDays = new Set(userRemarks.map((r: any) => (r.created_at as string).split('T')[0]))
    const communityDays = new Set([...messageDays, ...remarkDays]).size

    // Caps are generous — engagement is secondary to fitness outcomes
    const capMessages = period === 'weekly' ? 40 : 120
    const capRemarks = period === 'weekly' ? 10 : 30
    const capCommunityDays = daysInPeriod * 1.2

    const messageScore = 35 * compScale(weightedMessageCount, capMessages)
    const remarkScore = 25 * compScale(weightedRemarkCount, capRemarks)
    const communityDaysScore = 40 * compScale(communityDays, capCommunityDays)

    return clamp(messageScore + remarkScore + communityDaysScore, 0, 100)
  }

  // ═══════════════════════════════════════════════════════════════
  // DATA PREFETCHING (unchanged from V1)
  // ═══════════════════════════════════════════════════════════════

  private static async prefetchCommunityData(
    supabase: ReturnType<typeof createAdminClient>,
    communityId: string,
    memberIds: string[],
    periodStart: Date,
    periodEnd: Date
  ) {
    const startISO = toISO(periodStart)
    const endISO = toISO(periodEnd)

    const { data: workouts } = await supabase
      .from('workouts')
      .select('user_id, activity_type, duration_minutes, is_pr, started_at')
      .in('user_id', memberIds)
      .gte('started_at', startISO)
      .lte('started_at', endISO)

    const { data: foodLogs } = await supabase
      .from('food_logs')
      .select('user_id, logged_at, calories, protein')
      .in('user_id', memberIds)
      .gte('logged_at', startISO)
      .lte('logged_at', endISO)

    const { data: bodyMetrics } = await supabase
      .from('body_metrics')
      .select('user_id, value, metric_type, captured_at')
      .in('user_id', memberIds)
      .eq('metric_type', 'weight')
      .gte('captured_at', startISO)
      .lte('captured_at', endISO)

    const { data: goals } = await supabase
      .from('goals')
      .select('user_id, id, status')
      .in('user_id', memberIds)
      .in('status', ['active', 'completed', 'in_progress'])

    const { data: messages } = await supabase
      .from('community_messages')
      .select('sender_id, created_at')
      .eq('community_id', communityId)
      .is('deleted_at', null)
      .gte('created_at', startISO)
      .lte('created_at', endISO)

    const { data: remarks } = await supabase
      .from('community_remarks')
      .select('author_id, created_at')
      .eq('community_id', communityId)
      .gte('created_at', startISO)
      .lte('created_at', endISO)

    const { data: userProfiles } = await supabase
      .from('user_profiles')
      .select('user_id, daily_calorie_target, daily_protein_target, target_weight_kg')
      .in('user_id', memberIds)

    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, streak_count')
      .in('id', memberIds)

    let xpTransactions: any[] | null = null
    try {
      const { data: xpData } = await supabase
        .from('xp_transactions')
        .select('user_id, created_at')
        .in('user_id', memberIds)
        .gte('created_at', startISO)
        .lte('created_at', endISO)
      xpTransactions = xpData
    } catch {
      // xp_transactions table may not exist
    }

    const workoutsByUser = new Map<string, any[]>()
    for (const w of workouts ?? []) {
      const list = workoutsByUser.get(w.user_id) ?? []
      list.push(w)
      workoutsByUser.set(w.user_id, list)
    }

    const foodLogsByUser = new Map<string, any[]>()
    for (const f of foodLogs ?? []) {
      const list = foodLogsByUser.get(f.user_id) ?? []
      list.push(f)
      foodLogsByUser.set(f.user_id, list)
    }

    const metricsByUser = new Map<string, any[]>()
    for (const m of bodyMetrics ?? []) {
      const list = metricsByUser.get(m.user_id) ?? []
      list.push(m)
      metricsByUser.set(m.user_id, list)
    }

    const goalsByUser = new Map<string, any[]>()
    for (const g of goals ?? []) {
      const list = goalsByUser.get(g.user_id) ?? []
      list.push(g)
      goalsByUser.set(g.user_id, list)
    }

    const profileMap = new Map<string, any>()
    for (const p of profiles ?? []) {
      profileMap.set(p.id, p)
    }

    const userProfileMap = new Map<string, any>()
    for (const p of userProfiles ?? []) {
      userProfileMap.set(p.user_id, p)
    }

    const xpByUser = new Map<string, any[]>()
    for (const x of xpTransactions ?? []) {
      const list = xpByUser.get(x.user_id) ?? []
      list.push(x)
      xpByUser.set(x.user_id, list)
    }

    return {
      workoutsByUser,
      foodLogsByUser,
      metricsByUser,
      goalsByUser,
      profileMap,
      userProfileMap,
      xpByUser,
      allMessages: messages ?? [],
      allRemarks: remarks ?? [],
      memberIds,
      communityId,
      periodStart,
      periodEnd,
    }
  }

  // ═══════════════════════════════════════════════════════════════
  // PERIOD DATES
  // ═══════════════════════════════════════════════════════════════

  static getPeriodDates(period: 'weekly' | 'monthly'): { start: Date; end: Date } {
    const now = new Date()
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999)

    if (period === 'weekly') {
      // Start: 7 days ago (beginning of that day)
      const start = new Date(end)
      start.setDate(start.getDate() - 6)
      start.setHours(0, 0, 0, 0)
      return { start, end }
    }

    // Monthly: start of current month
    const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0)
    return { start, end }
  }
}
