/**
 * Performance Dossier Engine
 *
 * Pure computation module that transforms raw user data into:
 * - Domain scores (Training, Nutrition, Recovery, Consistency)
 * - Global Performance Score
 * - Identity classification (Inconsistent Beginner → Elite)
 * - System alerts (RED / YELLOW)
 * - AI-generated insights per domain
 * - 30-day projections
 * - Action protocols
 *
 * NO side effects. NO external dependencies. NO database calls.
 * All inputs are plain objects. All outputs are plain objects.
 */

// ═══════════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════════

export type AlertSeverity = 'CRITICAL' | 'WARNING'

export interface SystemAlert {
  severity: AlertSeverity
  message: string
}

export type IdentityClass = 'INCONSISTENT BEGINNER' | 'DEVELOPING' | 'DISCIPLINED' | 'ELITE'

export type ScoreStatus = 'CRITICAL' | 'BELOW STANDARD' | 'DEVELOPING' | 'OPTIMAL' | 'EXCELLENT'

export interface DomainScore {
  score: number
  status: ScoreStatus
  label: string
}

export interface PerformanceScores {
  training: DomainScore
  nutrition: DomainScore
  recovery: DomainScore
  consistency: DomainScore
  global: DomainScore
  identity: IdentityClass
}

export interface DossierInput {
  // Training data (30-day)
  recentWorkouts: any[]
  allWorkouts: any[] // 90-day
  totalWorkoutDuration: number
  totalWorkoutCalories: number
  totalVolume: number
  totalReps: number
  avgHeartRate: number | null
  activityBreakdown: Record<string, number>
  currentStreak: number
  workouts90d: number
  totalCal90d: number

  // Nutrition data (7-day averages)
  avgCalories: number
  avgProtein: number
  avgCarbs: number
  avgFat: number
  avgHydration: number
  safeAvgSteps: number
  recentFood: any[]
  dailyTargets: any

  // Body composition
  weights: any[]
  bodyFats: any[]
  muscleMasses: any[]
  latestWeight: any
  latestBF: any
  latestMM: any
  oldestWeight: any
  weightChange: string | null
  bmi: string | null
  measurements: any[]
  measurementGroups: Record<string, any[]>

  // Recovery
  sleep: any[]
  avgSleepDuration: number | null
  avgSleepScore: number | null

  // Profile
  userProfile: any // user_profiles row
  goals: any[]

  // Computed estimates (populated by caller before passing in)
  estimatedTDEE?: number
  estimatedCalorieTarget?: number
  estimatedProteinTarget?: number
}

export interface PerformanceDossier {
  scores: PerformanceScores
  alerts: SystemAlert[]
  trainingInsights: string[]
  nutritionInsights: string[]
  recoveryInsights: string[]
  globalInsight: string
  projectionIfUnchanged: string[]
  projectionIfOptimized: string[]
  trainingProtocol: string[]
  nutritionProtocol: string[]
  recoveryProtocol: string[]
  executionPriorities: string[]
  primaryBottleneck: string
  bottleneckExplanation: string
  estimatedBMR: number
  estimatedTDEE: number
  estimatedCalorieTarget: number
  estimatedProteinTarget: number
  adaptationStatus: 'OPTIMIZED' | 'PARTIAL' | 'BLOCKED'
  trainingDiagnosis: string
  nutritionDiagnosis: string
  recoveryDiagnosis: string
  proteinEfficiency: number
  sessionQualityScore: number
  transformationPhases: { phase: string; duration: string; focus: string }[]
  nonNegotiables: string[]
  // --- ELITE PERFORMANCE DOSSIER additions ---
  uselessWorkouts: number
  effectiveSessionCount: number
  avgEffectiveDuration: number
  sessionsPerWeek: number
  workoutDaysCount: number
  restDaysCount: number
  calPctOfTarget: number
  proPctOfTarget: number
  sleepHoursAvg: number | null
  fatigueEstimation: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL'
  fatigueExplanation: string
  trainingGapAnalysis: string
  nutritionGapAnalysis: string
  recoveryGapAnalysis: string
  currentTrends: { weight: string; training: string; consistency: string }
  systemInterpretation: string
  finalDirective: string
  priorityStack: string[]
  metabolicDiagnosis: string
  dietPatternInsight: string
  bodyCompositionAnalysis: string
  adaptationCapacity: string
  sleepIntelligence: string
  physiologicalRisks: string[]
}

// ═══════════════════════════════════════════════════════════════
// Score Helpers
// ═══════════════════════════════════════════════════════════════

function clamp(v: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, v))
}

function scoreStatus(score: number): ScoreStatus {
  if (score >= 85) return 'EXCELLENT'
  if (score >= 65) return 'OPTIMAL'
  if (score >= 45) return 'DEVELOPING'
  if (score >= 20) return 'BELOW STANDARD'
  return 'CRITICAL'
}

function identityClass(globalScore: number): IdentityClass {
  if (globalScore >= 80) return 'ELITE'
  if (globalScore >= 60) return 'DISCIPLINED'
  if (globalScore >= 40) return 'DEVELOPING'
  return 'INCONSISTENT BEGINNER'
}

// ═══════════════════════════════════════════════════════════════
// BMR / TDEE Estimation (Mifflin-St Jeor)
// ═══════════════════════════════════════════════════════════════

function computeBMR(input: DossierInput): number {
  const weightKg = input.latestWeight?.value
  const heightCm = input.userProfile?.height_cm
  const age = computeAge(input.userProfile)
  const sex = input.userProfile?.biological_sex

  if (!weightKg || !heightCm || !age) return 0

  if (sex === 'male') {
    return 10 * weightKg + 6.25 * heightCm - 5 * age + 5
  }
  if (sex === 'female') {
    return 10 * weightKg + 6.25 * heightCm - 5 * age - 161
  }
  // Default to male formula if unknown
  return 10 * weightKg + 6.25 * heightCm - 5 * age + 5
}

function computeAge(up: any): number | null {
  if (!up?.birth_date) return null
  const d = new Date(up.birth_date)
  if (!isFinite(d.getTime())) return null
  return Math.floor((Date.now() - d.getTime()) / (365.25 * 86400000))
}

function computeTDEE(bmr: number, activityLevel?: string): number {
  if (bmr <= 0) return 0
  const multiplier: Record<string, number> = {
    sedentary: 1.2,
    lightly_active: 1.375,
    moderately_active: 1.55,
    very_active: 1.725,
    extra_active: 1.9,
  }
  const level = activityLevel?.toLowerCase() || 'moderately_active'
  return Math.round(bmr * (multiplier[level] || 1.55))
}

// ═══════════════════════════════════════════════════════════════
// Training Score
// Formula: frequency(35%) + duration(25%) + volume(25%) + consistency(15%)
// ═══════════════════════════════════════════════════════════════

function computeTrainingScore(input: DossierInput): DomainScore {
  const { recentWorkouts, totalWorkoutDuration, totalVolume, currentStreak } = input

  // Frequency: sessions/week out of ideal 5 (30 days = ~4.29 weeks)
  const sessionsPerWeek = recentWorkouts.length / 4.29
  const freqScore = clamp((sessionsPerWeek / 5) * 100)

  // Duration: average minutes per session out of ideal 60 min
  const avgDuration = recentWorkouts.length > 0 ? totalWorkoutDuration / recentWorkouts.length : 0
  // Only count sessions > 5 min as valid (filter out accidental starts)
  const effectiveSessions = recentWorkouts.filter((w: any) => (w.duration_minutes || w.active_duration ? (w.active_duration ? w.active_duration / 60 : w.duration_minutes) : 0) > 5)
  const effectiveAvgDuration = effectiveSessions.length > 0
    ? effectiveSessions.reduce((sum: number, w: any) => sum + (w.duration_minutes || (w.active_duration ? w.active_duration / 60 : 0) || 0), 0) / effectiveSessions.length
    : 0
  const durScore = clamp((effectiveAvgDuration / 60) * 100)

  // Volume: total volume out of ideal (100,000 kg in 30 days for serious lifter)
  const volScore = clamp((totalVolume / 100000) * 100)

  // Consistency: streak out of ideal 30 days
  const consScore = clamp((currentStreak / 30) * 100)

  // If no workouts at all, score is 0
  if (recentWorkouts.length === 0) {
    return { score: 0, status: 'CRITICAL', label: 'No training data' }
  }

  const raw = freqScore * 0.35 + durScore * 0.25 + volScore * 0.25 + consScore * 0.15
  const score = Math.round(clamp(raw))
  const status = scoreStatus(score)
  const label = status

  return { score, status, label }
}

