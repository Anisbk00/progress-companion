-- Add unique constraint on community names (case-insensitive)
-- Uses citext for case-insensitive comparison
-- First, ensure citext extension exists
CREATE EXTENSION IF NOT EXISTS citext;

-- Alter the name column to use citext (case-insensitive text)
ALTER TABLE public.communities ALTER COLUMN name TYPE citext USING name::citext;

-- Add unique constraint
ALTER TABLE public.communities ADD CONSTRAINT communities_name_unique UNIQUE (name);

-- Clean up any existing duplicate names before constraint (run manually if needed):
-- SELECT name, COUNT(*) FROM public.communities GROUP BY LOWER(name) HAVING COUNT(*) > 1;
