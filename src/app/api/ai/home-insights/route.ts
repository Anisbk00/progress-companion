/**
 * AI Home Insights API
 * 
 * Generates real AI insights from user data for the home page.
 * Falls back to rule-based insights if AI is unavailable.
 * 
 * GET /api/ai/home-insights
 * 
 * TIMEOUT STRATEGY: Uses AbortSignal.timeout(8000) as a hard deadline.
 * If the deadline fires, returns partial/rule-based data immediately
 * rather than letting Vercel's gateway return 504.
 * 
 * LOCALE: Reads user_settings.language from DB to localize rule-based
 * insights and instruct the AI model to respond in the user's language.
 */

import { NextResponse } from 'next/server';
import { getSupabaseUser } from '@/lib/supabase/supabase-data';
import { withRateLimit, RATE_LIMITS } from '@/lib/rate-limit';

// ═══════════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════════

type SupportedLocale = 'en' | 'fr' | 'ar';

interface InsightResult {
  title: string;
  description: string;
  actionSuggestion?: string;
  category: 'trend' | 'anomaly' | 'correlation' | 'prediction';
  confidence: number;
  source: 'ai' | 'rule';
  dataSources: string[];
}

interface HomeInsightsResponse {
  insights: InsightResult[];
  bodyIntelligenceInsight: string;
  source: 'ai' | 'rule';
  generatedAt: string;
  /** Real aggregate data used to generate insights */
  aggregateData: {
    hydrationMl: number;
    caloriesBurned: number;
    proteinG: number;
    caloriesConsumed: number;
    streak: number;
    workoutsThisWeek: number;
    weightTrend: string;
    primaryGoal: string;
    hasFoodToday: boolean;
    hasWorkoutToday: boolean;
  };
}

// ═══════════════════════════════════════════════════════════════
// Insight Translation Maps
// ═══════════════════════════════════════════════════════════════

/** Language names for AI prompt instruction */
const LANGUAGE_NAMES: Record<SupportedLocale, string> = {
  en: 'English',
  fr: 'French',
  ar: 'Arabic',
};

/** Data source label translations */
const DS: Record<SupportedLocale, Record<string, string>> = {
  en: {
    'workouts7': 'workouts (7 days)',
    'caloriesBurned': 'calories burned',
    'foodLogs7': 'food logs (7 days)',
    'proteinMacro': 'protein macro',
    'foodLogsToday': 'food logs (today)',
    'hydration7': 'hydration logs (7 days)',
    'streakData': 'streak data',
    'bodyMetrics': 'body metrics',
    'weightTrend': 'weight trend',
  },
  fr: {
    'workouts7': 'entraînements (7 jours)',
    'caloriesBurned': 'calories brûlées',
    'foodLogs7': 'repas (7 jours)',
    'proteinMacro': 'protéines',
    'foodLogsToday': 'repas (aujourd\'hui)',
    'hydration7': 'hydratation (7 jours)',
    'streakData': 'série',
    'bodyMetrics': 'métriques corporelles',
    'weightTrend': 'tendance de poids',
  },
  ar: {
    'workouts7': 'تمارين (7 أيام)',
    'caloriesBurned': 'سعرات حرارية محروقة',
    'foodLogs7': 'وجبات (7 أيام)',
    'proteinMacro': 'بروتين',
    'foodLogsToday': 'وجبات (اليوم)',
    'hydration7': 'ترطيب (7 أيام)',
    'streakData': 'بيانات السلسلة',
    'bodyMetrics': 'قياسات الجسم',
    'weightTrend': 'اتجاه الوزن',
  },
};

function ds(key: string, locale: SupportedLocale): string {
  return DS[locale]?.[key] ?? DS.en[key] ?? key;
}

// ═══════════════════════════════════════════════════════════════
// Rule-Based Insight Engine (locale-aware)
// ═══════════════════════════════════════════════════════════════