// ═══════════════════════════════════════════════════════════════
// Nutrition Score
// Formula: calorie adequacy(35%) + protein adequacy(35%) + meal consistency(15%) + hydration(15%)
// ═══════════════════════════════════════════════════════════════

function computeNutritionScore(input: DossierInput): DomainScore {
  const { avgCalories, avgProtein, avgHydration, recentFood, dailyTargets } = input
  const targetCal = dailyTargets?.calories || input.estimatedTDEE || 2500
  const targetProtein = dailyTargets?.protein || input.estimatedProteinTarget || 150
  const targetWater = dailyTargets?.water_ml || 2500

  if (avgCalories === 0 && recentFood.length === 0) {
    return { score: 0, status: 'CRITICAL', label: 'No nutrition data' }
  }

  // Calorie adequacy: 90-110% = perfect, below 60% = critical, linear between
  const calRatio = avgCalories / targetCal
  let calScore: number
  if (calRatio >= 0.9 && calRatio <= 1.1) calScore = 100
  else if (calRatio < 0.9) calScore = clamp((calRatio / 0.9) * 100)
  else calScore = clamp(100 - (calRatio - 1.1) * 100)

  // Protein adequacy
  const proRatio = avgProtein / targetProtein
  let proScore: number
  if (proRatio >= 0.9 && proRatio <= 1.3) proScore = 100
  else if (proRatio < 0.9) proScore = clamp((proRatio / 0.9) * 100)
  else proScore = clamp(100 - (proRatio - 1.3) * 50)

  // Meal consistency: unique days with food logs / 7
  const uniqueFoodDays = new Set(recentFood.map((f: any) => f.logged_at?.split('T')[0])).size
  const mealScore = clamp((uniqueFoodDays / 7) * 100)

  // Hydration
  const hydScore = clamp((avgHydration / targetWater) * 100)

  const raw = calScore * 0.35 + proScore * 0.35 + mealScore * 0.15 + hydScore * 0.15
  const score = Math.round(clamp(raw))
  const status = scoreStatus(score)

  return { score, status, label: 'Nutrition' }
}

// ═══════════════════════════════════════════════════════════════
// Recovery Score
// Formula: sleep duration(40%) + sleep quality(30%) + consistency(20%) + rest days(10%)
// ═══════════════════════════════════════════════════════════════

function computeRecoveryScore(input: DossierInput): DomainScore {
  const { sleep, avgSleepDuration, avgSleepScore, recentWorkouts } = input

  if (sleep.length === 0 || avgSleepDuration === null) {
    return { score: 0, status: 'CRITICAL', label: 'No recovery data' }
  }

  // Sleep duration: ideal 7-9 hours = 420-540 minutes
  const sleepMins = avgSleepDuration
  let sleepDurScore: number
  if (sleepMins >= 420 && sleepMins <= 540) sleepDurScore = 100
  else if (sleepMins < 420) sleepDurScore = clamp((sleepMins / 420) * 100)
  else sleepDurScore = clamp(100 - (sleepMins - 540) * 0.5)

  // Sleep quality score
  const sleepQualScore = avgSleepScore ? clamp(avgSleepScore) : 0

  // Logging consistency: nights logged / 7
  const logScore = clamp((sleep.length / 7) * 100)

  // Rest days: days in 30d without workouts (rest is good)
  const workoutDays = new Set(recentWorkouts.map((w: any) => w.started_at?.split('T')[0])).size
  const restDays = Math.max(0, 30 - workoutDays)
  const restScore = clamp((restDays / 8) * 100) // ideal 1-2 rest days/week

  const raw = sleepDurScore * 0.4 + sleepQualScore * 0.3 + logScore * 0.2 + restScore * 0.1
  const score = Math.round(clamp(raw))
  const status = scoreStatus(score)

  return { score, status, label: 'Recovery' }
}

// ═══════════════════════════════════════════════════════════════
// Consistency Score
// Formula: streak(40%) + workout frequency(30%) + nutrition logging(15%) + body metrics(15%)
// ═══════════════════════════════════════════════════════════════

function computeConsistencyScore(input: DossierInput): DomainScore {
  const { currentStreak, recentWorkouts, recentFood, weights, bodyFats, muscleMasses } = input

  // Streak out of 30 days
  const streakScore = clamp((currentStreak / 30) * 100)

  // Workout days in last 30 / ideal 20 days
  const workoutDays = new Set(recentWorkouts.map((w: any) => w.started_at?.split('T')[0])).size
  const freqScore = clamp((workoutDays / 20) * 100)

  // Nutrition logging: unique food days / 7
  const foodDays = new Set(recentFood.map((f: any) => f.logged_at?.split('T')[0])).size
  const foodScore = clamp((foodDays / 7) * 100)

  // Body metrics logging: any weight/BF/muscle logged in 30 days
  const hasRecentWeight = weights.length > 0
  const hasRecentBF = bodyFats.length > 0
  const metricsScore = (hasRecentWeight ? 50 : 0) + (hasRecentBF ? 50 : 0)

  const raw = streakScore * 0.4 + freqScore * 0.3 + foodScore * 0.15 + metricsScore * 0.15
  const score = Math.round(clamp(raw))
  const status = scoreStatus(score)

  return { score, status, label: 'Consistency' }
}

// ═══════════════════════════════════════════════════════════════
// Alert Engine
// ═══════════════════════════════════════════════════════════════

function generateAlerts(input: DossierInput, scores: PerformanceScores): SystemAlert[] {
  const alerts: SystemAlert[] = []
  const targetCal = input.estimatedTDEE || input.dailyTargets?.calories || 2500
  const targetProtein = input.estimatedProteinTarget || input.dailyTargets?.protein || 150

  // Training alerts
  if (input.recentWorkouts.length < 8) {
    alerts.push({ severity: 'CRITICAL', message: `Training frequency critically low (${input.recentWorkouts.length} sessions in 30 days, below effective threshold of 12)` })
  } else if (input.recentWorkouts.length < 12) {
    alerts.push({ severity: 'WARNING', message: `Training frequency below optimal (${input.recentWorkouts.length} sessions/30d, target 12+)` })
  }

  const effectiveSessions = input.recentWorkouts.filter((w: any) => (w.duration_minutes || 0) > 5 || (w.active_duration || 0) > 300)
  const avgDur = effectiveSessions.length > 0
    ? effectiveSessions.reduce((s: number, w: any) => s + (w.duration_minutes || (w.active_duration ? w.active_duration / 60 : 0) || 0), 0) / effectiveSessions.length
    : 0
  if (avgDur < 20 && effectiveSessions.length > 0) {
    alerts.push({ severity: 'CRITICAL', message: `Average effective session duration is ${Math.round(avgDur)} min — below viable training threshold (20 min minimum)` })
  }

  if (!input.avgHeartRate && input.recentWorkouts.length > 0) {
    alerts.push({ severity: 'WARNING', message: 'No heart rate data — training intensity cannot be evaluated' })
  }

  // Nutrition alerts
  if (input.avgCalories > 0 && input.avgCalories < targetCal * 0.6) {
    alerts.push({ severity: 'CRITICAL', message: `Severe caloric deficit detected (~${input.avgCalories} kcal vs ~${targetCal} required, -${Math.round((1 - input.avgCalories / targetCal) * 100)}% below needs)` })
  } else if (input.avgCalories > 0 && input.avgCalories < targetCal * 0.8) {
    alerts.push({ severity: 'WARNING', message: `Caloric intake below optimal (${Math.round(input.avgCalories)} kcal vs ${targetCal} target)` })
  }

  if (input.avgProtein > 0 && input.avgProtein < targetProtein * 0.7) {
    alerts.push({ severity: 'CRITICAL', message: `Protein intake critically low (${input.avgProtein}g vs ${targetProtein}g target — ${Math.round((input.avgProtein / targetProtein) * 100)}% of required)` })
  } else if (input.avgProtein > 0 && input.avgProtein < targetProtein * 0.9) {
    alerts.push({ severity: 'WARNING', message: `Protein intake below optimal threshold (${input.avgProtein}g vs ${targetProtein}g target)` })
  }

  if (input.avgHydration === 0) {
    alerts.push({ severity: 'CRITICAL', message: 'No hydration data detected — dehydration risk is high' })
  } else if (input.dailyTargets?.water_ml && input.avgHydration < input.dailyTargets.water_ml * 0.6) {
    alerts.push({ severity: 'WARNING', message: `Hydration significantly below target (${input.avgHydration}ml vs ${input.dailyTargets.water_ml}ml)` })
  }

  if (input.recentFood.length < 5) {
    alerts.push({ severity: 'WARNING', message: 'Meal logging is inconsistent — limits nutrition analysis accuracy' })
  }

  // Recovery alerts
  if (input.sleep.length === 0) {
    alerts.push({ severity: 'CRITICAL', message: 'No sleep data recorded — recovery optimization is blocked' })
  } else if (input.avgSleepScore && input.avgSleepScore < 50) {
    alerts.push({ severity: 'CRITICAL', message: `Sleep quality critically low (score ${input.avgSleepScore}/100)` })
  } else if (input.avgSleepDuration && input.avgSleepDuration < 360) {
    alerts.push({ severity: 'WARNING', message: `Average sleep duration below 6 hours (${Math.floor(input.avgSleepDuration / 60)}h ${input.avgSleepDuration % 60}m)` })
  }

  // Body composition alerts
  if (input.weightChange !== null && Math.abs(Number(input.weightChange)) > 5) {
    const dir = Number(input.weightChange) > 0 ? 'gain' : 'loss'
    alerts.push({ severity: 'WARNING', message: `Rapid weight ${dir} detected (+${input.weightChange} kg in 30 days) — may indicate instability` })
  }

  // Consistency alerts
  if (input.currentStreak === 0) {
    alerts.push({ severity: 'WARNING', message: 'No active consistency streak — behavioral consistency is the primary limiter' })
  }

  return alerts
}

