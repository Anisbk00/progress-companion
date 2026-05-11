-- ============================================================
-- Add Arabic (ar) to supported locales
-- Date: 2026-08-15
--
-- Problem:
--   user_settings.language and user_settings.preferred_language
--   only allow 'en' and 'fr'. Arabic users cannot persist their
--   language preference, so the app always falls back to 'en'.
--
-- Fix:
--   Extend CHECK constraints to include 'ar'.
--
-- Safety:
--   - ALTER TABLE ... ALTER CONSTRAINT is safe and non-blocking
--   - No data changes
--   - Existing 'en' and 'fr' values are still valid
-- ============================================================

-- Update language column CHECK constraint
ALTER TABLE public.user_settings
  DROP CONSTRAINT IF EXISTS user_settings_language_check;

ALTER TABLE public.user_settings
  ADD CONSTRAINT user_settings_language_check
  CHECK (language = ANY (ARRAY['en'::text, 'fr'::text, 'ar'::text]));

-- Update preferred_language column CHECK constraint
ALTER TABLE public.user_settings
  DROP CONSTRAINT IF EXISTS user_settings_preferred_language_check;

ALTER TABLE public.user_settings
  ADD CONSTRAINT user_settings_preferred_language_check
  CHECK (preferred_language = ANY (ARRAY['en'::text, 'fr'::text, 'ar'::text]));
