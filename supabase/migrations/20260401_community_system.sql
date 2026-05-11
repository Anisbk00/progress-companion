-- ═══════════════════════════════════════════════════════════════════════════════
-- COMMUNITY SYSTEM — Complete Database Migration
-- ═══════════════════════════════════════════════════════════════════════════════
-- Project:  Progress Companion (Next.js 16 + Supabase Fitness App)
-- Phase:    2 — Community System
-- Date:     2026-04-01
-- Scope:    7 tables, 6 helper functions, 4 triggers, RLS on all tables,
--           26 policies, realtime for 2 tables, 1 privacy-aware view
-- ═══════════════════════════════════════════════════════════════════════════════

-- ═══════════════════════════════════════════════════════════════════════════════
-- SECTION 1: TABLES
-- ═══════════════════════════════════════════════════════════════════════════════

-- ─── 1.1 communities ──────────────────────────────────────────────────────────
-- Core community entity. Each community has a single owner and configurable
-- settings stored as JSONB for extensibility (ranking_enabled, auto_rank_cycle, etc.)
CREATE TABLE IF NOT EXISTS public.communities (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  name          text        NOT NULL CHECK (char_length(name) BETWEEN 3 AND 50),
  description   text        CHECK (char_length(description) <= 500),
  avatar_url    text,       -- storage path in community-avatars bucket
  owner_id      uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  is_private    boolean     NOT NULL DEFAULT true,   -- all new communities default to private
  max_members   smallint    NOT NULL DEFAULT 50 CHECK (max_members BETWEEN 2 AND 500),
  status        text        NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived', 'suspended')),
  settings      jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_communities_owner_id ON public.communities(owner_id);
CREATE INDEX IF NOT EXISTS idx_communities_status   ON public.communities(status);

-- ─── 1.2 community_members ───────────────────────────────────────────────────
-- Junction table between communities and users. Tracks role and membership status.
-- UNIQUE constraint ensures a user can only have one membership record per community.
CREATE TABLE IF NOT EXISTS public.community_members (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id  uuid        NOT NULL REFERENCES public.communities(id) ON DELETE CASCADE,
  user_id       uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role          text        NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
  status        text        NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'banned', 'left', 'kicked')),
  joined_at     timestamptz NOT NULL DEFAULT now(),
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT uq_community_member UNIQUE (community_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_community_members_community_id      ON public.community_members(community_id);
CREATE INDEX IF NOT EXISTS idx_community_members_user_id           ON public.community_members(user_id);
CREATE INDEX IF NOT EXISTS idx_community_members_status            ON public.community_members(status);
CREATE INDEX IF NOT EXISTS idx_community_members_community_status  ON public.community_members(community_id, status);

-- ─── 1.3 community_invite_codes ──────────────────────────────────────────────
-- Invite codes for joining communities. Codes are 8-char alphanumeric using
-- non-ambiguous characters (no 0/O/1/I). Supports usage limits and expiration.
CREATE TABLE IF NOT EXISTS public.community_invite_codes (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id  uuid        NOT NULL REFERENCES public.communities(id) ON DELETE CASCADE,
  code          text        NOT NULL UNIQUE,           -- 8-char alphanumeric, case-insensitive lookup
  created_by    uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  max_uses      smallint    DEFAULT NULL,              -- NULL = unlimited uses
  current_uses  smallint    NOT NULL DEFAULT 0,
  expires_at    timestamptz,                           -- NULL = never expires
  status        text        NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'expired')),
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- Case-insensitive unique index for code lookups (prevents 'ABC12345' and 'abc12345' clash)
CREATE UNIQUE INDEX IF NOT EXISTS idx_invite_codes_code_lower  ON public.community_invite_codes(lower(code));
CREATE INDEX IF NOT EXISTS idx_invite_codes_community_id      ON public.community_invite_codes(community_id);
CREATE INDEX IF NOT EXISTS idx_invite_codes_status            ON public.community_invite_codes(status);