// ═══════════════════════════════════════════════════════════════
// Insight Engines
// ═══════════════════════════════════════════════════════════════

function generateTrainingInsights(input: DossierInput, scores: PerformanceScores): string[] {
  const insights: string[] = []
  const { recentWorkouts, totalWorkoutDuration, totalVolume, activityBreakdown } = input

  if (recentWorkouts.length === 0) {
    insights.push('No training sessions recorded in the last 30 days.')
    insights.push('Without training stimulus, no physiological adaptation can occur.')
    return insights
  }

  const effectiveSessions = recentWorkouts.filter((w: any) => (w.duration_minutes || 0) > 5 || (w.active_duration || 0) > 300)
  const sessionsPerWeek = recentWorkouts.length / 4.29
  const avgDur = effectiveSessions.length > 0
    ? effectiveSessions.reduce((s: number, w: any) => s + (w.duration_minutes || (w.active_duration ? w.active_duration / 60 : 0) || 0), 0) / effectiveSessions.length
    : 0

  if (sessionsPerWeek < 2) {
    insights.push(`Training frequency is ${sessionsPerWeek.toFixed(1)}/week — far below the minimum 3-4 sessions required for adaptation.`)
  } else if (sessionsPerWeek < 4) {
    insights.push(`Training frequency is ${sessionsPerWeek.toFixed(1)}/week — approaching but below the optimal 4-5 sessions for muscle gain.`)
  } else {
    insights.push(`Training frequency of ${sessionsPerWeek.toFixed(1)}/week is within effective range.`)
  }

  if (avgDur < 20 && effectiveSessions.length > 0) {
    insights.push(`Session duration (${Math.round(avgDur)} min avg) is too short to provide meaningful workload.`)
  } else if (avgDur >= 45) {
    insights.push(`Session duration (${Math.round(avgDur)} min avg) is within optimal range for hypertrophy.`)
  }

  if (totalVolume === 0) {
    insights.push('No training volume detected. Progressive overload is the primary driver of muscle growth.')
  } else if (totalVolume < 50000) {
    insights.push(`Total training volume (${totalVolume.toLocaleString()} kg) is below the threshold for effective hypertrophy stimulation.`)
  }

  const activities = Object.keys(activityBreakdown)
  if (activities.length === 1) {
    const act = activities[0].replace(/_/g, ' ')
    insights.push(`Training lacks diversity — all sessions are ${act}. A mix of resistance and cardio is recommended.`)
  }

  const hasResistance = activities.some(a => ['weight_training', 'strength', 'resistance', 'gym', 'gym workout'].includes(a.toLowerCase()))
  const goal = input.userProfile?.primary_goal
  if (goal === 'muscle_gain' && !hasResistance && activities.length > 0) {
    insights.push('Current activity selection does not include structured resistance training, which is essential for muscle gain.')
  }

  return insights
}

function generateNutritionInsights(input: DossierInput, scores: PerformanceScores): string[] {
  const insights: string[] = []
  const targetCal = input.estimatedTDEE || input.dailyTargets?.calories || 2500
  const targetProtein = input.estimatedProteinTarget || input.dailyTargets?.protein || 150

  if (input.avgCalories === 0 && input.recentFood.length === 0) {
    insights.push('No nutrition data recorded — calorie and macro analysis is impossible.')
    return insights
  }

  const calPct = Math.round((input.avgCalories / targetCal) * 100)
  if (calPct < 60) {
    insights.push(`Severe caloric deficit (${calPct}% of estimated needs). This level is incompatible with muscle gain and will lead to energy depletion.`)
  } else if (calPct < 80) {
    insights.push(`Caloric intake is significantly below needs (${calPct}%). Recovery and performance will be negatively impacted.`)
  } else if (calPct > 120) {
    insights.push(`Caloric intake exceeds needs by ${calPct - 100}%. Monitor for excessive fat gain.`)
  } else {
    insights.push(`Caloric intake is within ${Math.abs(100 - calPct)}% of estimated needs — well aligned.`)
  }

  const proPct = Math.round((input.avgProtein / targetProtein) * 100)
  if (proPct < 50) {
    insights.push(`Protein intake is critically low (${proPct}% of target). Muscle protein synthesis cannot be optimized at this level.`)
  } else if (proPct < 80) {
    insights.push(`Protein intake is below optimal threshold (${proPct}% of target). Aim for consistent distribution across meals.`)
  } else {
    insights.push(`Protein intake is on track (${proPct}% of target).`)
  }

  if (input.avgHydration === 0) {
    insights.push('Hydration data is missing. Dehydration negatively impacts recovery, performance, and cognitive function.')
  }

  return insights
}

function generateRecoveryInsights(input: DossierInput, scores: PerformanceScores): string[] {
  const insights: string[] = []

  if (input.sleep.length === 0) {
    insights.push('No sleep data recorded. Sleep is a primary driver of recovery and muscle growth.')
    insights.push('Absence of recovery tracking prevents any meaningful optimization.')
    return insights
  }

  if (input.avgSleepDuration) {
    const hours = input.avgSleepDuration / 60
    if (hours < 6) {
      insights.push(`Average sleep is ${hours.toFixed(1)} hours — critically below the 7-9 hour recommendation. Recovery capacity is severely compromised.`)
    } else if (hours < 7) {
      insights.push(`Average sleep is ${hours.toFixed(1)} hours — below optimal. Extending to 7+ hours will improve recovery and hormone regulation.`)
    } else {
      insights.push(`Average sleep is ${hours.toFixed(1)} hours — within recommended range.`)
    }
  }

  if (input.avgSleepScore) {
    if (input.avgSleepScore < 50) {
      insights.push(`Sleep quality score (${input.avgSleepScore}/100) indicates poor sleep efficiency. Consider sleep hygiene improvements.`)
    } else if (input.avgSleepScore >= 70) {
      insights.push(`Sleep quality score (${input.avgSleepScore}/100) indicates good sleep efficiency.`)
    }
  }

  return insights
}

// ═══════════════════════════════════════════════════════════════
// Diagnosis Engines
// ═══════════════════════════════════════════════════════════════

