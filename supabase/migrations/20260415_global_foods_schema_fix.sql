-- ============================================================
-- Fix global_foods table schema to match CSV import columns
-- Run this in Supabase SQL Editor BEFORE importing the CSV
-- ============================================================

-- Add multilingual name columns (if missing)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'global_foods' AND column_name = 'name_en') THEN
    ALTER TABLE global_foods ADD COLUMN name_en text;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'global_foods' AND column_name = 'name_fr') THEN
    ALTER TABLE global_foods ADD COLUMN name_fr text;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'global_foods' AND column_name = 'name_ar') THEN
    ALTER TABLE global_foods ADD COLUMN name_ar text;
  END IF;
END $$;

-- Add brand column (if missing)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'global_foods' AND column_name = 'brand') THEN
    ALTER TABLE global_foods ADD COLUMN brand text DEFAULT '';
  END IF;
END $$;

-- Add origin column (if missing)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'global_foods' AND column_name = 'origin') THEN
    ALTER TABLE global_foods ADD COLUMN origin text DEFAULT 'global';
END $$;

-- Add barcode column (if missing)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'global_foods' AND column_name = 'barcode') THEN
    ALTER TABLE global_foods ADD COLUMN barcode text DEFAULT '';
  END IF;
END $$;

-- Add nutritional columns (if missing)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'global_foods' AND column_name = 'fiber_per_100g') THEN
    ALTER TABLE global_foods ADD COLUMN fiber_per_100g numeric DEFAULT 0;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'global_foods' AND column_name = 'sugar_per_100g') THEN
    ALTER TABLE global_foods ADD COLUMN sugar_per_100g numeric DEFAULT 0;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'global_foods' AND column_name = 'sodium_per_100g') THEN
    ALTER TABLE global_foods ADD COLUMN sodium_per_100g numeric DEFAULT 0;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'global_foods' AND column_name = 'typical_serving_grams') THEN
    ALTER TABLE global_foods ADD COLUMN typical_serving_grams numeric DEFAULT 100;
  END IF;
END $$;

-- Add verified column (if missing)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'global_foods' AND column_name = 'verified') THEN
    ALTER TABLE global_foods ADD COLUMN verified boolean DEFAULT false;
  END IF;
END $$;

-- Add aliases column (if missing)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'global_foods' AND column_name = 'aliases') THEN
    ALTER TABLE global_foods ADD COLUMN aliases jsonb DEFAULT '[]'::jsonb;
  END IF;
END $$;

-- Add status column (if missing)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'global_foods' AND column_name = 'status') THEN
    ALTER TABLE global_foods ADD COLUMN status text DEFAULT 'active'
      CHECK (status IN ('active','under_review','rejected','archived'));
  END IF;
END $$;

-- Add timestamps (if missing)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'global_foods' AND column_name = 'created_at') THEN
    ALTER TABLE global_foods ADD COLUMN created_at timestamptz DEFAULT now();
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'global_foods' AND column_name = 'updated_at') THEN
    ALTER TABLE global_foods ADD COLUMN updated_at timestamptz DEFAULT now();
  END IF;
END $$;

-- Verify the final schema
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'global_foods'
ORDER BY ordinal_position;
