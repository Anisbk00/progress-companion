-- ═══════════════════════════════════════════════════════════════════════════════
-- COMMUNITY SYSTEM HARDENING — Additional Functions & RLS Updates
-- ═══════════════════════════════════════════════════════════════════════════════
-- Date: 2026-09-01
-- Scope: Atomic invite code increment, admin message deletion RLS policy
-- ═══════════════════════════════════════════════════════════════════════════════

-- ─── 1. increment_invite_code_uuids() ──────────────────────────────────────────
-- Atomic increment of invite code usage counter.
-- Prevents race conditions when multiple users try to join with the same code.
CREATE OR REPLACE FUNCTION public.increment_invite_code_uses(p_code_id uuid)
RETURNS void AS $$
  UPDATE public.community_invite_codes
  SET current_uses = current_uses + 1,
      updated_at   = now()
  WHERE id = p_code_id
    AND status = 'active';
$$ LANGUAGE sql VOLATILE;

COMMENT ON FUNCTION public.increment_invite_code_uses(uuid) IS
  'Atomically increments the current_uses counter for an invite code. Prevents race conditions during concurrent joins.';

-- ─── 2. Update RLS policy for community_messages UPDATE ────────────────────────
-- Allow admins to update (soft-delete/edit) messages in their community.
-- Drop the old sender-only policy and replace with a broader one.

DROP POLICY IF EXISTS "Senders can update their own messages" ON public.community_messages;

CREATE POLICY "Senders and admins can update messages"
  ON public.community_messages FOR UPDATE
  USING (
    -- Sender can always update their own messages
    (sender_id = auth.uid() AND is_community_member(community_id, auth.uid()))
    -- Admins can update any message in their community
    OR is_community_admin(community_id, auth.uid())
  );

-- ─── 3. Update RLS policy for community_messages DELETE ────────────────────────
-- Allow admins to hard-delete messages in their community.

DROP POLICY IF EXISTS "Senders can delete their own messages" ON public.community_messages;

CREATE POLICY "Senders and admins can delete messages"
  ON public.community_messages FOR DELETE
  USING (
    -- Sender can delete their own messages
    sender_id = auth.uid()
    -- Admins can delete any message in their community
    OR is_community_admin(community_id, auth.uid())
  );