function generateTrainingDiagnosis(input: DossierInput, scores: PerformanceScores): string {
  const { recentWorkouts, activityBreakdown } = input
  const parts: string[] = []

  if (recentWorkouts.length === 0) {
    return 'No training data available. Cannot assess training performance.'
  }

  const sessionsPerWeek = recentWorkouts.length / 4.29
  if (sessionsPerWeek < 2) {
    parts.push('Training frequency is critically low')
  } else if (sessionsPerWeek < 4) {
    parts.push('Training frequency is below optimal threshold')
  } else {
    parts.push('Training frequency is within effective range')
  }

  const effectiveSessions = recentWorkouts.filter((w: any) => (w.duration_minutes || 0) > 5 || (w.active_duration || 0) > 300)
  const avgDur = effectiveSessions.length > 0
    ? effectiveSessions.reduce((s: number, w: any) => s + (w.duration_minutes || (w.active_duration ? w.active_duration / 60 : 0) || 0), 0) / effectiveSessions.length
    : 0

  if (avgDur < 20) {
    parts.push('session duration indicates negligible workload')
  } else if (avgDur < 45) {
    parts.push('session duration is suboptimal for hypertrophy')
  }

  if (input.totalVolume < 10000) {
    parts.push('total training volume is insufficient for adaptation')
  }

  if (Object.keys(activityBreakdown).length <= 1) {
    parts.push('training lacks diversity')
  }

  return parts.join('. ') + '.'
}

function generateNutritionDiagnosis(input: DossierInput, scores: PerformanceScores): string {
  const parts: string[] = []
  const targetCal = input.estimatedTDEE || input.dailyTargets?.calories || 2500
  const targetProtein = input.estimatedProteinTarget || input.dailyTargets?.protein || 150

  if (input.avgCalories === 0 && input.recentFood.length === 0) {
    return 'No nutrition data available. Cannot assess nutritional status.'
  }

  const calPct = (input.avgCalories / targetCal) * 100
  if (calPct < 60) {
    parts.push(`Daily caloric intake is severely below estimated requirements (${Math.round(calPct)}% of needs)`)
  } else if (calPct < 80) {
    parts.push(`Caloric intake is below optimal level (${Math.round(calPct)}% of needs)`)
  } else {
    parts.push(`Caloric intake is adequate (${Math.round(calPct)}% of needs)`)
  }

  const proPct = (input.avgProtein / targetProtein) * 100
  if (proPct < 70) {
    parts.push(`protein intake is insufficient to support muscle protein synthesis`)
  } else if (proPct < 90) {
    parts.push(`protein intake is below optimal for muscle gain`)
  } else {
    parts.push(`protein intake supports anabolic processes`)
  }

  if (input.avgHydration === 0) {
    parts.push('hydration data is missing')
  }

  return parts.join('. ') + '.'
}

function generateRecoveryDiagnosis(input: DossierInput, scores: PerformanceScores): string {
  if (input.sleep.length === 0) {
    return 'No recovery data detected. Recovery state cannot be evaluated, blocking all performance optimization.'
  }

  const parts: string[] = []
  if (input.avgSleepDuration && input.avgSleepDuration < 360) {
    parts.push('Average sleep duration is below 6 hours')
  } else if (input.avgSleepDuration && input.avgSleepDuration >= 420) {
    parts.push('Sleep duration is within recommended range')
  }

  if (input.avgSleepScore) {
    if (input.avgSleepScore < 50) parts.push('sleep quality is critically low')
    else if (input.avgSleepScore >= 70) parts.push('sleep quality is adequate')
  }

  return parts.join(', ') + '.' || 'Recovery data is available but limited.'
}

// ═══════════════════════════════════════════════════════════════
// Projection Engine
// ═══════════════════════════════════════════════════════════════

function generateProjections(input: DossierInput, scores: PerformanceScores): { ifUnchanged: string[], ifOptimized: string[] } {
  const goal = input.userProfile?.primary_goal

  const ifUnchanged: string[] = []
  const ifOptimized: string[] = []

  // Training projections
  if (scores.training.score < 40) {
    ifUnchanged.push('No muscle gain due to insufficient training stimulus')
    ifUnchanged.push('Potential conditioning decline from inactivity')
    ifOptimized.push('Strength gains within 2-3 weeks with structured training')
    ifOptimized.push('Visible hypertrophy in 6-8 weeks with consistent effort')
  } else if (scores.training.score < 65) {
    ifUnchanged.push('Slow progress due to suboptimal training volume')
    ifOptimized.push('Accelerated muscle gain with increased training frequency')
  }

  // Nutrition projections
  if (scores.nutrition.score < 40) {
    ifUnchanged.push('Risk of muscle loss from sustained caloric deficit')
    ifUnchanged.push('Low energy levels and poor training performance')
    ifOptimized.push('Improved recovery and energy within 7-10 days')
    ifOptimized.push('Muscle gain potential within 3-4 weeks')
  }

  // Recovery projections
  if (scores.recovery.score < 40) {
    ifUnchanged.push('No recovery optimization possible')
    ifUnchanged.push('Increased risk of overtraining and stagnation')
    ifOptimized.push('Improved recovery within 5-7 days with sleep tracking')
    ifOptimized.push('Better training response within 2 weeks')
  }

  // Weight projections
  if (input.weightChange && Math.abs(Number(input.weightChange)) > 3) {
    ifUnchanged.push('Unstable weight trajectory likely to continue')
  }

  // Goal-specific
  if (goal === 'muscle_gain') {
    if (scores.global.score >= 65) {
      ifOptimized.push('+2-4 kg lean mass potential in 60 days')
    } else {
      ifOptimized.push('+1-2 kg lean mass potential in 60 days if all domains are optimized')
    }
  } else if (goal === 'fat_loss') {
    if (scores.nutrition.score >= 50 && scores.training.score >= 50) {
      ifOptimized.push('-2-4 kg body fat potential in 60 days')
    }
  }

  if (ifUnchanged.length === 0) ifUnchanged.push('Current trajectory supports moderate progress')
  if (ifOptimized.length === 0) ifOptimized.push('Optimization will accelerate current progress trajectory')

  return { ifUnchanged, ifOptimized }
}

// ═══════════════════════════════════════════════════════════════
// Protocol Engine
// ═══════════════════════════════════════════════════════════════

function generateTrainingProtocol(input: DossierInput, scores: PerformanceScores): string[] {
  const protocol: string[] = []
  const effectiveSessions = input.recentWorkouts.filter((w: any) => (w.duration_minutes || 0) > 5 || (w.active_duration || 0) > 300)

  if (input.recentWorkouts.length < 12) {
    protocol.push(`Increase training to minimum 4 sessions/week (${input.recentWorkouts.length}/30d currently)`)
  }

  const avgDur = effectiveSessions.length > 0
    ? effectiveSessions.reduce((s: number, w: any) => s + (w.duration_minutes || (w.active_duration ? w.active_duration / 60 : 0) || 0), 0) / effectiveSessions.length
    : 0
  if (avgDur < 45) {
    protocol.push(`Extend each session to 45-60 minutes (current avg: ${Math.round(avgDur)} min)`)
  }

  const goal = input.userProfile?.primary_goal
  if (goal === 'muscle_gain') {
    protocol.push('Focus on compound resistance movements (squat, deadlift, bench, rows)')
    protocol.push('Track sets, reps, and weight — progressive overload is mandatory')
  }

  if (input.totalVolume < 50000) {
    protocol.push('Progressively increase total training volume each week')
  }

  protocol.push('Log every workout session consistently')

  return protocol.slice(0, 5)
}

function generateNutritionProtocol(input: DossierInput, scores: PerformanceScores): string[] {
  const protocol: string[] = []
  const targetCal = input.estimatedTDEE || input.dailyTargets?.calories || 2500
  const targetProtein = input.estimatedProteinTarget || input.dailyTargets?.protein || 150
  const weightKg = input.latestWeight?.value || 70

  if (input.avgCalories < targetCal * 0.8) {
    protocol.push(`Increase daily calories to ${targetCal}-${Math.round(targetCal * 1.1)} kcal immediately`)
  }

  if (input.avgProtein < targetProtein * 0.9) {
    const minPro = Math.round(weightKg * 1.8)
    const maxPro = Math.round(weightKg * 2.2)
    protocol.push(`Protein target: ${minPro}-${maxPro}g/day (currently ${input.avgProtein}g)`)
  }

  protocol.push('Eat 3-5 structured meals per day')
  if (input.avgHydration < 2000) {
    protocol.push('Hydration: minimum 2.5-3L/day')
  }
  protocol.push('Log all meals consistently for accurate tracking')

  return protocol.slice(0, 5)
}

