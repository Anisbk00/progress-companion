-- Add fiber, sugar, sodium columns to food_logs
ALTER TABLE public.food_logs ADD COLUMN IF NOT EXISTS fiber numeric DEFAULT 0;
ALTER TABLE public.food_logs ADD COLUMN IF NOT EXISTS sugar numeric DEFAULT 0;
ALTER TABLE public.food_logs ADD COLUMN IF NOT EXISTS sodium numeric DEFAULT 0;

-- Add comments
COMMENT ON COLUMN public.food_logs.fiber IS 'Fiber content in grams';
COMMENT ON COLUMN public.food_logs.sugar IS 'Sugar content in grams';
COMMENT ON COLUMN public.food_logs.sodium IS 'Sodium content in milligrams';
