-- Migration: Add wide columns to goals table and fix CHECK constraints
-- This enables the targets API to store water/calorie/macro targets directly on the goals row

-- 1. Add missing wide columns
ALTER TABLE public.goals ADD COLUMN IF NOT EXISTS water_target_ml INTEGER;
ALTER TABLE public.goals ADD COLUMN IF NOT EXISTS calories_target INTEGER;
ALTER TABLE public.goals ADD COLUMN IF NOT EXISTS protein_target_g NUMERIC(10,2);
ALTER TABLE public.goals ADD COLUMN IF NOT EXISTS carbs_target_g NUMERIC(10,2);
ALTER TABLE public.goals ADD COLUMN IF NOT EXISTS fat_target_g NUMERIC(10,2);
ALTER TABLE public.goals ADD COLUMN IF NOT EXISTS steps_target INTEGER;
ALTER TABLE public.goals ADD COLUMN IF NOT EXISTS unit TEXT DEFAULT 'kg';

-- 2. Fix goal_type CHECK constraint to include nutrition/fitness target types
ALTER TABLE public.goals DROP CONSTRAINT IF EXISTS goals_goal_type_check;
ALTER TABLE public.goals ADD CONSTRAINT goals_goal_type_check
  CHECK (goal_type IN (
    'fat_loss', 'muscle_gain', 'recomposition', 'maintenance', 'endurance', 'strength',
    'water', 'hydration', 'calories', 'protein', 'carbs', 'fat', 'steps',
    'weight_loss', 'weight_gain', 'body_recomposition'
  ));

-- 3. Fix status CHECK constraint to include 'achieved' and 'paused' (used by the app)
ALTER TABLE public.goals DROP CONSTRAINT IF EXISTS goals_status_check;
ALTER TABLE public.goals ADD CONSTRAINT goals_status_check
  CHECK (status IN ('active', 'completed', 'achieved', 'paused', 'abandoned'));

-- 4. Change deadline from DATE to TIMESTAMPTZ to support both date and datetime inputs
ALTER TABLE public.goals ALTER COLUMN deadline TYPE TIMESTAMPTZ USING deadline::TIMESTAMPTZ;