function generateRecoveryProtocol(input: DossierInput, scores: PerformanceScores): string[] {
  const protocol: string[] = []

  if (input.sleep.length === 0) {
    protocol.push('Track sleep daily — this is non-negotiable for optimization')
  } else if (input.avgSleepDuration && input.avgSleepDuration < 420) {
    protocol.push('Target 7-9 hours of sleep per night')
  }

  protocol.push('Maintain consistent sleep schedule (same bedtime/wake time)')
  protocol.push('Introduce 1-2 dedicated rest days per week')
  protocol.push('Monitor fatigue signals and adjust training accordingly')

  return protocol.slice(0, 4)
}

// ═══════════════════════════════════════════════════════════════
// Bottleneck Detection
// ═══════════════════════════════════════════════════════════════

function detectBottleneck(scores: PerformanceScores): { bottleneck: string; explanation: string } {
  const domains = [
    { key: 'training', score: scores.training.score, label: 'Training' },
    { key: 'nutrition', score: scores.nutrition.score, label: 'Nutrition' },
    { key: 'recovery', score: scores.recovery.score, label: 'Recovery' },
    { key: 'consistency', score: scores.consistency.score, label: 'Consistency' },
  ]

  // Sort by score ascending
  domains.sort((a, b) => a.score - b.score)
  const lowest = domains[0]

  const explanations: Record<string, string> = {
    training: 'Even with optimal nutrition and recovery, without sufficient training stimulus, no physical adaptation occurs. Training volume and frequency must be addressed first.',
    nutrition: 'Training without adequate nutrition leads to overtraining syndrome. The body cannot recover or build tissue without proper fuel.',
    recovery: 'Training and nutrition without recovery leads to diminishing returns and regression. Sleep is when adaptation occurs.',
    consistency: 'Even with perfect training, nutrition, and recovery protocols, inconsistency prevents cumulative adaptation. Behavioral patterns must stabilize.',
  }

  return {
    bottleneck: lowest.label,
    explanation: explanations[lowest.key] || 'The lowest-scoring domain is the primary limiter of overall progress.',
  }
}

// ═══════════════════════════════════════════════════════════════
// Global Insight
// ═══════════════════════════════════════════════════════════════

function generateGlobalInsight(input: DossierInput, scores: PerformanceScores): string {
  const { training: t, nutrition: n, recovery: r, consistency: c, identity } = scores

  if (identity === 'INCONSISTENT BEGINNER') {
    const bottleneck = detectBottleneck(scores)
    return `Current behavior does not support the stated goal of ${(input.userProfile?.primary_goal || 'fitness improvement').replace(/_/g, ' ')}. The system is undertrained, under-fueled, and lacks monitoring. Primary limiting factor is ${bottleneck.bottleneck.toLowerCase()} (${t.score}/${n.score}/${r.score}/${c.score}).`
  }

  if (identity === 'DEVELOPING') {
    return `Progress is developing but inconsistent. Key domains need attention: ${t.score < 50 ? 'Training' : ''}${n.score < 50 ? ' Nutrition' : ''}${r.score < 50 ? ' Recovery' : ''}${c.score < 50 ? ' Consistency' : ''}. Optimization of the weakest domain will yield the greatest improvement.`
  }

  if (identity === 'DISCIPLINED') {
    return `Strong foundation established across most domains. Fine-tuning nutrition and recovery will push performance into the elite range.`
  }

  return 'Elite-level performance across all domains. Focus on progressive overload and periodization for continued gains.'
}

// ═══════════════════════════════════════════════════════════════
// Adaptation Status
// ═══════════════════════════════════════════════════════════════

function computeAdaptationStatus(scores: PerformanceScores): 'OPTIMIZED' | 'PARTIAL' | 'BLOCKED' {
  const { training, nutrition, recovery } = scores
  if (training.score >= 60 && nutrition.score >= 60 && recovery.score >= 40) return 'OPTIMIZED'
  if (training.score >= 30 || nutrition.score >= 30 || recovery.score >= 30) return 'PARTIAL'
  return 'BLOCKED'
}

// ═══════════════════════════════════════════════════════════════
// Protein Efficiency
// ═══════════════════════════════════════════════════════════════

function computeProteinEfficiency(input: DossierInput): number {
  const targetProtein = input.estimatedProteinTarget || 150
  if (targetProtein === 0 || input.avgProtein === 0) return 0
  return Math.round(Math.min(100, (input.avgProtein / targetProtein) * 100))
}

// ═══════════════════════════════════════════════════════════════
// Session Quality Score
// ═══════════════════════════════════════════════════════════════

function computeSessionQuality(input: DossierInput): number {
  const effectiveSessions = input.recentWorkouts.filter((w: any) => (w.duration_minutes || 0) > 5 || (w.active_duration || 0) > 300)
  if (effectiveSessions.length === 0) return 0
  const avgDur = effectiveSessions.reduce((s: number, w: any) => s + (w.duration_minutes || (w.active_duration ? w.active_duration / 60 : 0) || 0), 0) / effectiveSessions.length
  const durScore = Math.min(100, (avgDur / 60) * 100)
  const freqScore = Math.min(100, (input.recentWorkouts.length / 12) * 100)
  const volScore = input.totalVolume > 0 ? Math.min(100, (input.totalVolume / 50000) * 100) : 0
  return Math.round(durScore * 0.4 + freqScore * 0.3 + volScore * 0.3)
}

// ═══════════════════════════════════════════════════════════════
// Transformation Phases
// ═══════════════════════════════════════════════════════════════

function generateTransformationPhases(scores: PerformanceScores, input: DossierInput): { phase: string; duration: string; focus: string }[] {
  if (scores.global.score >= 60) {
    return [
      { phase: 'Optimization', duration: 'Ongoing', focus: 'Progressive overload + periodization + fine-tuning' },
      { phase: 'Peak Performance', duration: '12+ weeks', focus: 'Advanced programming + recovery optimization' },
    ]
  }
  if (scores.global.score >= 30) {
    return [
      { phase: 'Stabilization', duration: '0-2 weeks', focus: 'Fix tracking + behavioral consistency' },
      { phase: 'Activation', duration: '2-6 weeks', focus: 'Increase calories + training load + sleep tracking' },
      { phase: 'Growth', duration: '6+ weeks', focus: 'Progressive overload + optimization' },
    ]
  }
  return [
    { phase: 'Foundation', duration: '0-2 weeks', focus: 'Start daily tracking + establish baseline' },
    { phase: 'Activation', duration: '2-4 weeks', focus: 'Build consistency + increase training to 3x/week' },
    { phase: 'Development', duration: '4-8 weeks', focus: 'Structured training + adequate nutrition + sleep' },
    { phase: 'Growth', duration: '8+ weeks', focus: 'Progressive overload + full optimization' },
  ]
}

// ═══════════════════════════════════════════════════════════════
// Non-Negotiables
// ═══════════════════════════════════════════════════════════════

function generateNonNegotiables(scores: PerformanceScores, input: DossierInput): string[] {
  const items: string[] = []
  items.push('Track every workout session without exception')
  if (scores.nutrition.score < 60) items.push('Hit daily calorie and protein targets')
  if (scores.recovery.score < 60) items.push('Log sleep every night — recovery is non-negotiable')
  if (scores.consistency.score < 50) items.push('Maintain daily tracking streak — consistency drives adaptation')
  items.push('Execute the action protocol with zero compromise')
  return items.slice(0, 5)
}

// ═══════════════════════════════════════════════════════════════
// Derived Metrics (for Elite Performance Dossier)
// ═══════════════════════════════════════════════════════════════