-- ─── 1.4 community_messages ──────────────────────────────────────────────────
-- Real-time chat messages within a community. Supports text, system messages,
-- and remark notifications. Soft-delete via deleted_at; idempotency via client_id.
CREATE TABLE IF NOT EXISTS public.community_messages (
  id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id     uuid        NOT NULL REFERENCES public.communities(id) ON DELETE CASCADE,
  sender_id        uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content          text        NOT NULL CHECK (char_length(content) BETWEEN 1 AND 2000),
  message_type     text        NOT NULL DEFAULT 'text' CHECK (message_type IN ('text', 'system', 'remark_notification')),
  reply_to_id      uuid        REFERENCES public.community_messages(id) ON DELETE SET NULL,
  edited_at        timestamptz,
  deleted_at       timestamptz,                           -- soft delete; NULL = not deleted
  client_id        text,                                  -- idempotency key from client
  device_id        text,
  client_timestamp timestamptz,                           -- client-side timestamp for offline sync
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_community_messages_community_created ON public.community_messages(community_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_community_messages_sender           ON public.community_messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_community_messages_client_id        ON public.community_messages(client_id) WHERE client_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_community_messages_reply_to         ON public.community_messages(reply_to_id) WHERE reply_to_id IS NOT NULL;

-- ─── 1.5 community_remarks ───────────────────────────────────────────────────
-- Peer-to-peer remarks/tips between community members. Authors can leave tips
-- on other members' profiles (nutrition, workout, encouragement, general).
-- Self-remarks are prohibited via CHECK constraint.
CREATE TABLE IF NOT EXISTS public.community_remarks (
  id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id     uuid        NOT NULL REFERENCES public.communities(id) ON DELETE CASCADE,
  author_id        uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  target_user_id   uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  remark_type      text        NOT NULL CHECK (remark_type IN ('nutrition_tip', 'workout_tip', 'encouragement', 'general')),
  content          text        NOT NULL CHECK (char_length(content) BETWEEN 1 AND 500),
  visibility       text        NOT NULL DEFAULT 'community' CHECK (visibility IN ('public', 'community', 'private')),
  client_id        text,
  device_id        text,
  client_timestamp timestamptz,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT chk_remark_not_self CHECK (author_id != target_user_id)
);

CREATE INDEX IF NOT EXISTS idx_community_remarks_community  ON public.community_remarks(community_id);
CREATE INDEX IF NOT EXISTS idx_community_remarks_target    ON public.community_remarks(target_user_id);
CREATE INDEX IF NOT EXISTS idx_community_remarks_author    ON public.community_remarks(author_id);
CREATE INDEX IF NOT EXISTS idx_community_remarks_client_id ON public.community_remarks(client_id) WHERE client_id IS NOT NULL;

-- ─── 1.6 community_member_privacy ────────────────────────────────────────────
-- Per-member privacy settings for each community. Controls which fitness stats
-- are visible to others. Defaults are conservative (nobody for sensitive data,
-- members for social data, everyone for level).
CREATE TABLE IF NOT EXISTS public.community_member_privacy (
  id                uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id      uuid        NOT NULL REFERENCES public.communities(id) ON DELETE CASCADE,
  user_id           uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  -- Per-field visibility: 'everyone' | 'members' | 'nobody'
  share_calories    text        NOT NULL DEFAULT 'members'  CHECK (share_calories IN ('everyone', 'members', 'nobody')),
  share_weight      text        NOT NULL DEFAULT 'nobody'   CHECK (share_weight IN ('everyone', 'members', 'nobody')),
  share_prs         text        NOT NULL DEFAULT 'members'  CHECK (share_prs IN ('everyone', 'members', 'nobody')),
  share_workouts    text        NOT NULL DEFAULT 'members'  CHECK (share_workouts IN ('everyone', 'members', 'nobody')),
  share_streak      text        NOT NULL DEFAULT 'members'  CHECK (share_streak IN ('everyone', 'members', 'nobody')),
  share_goals       text        NOT NULL DEFAULT 'nobody'   CHECK (share_goals IN ('everyone', 'members', 'nobody')),
  share_body_metrics text       NOT NULL DEFAULT 'nobody'   CHECK (share_body_metrics IN ('everyone', 'members', 'nobody')),
  share_level       text        NOT NULL DEFAULT 'everyone' CHECK (share_level IN ('everyone', 'members', 'nobody')),
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT uq_community_privacy UNIQUE (community_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_community_privacy_community ON public.community_member_privacy(community_id);
CREATE INDEX IF NOT EXISTS idx_community_privacy_user      ON public.community_member_privacy(user_id);

-- ─── 1.7 community_rank_snapshots ────────────────────────────────────────────
-- Periodic ranking snapshots computed by the ranking engine (Edge Function).
-- Each snapshot captures four component scores and a composite score.
-- UNIQUE constraint prevents duplicate snapshots for the same period/member.
CREATE TABLE IF NOT EXISTS public.community_rank_snapshots (
  id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id     uuid        NOT NULL REFERENCES public.communities(id) ON DELETE CASCADE,
  user_id          uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  period           text        NOT NULL CHECK (period IN ('weekly', 'monthly')),
  period_start     date        NOT NULL,
  period_end       date        NOT NULL,
  -- Component scores (0-100 each)
  workout_score    smallint    NOT NULL DEFAULT 0 CHECK (workout_score BETWEEN 0 AND 100),
  nutrition_score  smallint    NOT NULL DEFAULT 0 CHECK (nutrition_score BETWEEN 0 AND 100),
  progress_score   smallint    NOT NULL DEFAULT 0 CHECK (progress_score BETWEEN 0 AND 100),
  engagement_score smallint    NOT NULL DEFAULT 0 CHECK (engagement_score BETWEEN 0 AND 100),
  -- Composite score (weighted sum of components)
  composite_score  smallint    NOT NULL DEFAULT 0 CHECK (composite_score BETWEEN 0 AND 100),
  rank_position    smallint    NOT NULL DEFAULT 0,
  -- Detailed breakdown for transparency (what data contributed to each score)
  score_breakdown  jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at       timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT uq_rank_snapshot UNIQUE (community_id, user_id, period, period_start)
);

CREATE INDEX IF NOT EXISTS idx_rank_snapshots_community_period ON public.community_rank_snapshots(community_id, period, period_start DESC);
CREATE INDEX IF NOT EXISTS idx_rank_snapshots_community_rank   ON public.community_rank_snapshots(community_id, period, period_start, rank_position);
CREATE INDEX IF NOT EXISTS idx_rank_snapshots_user             ON public.community_rank_snapshots(user_id);


-- ═══════════════════════════════════════════════════════════════════════════════
-- SECTION 2: HELPER FUNCTIONS
-- ═══════════════════════════════════════════════════════════════════════════════

-- ─── 2.1 generate_invite_code() ──────────────────────────────────────────────
-- Generates a random 8-character invite code using non-ambiguous characters.
-- Excludes: 0/O (zero/oh), 1/I (one/eye) to prevent user confusion.
-- Character set: ABCDEFGHJKLMNPQRSTUVWXYZ23456789 (32 chars)
CREATE OR REPLACE FUNCTION public.generate_invite_code()
RETURNS text AS $$
  SELECT string_agg(
    substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', ceil(random() * 32)::int, 1),
    ''
  )
  FROM generate_series(1, 8);
$$ LANGUAGE sql VOLATILE;

COMMENT ON FUNCTION public.generate_invite_code() IS
  'Generates an 8-char alphanumeric invite code using non-ambiguous characters (no 0/O/1/I).';

-- ─── 2.2 is_community_member() ───────────────────────────────────────────────
-- Checks whether a user is an active member of a community.
-- SECURITY DEFINER: runs with table owner privileges so RLS on community_members
-- does not block the check (needed inside RLS policy expressions).
CREATE OR REPLACE FUNCTION public.is_community_member(
  p_community_id uuid,
  p_user_id      uuid
)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.community_members
    WHERE community_id = p_community_id
      AND user_id = p_user_id
      AND status = 'active'
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

COMMENT ON FUNCTION public.is_community_member(uuid, uuid) IS
  'Returns true if the user is an active member of the specified community. SECURITY DEFINER for use in RLS policies.';

-- ─── 2.3 is_community_admin() ────────────────────────────────────────────────
-- Checks whether a user has admin-level privileges (owner or admin role) in a
-- community. SECURITY DEFINER for the same reason as is_community_member().
CREATE OR REPLACE FUNCTION public.is_community_admin(
  p_community_id uuid,
  p_user_id      uuid
)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.community_members
    WHERE community_id = p_community_id
      AND user_id = p_user_id
      AND status = 'active'
      AND role IN ('owner', 'admin')
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

COMMENT ON FUNCTION public.is_community_admin(uuid, uuid) IS
  'Returns true if the user is an owner or admin of the specified community. SECURITY DEFINER for use in RLS policies.';

-- ─── 2.4 expire_invite_codes() ───────────────────────────────────────────────
-- Bulk-updates invite codes that have passed their expiration date.
-- Intended to be called periodically (e.g., via pg_cron) or before code lookups.
CREATE OR REPLACE FUNCTION public.expire_invite_codes()
RETURNS void AS $$
  UPDATE public.community_invite_codes
  SET status = 'expired',
      updated_at = now()
  WHERE status = 'active'
    AND expires_at IS NOT NULL
    AND expires_at < now();
$$ LANGUAGE sql VOLATILE;

COMMENT ON FUNCTION public.expire_invite_codes() IS
  'Expires all active invite codes whose expires_at timestamp has passed. Call periodically via pg_cron.';

-- ─── 2.5 cleanup_soft_deleted_messages() ──────────────────────────────────────
-- Hard-deletes community messages that were soft-deleted more than 90 days ago.
-- This prevents the table from growing indefinitely while preserving a reasonable
-- grace period for audit/recovery purposes.
CREATE OR REPLACE FUNCTION public.cleanup_soft_deleted_messages()
RETURNS void AS $$
  DELETE FROM public.community_messages
  WHERE deleted_at IS NOT NULL
    AND deleted_at < now() - interval '90 days';
$$ LANGUAGE sql VOLATILE;

COMMENT ON FUNCTION public.cleanup_soft_deleted_messages() IS
  'Hard-deletes messages that were soft-deleted more than 90 days ago. Call periodically via pg_cron.';

-- ─── 2.6 auto_create_community_privacy() ─────────────────────────────────────
-- Trigger function: automatically inserts default privacy settings for a user
-- when they join a community. This ensures every member has privacy settings
-- even if they never visit the privacy settings page.
CREATE OR REPLACE FUNCTION public.auto_create_community_privacy()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.community_member_privacy (community_id, user_id)
  VALUES (NEW.community_id, NEW.user_id)
  ON CONFLICT (community_id, user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql VOLATILE SECURITY DEFINER;

COMMENT ON FUNCTION public.auto_create_community_privacy() IS
  'Trigger function: auto-inserts default privacy settings when a user joins a community. SECURITY DEFINER to bypass RLS when admin adds another user (trigger inserts with new member user_id, not admin uid).';


-- ═══════════════════════════════════════════════════════════════════════════════
-- SECTION 3: TRIGGERS
-- ═══════════════════════════════════════════════════════════════════════════════

-- ─── 3.1 set_updated_at ──────────────────────────────────────────────────────
-- Generic trigger function that automatically sets updated_at = now() on every
-- UPDATE. Applied to all community tables for consistency.
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql VOLATILE;

-- Attach updated_at triggers to all community tables
CREATE TRIGGER trg_communities_updated_at
  BEFORE UPDATE ON public.communities
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_community_members_updated_at
  BEFORE UPDATE ON public.community_members
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_community_invite_codes_updated_at
  BEFORE UPDATE ON public.community_invite_codes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_community_messages_updated_at
  BEFORE UPDATE ON public.community_messages
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_community_remarks_updated_at
  BEFORE UPDATE ON public.community_remarks
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_community_member_privacy_updated_at
  BEFORE UPDATE ON public.community_member_privacy
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ─── 3.2 auto_create_privacy_on_join ─────────────────────────────────────────
-- After a new community_members row is inserted (user joins), automatically
-- create their default privacy settings in community_member_privacy.
CREATE TRIGGER trg_auto_create_privacy_on_join
  AFTER INSERT ON public.community_members
  FOR EACH ROW EXECUTE FUNCTION public.auto_create_community_privacy();

-- ─── 3.3 auto_assign_owner_role ──────────────────────────────────────────────
-- Before inserting a community_members row, check if this is the first member
-- AND the user is the community owner. If so, force the role to 'owner'.
-- This prevents accidental role mismatches during community creation.
CREATE OR REPLACE FUNCTION public.auto_assign_owner_role()
RETURNS trigger AS $$
DECLARE
  v_owner_id uuid;
  v_member_count integer;
BEGIN
  -- Get the community owner
  SELECT owner_id INTO v_owner_id
  FROM public.communities
  WHERE id = NEW.community_id;

  -- Check if this is the owner and the first member
  IF NEW.user_id = v_owner_id THEN
    SELECT COUNT(*) INTO v_member_count
    FROM public.community_members
    WHERE community_id = NEW.community_id;

    IF v_member_count = 0 THEN
      NEW.role := 'owner';
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql VOLATILE;

CREATE TRIGGER trg_auto_assign_owner_role
  BEFORE INSERT ON public.community_members
  FOR EACH ROW EXECUTE FUNCTION public.auto_assign_owner_role();

COMMENT ON FUNCTION public.auto_assign_owner_role() IS
  'Trigger function: auto-assigns owner role when the community owner joins as the first member.';

-- ─── 3.4 increment_invite_uses ───────────────────────────────────────────────
-- After a new community_members row is inserted, check if the user joined via
-- an invite code (passed as a session variable or via a join context). If an
-- invite code was used, increment its current_uses counter.
--
-- Usage: The API layer sets the invite code ID before the INSERT:
--   SET LOCAL app.current_invite_code_id = '<uuid>';
-- This trigger reads it and increments the corresponding invite code.
CREATE OR REPLACE FUNCTION public.increment_invite_uses()
RETURNS trigger AS $$
DECLARE
  v_invite_code_id uuid;
BEGIN
  -- Read the invite code ID from the session-level variable set by the API
  v_invite_code_id := current_setting('app.current_invite_code_id', true);

  IF v_invite_code_id IS NOT NULL THEN
    UPDATE public.community_invite_codes
    SET current_uses = current_uses + 1,
        updated_at   = now()
    WHERE id = v_invite_code_id::uuid
      AND community_id = NEW.community_id
      AND status = 'active';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql VOLATILE;

CREATE TRIGGER trg_increment_invite_uses
  AFTER INSERT ON public.community_members
  FOR EACH ROW EXECUTE FUNCTION public.increment_invite_uses();

COMMENT ON FUNCTION public.increment_invite_uses() IS
  'Trigger function: increments invite code usage count when a member joins via invite. API sets app.current_invite_code_id before INSERT.';


-- ═══════════════════════════════════════════════════════════════════════════════
-- SECTION 4: ROW LEVEL SECURITY + POLICIES
-- ═══════════════════════════════════════════════════════════════════════════════

-- ─── Enable RLS on all 7 community tables ─────────────────────────────────────
ALTER TABLE public.communities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_invite_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_remarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_member_privacy ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_rank_snapshots ENABLE ROW LEVEL SECURITY;

-- ─── 4.1 communities policies ────────────────────────────────────────────────

-- Members can read communities they belong to
CREATE POLICY "Members can read their communities"
  ON public.communities FOR SELECT
  USING (
    is_community_member(id, auth.uid())
  );

-- Authenticated users can create communities (they become the owner)
CREATE POLICY "Authenticated users can create communities"
  ON public.communities FOR INSERT
  WITH CHECK (
    auth.uid() = owner_id
    AND auth.role() = 'authenticated'
  );

-- Only admins (owner/admin role) can update community details
CREATE POLICY "Admins can update their communities"
  ON public.communities FOR UPDATE
  USING (
    is_community_admin(id, auth.uid())
  );

-- Only the owner can delete a community
CREATE POLICY "Owners can delete their communities"
  ON public.communities FOR DELETE
  USING (
    owner_id = auth.uid()
  );

-- ─── 4.2 community_members policies ──────────────────────────────────────────

-- Members can see other members in communities they belong to
CREATE POLICY "Members can read memberships in their communities"
  ON public.community_members FOR SELECT
  USING (
    is_community_member(community_id, auth.uid())
  );

-- Users can join themselves, or admins can add other users
CREATE POLICY "Users can join or be added to communities"
  ON public.community_members FOR INSERT
  WITH CHECK (
    (user_id = auth.uid() AND auth.role() = 'authenticated')
    OR is_community_admin(community_id, auth.uid())
  );

-- Users can update their own status (e.g., leave); admins can update any member
CREATE POLICY "Members can update their own status; admins can update any"
  ON public.community_members FOR UPDATE
  USING (
    user_id = auth.uid()
    OR is_community_admin(community_id, auth.uid())
  );

-- Admins can remove members; users can remove themselves
CREATE POLICY "Admins can remove members; users can remove themselves"
  ON public.community_members FOR DELETE
  USING (
    is_community_admin(community_id, auth.uid())
    OR user_id = auth.uid()
  );

-- ─── 4.3 community_invite_codes policies ─────────────────────────────────────

-- Admins can see all invite codes; anyone can look up active codes (for joining)
CREATE POLICY "Admins can read invite codes; anyone can look up active codes"
  ON public.community_invite_codes FOR SELECT
  USING (
    is_community_admin(community_id, auth.uid())
    OR status = 'active'
  );

-- Only admins can create invite codes, and the created_by must match their user ID
CREATE POLICY "Admins can create invite codes"
  ON public.community_invite_codes FOR INSERT
  WITH CHECK (
    is_community_admin(community_id, auth.uid())
    AND auth.uid() = created_by
  );

-- Only admins can update invite codes (e.g., revoke)
CREATE POLICY "Admins can update invite codes"
  ON public.community_invite_codes FOR UPDATE
  USING (
    is_community_admin(community_id, auth.uid())
  );

-- Only admins can delete invite codes
CREATE POLICY "Admins can delete invite codes"
  ON public.community_invite_codes FOR DELETE
  USING (
    is_community_admin(community_id, auth.uid())
  );

-- ─── 4.4 community_messages policies ─────────────────────────────────────────

-- Members can read non-deleted messages in their communities
CREATE POLICY "Members can read messages in their communities"
  ON public.community_messages FOR SELECT
  USING (
    is_community_member(community_id, auth.uid())
    AND deleted_at IS NULL
  );

-- Members can send messages in their communities (sender must be themselves)
CREATE POLICY "Members can send messages in their communities"
  ON public.community_messages FOR INSERT
  WITH CHECK (
    is_community_member(community_id, auth.uid())
    AND sender_id = auth.uid()
  );

-- Only the sender can update their own messages (edit/soft-delete)
CREATE POLICY "Senders can update their own messages"
  ON public.community_messages FOR UPDATE
  USING (
    sender_id = auth.uid()
    AND is_community_member(community_id, auth.uid())
  );

-- Only the sender can hard-delete their own messages
CREATE POLICY "Senders can delete their own messages"
  ON public.community_messages FOR DELETE
  USING (
    sender_id = auth.uid()
  );

-- ─── 4.5 community_remarks policies ──────────────────────────────────────────

-- Members can read remarks in their communities
CREATE POLICY "Members can read remarks in their communities"
  ON public.community_remarks FOR SELECT
  USING (
    is_community_member(community_id, auth.uid())
  );

-- Members can create remarks about other members in the same community
CREATE POLICY "Members can create remarks in their communities"
  ON public.community_remarks FOR INSERT
  WITH CHECK (
    is_community_member(community_id, auth.uid())
    AND author_id = auth.uid()
    AND is_community_member(community_id, target_user_id)
  );

-- Only the author can update their remarks
CREATE POLICY "Authors can update their remarks"
  ON public.community_remarks FOR UPDATE
  USING (
    author_id = auth.uid()
  );

-- Authors can delete their own remarks; admins can delete any remark
CREATE POLICY "Authors or admins can delete remarks"
  ON public.community_remarks FOR DELETE
  USING (
    author_id = auth.uid()
    OR is_community_admin(community_id, auth.uid())
  );

-- ─── 4.6 community_member_privacy policies ───────────────────────────────────

-- Users can read only their own privacy settings
-- (Other members' privacy is enforced via the community_member_stats view)
CREATE POLICY "Users can read their own privacy settings"
  ON public.community_member_privacy FOR SELECT
  USING (
    user_id = auth.uid()
  );

-- Users can insert their own privacy settings (usually via auto-create trigger)
CREATE POLICY "Users can insert their own privacy settings"
  ON public.community_member_privacy FOR INSERT
  WITH CHECK (
    user_id = auth.uid()
  );

-- Users can update their own privacy settings
CREATE POLICY "Users can update their own privacy settings"
  ON public.community_member_privacy FOR UPDATE
  USING (
    user_id = auth.uid()
  );

-- Users can delete their own privacy settings (reverts to view-level defaults)
CREATE POLICY "Users can delete their own privacy settings"
  ON public.community_member_privacy FOR DELETE
  USING (
    user_id = auth.uid()
  );

-- ─── 4.7 community_rank_snapshots policies ───────────────────────────────────

-- Members can read rank snapshots for their community
CREATE POLICY "Members can read rank snapshots"
  ON public.community_rank_snapshots FOR SELECT
  USING (
    is_community_member(community_id, auth.uid())
  );

-- Only the service role can insert/update/delete (computed by background job)
CREATE POLICY "Service role manages rank snapshots"
  ON public.community_rank_snapshots FOR ALL
  USING (
    auth.role() = 'service_role'
  );


-- ═══════════════════════════════════════════════════════════════════════════════
-- SECTION 5: REALTIME
-- ═══════════════════════════════════════════════════════════════════════════════
-- Enable Supabase Realtime for community_messages (chat) and
-- community_rank_snapshots (rank updates) so clients receive live updates.

ALTER PUBLICATION supabase_realtime ADD TABLE public.community_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.community_rank_snapshots;


-- ═══════════════════════════════════════════════════════════════════════════════
-- SECTION 6: PRIVACY-AWARE VIEW — community_member_stats
-- ═══════════════════════════════════════════════════════════════════════════════
-- SECURITY DEFINER view that enforces privacy at the database level.
-- Joins community_members with profiles and aggregated fitness data,
-- returning NULL for any field where the user's privacy settings block visibility.
-- Only returns data for active members.

CREATE OR REPLACE VIEW public.community_member_stats
WITH (security_barrier = true) AS
SELECT
  cm.community_id,
  cm.user_id,
  p.name,
  p.avatar_url,

  -- ── avg_daily_calories ──────────────────────────────────────────────────────
  -- Average daily calorie intake over the last 30 days from food_logs.
  -- Visible only if share_calories = 'everyone', or share_calories = 'members'
  -- AND the requesting user is a community member.
  CASE
    WHEN cmp.share_calories = 'everyone' THEN fl_stats.avg_daily_calories
    WHEN cmp.share_calories = 'members'
         AND is_community_member(cm.community_id, auth.uid()) THEN fl_stats.avg_daily_calories
    ELSE NULL
  END AS avg_daily_calories,

  -- ── weight_change_kg ────────────────────────────────────────────────────────
  -- Weight change over the last 30 days (latest - earliest weight in body_metrics).
  -- Visible only if share_weight allows.
  CASE
    WHEN cmp.share_weight = 'everyone' THEN bm_stats.weight_change_kg
    WHEN cmp.share_weight = 'members'
         AND is_community_member(cm.community_id, auth.uid()) THEN bm_stats.weight_change_kg
    ELSE NULL
  END AS weight_change_kg,

  -- ── pr_count ────────────────────────────────────────────────────────────────
  -- Count of personal records from workouts (exercises where is_pr or highest weight).
  -- Uses a simplified metric: count of distinct workout days as a proxy.
  -- Visible only if share_prs allows.
  CASE
    WHEN cmp.share_prs = 'everyone' THEN w_stats.pr_count
    WHEN cmp.share_prs = 'members'
         AND is_community_member(cm.community_id, auth.uid()) THEN w_stats.pr_count
    ELSE NULL
  END AS pr_count,

  -- ── workout_count ───────────────────────────────────────────────────────────
  -- Total number of completed workouts in the last 30 days.
  -- Visible only if share_workouts allows.
  CASE
    WHEN cmp.share_workouts = 'everyone' THEN w_stats.workout_count
    WHEN cmp.share_workouts = 'members'
         AND is_community_member(cm.community_id, auth.uid()) THEN w_stats.workout_count
    ELSE NULL
  END AS workout_count,

  -- ── current_streak ──────────────────────────────────────────────────────────
  -- Current consecutive-day logging streak. Computed from food_logs or workouts.
  -- Visible only if share_streak allows.
  CASE
    WHEN cmp.share_streak = 'everyone' THEN s_stats.current_streak
    WHEN cmp.share_streak = 'members'
         AND is_community_member(cm.community_id, auth.uid()) THEN s_stats.current_streak
    ELSE NULL
  END AS current_streak,

  -- ── level ───────────────────────────────────────────────────────────────────
  -- User's gamification level from profiles table (xp / 100 + 1).
  -- Visible only if share_level allows.
  CASE
    WHEN cmp.share_level = 'everyone' THEN p.level
    WHEN cmp.share_level = 'members'
         AND is_community_member(cm.community_id, auth.uid()) THEN p.level
    ELSE NULL
  END AS level,

  -- ── active_goals_count ──────────────────────────────────────────────────────
  -- Count of goals with status = 'active'.
  -- Visible only if share_goals allows.
  CASE
    WHEN cmp.share_goals = 'everyone' THEN g_stats.active_goals_count
    WHEN cmp.share_goals = 'members'
         AND is_community_member(cm.community_id, auth.uid()) THEN g_stats.active_goals_count
    ELSE NULL
  END AS active_goals_count

FROM public.community_members cm

-- Join profiles (profiles.id references auth.users.id)
INNER JOIN public.profiles p
  ON p.id = cm.user_id

-- Join privacy settings (always exists due to auto-create trigger)
LEFT JOIN public.community_member_privacy cmp
  ON cmp.community_id = cm.community_id
  AND cmp.user_id = cm.user_id

-- ── Food log aggregation: avg daily calories (last 30 days) ──────────────────
LEFT JOIN LATERAL (
  SELECT AVG(daily_total)::numeric AS avg_daily_calories
  FROM (
    SELECT DATE(logged_at) AS log_date,
           SUM(COALESCE(calories, 0)) AS daily_total
    FROM public.food_logs
    WHERE user_id = cm.user_id
      AND logged_at >= now() - interval '30 days'
    GROUP BY DATE(logged_at)
  ) daily
) fl_stats ON true

-- ── Body metrics aggregation: weight change (last 30 days) ──────────────────
LEFT JOIN LATERAL (
  SELECT (latest_weight.value - earliest_weight.value)::numeric AS weight_change_kg
  FROM (
    SELECT value
    FROM public.body_metrics
    WHERE user_id = cm.user_id
      AND metric_type = 'weight'
      AND captured_at >= now() - interval '30 days'
    ORDER BY captured_at DESC
    LIMIT 1
  ) latest_weight
  CROSS JOIN (
    SELECT value
    FROM public.body_metrics
    WHERE user_id = cm.user_id
      AND metric_type = 'weight'
      AND captured_at >= now() - interval '30 days'
    ORDER BY captured_at ASC
    LIMIT 1
  ) earliest_weight
) bm_stats ON true

-- ── Workout aggregation: workout count + PR count (last 30 days) ────────────
LEFT JOIN LATERAL (
  SELECT
    COUNT(*)::smallint AS workout_count,
    -- PR count: number of workouts where the user set a personal record
    -- Simplified: count of workout_exercises with highest-ever weight for that exercise
    -- Using a subquery approach for accuracy
    COALESCE((
      SELECT COUNT(DISTINCT we.workout_id)::smallint
      FROM public.workout_exercises we
      INNER JOIN public.workouts w ON w.id = we.workout_id
      WHERE w.user_id = cm.user_id
        AND w.started_at >= now() - interval '30 days'
        AND we.total_weight IS NOT NULL
        AND we.total_weight = (
          SELECT MAX(we2.total_weight)
          FROM public.workout_exercises we2
          INNER JOIN public.workouts w2 ON w2.id = we2.workout_id
          WHERE w2.user_id = cm.user_id
            AND we2.exercise_name = we.exercise_name
            AND w2.started_at <= w.started_at
        )
    ), 0)::smallint AS pr_count
  FROM public.workouts
  WHERE user_id = cm.user_id
    AND started_at >= now() - interval '30 days'
    AND completed_at IS NOT NULL
) w_stats ON true

-- ── Streak computation: consecutive days with activity ──────────────────────
LEFT JOIN LATERAL (
  -- Compute current streak from consecutive days with food logs or workouts
  SELECT COUNT(*)::smallint AS current_streak
  FROM (
    SELECT
      activity_date,
      activity_date - (ROW_NUMBER() OVER (ORDER BY activity_date))::int AS grp
    FROM (
      -- Distinct dates with food logs
      SELECT DISTINCT DATE(logged_at) AS activity_date
      FROM public.food_logs
      WHERE user_id = cm.user_id
        AND logged_at >= now() - interval '60 days'
      UNION
      -- Distinct dates with workouts
      SELECT DISTINCT DATE(started_at) AS activity_date
      FROM public.workouts
      WHERE user_id = cm.user_id
        AND started_at >= now() - interval '60 days'
    ) activity_dates
  ) grouped
  WHERE grp = (
    -- Find the group that includes today or yesterday (streak can survive 1 day gap)
    SELECT MAX(g.grp)
    FROM (
      SELECT
        g.activity_date,
        g.activity_date - (ROW_NUMBER() OVER (ORDER BY g.activity_date))::int AS grp
      FROM (
        SELECT DISTINCT DATE(logged_at) AS activity_date
        FROM public.food_logs
        WHERE user_id = cm.user_id
          AND logged_at >= now() - interval '60 days'
        UNION
        SELECT DISTINCT DATE(started_at) AS activity_date
        FROM public.workouts
        WHERE user_id = cm.user_id
          AND started_at >= now() - interval '60 days'
      ) g
    ) g
    WHERE g.activity_date >= CURRENT_DATE - 1
  )
) s_stats ON true

-- ── Goals aggregation: active goals count ────────────────────────────────────
LEFT JOIN LATERAL (
  SELECT COUNT(*)::smallint AS active_goals_count
  FROM public.goals
  WHERE user_id = cm.user_id
    AND status = 'active'
) g_stats ON true

-- Only return active members
WHERE cm.status = 'active';

-- Make the view SECURITY DEFINER so it can read tables that RLS would otherwise
-- block for non-owners (e.g., food_logs, workouts of other users).
-- This is critical: the view acts as a privacy gatekeeper.
ALTER VIEW public.community_member_stats SET (security_barrier = true);

-- Grant access to authenticated users
GRANT SELECT ON public.community_member_stats TO authenticated;
GRANT SELECT ON public.community_member_stats TO service_role;

COMMENT ON VIEW public.community_member_stats IS
  'Privacy-aware view that exposes community member fitness stats only when the member''s privacy settings allow it. Returns NULL for fields where visibility is blocked. SECURITY DEFINER bypasses RLS on underlying tables while enforcing privacy via CASE statements.';


-- ═══════════════════════════════════════════════════════════════════════════════
-- SECTION 7: GRANTS
-- ═══════════════════════════════════════════════════════════════════════════════
-- Ensure authenticated users have the necessary table-level permissions.
-- These are required for RLS policies to function correctly.

GRANT SELECT, INSERT, UPDATE, DELETE ON public.communities TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.community_members TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.community_invite_codes TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.community_messages TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.community_remarks TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.community_member_privacy TO authenticated;
GRANT SELECT ON public.community_rank_snapshots TO authenticated;

-- Service role needs full access to rank snapshots for computation
GRANT ALL ON public.community_rank_snapshots TO service_role;

-- Ensure trigger functions can be executed
GRANT EXECUTE ON FUNCTION public.set_updated_at() TO authenticated;
GRANT EXECUTE ON FUNCTION public.auto_create_community_privacy() TO authenticated;
GRANT EXECUTE ON FUNCTION public.auto_assign_owner_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.increment_invite_uses() TO authenticated;
GRANT EXECUTE ON FUNCTION public.generate_invite_code() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_community_member(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_community_admin(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.expire_invite_codes() TO service_role;
GRANT EXECUTE ON FUNCTION public.cleanup_soft_deleted_messages() TO service_role;


-- ═══════════════════════════════════════════════════════════════════════════════
-- MIGRATION COMPLETE
-- ═══════════════════════════════════════════════════════════════════════════════
-- Summary:
--   7 tables:    communities, community_members, community_invite_codes,
--                community_messages, community_remarks, community_member_privacy,
--                community_rank_snapshots
--   6 functions: generate_invite_code, is_community_member, is_community_admin,
--                expire_invite_codes, cleanup_soft_deleted_messages,
--                auto_create_community_privacy
--   4 triggers:  set_updated_at (×6 tables), auto_create_privacy_on_join,
--                auto_assign_owner_role, increment_invite_uses
--   7 RLS:       Enabled on all tables
--  26 policies:  communities(4), community_members(4),
--                community_invite_codes(4), community_messages(4),
--                community_remarks(4), community_member_privacy(4),
--                community_rank_snapshots(2)
--   2 realtime:  community_messages, community_rank_snapshots
--   1 view:      community_member_stats (privacy-aware, SECURITY DEFINER)
-- ═══════════════════════════════════════════════════════════════════════════════
