-- ═══════════════════════════════════════════════════════════════════════════════
-- COMMUNITY PRIVACY COLUMNS FIX
-- ═══════════════════════════════════════════════════════════════════════════════
-- Date:     2026-04-02
-- Purpose:  Add missing share_* columns to community_member_privacy that may not
--           have been applied from the original 20260401 migration.
--           Uses ADD COLUMN IF NOT EXISTS for idempotency.
-- ═══════════════════════════════════════════════════════════════════════════════

ALTER TABLE public.community_member_privacy
  ADD COLUMN IF NOT EXISTS share_calories     TEXT NOT NULL DEFAULT 'members'  CHECK (share_calories IN ('everyone', 'members', 'nobody'));

ALTER TABLE public.community_member_privacy
  ADD COLUMN IF NOT EXISTS share_weight       TEXT NOT NULL DEFAULT 'nobody'   CHECK (share_weight IN ('everyone', 'members', 'nobody'));

ALTER TABLE public.community_member_privacy
  ADD COLUMN IF NOT EXISTS share_prs          TEXT NOT NULL DEFAULT 'members'  CHECK (share_prs IN ('everyone', 'members', 'nobody'));

ALTER TABLE public.community_member_privacy
  ADD COLUMN IF NOT EXISTS share_workouts     TEXT NOT NULL DEFAULT 'members'  CHECK (share_workouts IN ('everyone', 'members', 'nobody'));

ALTER TABLE public.community_member_privacy
  ADD COLUMN IF NOT EXISTS share_streak       TEXT NOT NULL DEFAULT 'members'  CHECK (share_streak IN ('everyone', 'members', 'nobody'));

ALTER TABLE public.community_member_privacy
  ADD COLUMN IF NOT EXISTS share_goals        TEXT NOT NULL DEFAULT 'nobody'   CHECK (share_goals IN ('everyone', 'members', 'nobody'));

ALTER TABLE public.community_member_privacy
  ADD COLUMN IF NOT EXISTS share_body_metrics TEXT NOT NULL DEFAULT 'nobody'   CHECK (share_body_metrics IN ('everyone', 'members', 'nobody'));

ALTER TABLE public.community_member_privacy
  ADD COLUMN IF NOT EXISTS share_level        TEXT NOT NULL DEFAULT 'everyone' CHECK (share_level IN ('everyone', 'members', 'nobody'));