function computeDerivedMetrics(input: DossierInput) {
  const effective = input.recentWorkouts.filter((w: any) => {
    const dur = w.duration_minutes || (w.active_duration ? w.active_duration / 60 : 0) || 0
    return dur >= 10
  })
  const useless = input.recentWorkouts.length - effective.length
  const avgEffDur = effective.length > 0
    ? effective.reduce((s: number, w: any) => s + (w.duration_minutes || (w.active_duration ? w.active_duration / 60 : 0) || 0), 0) / effective.length : 0
  const spw = input.recentWorkouts.length / 4.29
  const workoutDays = new Set(input.recentWorkouts.map((w: any) => w.started_at?.split('T')[0])).size
  const restDays = Math.max(0, 30 - workoutDays)
  const targetCal = input.estimatedTDEE || input.dailyTargets?.calories || 2500
  const targetPro = input.estimatedProteinTarget || input.dailyTargets?.protein || 150
  const calPct = input.avgCalories > 0 ? Math.round((input.avgCalories / targetCal) * 100) : 0
  const proPct = input.avgProtein > 0 ? Math.round((input.avgProtein / targetPro) * 100) : 0
  const sleepH = input.avgSleepDuration ? +(input.avgSleepDuration / 60).toFixed(1) : null
  return { uselessWorkouts: useless, effectiveSessionCount: effective.length, avgEffectiveDuration: Math.round(avgEffDur), sessionsPerWeek: spw, workoutDaysCount: workoutDays, restDaysCount: restDays, calPctOfTarget: calPct, proPctOfTarget: proPct, sleepHoursAvg: sleepH }
}

function estimateFatigue(input: DossierInput, scores: PerformanceScores): { level: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL'; explanation: string } {
  const { recentWorkouts, sleep } = input
  let fatigue = 0

  // High training load + low recovery = high fatigue
  if (recentWorkouts.length > 20) fatigue += 25
  else if (recentWorkouts.length > 15) fatigue += 15
  else if (recentWorkouts.length > 10) fatigue += 5

  // Short rest periods between sessions
  const workoutDays = new Set(recentWorkouts.map((w: any) => w.started_at?.split('T')[0])).size
  if (workoutDays > 25) fatigue += 30
  else if (workoutDays > 18) fatigue += 15

  // Poor sleep compounds fatigue
  if (sleep.length === 0) fatigue += 30
  else if (input.avgSleepDuration && input.avgSleepDuration < 360) fatigue += 25
  else if (input.avgSleepDuration && input.avgSleepDuration < 420) fatigue += 10

  // Low nutrition recovery capacity
  if (scores.nutrition.score < 30) fatigue += 20
  else if (scores.nutrition.score < 50) fatigue += 10

  const level = fatigue >= 60 ? 'CRITICAL' : fatigue >= 40 ? 'HIGH' : fatigue >= 20 ? 'MODERATE' : 'LOW'
  const explanations: Record<string, string> = {
    LOW: 'Training load and recovery are balanced. System is operating within normal parameters.',
    MODERATE: 'Elevated training stress detected. Recovery is sufficient but margins are thin.',
    HIGH: 'Cumulative fatigue is significant. Training load may be exceeding recovery capacity.',
    CRITICAL: 'System is in overreaching territory. Immediate recovery intervention required to prevent regression.',
  }
  return { level, explanation: explanations[level] }
}

function generateTrainingGapAnalysis(input: DossierInput, scores: PerformanceScores): string {
  const m = computeDerivedMetrics(input)
  const gaps: string[] = []
  if (m.sessionsPerWeek < 3) gaps.push(`Training frequency is ${m.sessionsPerWeek.toFixed(1)}/week against a minimum threshold of 3`)
  else if (m.sessionsPerWeek < 4) gaps.push(`Training frequency of ${m.sessionsPerWeek.toFixed(1)}/week is below the 4-5 optimal range`)
  if (m.avgEffectiveDuration < 30) gaps.push(`Average effective session duration is ${m.avgEffectiveDuration} min, below the 45 min minimum for adaptation`)
  if (m.uselessWorkouts > 0) gaps.push(`${m.uselessWorkouts} sessions were below the 10-minute viability threshold`)
  if (input.totalVolume < 30000) gaps.push(`Total 30-day volume (${input.totalVolume.toLocaleString()} kg) is below the 50,000 kg hypertrophy threshold`)
  if (Object.keys(input.activityBreakdown).length <= 1) gaps.push('Training modality is single-track, limiting adaptive stimulus')
  return gaps.length > 0 ? gaps.join('. ') + '.' : 'Training parameters are within effective ranges. Focus on progressive overload for continued adaptation.'
}

function generateNutritionGapAnalysis(input: DossierInput, scores: PerformanceScores): string {
  const m = computeDerivedMetrics(input)
  const targetCal = input.estimatedTDEE || input.dailyTargets?.calories || 2500
  const targetPro = input.estimatedProteinTarget || input.dailyTargets?.protein || 150
  const gaps: string[] = []
  if (input.avgCalories === 0 && input.recentFood.length === 0) return 'No nutrition data recorded. Nutritional gap analysis is blocked.'
  if (m.calPctOfTarget < 60) gaps.push(`Caloric deficit is severe at ${m.calPctOfTarget}% of required intake`)
  else if (m.calPctOfTarget < 80) gaps.push(`Caloric intake at ${m.calPctOfTarget}% of target leaves insufficient recovery margin`)
  if (m.proPctOfTarget < 50) gaps.push(`Protein at ${m.proPctOfTarget}% of target cannot support muscle protein synthesis`)
  else if (m.proPctOfTarget < 80) gaps.push(`Protein at ${m.proPctOfTarget}% of target is suboptimal for anabolic processes`)
  if (input.avgHydration < 1500 && input.avgHydration > 0) gaps.push('Hydration is critically below minimum threshold')
  const uniqueFoodDays = new Set(input.recentFood.map((f: any) => f.logged_at?.split('T')[0])).size
  if (uniqueFoodDays < 5) gaps.push(`Meal logging covers only ${uniqueFoodDays} of the last 30 days`)
  return gaps.length > 0 ? gaps.join('. ') + '.' : 'Nutritional intake is well-aligned with metabolic requirements.'
}

function generateRecoveryGapAnalysis(input: DossierInput, scores: PerformanceScores): string {
  const gaps: string[] = []
  if (input.sleep.length === 0) return 'No recovery data recorded. Recovery gap analysis is blocked.'
  if (input.avgSleepDuration && input.avgSleepDuration < 360) gaps.push('Average sleep below 6 hours is incompatible with recovery demands')
  else if (input.avgSleepDuration && input.avgSleepDuration < 420) gaps.push('Average sleep below 7 hours reduces recovery quality')
  if (input.avgSleepScore && input.avgSleepScore < 40) gaps.push(`Sleep quality score of ${input.avgSleepScore}/100 indicates poor sleep architecture`)
  const m = computeDerivedMetrics(input)
  if (m.restDaysCount < 2) gaps.push(`Only ${m.restDaysCount} rest days in 30 days — recovery windows are insufficient`)
  return gaps.length > 0 ? gaps.join('. ') + '.' : 'Recovery parameters are within recommended ranges.'
}

function generateCurrentTrends(input: DossierInput, scores: PerformanceScores): { weight: string; training: string; consistency: string } {
  const weight = (() => {
    if (input.weightChange === null) return 'No sufficient weight data to establish trend'
    const wc = Number(input.weightChange)
    if (Math.abs(wc) < 0.5) return 'Weight is stable within normal fluctuation range'
    const dir = wc > 0 ? 'increasing' : 'decreasing'
    if (Math.abs(wc) > 3) return `Weight is ${dir} rapidly (${wc > 0 ? '+' : ''}${wc} kg/30d) — outside normal range`
    return `Weight is ${dir} moderately (${wc > 0 ? '+' : ''}${wc} kg/30d)`
  })()
  const training = (() => {
    const m = computeDerivedMetrics(input)
    if (input.recentWorkouts.length === 0) return 'No training activity detected in the current period'
    if (m.sessionsPerWeek >= 4 && m.avgEffectiveDuration >= 40) return 'Training volume and frequency are trending effectively'
    if (m.sessionsPerWeek >= 3) return 'Training is active but below optimal volume targets'
    return 'Training activity is insufficient for meaningful adaptation'
  })()
  const consistency = (() => {
    if (input.currentStreak >= 21) return 'Strong behavioral consistency established'
    if (input.currentStreak >= 7) return 'Moderate consistency with room for improvement'
    if (input.currentStreak > 0) return 'Consistency is developing but not yet stabilized'
    return 'No active consistency streak — behavioral pattern is fragmented'
  })()
  return { weight, training, consistency }
}

