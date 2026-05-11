/**
 * Generate Personalized Experiments API
 * POST /api/experiments/generate
 * 
 * Uses Groq (llama-3.3-70b-versatile) to generate personalized micro-experiments based on user data
 */

import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseUser } from '@/lib/supabase/supabase-data';
import { generateText } from '@/lib/ai/gemini-service';

interface Experiment {
  id: string;
  title: string;
  description: string;
  category: 'nutrition' | 'training' | 'habit';
  duration: number;
  expectedOutcome: string;
  dailyActions: string[];
  whyItWorks: string;
  tipsForSuccess: string[];
}

export async function POST(request: NextRequest) {
}

// Fallback experiments if AI generation fails
function generateFallbackExperiments(userContext: {
  profile: { goal: string; fitnessLevel: string };
  nutrition: { avgDailyCalories: number; proteinTarget: number; avgDailyHydration: number; waterTarget: number };
}, locale: string = 'en'): Experiment[] {
  const isFrench = locale === 'fr';
  const experiments: Experiment[] = [];

  experiments.push({
    id: 'fallback_protein',
    title: isFrench ? 'Semaine Protéiné' : 'Protein Power Week',
    description: isFrench
      ? 'Augmentez votre apport en protéines pour soutenir la récupération musculaire et la satiété. Cette expérience de 2 semaines vous aide à prendre l\'habitude de privilégier les protéines à chaque repas.'
      : 'Increase your protein intake to support muscle recovery and satiety. This 2-week experiment helps you build the habit of prioritizing protein at every meal.',
    category: 'nutrition',
    duration: 14,
    expectedOutcome: isFrench
      ? 'Meilleure récupération musculaire, faim réduite et meilleure conscience de la composition corporelle'
      : 'Better muscle recovery, reduced hunger, and improved body composition awareness',
    dailyActions: isFrench
      ? [
          'Inclure une source de protéines (20-30g) à chaque repas',
          'Suivre votre apport en protéines dans l\'application',
          'Avoir une collation riche en protéines prête pour les fringales'
        ]
      : [
          'Include a protein source (20-30g) at every meal',
          'Track your protein intake in the app',
          'Have a high-protein snack ready for cravings'
        ],
    whyItWorks: isFrench
      ? 'Les protéines ont l\'effet thermique le plus élevé de tous les macronutriments et aident à préserver la masse musculaire pendant la perte de gras tout en vous gardant rassasié plus longtemps.'
      : 'Protein has the highest thermic effect of all macros and helps preserve muscle during fat loss while keeping you fuller longer.',
    tipsForSuccess: isFrench
      ? [
          'Préparez vos sources de protéines à l\'avance',
          'Gardez de la poudre de protéines ou des barres à portée de main',
          'Commencez par votre repas le plus important'
        ]
      : [
          'Prep protein sources in advance',
          'Keep protein powder or bars handy',
          'Start with your biggest meal first'
        ]
  });

  experiments.push({
    id: 'fallback_movement',
    title: isFrench ? 'Rituel Mouvement Quotidien' : 'Daily Movement Ritual',
    description: isFrench
      ? 'Construisez une habitude de mouvement quotidien cohérente. De petites doses d\'activité s\'additionnent pour une dépense calorique significative et une meilleure énergie.'
      : 'Build a consistent daily movement habit. Small bursts of activity add up to significant calorie burn and improved energy levels.',
    category: 'habit',
    duration: 21,
    expectedOutcome: isFrench
      ? 'Activité quotidienne augmentée, meilleure énergie et une habitude de mouvement durable'
      : 'Increased daily activity, better energy, and a sustainable movement habit',
    dailyActions: isFrench
      ? [
          'Faire une marche de 10 minutes après chaque repas',
          'Faire 2 minutes d\'étirements chaque matin',
          'Se lever et bouger 5 minutes chaque heure'
        ]
      : [
          'Take a 10-minute walk after each meal',
          'Do 2 minutes of stretching every morning',
          'Stand and move for 5 minutes every hour'
        ],
    whyItWorks: isFrench
      ? 'Les petits mouvements fréquents stimulent le métabolisme, améliorent la sensibilité à l\'insuline et brisent le temps sédentaire plus efficacement qu\'un seul long entraînement.'
      : 'Frequent small movements boost metabolism, improve insulin sensitivity, and break up sedentary time more effectively than one long workout.',
    tipsForSuccess: isFrench
      ? [
          'Réglez des rappels horaires sur votre téléphone',
          'Utilisez les réunions marchantes quand c\'est possible',
          'Suivez vos pas quotidiens pour la motivation'
        ]
      : [
          'Set hourly reminders on your phone',
          'Use walking meetings when possible',
          'Track your daily steps for motivation'
        ]
  });

  experiments.push({
    id: 'fallback_sleep',
    title: isFrench ? 'Défi Optimisation du Sommeil' : 'Sleep Optimization Challenge',
    description: isFrench
      ? 'Améliorez la qualité de votre sommeil pour favoriser la récupération, réduire les fringales et booster vos performances sportives. Un meilleur sommeil est le fondement de tous les objectifs fitness.'
      : 'Improve your sleep quality to enhance recovery, reduce cravings, and boost workout performance. Better sleep is the foundation of all fitness goals.',
    category: 'habit',
    duration: 14,
    expectedOutcome: isFrench
      ? 'Meilleure qualité de sommeil, récupération améliorée, fringales du soir réduites'
      : 'Better sleep quality, improved recovery, reduced evening cravings',
    dailyActions: isFrench
      ? [
          'Définir une heure de coucher et de réveil régulière',
          'Pas d\'écrans 1 heure avant le coucher',
          'Garder votre chambre fraîche et sombre'
        ]
      : [
          'Set a consistent bedtime and wake time',
          'No screens 1 hour before bed',
          'Keep your bedroom cool and dark'
        ],
    whyItWorks: isFrench
      ? 'Le sommeil régule les hormones comme le cortisol, la ghréline et la leptine qui contrôlent le stress, la faim et la satiété. Un mauvais sommeil sabote même les meilleurs plans alimentaires et sportifs.'
      : 'Sleep regulates hormones like cortisol, ghrelin, and leptin that control stress, hunger, and satiety. Poor sleep sabotages even the best diet and exercise plans.',
    tipsForSuccess: isFrench
      ? [
          'Utilisez des filtres lumière bleue après le coucher du soleil',
          'Créez une routine de coucher relaxante',
          'Évitez la caféine après 14h'
        ]
      : [
          'Use blue light filters after sunset',
          'Create a relaxing bedtime routine',
          'Avoid caffeine after 2pm'
        ]
  });

  if (userContext.profile.goal === 'fat_loss') {
    experiments.push({
      id: 'fallback_fatloss',
      title: isFrench ? 'Sprint Conscience Calorique' : 'Calorie Awareness Sprint',
      description: isFrench
        ? 'Maîtrisez l\'art de la conscience calorique sans obsession. Apprenez à évaluer les portions et à faire des choix alimentaires plus intelligents naturellement.'
        : 'Master the art of calorie awareness without obsession. Learn to eyeball portions and make smarter food choices naturally.',
      category: 'nutrition',
      duration: 10,
      expectedOutcome: isFrench
        ? 'Meilleure maîtrise des portions et des habitudes alimentaires plus intuitives'
        : 'Better portion control skills and more intuitive eating habits',
      dailyActions: isFrench
        ? [
            'Enregistrer chaque repas et collation dans l\'application',
            'Prendre des photos de vos repas avant de manger',
            'Évaluer votre faim avant et après chaque repas (1-10)'
          ]
        : [
            'Log every meal and snack in the app',
            'Take photos of your meals before eating',
            'Rate your hunger before and after each meal (1-10)'
          ],
      whyItWorks: isFrench
        ? 'La conscience est la première étape vers le changement. Le suivi crée de la pleine conscience autour des habitudes alimentaires sans régime restrictif.'
        : 'Awareness is the first step to change. Tracking creates mindfulness around eating habits without restrictive dieting.',
      tipsForSuccess: isFrench
        ? [
            'Enregistrez juste après avoir mangé pour plus de précision',
            'Soyez honnête — aucun jugement ici',
            'Cherchez des patterns dans vos évaluations de faim'
          ]
        : [
            'Log right after eating for accuracy',
            'Be honest - no judgment here',
            'Look for patterns in your hunger ratings'
          ]
    });
  } else if (userContext.profile.goal === 'muscle_gain') {
    experiments.push({
      id: 'fallback_muscle',
      title: isFrench ? 'Protocole Surcharge Progressive' : 'Progressive Overload Protocol',
      description: isFrench
        ? 'Maîtrisez le principe clé de la construction musculaire : la surcharge progressive. Suivez et augmentez votre intensité d\'entraînement systématiquement.'
        : 'Master the key principle of muscle building: progressive overload. Track and increase your training intensity systematically.',
      category: 'training',
      duration: 21,
      expectedOutcome: isFrench
        ? 'Des progrès de force constants et un meilleur stimulus de construction musculaire'
        : 'Consistent strength gains and better muscle-building stimulus',
      dailyActions: isFrench
        ? [
            'Enregistrer le poids, les séries et les répétitions pour chaque exercice',
            'Essayer d\'améliorer au moins une métrique à chaque entraînement',
            'Se concentrer sur les excentriques contrôlées (descentes de 3 secondes)'
          ]
        : [
            'Record the weight, sets, and reps for every exercise',
            'Try to improve at least one metric each workout',
            'Focus on controlled eccentrics (3-second lowers)'
          ],
      whyItWorks: isFrench
        ? 'Les muscles grandissent lorsqu\'ils sont mis au défi progressivement. Le suivi garantit que vous surchargez réellement, au lieu de simplement passer par les mouvements.'
        : 'Muscles grow when challenged progressively. Tracking ensures you are actually overloading, not just going through the motions.',
      tipsForSuccess: isFrench
        ? [
            'Utilisez un journal d\'entraînement ou l\'application',
            'Les petites augmentations comptent (2,5-5 lbs)',
            'Qualité avant quantité — bonne forme d\'abord'
          ]
        : [
            'Use a training log or the app',
            'Small increases count (2.5-5 lbs)',
            'Quality over quantity - good form first'
          ]
    });
  }

  return experiments;
}