function generateRuleBasedInsights(
  data: {
    workoutsThisWeek: number;
    totalCaloriesBurned: number;
    totalProteinConsumed: number;
    totalCaloriesConsumed: number;
    streak: number;
    hydrationAvg: number;
    latestWeight?: number;
    weightTrend?: 'up' | 'down' | 'stable';
    primaryGoal?: string;
    hasFoodLogsToday: boolean;
    hasWorkoutToday: boolean;
    daysSinceLastWorkout?: number;
  },
  locale: SupportedLocale,
): { insights: InsightResult[]; bodyIntelligenceInsight: string } {
  const insights: InsightResult[] = [];
  const {
    workoutsThisWeek,
    totalCaloriesBurned,
    totalProteinConsumed,
    streak,
    hydrationAvg,
    primaryGoal,
    hasFoodLogsToday,
    hasWorkoutToday,
    daysSinceLastWorkout,
  } = data;

  const isFr = locale === 'fr';
  const isAr = locale === 'ar';

  // ─── Workout Insights ──────────────────────────────────────
  if (workoutsThisWeek >= 4) {
    insights.push({
      title: isFr ? 'Volume d\'entraînement au top'
        : isAr ? 'حجم التمرين ممتاز'
        : 'Training Volume On Point',
      description: isFr
        ? `${workoutsThisWeek} entraînements cette semaine, ${totalCaloriesBurned} cal brûlées. Belle régularité.`
        : isAr
        ? `${workoutsThisWeek} تمرين هذا الأسبوع، ${totalCaloriesBurned} سعرة محروقة. ثبات ممتاز.`
        : `You've hit ${workoutsThisWeek} workouts this week, burning ${totalCaloriesBurned} cal. Solid consistency.`,
      actionSuggestion: isFr
        ? 'Assurez-vous d\'avoir des jours de repos pour éviter le surentraînement.'
        : isAr
        ? 'تأكد من الحصول على أيام راحة لتجنب الإفراط في التمرين.'
        : 'Ensure adequate rest days to prevent overtraining.',
      category: 'trend',
      confidence: 85,
      source: 'rule',
      dataSources: [ds('workouts7', locale), ds('caloriesBurned', locale)],
    });
  } else if (workoutsThisWeek === 0) {
    insights.push({
      title: isFr ? 'Aucun entraînement cette semaine'
        : isAr ? 'لا تمرين هذا الأسبوع'
        : 'No Workouts This Week',
      description: isFr
        ? 'Aucune session d\'entraînement. Vos muscles ont besoin de stimulus pour progresser.'
        : isAr
        ? 'لا توجد جلسات تدريب حتى الآن. عضلاتك تحتاج إلى تحفيز لتنمو.'
        : 'Zero training sessions so far. Your muscles need stimulus to grow.',
      actionSuggestion: isFr
        ? 'Commencez par une session de 20 min aujourd\'hui, même légère.'
        : isAr
        ? 'ابدأ بجلسة 20 دقيقة اليوم، حتى لو كانت خفيفة.'
        : 'Start with a 20-min session today, even if light.',
      category: 'anomaly',
      confidence: 95,
      source: 'rule',
      dataSources: [ds('workouts7', locale)],
    });
  } else if (daysSinceLastWorkout && daysSinceLastWorkout >= 3) {
    insights.push({
      title: isFr ? 'Écart d\'entraînement détecté'
        : isAr ? 'فجوة في التمرين'
        : 'Workout Gap Detected',
      description: isFr
        ? `${daysSinceLastWorkout} jours depuis votre dernière session. La régularité bat l'intensité.`
        : isAr
        ? `${daysSinceLastWorkout} أيام منذ آخر جلسة. الاستمرارية تتفوق على الشدة.`
        : `${daysSinceLastWorkout} days since your last session. Consistency beats intensity.`,
      actionSuggestion: isFr
        ? 'Planifiez votre prochain entraînement maintenant.'
        : isAr
        ? 'خطط لتمرينك القادم الآن.'
        : 'Schedule your next workout now before life gets in the way.',
      category: 'anomaly',
      confidence: 88,
      source: 'rule',
      dataSources: [ds('workouts7', locale)],
    });
  }

  // ─── Nutrition Insights ────────────────────────────────────
  if (totalProteinConsumed > 0) {
    const dailyProteinAvg = Math.round(totalProteinConsumed / 7);

    if (dailyProteinAvg >= 140) {
      insights.push({
        title: isFr ? 'Apport en protéines excellent'
          : isAr ? 'مستوى البروتين ممتاز'
          : 'Protein Intake Excellent',
        description: isFr
          ? `Moyenne de ${dailyProteinAvg}g de protéines/jour cette semaine. Favorise la récupération et la croissance.`
          : isAr
          ? `معدل ${dailyProteinAvg}غ بروتين/يوم هذا الأسبوع. يدعم التعافي والنمو.`
          : `Averaging ${dailyProteinAvg}g protein/day this week. Fueling recovery and growth.`,
        actionSuggestion: isFr
          ? 'Répartissez sur 4-5 repas pour une absorption optimale.'
          : isAr
          ? 'وزع على 4-5 وجبات لامتصاص أمثل.'
          : 'Spread intake across 4-5 meals for optimal absorption.',
        category: 'trend',
        confidence: 82,
        source: 'rule',
        dataSources: [ds('foodLogs7', locale), ds('proteinMacro', locale)],
      });
    } else if (dailyProteinAvg > 0 && dailyProteinAvg < 80) {
      insights.push({
        title: isFr ? 'Protéines insuffisantes'
          : isAr ? 'بروتين منخفض جداً'
          : 'Protein Too Low',
        description: isFr
          ? `Seulement ${dailyProteinAvg}g de protéines/jour en moyenne. Il vous faut 1,6-2,2g par kg de poids.`
          : isAr
          ? `فقط ${dailyProteinAvg}غ بروتين/يوم في المتوسط. تحتاج 1.6-2.2غ لكل كغ وزن.`
          : `Only ${dailyProteinAvg}g protein/day average. You need 1.6-2.2g per kg bodyweight.`,
        actionSuggestion: isFr
          ? 'Ajoutez un repas ou un shaké riche en protéines pour atteindre au moins 120g/jour.'
          : isAr
          ? 'أضف وجبة أو مشروب بروتين للوصول إلى 120غ يومياً على الأقل.'
          : 'Add a protein-rich meal or shake to hit at least 120g daily.',
        category: 'anomaly',
        confidence: 90,
        source: 'rule',
        dataSources: [ds('foodLogs7', locale), ds('proteinMacro', locale)],
      });
    }
  }

  if (!hasFoodLogsToday) {
    insights.push({
      title: isFr ? 'Aucun repas enregistré aujourd\'hui'
        : isAr ? 'لا وجبات مسجلة اليوم'
        : 'No Food Logged Today',
      description: isFr
        ? 'Vous n\'avez encore enregistré aucun repas. Ce qui se mesure s\'améliore.'
        : isAr
        ? 'لم تسجل أي وجبات حتى الآن. ما يُقاس يُحسَّن.'
        : "You haven't tracked any meals yet. What gets measured gets managed.",
      actionSuggestion: isFr
        ? 'Enregistrez votre prochain repas maintenant — même une estimation aide.'
        : isAr
        ? 'سجل وجبتك القادمة الآن — حتى التقدير يساعد.'
        : 'Log your next meal now — even a rough estimate helps.',
      category: 'anomaly',
      confidence: 92,
      source: 'rule',
      dataSources: [ds('foodLogsToday', locale)],
    });
  }

  // ─── Hydration Insight ─────────────────────────────────────
  if (hydrationAvg > 0 && hydrationAvg < 1500) {
    insights.push({
      title: isFr ? 'Risque de déshydratation'
        : isAr ? 'خطر الجفاف'
        : 'Dehydration Risk',
      description: isFr
        ? `Moyenne de ${Math.round(hydrationAvg)}ml d'eau/jour. La déshydratation nuit aux performances.`
        : isAr
        ? `معدل ${Math.round(hydrationAvg)}مل ماء/يوم. الجفاف يقتل الأداء.`
        : `Averaging ${Math.round(hydrationAvg)}ml water/day. Dehydration kills performance.`,
      actionSuggestion: isFr
        ? 'Visez au moins 2L par jour. Réglez des rappels si nécessaire.'
        : isAr
        ? 'استهدف 2 لتر يومياً على الأقل. ضع تذكيرات إذا لزم الأمر.'
        : 'Aim for at least 2L daily. Set hourly reminders if needed.',
      category: 'anomaly',
      confidence: 88,
      source: 'rule',
      dataSources: [ds('hydration7', locale)],
    });
  }

  // ─── Streak Insight ────────────────────────────────────────
  if (streak >= 14) {
    insights.push({
      title: isFr ? `${streak} jours de folie`
        : isAr ? `${streak} يوم من التحدي`
        : `${streak}-Day Beast Mode`,
      description: isFr
        ? 'Deux semaines de suivi régulier. Les habitudes se cristallisent en identité.'
        : isAr
        ? 'أسبوعان من التتبع المنتظم. العادات تتحول إلى هوية.'
        : 'Two weeks of consistent logging. Habits are crystallizing into identity.',
      actionSuggestion: isFr
        ? 'Passez en revue vos données hebdomadaires — trouvez un axe d\'amélioration.'
        : isAr
        ? 'راجع بياناتك الأسبوعية — ابحث عن مجال للتحسين.'
        : 'Review your weekly data — find one area to optimize.',
      category: 'trend',
      confidence: 95,
      source: 'rule',
      dataSources: [ds('streakData', locale)],
    });
  }

  // ─── Weight Trend Insight ──────────────────────────────────
  if (data.weightTrend === 'down' && primaryGoal?.includes('fat')) {
    insights.push({
      title: isFr ? 'Progrès en perte de graisse'
        : isAr ? 'تقدم في خسارة الدهون'
        : 'Fat Loss Progress',
      description: isFr
        ? 'Le poids baisse — dans la bonne direction. Maintenez un déficit constant.'
        : isAr
        ? 'الوزن ينخفض — الاتجاه الصحيح. حافظ على العجز ثابتاً.'
        : 'Weight trending down — the right direction. Keep the deficit consistent.',
      actionSuggestion: isFr
        ? 'Ne réduisez pas plus les calories — concentrez-vous sur les protéines et le volume d\'entraînement.'
        : isAr
        ? 'لا تقلل السعرات أكثر — ركز على البروتين وحجم التمرين.'
        : "Don't cut calories further — focus on protein and training volume.",
      category: 'prediction',
      confidence: 78,
      source: 'rule',
      dataSources: [ds('bodyMetrics', locale), ds('weightTrend', locale)],
    });
  }

  // ─── Body Intelligence Insight ─────────────────────────────
  let bodyIntelligenceInsight: string;
  if (workoutsThisWeek >= 3 && totalProteinConsumed > 500 && hydrationAvg > 1500) {
    bodyIntelligenceInsight = isFr
      ? 'Tout fonctionne. Entraînement, nutrition et hydratation sont alignés.'
      : isAr
      ? 'كل شيء يعمل. التمرين والتغذية والترطيب متوازنة.'
      : 'Firing on all cylinders. Training, nutrition, and hydration are aligned.';
  } else if (workoutsThisWeek >= 2 && totalProteinConsumed > 300) {
    bodyIntelligenceInsight = isFr
      ? 'Bonne base cette semaine. Augmentez les protéines et l\'hydratation pour passer au niveau supérieur.'
      : isAr
      ? 'أساس جيد هذا الأسبوع. زد البروتين والترطيب للارتقاء.'
      : 'Solid foundation this week. Bump protein and hydration to level up.';
  } else if (hasWorkoutToday && hasFoodLogsToday) {
    bodyIntelligenceInsight = isFr
      ? 'Vous avez été présent aujourd\'hui. C\'est le plus dur. Faites-en une habitude.'
      : isAr
      ? 'كنت موجوداً اليوم. هذا هو الأصعب. اجعله نمطاً.'
      : 'You showed up today. That\'s the hardest part. Now make it a pattern.';
  } else if (streak >= 3) {
    bodyIntelligenceInsight = isFr
      ? `${streak} jours de régularité. L'effet cumulé se construit — faites confiance au processus.`
      : isAr
      ? `${streak} أيام من الاستمرارية. التأثير التراكمي يبنى — ثق بالعملية.`
      : `${streak} days of consistency. The compound effect is building — trust the process.`;
  } else if (workoutsThisWeek === 0 && totalProteinConsumed === 0) {
    bodyIntelligenceInsight = isFr
      ? 'Nouveau départ. Enregistrez un repas et un entraînement aujourd\'hui — l\'élan commence par une action.'
      : isAr
      ? 'بداية جديدة. سجل وجبة وتمرين اليوم — الزخم يبدأ بعمل واحد.'
      : 'Fresh start. Log a meal and a workout today — momentum starts with one action.';
  } else {
    bodyIntelligenceInsight = isFr
      ? 'Suivez la nutrition et les entraînements régulièrement pour des insights IA personnalisés.'
      : isAr
      ? 'تتبع التغذية والتمارين بانتظام للحصول على رؤى ذكية مخصصة.'
      : 'Track nutrition and workouts consistently for personalized AI insights.';
  }

  // Sort by confidence descending, limit to 3
  insights.sort((a, b) => b.confidence - a.confidence);

  return {
    insights: insights.slice(0, 3),
    bodyIntelligenceInsight,
  };
}