function generateSystemInterpretation(input: DossierInput, scores: PerformanceScores): string {
  const t = scores.training.score
  const n = scores.nutrition.score
  const r = scores.recovery.score
  const c = scores.consistency.score
  const g = scores.global.score
  if (g >= 80) return 'All systems operating at elite level. The athlete is in a performance optimization phase where marginal gains require precise periodization and recovery management.'
  if (g >= 60) return `The system is functioning at a disciplined level with a clear performance trajectory. Training (${t}), Nutrition (${n}), and Recovery (${r}) are aligned. Continued optimization of the weakest domain will push performance into elite range.`
  if (g >= 40) return `The system is in a development phase with inconsistent inputs. Domain scores vary significantly (T:${t} N:${n} R:${r} C:${c}), indicating that stabilization of behavioral patterns and fueling is the primary objective before meaningful progress can occur.`
  return `The system is in a critical state. Multiple domains are below functional thresholds, and no cumulative adaptation is occurring. The immediate priority is establishing baseline tracking and consistent input across all domains.`
}

function generateMetabolicDiagnosis(input: DossierInput, scores: PerformanceScores): string {
  const bmr = computeBMR(input)
  const tdee = computeTDEE(bmr, input.userProfile?.activity_level)
  const m = computeDerivedMetrics(input)
  if (tdee === 0) return 'Metabolic baseline cannot be computed — missing height, weight, or age data.'
  const parts: string[] = []
  parts.push(`Estimated BMR: ${bmr} kcal/day, TDEE: ${tdee} kcal/day`)
  if (input.avgCalories > 0) {
    const diff = input.avgCalories - (input.estimatedCalorieTarget || tdee)
    if (diff < -300) parts.push(`Net deficit of ${Math.abs(Math.round(diff))} kcal/day — catabolic risk`)
    else if (diff > 300) parts.push(`Net surplus of ${Math.round(diff)} kcal/day — potential fat accumulation`)
    else parts.push(`Energy balance is within acceptable range`)
  }
  return parts.join('. ') + '.'
}

function generateDietPatternInsight(input: DossierInput, scores: PerformanceScores): string {
  const uniqueFoodDays = new Set(input.recentFood.map((f: any) => f.logged_at?.split('T')[0])).size
  const mealTypes = new Set(input.recentFood.map((f: any) => f.meal_type).filter(Boolean))
  if (input.recentFood.length === 0) return 'No dietary pattern data available.'
  const parts: string[] = []
  if (uniqueFoodDays < 10) parts.push(`Meal logging is sparse (${uniqueFoodDays} days in 30)`)
  if (mealTypes.size <= 2) parts.push('Meal variety is limited')
  else if (mealTypes.size >= 4) parts.push('Meal distribution across the day is well-structured')
  if (input.avgCalories > 0) {
    const minMeal = input.recentFood.reduce((m: number, f: any) => Math.min(m, f.calories || 0), Infinity)
    const maxMeal = input.recentFood.reduce((m: number, f: any) => Math.max(m, f.calories || 0), 0)
    if (maxMeal > minMeal * 3) parts.push('Significant caloric variance between meals suggests irregular eating pattern')
  }
  return parts.length > 0 ? parts.join('. ') + '.' : 'Dietary pattern is consistent and well-distributed.'
}

function generateBodyCompositionAnalysis(input: DossierInput): string {
  const parts: string[] = []
  if (input.latestWeight && input.latestBF) {
    const w = input.latestWeight.value
    const bf = input.latestBF.value
    if (bf < 10) parts.push(`Body fat at ${bf}% is in the athlete range`)
    else if (bf < 15) parts.push(`Body fat at ${bf}% is within fitness range`)
    else if (bf < 25) parts.push(`Body fat at ${bf}% is above the fitness range`)
    else parts.push(`Body fat at ${bf}% is significantly elevated`)
    const leanMass = w * (1 - bf / 100)
    parts.push(`Estimated lean mass: ${leanMass.toFixed(1)} kg`)
  } else if (input.latestWeight) {
    parts.push(`Current weight: ${input.latestWeight.value} ${input.latestWeight.unit || 'kg'}`)
    parts.push('Body fat data is not available — body composition analysis is limited')
  } else {
    parts.push('No body composition data available')
  }
  if (input.bmi) {
    const bmi = parseFloat(input.bmi)
    if (bmi < 18.5) parts.push(`BMI ${input.bmi} indicates underweight classification`)
    else if (bmi < 25) parts.push(`BMI ${input.bmi} is within normal range`)
    else if (bmi < 30) parts.push(`BMI ${input.bmi} indicates overweight classification`)
    else parts.push(`BMI ${input.bmi} indicates obese classification`)
  }
  return parts.join('. ') + '.'
}

function generateAdaptationCapacity(input: DossierInput, scores: PerformanceScores): string {
  const { training, nutrition, recovery } = scores
  if (training.score >= 65 && nutrition.score >= 65 && recovery.score >= 50) return 'Adaptation capacity is high. The system is primed for progressive overload and compounding gains.'
  if (training.score >= 40 && nutrition.score >= 40) return 'Adaptation capacity is moderate. Training and nutrition are providing sufficient stimulus, but recovery optimization would amplify results.'
  if (training.score < 20 || nutrition.score < 20) return 'Adaptation capacity is severely limited. Critical deficits in fundamental inputs prevent meaningful physiological adaptation.'
  return 'Adaptation capacity is constrained by system-wide inconsistencies. Stabilizing inputs is prerequisite to adaptive progress.'
}

function generateSleepIntelligence(input: DossierInput, scores: PerformanceScores): string {
  if (input.sleep.length === 0) return 'Sleep data is absent. This is a critical gap — sleep drives recovery, hormone regulation, and cognitive function.'
  const parts: string[] = []
  if (input.avgSleepDuration) {
    const h = input.avgSleepDuration / 60
    if (h >= 7 && h <= 9) parts.push(`Average ${h.toFixed(1)}h is within the optimal 7-9h window`)
    else if (h < 7) parts.push(`Average ${h.toFixed(1)}h is below the 7h minimum for recovery`)
    else parts.push(`Average ${h.toFixed(1)}h exceeds the optimal range and may indicate underlying issues`)
  }
  if (input.avgSleepScore) {
    if (input.avgSleepScore >= 80) parts.push(`Sleep quality score of ${input.avgSleepScore}/100 indicates efficient sleep architecture`)
    else if (input.avgSleepScore >= 60) parts.push(`Sleep quality score of ${input.avgSleepScore}/100 is adequate but improvable`)
    else parts.push(`Sleep quality score of ${input.avgSleepScore}/100 indicates poor sleep efficiency`)
  }
  return parts.join('. ') + '.'
}

function generatePhysiologicalRisks(input: DossierInput, scores: PerformanceScores): string[] {
  const risks: string[] = []
  const m = computeDerivedMetrics(input)
  if (m.calPctOfTarget < 60 && input.avgCalories > 0) risks.push('SEVERE CALORIC DEFICIT — Risk of muscle catabolism, hormonal disruption, and metabolic suppression')
  if (input.avgSleepDuration && input.avgSleepDuration < 360) risks.push('CHRONIC SLEEP DEPRIVATION — Elevated cortisol, impaired recovery, increased injury risk')
  if (m.restDaysCount < 2 && input.recentWorkouts.length > 15) risks.push('INSUFFICIENT REST — Overtraining syndrome risk is elevated without adequate recovery windows')
  if (input.weightChange && Number(input.weightChange) > 5) risks.push('RAPID WEIGHT GAIN — Accelerated fat accumulation, potential metabolic stress')
  if (m.sessionsPerWeek > 6) risks.push('EXCESSIVE TRAINING VOLUME — Central nervous system fatigue and diminished returns')
  if (input.avgProtein > 0 && m.proPctOfTarget < 40) risks.push('PROTEIN DEFICIENCY — Unable to support tissue repair or muscle maintenance')
  return risks
}

function generateFinalDirective(scores: PerformanceScores, input: DossierInput): string {
  const bn = detectBottleneck(scores)
  const g = scores.global.score
  const goal = input.userProfile?.primary_goal?.replace(/_/g, ' ') || 'fitness improvement'
  if (g >= 80) return `System is elite-optimized. Execute progressive overload with precise periodization. The path to peak performance is through disciplined recovery management and volume escalation. Goal: ${goal}.`
  if (g >= 60) return `System is disciplined and trending upward. Address ${bn.bottleneck.toLowerCase()} as the primary constraint. With focused optimization of this domain, transition to elite classification is achievable within 60 days. Goal: ${goal}.`
  if (g >= 40) return `System is developing but unstable. ${bn.bottleneck} is the critical constraint — without resolving this, no meaningful progress toward ${goal} will occur. Stabilize inputs before scaling volume.`
  return `System is in critical state. Immediate action required: establish daily tracking, resolve ${bn.bottleneck.toLowerCase()} deficit, and build behavioral consistency. No adaptation occurs without consistent, adequate inputs. Goal: ${goal}.`
}

function buildPriorityStack(scores: PerformanceScores): string[] {
  const domains = [
    { name: 'Training', score: scores.training.score },
    { name: 'Nutrition', score: scores.nutrition.score },
    { name: 'Recovery', score: scores.recovery.score },
    { name: 'Consistency', score: scores.consistency.score },
  ]
  return domains.sort((a, b) => a.score - b.score).map(d => `Fix ${d.name} (${d.score}/100)`)
}

// ═══════════════════════════════════════════════════════════════
// Main Export — buildPerformanceDossier
// ═══════════════════════════════════════════════════════════════

export function buildPerformanceDossier(input: DossierInput): PerformanceDossier {
  // Compute BMR/TDEE first (needed by other computations)
  const bmr = computeBMR(input)
  const tdee = computeTDEE(bmr, input.userProfile?.activity_level)
  const weightKg = input.latestWeight?.value || 70
  const goal = input.userProfile?.primary_goal

  // Calorie target with goal adjustment
  let calorieTarget = tdee
  if (goal === 'muscle_gain') calorieTarget = Math.round(tdee * 1.1) // +10% surplus
  else if (goal === 'fat_loss') calorieTarget = Math.round(tdee * 0.85) // -15% deficit
  const proteinTarget = Math.round(weightKg * 2.0) // 2g/kg bodyweight

  // Attach estimated values to input for other computations
  const enrichedInput = {
    ...input,
    estimatedTDEE: tdee,
    estimatedCalorieTarget: calorieTarget,
    estimatedProteinTarget: proteinTarget,
  }

  // Compute domain scores
  const training = computeTrainingScore(enrichedInput)
  const nutrition = computeNutritionScore(enrichedInput)
  const recovery = computeRecoveryScore(enrichedInput)
  const consistency = computeConsistencyScore(enrichedInput)

  // Global score: Training(30%) + Nutrition(30%) + Recovery(20%) + Consistency(20%)
  const globalRaw = training.score * 0.3 + nutrition.score * 0.3 + recovery.score * 0.2 + consistency.score * 0.2
  const globalScore = Math.round(clamp(globalRaw))
  const identity = identityClass(globalScore)

  const scores: PerformanceScores = {
    training,
    nutrition,
    recovery,
    consistency,
    global: { score: globalScore, status: scoreStatus(globalScore), label: scoreStatus(globalScore) },
    identity,
  }

  // Generate all outputs
  const alerts = generateAlerts(enrichedInput, scores)
  const trainingInsights = generateTrainingInsights(enrichedInput, scores)
  const nutritionInsights = generateNutritionInsights(enrichedInput, scores)
  const recoveryInsights = generateRecoveryInsights(enrichedInput, scores)
  const globalInsight = generateGlobalInsight(enrichedInput, scores)
  const { ifUnchanged, ifOptimized } = generateProjections(enrichedInput, scores)
  const trainingProtocol = generateTrainingProtocol(enrichedInput, scores)
  const nutritionProtocol = generateNutritionProtocol(enrichedInput, scores)
  const recoveryProtocol = generateRecoveryProtocol(enrichedInput, scores)
  const { bottleneck, explanation: bottleneckExplanation } = detectBottleneck(scores)
  const adaptationStatus = computeAdaptationStatus(scores)
  const trainingDiagnosis = generateTrainingDiagnosis(enrichedInput, scores)
  const nutritionDiagnosis = generateNutritionDiagnosis(enrichedInput, scores)
  const recoveryDiagnosis = generateRecoveryDiagnosis(enrichedInput, scores)

  // Execution priorities (sorted by weakest domain first)
  const domains = [
    { name: `Fix ${bottleneck.toLowerCase()}`, score: scores.training.score < scores.nutrition.score ? scores.training.score : scores.nutrition.score },
  ]
  const priorityNames = [
    bottleneck.toLowerCase(),
    ...(bottleneck === 'Training' ? ['Nutrition', 'Recovery', 'Consistency'] :
      bottleneck === 'Nutrition' ? ['Training', 'Recovery', 'Consistency'] :
      bottleneck === 'Recovery' ? ['Training', 'Nutrition', 'Consistency'] :
      ['Training', 'Nutrition', 'Recovery'])
  ]
  const executionPriorities = priorityNames
    .map(n => `Optimize ${n}`)
    .slice(0, 4)

  // New derived metrics
  const dm = computeDerivedMetrics(enrichedInput)
  const fatigue = estimateFatigue(enrichedInput, scores)

  return {
    scores,
    alerts,
    trainingInsights,
    nutritionInsights,
    recoveryInsights,
    globalInsight,
    projectionIfUnchanged: ifUnchanged,
    projectionIfOptimized: ifOptimized,
    trainingProtocol,
    nutritionProtocol,
    recoveryProtocol,
    executionPriorities,
    primaryBottleneck: bottleneck,
    bottleneckExplanation,
    estimatedBMR: Math.round(bmr),
    estimatedTDEE: tdee,
    estimatedCalorieTarget: calorieTarget,
    estimatedProteinTarget: proteinTarget,
    adaptationStatus,
    trainingDiagnosis,
    nutritionDiagnosis,
    recoveryDiagnosis,
    proteinEfficiency: computeProteinEfficiency(enrichedInput),
    sessionQualityScore: computeSessionQuality(enrichedInput),
    transformationPhases: generateTransformationPhases(scores, enrichedInput),
    nonNegotiables: generateNonNegotiables(scores, enrichedInput),
    // --- ELITE PERFORMANCE DOSSIER fields ---
    uselessWorkouts: dm.uselessWorkouts,
    effectiveSessionCount: dm.effectiveSessionCount,
    avgEffectiveDuration: dm.avgEffectiveDuration,
    sessionsPerWeek: dm.sessionsPerWeek,
    workoutDaysCount: dm.workoutDaysCount,
    restDaysCount: dm.restDaysCount,
    calPctOfTarget: dm.calPctOfTarget,
    proPctOfTarget: dm.proPctOfTarget,
    sleepHoursAvg: dm.sleepHoursAvg,
    fatigueEstimation: fatigue.level,
    fatigueExplanation: fatigue.explanation,
    trainingGapAnalysis: generateTrainingGapAnalysis(enrichedInput, scores),
    nutritionGapAnalysis: generateNutritionGapAnalysis(enrichedInput, scores),
    recoveryGapAnalysis: generateRecoveryGapAnalysis(enrichedInput, scores),
    currentTrends: generateCurrentTrends(enrichedInput, scores),
    systemInterpretation: generateSystemInterpretation(enrichedInput, scores),
    finalDirective: generateFinalDirective(scores, enrichedInput),
    priorityStack: buildPriorityStack(scores),
    metabolicDiagnosis: generateMetabolicDiagnosis(enrichedInput, scores),
    dietPatternInsight: generateDietPatternInsight(enrichedInput, scores),
    bodyCompositionAnalysis: generateBodyCompositionAnalysis(enrichedInput),
    adaptationCapacity: generateAdaptationCapacity(enrichedInput, scores),
    sleepIntelligence: generateSleepIntelligence(enrichedInput, scores),
    physiologicalRisks: generatePhysiologicalRisks(enrichedInput, scores),
  }
}