// ═══════════════════════════════════════════════════════════════
// GET /api/ai/home-insights
// ═══════════════════════════════════════════════════════════════

export async function GET() {
  // Hard deadline — return partial data rather than letting Vercel gateway 504.
  // 8s deadline leaves buffer under Vercel's ~10s gateway timeout.
  const deadline = AbortSignal.timeout(8000);

  // Single auth check (was duplicated before — saved ~200ms Supabase round-trip)
  let supabase: Awaited<ReturnType<typeof getSupabaseUser>>['supabase'];
  let user: Awaited<ReturnType<typeof getSupabaseUser>>['user'];
  try {
    const result = await getSupabaseUser();
    supabase = result.supabase;
    user = result.user;
    if (!user) {
      return NextResponse.json({ bodyIntelligenceInsight: '', insights: [] });
    }
  } catch {
    return NextResponse.json({ bodyIntelligenceInsight: '', insights: [] });
  }

  const rateCheck = withRateLimit({} as any, RATE_LIMITS.API_READ);
  if (!rateCheck.allowed) {
    return rateCheck.response;
  }

  try {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const today = now.toISOString().split('T')[0];

    // ─── Fetch all user data in parallel ─────────────────────────
    const [
      workoutsResult,
      foodLogsResult,
      bodyMetricsResult,
      goalsResult,
      settingsResult,
      hydrationResult,
    ] = await Promise.all([
      supabase
        .from('workouts')
        .select('id, started_at, calories_burned, duration_minutes, type')
        .eq('user_id', user.id)
        .gte('started_at', weekAgo.toISOString())
        .order('started_at', { ascending: false }),

      supabase
        .from('food_logs')
        .select('id, calories, protein, carbs, fat, logged_at, meal_type')
        .eq('user_id', user.id)
        .gte('logged_at', weekAgo.toISOString()),

      supabase
        .from('body_metrics')
        .select('id, metric_type, value, captured_at')
        .eq('user_id', user.id)
        .eq('metric_type', 'weight')
        .order('captured_at', { ascending: false })
        .limit(14),

      supabase
        .from('goals')
        .select('id, goal_type, target_value')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .limit(1),

      supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', user.id)
        .single(),

      supabase
        .from('supplement_logs')
        .select('id, amount_ml, logged_at')
        .eq('user_id', user.id)
        .gte('logged_at', weekAgo.toISOString()),
    ]);

    const workouts = workoutsResult.data || [];
    const foodLogs = foodLogsResult.data || [];
    const bodyMetrics = bodyMetricsResult.data || [];
    const goals = goalsResult.data || [];
    const settings = settingsResult.data as any;
    const hydrationLogs = hydrationResult.data || [];

    // ─── Resolve locale from user settings ───────────────────────
    const locale: SupportedLocale = ['fr', 'ar'].includes(settings?.language)
      ? settings.language
      : 'en';

    // ─── Calculate aggregates ───────────────────────────────────
    const workoutsThisWeek = workouts.length;
    const totalCaloriesBurned = workouts.reduce((sum: number, w: any) => sum + (w.calories_burned || 0), 0);
    const totalProteinConsumed = foodLogs.reduce((sum: number, f: any) => sum + (f.protein || 0), 0);
    const totalCaloriesConsumed = foodLogs.reduce((sum: number, f: any) => sum + (f.calories || 0), 0);

    // Calculate hydration average over actual days logged
    const hydrationDaysLogged = hydrationLogs.length > 0
      ? new Set(hydrationLogs.map((h: any) => h.logged_at?.split('T')[0]).filter(Boolean)).size
      : 0;
    const hydrationAvg = hydrationDaysLogged > 0
      ? hydrationLogs.reduce((sum: number, h: any) => sum + (h.amount_ml || 0), 0) / hydrationDaysLogged
      : 0;

    const streak = settings?.streak_count || settings?.login_streak || 0;

    // Weight trend
    let weightTrend: 'up' | 'down' | 'stable' = 'stable';
    let latestWeight: number | undefined;
    if (bodyMetrics.length >= 2) {
      const recent = (bodyMetrics[0] as { value: number }).value;
      const older = (bodyMetrics[Math.min(bodyMetrics.length - 1, 6)] as { value: number }).value;
      latestWeight = recent;
      const diff = recent - older;
      if (diff > 0.5) weightTrend = 'up';
      else if (diff < -0.5) weightTrend = 'down';
    } else if (bodyMetrics.length === 1) {
      latestWeight = (bodyMetrics[0] as { value: number }).value;
    }

    const hasFoodLogsToday = foodLogs.some((f: any) => f.logged_at?.startsWith(today));
    const hasWorkoutToday = workouts.some((w: any) => w.started_at?.startsWith(today));

    // Days since last workout — skip if deadline approaching to avoid 504
    let daysSinceLastWorkout: number | undefined;
    if (deadline.aborted) {
      daysSinceLastWorkout = workouts.length > 0 ? 0 : undefined;
    } else if (workouts.length === 0) {
      const { data: olderWorkouts } = await supabase
        .from('workouts')
        .select('started_at')
        .eq('user_id', user.id)
        .order('started_at', { ascending: false })
        .limit(1);
      if (olderWorkouts && olderWorkouts.length > 0) {
        const lastDate = new Date((olderWorkouts[0] as { started_at: string }).started_at);
        daysSinceLastWorkout = Math.floor((now.getTime() - lastDate.getTime()) / (24 * 60 * 60 * 1000));
      }
    } else {
      daysSinceLastWorkout = 0;
    }

    const primaryGoal = (goals[0] as { goal_type?: string } | undefined)?.goal_type;

    // ─── Generate rule-based insights (locale-aware) ────────────
    const result = generateRuleBasedInsights({
      workoutsThisWeek,
      totalCaloriesBurned,
      totalProteinConsumed,
      totalCaloriesConsumed,
      streak,
      hydrationAvg,
      latestWeight,
      weightTrend,
      primaryGoal,
      hasFoodLogsToday,
      hasWorkoutToday,
      daysSinceLastWorkout,
    }, locale);

    // ─── Try AI-powered insight (skip if deadline approaching) ──
    // Only attempt AI if we have >3s remaining before deadline
    let aiInsight: string | null = null;
    const remainingMs = 8000 - (Date.now() - now.getTime());
    if (!deadline.aborted && remainingMs > 3000) {
      try {
        const { generateText } = await import('@/lib/ai/gemini-service');
        const langName = LANGUAGE_NAMES[locale] || 'English';
        const prompt = `Data: wk=${workoutsThisWeek} workouts, ${totalCaloriesBurned}cal burned, ${Math.round(totalProteinConsumed/7)}g pro/day, ${totalCaloriesConsumed}cal consumed, ${Math.round(hydrationAvg)}ml H2O/day, streak=${streak}, goal=${primaryGoal||'?'}, wt=${weightTrend}. ${hasFoodLogsToday?'Has food today.':'No food today.'} ${hasWorkoutToday?'Worked out today.':'No workout today.'}
Write ONE actionable nutrition/fitness insight sentence (max 15 words) in ${langName}. No explanation.`;

        const systemPrompt = locale === 'en'
          ? 'You are a fitness data analyst. One insight sentence only. No explanation.'
          : `You are a fitness data analyst. One insight sentence only. No explanation. YOU MUST write your response in ${langName}.`;

        // Tight timeout for AI call — don't let it consume the whole deadline
        const aiTimeoutMs = Math.min(remainingMs - 1500, 4000); // Max 4s for AI, always leave 1.5s for response
        aiInsight = await generateText(prompt, systemPrompt, 128, undefined, Math.max(aiTimeoutMs, 2000));
        if (aiInsight) {
          aiInsight = aiInsight
            .replace(/^["'`\u201C\u201D]+|["'`\u201C\u201D]+$/g, '')
            .replace(/^[•\-\*]\s*/, '')
            .trim()
            .slice(0, 200);
        }
      } catch {
        aiInsight = null;
      }
    }

    const response: HomeInsightsResponse = {
      insights: result.insights,
      bodyIntelligenceInsight: aiInsight || result.bodyIntelligenceInsight,
      source: aiInsight ? 'ai' : 'rule',
      generatedAt: new Date().toISOString(),
      aggregateData: {
        hydrationMl: Math.round(hydrationAvg),
        caloriesBurned: totalCaloriesBurned,
        proteinG: totalProteinConsumed,
        caloriesConsumed: totalCaloriesConsumed,
        streak,
        workoutsThisWeek,
        weightTrend,
        primaryGoal: primaryGoal || 'not set',
        hasFoodToday: hasFoodLogsToday,
        hasWorkoutToday: hasWorkoutToday,
      },
    };

    return NextResponse.json(response);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Failed to generate insights', details: msg }, { status: 500 });
  }
}
