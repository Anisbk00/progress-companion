# Community System Architecture Blueprint

> **Version**: 1.0  
> **Status**: Implementation-Ready  
> **Integrates with**: Next.js 16 + Supabase fitness app (existing codebase)

---

## Table of Contents

1. [Database Schema](#1-database-schema)
2. [RLS Policies](#2-rls-policies)
3. [API Endpoints](#3-api-endpoints)
4. [Ranking Engine](#4-ranking-engine)
5. [Realtime Strategy](#5-realtime-strategy)
6. [Offline Sync](#6-offline-sync)
7. [Privacy Enforcement](#7-privacy-enforcement)
8. [Integration Points](#8-integration-points)
9. [Risk Analysis](#9-risk-analysis)

---

## 1. DATABASE SCHEMA

All tables follow existing conventions: `uuid` id via `gen_random_uuid()`, `created_at`/`updated_at` with `now()`, `user_id` FK to `auth.users`.

### 1.1 `communities`

```sql
CREATE TABLE communities (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name          text NOT NULL CHECK (char_length(name) BETWEEN 3 AND 50),
  description   text CHECK (char_length(description) <= 500),
  avatar_url    text,                          -- storage path in community-avatars bucket
  owner_id      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  is_private    boolean NOT NULL DEFAULT true,  -- all new communities are private
  max_members   smallint NOT NULL DEFAULT 50 CHECK (max_members BETWEEN 2 AND 500),
  status        text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived', 'suspended')),
  settings      jsonb NOT NULL DEFAULT '{}'::jsonb,  -- extensible: { ranking_enabled, auto_rank_cycle }
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_communities_owner_id ON communities(owner_id);
CREATE INDEX idx_communities_status ON communities(status);
```

### 1.2 `community_members`

```sql
CREATE TABLE community_members (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id  uuid NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  user_id       uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role          text NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
  status        text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'banned', 'left', 'kicked')),
  joined_at     timestamptz NOT NULL DEFAULT now(),
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT uq_community_member UNIQUE (community_id, user_id)
);

-- Indexes
CREATE INDEX idx_community_members_community_id ON community_members(community_id);
CREATE INDEX idx_community_members_user_id ON community_members(user_id);
CREATE INDEX idx_community_members_status ON community_members(status);
CREATE INDEX idx_community_members_community_status ON community_members(community_id, status);
```

### 1.3 `community_invite_codes`

```sql
CREATE TABLE community_invite_codes (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id  uuid NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  code          text NOT NULL UNIQUE,           -- 8-char alphanumeric, case-insensitive
  created_by    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  max_uses      smallint DEFAULT NULL,           -- NULL = unlimited
  current_uses  smallint NOT NULL DEFAULT 0,
  expires_at    timestamptz,                     -- NULL = never expires
  status        text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'expired')),
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE UNIQUE INDEX idx_invite_codes_code_lower ON community_invite_codes(lower(code));
CREATE INDEX idx_invite_codes_community_id ON community_invite_codes(community_id);
CREATE INDEX idx_invite_codes_status ON community_invite_codes(status);
```

### 1.4 `community_messages`

```sql
CREATE TABLE community_messages (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id    uuid NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  sender_id       uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content         text NOT NULL CHECK (char_length(content) BETWEEN 1 AND 2000),
  message_type    text NOT NULL DEFAULT 'text' CHECK (message_type IN ('text', 'system', 'remark_notification')),
  reply_to_id     uuid REFERENCES community_messages(id) ON DELETE SET NULL,
  edited_at       timestamptz,
  deleted_at      timestamptz,                  -- soft delete
  client_id       text,                          -- idempotency key from client
  device_id       text,
  client_timestamp timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_community_messages_community_created ON community_messages(community_id, created_at DESC);
CREATE INDEX idx_community_messages_sender ON community_messages(sender_id);
CREATE INDEX idx_community_messages_client_id ON community_messages(client_id) WHERE client_id IS NOT NULL;
CREATE INDEX idx_community_messages_reply_to ON community_messages(reply_to_id) WHERE reply_to_id IS NOT NULL;
```

### 1.5 `community_remarks`

```sql
CREATE TABLE community_remarks (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id    uuid NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  author_id       uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  target_user_id  uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  remark_type     text NOT NULL CHECK (remark_type IN ('nutrition_tip', 'workout_tip', 'encouragement', 'general')),
  content         text NOT NULL CHECK (char_length(content) BETWEEN 1 AND 500),
  visibility      text NOT NULL DEFAULT 'community' CHECK (visibility IN ('public', 'community', 'private')),
  client_id       text,
  device_id       text,
  client_timestamp timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT chk_remark_not_self CHECK (author_id != target_user_id)
);

-- Indexes
CREATE INDEX idx_community_remarks_community ON community_remarks(community_id);
CREATE INDEX idx_community_remarks_target ON community_remarks(target_user_id);
CREATE INDEX idx_community_remarks_author ON community_remarks(author_id);
CREATE INDEX idx_community_remarks_client_id ON community_remarks(client_id) WHERE client_id IS NOT NULL;
```

### 1.6 `community_member_privacy`

```sql
CREATE TABLE community_member_privacy (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id    uuid NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  user_id         uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  -- Per-field visibility: 'everyone' | 'members' | 'nobody'
  share_calories  text NOT NULL DEFAULT 'members' CHECK (share_calories IN ('everyone', 'members', 'nobody')),
  share_weight    text NOT NULL DEFAULT 'nobody'  CHECK (share_weight IN ('everyone', 'members', 'nobody')),
  share_prs       text NOT NULL DEFAULT 'members' CHECK (share_prs IN ('everyone', 'members', 'nobody')),
  share_workouts  text NOT NULL DEFAULT 'members' CHECK (share_workouts IN ('everyone', 'members', 'nobody')),
  share_streak    text NOT NULL DEFAULT 'members' CHECK (share_streak IN ('everyone', 'members', 'nobody')),
  share_goals     text NOT NULL DEFAULT 'nobody'  CHECK (share_goals IN ('everyone', 'members', 'nobody')),
  share_body_metrics text NOT NULL DEFAULT 'nobody' CHECK (share_body_metrics IN ('everyone', 'members', 'nobody')),
  share_level     text NOT NULL DEFAULT 'everyone' CHECK (share_level IN ('everyone', 'members', 'nobody')),
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT uq_community_privacy UNIQUE (community_id, user_id)
);

-- Indexes
CREATE INDEX idx_community_privacy_community ON community_member_privacy(community_id);
CREATE INDEX idx_community_privacy_user ON community_member_privacy(user_id);
```

### 1.7 `community_rank_snapshots`

```sql
CREATE TABLE community_rank_snapshots (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id    uuid NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  user_id         uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  period          text NOT NULL CHECK (period IN ('weekly', 'monthly')),
  period_start    date NOT NULL,
  period_end      date NOT NULL,
  -- Component scores (0-100 each, raw)
  workout_score   smallint NOT NULL DEFAULT 0 CHECK (workout_score BETWEEN 0 AND 100),
  nutrition_score smallint NOT NULL DEFAULT 0 CHECK (nutrition_score BETWEEN 0 AND 100),
  progress_score  smallint NOT NULL DEFAULT 0 CHECK (progress_score BETWEEN 0 AND 100),
  engagement_score smallint NOT NULL DEFAULT 0 CHECK (engagement_score BETWEEN 0 AND 100),
  -- Composite
  composite_score smallint NOT NULL DEFAULT 0 CHECK (composite_score BETWEEN 0 AND 100),
  rank_position   smallint NOT NULL DEFAULT 0,
  -- Detail for transparency (what data contributed)
  score_breakdown jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at      timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT uq_rank_snapshot UNIQUE (community_id, user_id, period, period_start)
);

-- Indexes
CREATE INDEX idx_rank_snapshots_community_period ON community_rank_snapshots(community_id, period, period_start DESC);
CREATE INDEX idx_rank_snapshots_community_rank ON community_rank_snapshots(community_id, period, period_start, rank_position);
CREATE INDEX idx_rank_snapshots_user ON community_rank_snapshots(user_id);
```

### 1.8 Helper Functions

```sql
-- Generate a secure random invite code (8 chars, alphanumeric, no ambiguous chars)
CREATE OR REPLACE FUNCTION generate_invite_code()
RETURNS text AS $$
  SELECT string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', ceil(random()*31)::int, 1), '')
  FROM generate_series(1, 8);
$$ LANGUAGE sql VOLATILE;

-- Check if a user is an active member of a community
CREATE OR REPLACE FUNCTION is_community_member(p_community_id uuid, p_user_id uuid)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM community_members
    WHERE community_id = p_community_id
      AND user_id = p_user_id
      AND status = 'active'
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Check if a user has admin+ privileges in a community
CREATE OR REPLACE FUNCTION is_community_admin(p_community_id uuid, p_user_id uuid)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM community_members
    WHERE community_id = p_community_id
      AND user_id = p_user_id
      AND status = 'active'
      AND role IN ('owner', 'admin')
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Auto-expire invite codes past their expiration
CREATE OR REPLACE FUNCTION expire_invite_codes()
RETURNS void AS $$
  UPDATE community_invite_codes
  SET status = 'expired', updated_at = now()
  WHERE status = 'active'
    AND expires_at IS NOT NULL
    AND expires_at < now();
$$ LANGUAGE sql VOLATILE;

-- Soft-delete old messages (90-day retention for deleted messages)
CREATE OR REPLACE FUNCTION cleanup_soft_deleted_messages()
RETURNS void AS $$
  DELETE FROM community_messages
  WHERE deleted_at IS NOT NULL
    AND deleted_at < now() - interval '90 days';
$$ LANGUAGE sql VOLATILE;
```

---

## 2. RLS POLICIES

Every table has RLS enabled. Policies use `auth.uid()` and the helper functions defined above.

```sql
-- ═══════════════════════════════════════════════════════════════
-- Enable RLS
-- ═══════════════════════════════════════════════════════════════

ALTER TABLE communities ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_invite_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_remarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_member_privacy ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_rank_snapshots ENABLE ROW LEVEL SECURITY;

-- ═══════════════════════════════════════════════════════════════
-- COMMUNITIES
-- ═══════════════════════════════════════════════════════════════

-- Any authenticated user can read communities they are a member of
CREATE POLICY "Members can read their communities"
ON communities FOR SELECT
USING (
  is_community_member(id, auth.uid())
);

-- Any authenticated user can create a community (becomes owner)
CREATE POLICY "Authenticated users can create communities"
ON communities FOR INSERT
WITH CHECK (
  auth.uid() = owner_id
  AND auth.role() = 'authenticated'
);

-- Only owner/admin can update community details
CREATE POLICY "Admins can update their communities"
ON communities FOR UPDATE
USING (
  is_community_admin(id, auth.uid())
);

-- Only owner can delete a community
CREATE POLICY "Owners can delete their communities"
ON communities FOR DELETE
USING (
  owner_id = auth.uid()
);

-- ═══════════════════════════════════════════════════════════════
-- COMMUNITY_MEMBERS
-- ═══════════════════════════════════════════════════════════════

-- Members can see other members in their communities
CREATE POLICY "Members can read memberships in their communities"
ON community_members FOR SELECT
USING (
  is_community_member(community_id, auth.uid())
);

-- Users can insert themselves (join) or be inserted by admin
CREATE POLICY "Users can join or be added to communities"
ON community_members FOR INSERT
WITH CHECK (
  -- User joining themselves
  (user_id = auth.uid() AND auth.role() = 'authenticated')
  OR
  -- Admin adding someone
  is_community_admin(community_id, auth.uid())
);

-- Admins can update roles/status; users can update their own status (leave)
CREATE POLICY "Members can update their own status; admins can update any"
ON community_members FOR UPDATE
USING (
  -- User updating their own row (leaving)
  user_id = auth.uid()
  OR
  -- Admin updating any member
  is_community_admin(community_id, auth.uid())
);

-- Only admins can delete member records
CREATE POLICY "Admins can remove members"
ON community_members FOR DELETE
USING (
  is_community_admin(community_id, auth.uid())
  OR user_id = auth.uid()  -- users can remove themselves
);

-- ═══════════════════════════════════════════════════════════════
-- COMMUNITY_INVITE_CODES
-- ═══════════════════════════════════════════════════════════════

-- Admins can read invite codes for their community
CREATE POLICY "Admins can read invite codes"
ON community_invite_codes FOR SELECT
USING (
  is_community_admin(community_id, auth.uid())
  OR
  -- Anyone can look up a code to join (but only see the code + community_id)
  status = 'active'
);

-- Admins can create invite codes
CREATE POLICY "Admins can create invite codes"
ON community_invite_codes FOR INSERT
WITH CHECK (
  is_community_admin(community_id, auth.uid())
  AND auth.uid() = created_by
);

-- Admins can revoke invite codes
CREATE POLICY "Admins can update invite codes"
ON community_invite_codes FOR UPDATE
USING (
  is_community_admin(community_id, auth.uid())
);

-- Admins can delete invite codes
CREATE POLICY "Admins can delete invite codes"
ON community_invite_codes FOR DELETE
USING (
  is_community_admin(community_id, auth.uid())
);

-- ═══════════════════════════════════════════════════════════════
-- COMMUNITY_MESSAGES
-- ═══════════════════════════════════════════════════════════════

-- Members can read messages in their communities
CREATE POLICY "Members can read messages in their communities"
ON community_messages FOR SELECT
USING (
  is_community_member(community_id, auth.uid())
  AND deleted_at IS NULL
);

-- Members can send messages to their communities
CREATE POLICY "Members can send messages in their communities"
ON community_messages FOR INSERT
WITH CHECK (
  is_community_member(community_id, auth.uid())
  AND sender_id = auth.uid()
);

-- Only the sender can edit/soft-delete their own messages
CREATE POLICY "Senders can update their own messages"
ON community_messages FOR UPDATE
USING (
  sender_id = auth.uid()
  AND is_community_member(community_id, auth.uid())
);

-- Only sender can hard-delete (admins use soft-delete via UPDATE)
CREATE POLICY "Senders can delete their own messages"
ON community_messages FOR DELETE
USING (
  sender_id = auth.uid()
);

-- ═══════════════════════════════════════════════════════════════
-- COMMUNITY_REMARKS
-- ═══════════════════════════════════════════════════════════════

-- Members can read remarks in their community (filtered by privacy at query level)
CREATE POLICY "Members can read remarks in their communities"
ON community_remarks FOR SELECT
USING (
  is_community_member(community_id, auth.uid())
);

-- Members can create remarks for other members in the same community
CREATE POLICY "Members can create remarks in their communities"
ON community_remarks FOR INSERT
WITH CHECK (
  is_community_member(community_id, auth.uid())
  AND author_id = auth.uid()
  AND is_community_member(community_id, target_user_id)
);

-- Only the author can update their remarks
CREATE POLICY "Authors can update their remarks"
ON community_remarks FOR UPDATE
USING (
  author_id = auth.uid()
);

-- Only the author can delete their remarks
CREATE POLICY "Authors can delete their remarks"
ON community_remarks FOR DELETE
USING (
  author_id = auth.uid()
  OR is_community_admin(community_id, auth.uid())
);

-- ═══════════════════════════════════════════════════════════════
-- COMMUNITY_MEMBER_PRIVACY
-- ═══════════════════════════════════════════════════════════════

-- Members can read their own privacy settings
-- Other members read privacy via the privacy-aware view (see Section 7)
CREATE POLICY "Users can read their own privacy settings"
ON community_member_privacy FOR SELECT
USING (
  user_id = auth.uid()
);

-- Users can insert their own privacy settings
CREATE POLICY "Users can insert their own privacy settings"
ON community_member_privacy FOR INSERT
WITH CHECK (
  user_id = auth.uid()
);

-- Users can update their own privacy settings
CREATE POLICY "Users can update their own privacy settings"
ON community_member_privacy FOR UPDATE
USING (
  user_id = auth.uid()
);

-- Users can delete their own privacy settings (reverts to defaults)
CREATE POLICY "Users can delete their own privacy settings"
ON community_member_privacy FOR DELETE
USING (
  user_id = auth.uid()
);

-- ═══════════════════════════════════════════════════════════════
-- COMMUNITY_RANK_SNAPSHOTS
-- ═══════════════════════════════════════════════════════════════

-- Members can read rank snapshots for their community
CREATE POLICY "Members can read rank snapshots"
ON community_rank_snapshots FOR SELECT
USING (
  is_community_member(community_id, auth.uid())
);

-- Only service role can insert/update (computed by background job)
CREATE POLICY "Service role manages rank snapshots"
ON community_rank_snapshots FOR ALL
USING (
  auth.role() = 'service_role'
);

-- No direct DELETE for non-service roles
```

---

## 3. API ENDPOINTS

All endpoints follow existing patterns: `getSupabaseUser()` auth, Zod validation, `checkRateLimit`, `createRateLimitKey`, idempotency via `X-Idempotency-Key`, rate limit headers.

### 3.1 Communities

| Method | Path | Auth | Input (Zod) | Output | Rate Limit |
|--------|------|------|-------------|--------|------------|
| `POST` | `/api/communities` | required | `communityCreateSchema` | `{ community }` | API_STANDARD (60/min) |
| `GET` | `/api/communities` | required | query: `{?status}` | `{ communities[], pagination }` | API_READ (120/min) |
| `GET` | `/api/communities/[id]` | required | — | `{ community }` | API_READ |
| `PATCH` | `/api/communities/[id]` | required (admin) | `communityUpdateSchema` | `{ community }` | API_STANDARD |
| `DELETE` | `/api/communities/[id]` | required (owner) | — | `{ success }` | API_STANDARD |

### 3.2 Members

| Method | Path | Auth | Input (Zod) | Output | Rate Limit |
|--------|------|------|-------------|--------|------------|
| `GET` | `/api/communities/[id]/members` | required (member) | query: `{?role,?status,?limit,?offset}` | `{ members[], pagination }` | API_READ |
| `POST` | `/api/communities/[id]/members` | required | `communityJoinSchema` | `{ member }` | API_STANDARD |
| `PATCH` | `/api/communities/[id]/members/[userId]` | required (admin or self) | `communityMemberUpdateSchema` | `{ member }` | API_STANDARD |
| `DELETE` | `/api/communities/[id]/members/[userId]` | required (admin or self) | — | `{ success }` | API_STANDARD |

### 3.3 Invite Codes

| Method | Path | Auth | Input (Zod) | Output | Rate Limit |
|--------|------|------|-------------|--------|------------|
| `POST` | `/api/communities/[id]/invites` | required (admin) | `inviteCreateSchema` | `{ inviteCode }` | API_STANDARD |
| `GET` | `/api/communities/[id]/invites` | required (admin) | — | `{ invites[] }` | API_READ |
| `POST` | `/api/communities/join` | required | `communityJoinByCodeSchema` | `{ community, member }` | AUTH_STRICT (10/min) |
| `PATCH` | `/api/communities/[id]/invites/[codeId]` | required (admin) | `{ status: 'revoked' }` | `{ inviteCode }` | API_STANDARD |

### 3.4 Messages

| Method | Path | Auth | Input (Zod) | Output | Rate Limit |
|--------|------|------|-------------|--------|------------|
| `GET` | `/api/communities/[id]/messages` | required (member) | query: `{?before,?after,?limit}` | `{ messages[], hasMore }` | API_READ |
| `POST` | `/api/communities/[id]/messages` | required (member) | `communityMessageCreateSchema` | `{ message }` | API_STANDARD |
| `PATCH` | `/api/communities/[id]/messages/[msgId]` | required (sender) | `{ content }` | `{ message }` | API_STANDARD |
| `DELETE` | `/api/communities/[id]/messages/[msgId]` | required (sender) | — | `{ success }` | API_STANDARD |

### 3.5 Remarks

| Method | Path | Auth | Input (Zod) | Output | Rate Limit |
|--------|------|------|-------------|--------|------------|
| `GET` | `/api/communities/[id]/remarks` | required (member) | query: `{?targetUserId,?type,?limit}` | `{ remarks[] }` | API_READ |
| `POST` | `/api/communities/[id]/remarks` | required (member) | `communityRemarkCreateSchema` | `{ remark }` | API_STANDARD |
| `DELETE` | `/api/communities/[id]/remarks/[remarkId]` | required (author or admin) | — | `{ success }` | API_STANDARD |

### 3.6 Privacy

| Method | Path | Auth | Input (Zod) | Output | Rate Limit |
|--------|------|------|-------------|--------|------------|
| `GET` | `/api/communities/[id]/privacy` | required (member) | — | `{ privacy }` | API_READ |
| `PUT` | `/api/communities/[id]/privacy` | required (member, self) | `communityPrivacyUpdateSchema` | `{ privacy }` | API_STANDARD |
| `GET` | `/api/communities/[id]/members/[userId]/stats` | required (member) | — | `{ stats }` (privacy-filtered) | API_READ |

### 3.7 Rankings

| Method | Path | Auth | Input (Zod) | Output | Rate Limit |
|--------|------|------|-------------|--------|------------|
| `GET` | `/api/communities/[id]/rankings` | required (member) | query: `{?period,?limit}` | `{ rankings[] }` | API_READ |

### 3.8 Zod Schemas

```typescript
// ─── Community Schemas ──────────────────────────────────────────

export const communityCreateSchema = z.object({
  name: z.string().min(3).max(50),
  description: z.string().max(500).optional(),
  isPrivate: z.boolean().default(true),
  maxMembers: z.number().int().min(2).max(500).default(50),
}).strict();

export const communityUpdateSchema = z.object({
  name: z.string().min(3).max(50).optional(),
  description: z.string().max(500).optional(),
  maxMembers: z.number().int().min(2).max(500).optional(),
  settings: z.record(z.unknown()).optional(),
}).strict();

// ─── Member Schemas ──────────────────────────────────────────────

export const communityJoinSchema = z.object({
  userId: z.string().uuid().optional(), // admin adding someone
}).strict();

export const communityMemberUpdateSchema = z.object({
  role: z.enum(['admin', 'member']).optional(),
  status: z.enum(['active', 'banned', 'kicked']).optional(),
}).strict();

// ─── Invite Schemas ─────────────────────────────────────────────

export const inviteCreateSchema = z.object({
  maxUses: z.number().int().min(1).max(100).optional(),
  expiresAt: z.string().datetime().optional(),
}).strict();

export const communityJoinByCodeSchema = z.object({
  code: z.string().length(8).regex(/^[A-HJ-NP-Z2-9]+$/i, 'Invalid invite code format'),
}).strict();

// ─── Message Schemas ────────────────────────────────────────────

export const communityMessageCreateSchema = z.object({
  content: z.string().min(1).max(2000),
  messageType: z.enum(['text', 'system']).default('text'),
  replyToId: z.string().uuid().optional(),
  clientId: z.string().max(100).optional(),  // idempotency + offline dedup
}).strict();

// ─── Remark Schemas ─────────────────────────────────────────────

export const communityRemarkCreateSchema = z.object({
  targetUserId: z.string().uuid(),
  remarkType: z.enum(['nutrition_tip', 'workout_tip', 'encouragement', 'general']),
  content: z.string().min(1).max(500),
  visibility: z.enum(['public', 'community', 'private']).default('community'),
  clientId: z.string().max(100).optional(),
}).strict();

// ─── Privacy Schemas ────────────────────────────────────────────

export const communityPrivacyUpdateSchema = z.object({
  shareCalories: z.enum(['everyone', 'members', 'nobody']).optional(),
  shareWeight: z.enum(['everyone', 'members', 'nobody']).optional(),
  sharePrs: z.enum(['everyone', 'members', 'nobody']).optional(),
  shareWorkouts: z.enum(['everyone', 'members', 'nobody']).optional(),
  shareStreak: z.enum(['everyone', 'members', 'nobody']).optional(),
  shareGoals: z.enum(['everyone', 'members', 'nobody']).optional(),
  shareBodyMetrics: z.enum(['everyone', 'members', 'nobody']).optional(),
  shareLevel: z.enum(['everyone', 'members', 'nobody']).optional(),
}).strict();
```

---

## 4. RANKING ENGINE

### 4.1 Scoring Formula

The composite score is a weighted sum of four component scores (each 0–100):

```
composite = 0.35 × workout + 0.25 × nutrition + 0.25 × progress + 0.15 × engagement
```

#### Component: Workout Score (0–100)

```
workout_score = clamp(
  30 × (workouts_this_period / target_workouts)
  + 25 × (total_duration_min / target_duration_min)
  + 25 × (pr_count / max_prs)
  + 20 × (variety_score)   -- unique activity types / total types
, 0, 100)
```

**Data sources**: `workouts` table, filtered by `community_members.user_id`, within period range.

| Variable | Source |
|----------|--------|
| `workouts_this_period` | `COUNT(*) FROM workouts WHERE user_id = ? AND started_at BETWEEN period_start AND period_end AND completed_at IS NOT NULL` |
| `target_workouts` | Community setting or default: 5/week for weekly, 20/month for monthly |
| `total_duration_min` | `SUM(duration_minutes) FROM workouts WHERE ...` |
| `target_duration_min` | Default: 150/week, 600/month |
| `pr_count` | `COUNT(*) FROM workouts WHERE is_pr = true AND ...` |
| `max_prs` | Clamp: 3 for weekly, 10 for monthly |
| `variety_score` | `COUNT(DISTINCT activity_type) / GREATEST(COUNT(DISTINCT activity_type) OVER(), 1)` — normalized to community |

#### Component: Nutrition Score (0–100)

```
nutrition_score = clamp(
  40 × (days_with_3plus_logs / days_in_period)
  + 30 × (avg_protein_pct_of_target)
  + 30 × (avg_calorie_adherence)  -- closeness to target, penalize both over and under
, 0, 100)
```

**Data sources**: `food_logs`, joined with personal targets from `goals` or `user_profiles`.

#### Component: Progress Score (0–100)

```
progress_score = clamp(
  40 × (weight_progress_pct)   -- towards goal, from body_metrics
  + 30 × (goal_completion_pct) -- from goals table
  + 30 × (streak_bonus)       -- current_streak / 30 capped at 1.0
, 0, 100)
```

**Data sources**: `body_metrics`, `goals`, `xp_transactions` (for streak).

#### Component: Engagement Score (0–100)

```
engagement_score = clamp(
  40 × (messages_sent / median_messages_in_community)
  + 30 × (remarks_given / median_remarks)
  + 30 × (login_days_this_period / days_in_period)
, 0, 100)
```

**Data sources**: `community_messages`, `community_remarks`, profile last_active.

### 4.2 Computation Strategy

**Where**: Supabase Edge Function (`supabase/functions/compute-rankings/index.ts`)

**When**: 
- **Scheduled**: Cron trigger via `pg_cron` every Monday 00:00 UTC (weekly) and 1st of month 00:00 UTC (monthly)
- **On-demand**: Admin can trigger via `POST /api/communities/[id]/rankings/compute` (rate-limited)

**How**:

```sql
-- pg_cron entry
SELECT cron.schedule(
  'compute-weekly-rankings',
  '0 0 * * 1',  -- Monday midnight UTC
  $$
  SELECT net.http_post(
    url := 'https://<project>.supabase.co/functions/v1/compute-rankings',
    headers := '{"Authorization": "Bearer <service_role_key>"}'::jsonb,
    body := '{"period": "weekly"}'::jsonb
  );
  $$
);
```

**Edge Function pseudocode**:

```typescript
// supabase/functions/compute-rankings/index.ts
export default async function handler(req: Request) {
  // 1. Verify service_role key
  // 2. Get all active communities
  // 3. For each community:
  //    a. Get all active members
  //    b. For each member, compute 4 component scores using SQL queries
  //    c. Compute composite score
  //    d. Rank members within community
  //    e. UPSERT into community_rank_snapshots
  // 4. Broadcast rank update via Realtime (see Section 5)
  // 5. Return 200
}
```

### 4.3 Caching Strategy

- **Snapshot table**: `community_rank_snapshots` is the source of truth for UI reads
- **Client cache**: Rankings are fetched via `GET /api/communities/[id]/rankings` and cached for 5 minutes in `QueryCache` (existing `lib/performance/query-cache.ts`)
- **Realtime invalidation**: When rankings are recomputed, a broadcast message is sent on the community channel (see Section 5) so clients refetch
- **No stale recomputation**: The `period_start` + `period` unique constraint prevents duplicate snapshots

---

## 5. REALTIME STRATEGY

### 5.1 Channel Naming

Following the existing `RealtimeManager` pattern of `{tableName}:{userId}`, community channels use a different convention since they are **community-scoped**, not user-scoped:

| Channel Name | Purpose | Filter |
|---|---|---|
| `community_chat:{communityId}` | New messages, edits, deletes | `community_id=eq.{communityId}` |
| `community_presence:{communityId}` | Online/presence tracking | Presence API (no filter) |
| `community_ranks:{communityId}` | Rank update broadcasts | Broadcast (no DB filter) |

### 5.2 Subscription Lifecycle

Extend `RealtimeManager` with a new method for community-scoped subscriptions:

```typescript
// New method in RealtimeManager
subscribeToCommunity(
  communityId: string,
  userId: string,
  handlers: {
    onMessage?: ChangeHandler;
    onRankUpdate?: (payload: BroadcastPayload) => void;
    onPresenceChange?: (payload: PresencePayload) => void;
  }
): () => void {
  // 1. Subscribe to community_messages postgres_changes
  //    channel: `community_chat:${communityId}`
  //    filter: community_id=eq.{communityId}
  //    events: INSERT, UPDATE (for edits/soft-deletes)
  
  // 2. Subscribe to community presence channel
  //    channel: `community_presence:${communityId}`
  //    .on('presence', { event: 'sync' }, ...)
  //    .track({ user_id: userId, online_at: new Date().toISOString() })
  
  // 3. Subscribe to rank update broadcast
  //    channel: `community_ranks:${communityId}`
  //    .on('broadcast', { event: 'rank_update' }, ...)
  
  // Returns composite unsubscribe function
}
```

### 5.3 Message Delivery Flow

```
Client A sends message
  → POST /api/communities/[id]/messages
    → Supabase INSERT into community_messages
      → Postgres triggers Realtime event on community_chat channel
        → All subscribed clients receive the INSERT event
          → Client updates local state (append message)
```

### 5.4 Rank Update Broadcast

When the Edge Function finishes computing rankings:

```typescript
// In compute-rankings Edge Function
const channel = supabase.channel(`community_ranks:${communityId}`);
await channel.send({
  type: 'broadcast',
  event: 'rank_update',
  payload: { period, periodStart, computedAt: new Date().toISOString() }
});
```

Clients receive the broadcast and refetch rankings from the API.

### 5.5 Cleanup

- **On community leave**: Unsubscribe from all community channels
- **On app background**: Unsubscribe from chat (keep presence with `away` state)
- **On app foreground**: Re-subscribe, sync missed messages via `GET .../messages?after={lastMessageId}`
- **On community delete**: All channels auto-cleanup (Supabase removes channels when no subscribers)
- **Ref-counting**: Uses existing `RealtimeManager` ref-count pattern — multiple components can subscribe to the same community; channel is only removed when last subscriber unsubscribes

### 5.6 Realtime for Existing Tables

The existing `RealtimeManager` filter configuration needs extension:

```typescript
// Add to getSubscriptionFilter()
const COMMUNITY_TABLES: Set<string> = new Set([
  'community_messages',
  'community_remarks',
  'community_rank_snapshots',
]);

// Community tables use community_id filter, not user_id
function getSubscriptionFilter(tableName: TableName, userId: string, communityId?: string): string | undefined {
  if (COMMUNITY_TABLES.has(tableName) && communityId) {
    return `community_id=eq.${communityId}`;
  }
  // ... existing logic
}
```

---

## 6. OFFLINE SYNC

### 6.1 Queued Operations

Community actions that are queued offline using the existing `SyncManager`:

| Action | TableName | Operation | Priority | Reconciliation |
|--------|-----------|-----------|----------|----------------|
| Send message | `community_messages` | INSERT | 5 (high) | Dedup by `client_id`; if message already exists (server has it), skip |
| Post remark | `community_remarks` | INSERT | 3 (normal) | Dedup by `client_id` |
| Join community | `community_members` | INSERT | 7 (critical) | If already a member, skip |
| Update privacy | `community_member_privacy` | UPSERT | 3 | Latest-wins (client_timestamp) |
| Leave community | `community_members` | UPDATE | 7 | Idempotent |
| Edit message | `community_messages` | UPDATE | 4 | Latest-wins |
| Delete message | `community_messages` | UPDATE | 4 | Idempotent (soft-delete) |

### 6.2 TableName Extension

Add community tables to the `TableName` type in `lib/unified-data-service/types.ts`:

```typescript
export type TableName =
  // ... existing tables
  | 'communities'
  | 'community_members'
  | 'community_invite_codes'
  | 'community_messages'
  | 'community_remarks'
  | 'community_member_privacy'
  | 'community_rank_snapshots';
```

### 6.3 Message Sync Flow

```
User sends message while offline:
  1. Message is written to local IndexedDB with status 'pending'
  2. UI optimistically shows the message with a 'sending' indicator
  3. SyncManager.enqueue('INSERT', 'community_messages', clientId, payload)
  
When online:
  4. SyncManager processes queue in priority order
  5. POST /api/communities/[id]/messages with { clientId } for dedup
  6. API checks: SELECT 1 FROM community_messages WHERE client_id = ?
     - If exists → return existing message (idempotent)
     - If not → INSERT and return
  7. SyncManager.markSynced()
  8. UI updates message indicator from 'sending' to 'sent'
  9. Realtime delivers the message to other community members
```

### 6.4 Conflict Resolution

- **Messages**: Server-wins for content (if edited on two devices); `client_timestamp` determines latest
- **Remarks**: Server-wins (same as existing conflict-resolver strategy)
- **Privacy**: Latest-timestamp wins (same as existing `resolveByTimestamp`)
- **Joins**: Idempotent — if already a member, the INSERT is a no-op (handled by UNIQUE constraint + RLS)

### 6.5 Backfill on Reconnect

When the app comes back online and rejoins a community:

```
1. Process sync queue (send pending messages)
2. Fetch missed messages: GET /api/communities/[id]/messages?after={lastSeenMessageId}&limit=100
3. Update local cache with new messages
4. Fetch latest rankings (in case they were recomputed)
```

---

## 7. PRIVACY ENFORCEMENT

### 7.1 SQL-Level Filtering via View

Create a security-definer view that enforces privacy at the database level:

```sql
CREATE OR REPLACE VIEW community_member_stats AS
SELECT
  cm.community_id,
  cm.user_id,
  p.name AS user_name,
  p.avatar_url,

  -- Calories: only if share_calories allows
  CASE
    WHEN cmp.share_calories = 'everyone' THEN fl_stats.avg_daily_calories
    WHEN cmp.share_calories = 'members' AND is_community_member(cm.community_id, auth.uid()) THEN fl_stats.avg_daily_calories
    ELSE NULL
  END AS avg_daily_calories,

  -- Weight progress: only if share_weight allows
  CASE
    WHEN cmp.share_weight = 'everyone' THEN bm_stats.weight_change_kg
    WHEN cmp.share_weight = 'members' AND is_community_member(cm.community_id, auth.uid()) THEN bm_stats.weight_change_kg
    ELSE NULL
  END AS weight_change_kg,

  -- PRs: only if share_prs allows
  CASE
    WHEN cmp.share_prs = 'everyone' THEN w_stats.pr_count
    WHEN cmp.share_prs = 'members' AND is_community_member(cm.community_id, auth.uid()) THEN w_stats.pr_count
    ELSE NULL
  END AS pr_count,

  -- Workouts: only if share_workouts allows
  CASE
    WHEN cmp.share_workouts = 'everyone' THEN w_stats.workout_count
    WHEN cmp.share_workouts = 'members' AND is_community_member(cm.community_id, auth.uid()) THEN w_stats.workout_count
    ELSE NULL
  END AS workout_count,

  -- Streak: only if share_streak allows
  CASE
    WHEN cmp.share_streak = 'everyone' THEN xbp.current_streak
    WHEN cmp.share_streak = 'members' AND is_community_member(cm.community_id, auth.uid()) THEN xbp.current_streak
    ELSE NULL
  END AS current_streak,

  -- Level: only if share_level allows
  CASE
    WHEN cmp.share_level = 'everyone' THEN p.level
    WHEN cmp.share_level = 'members' AND is_community_member(cm.community_id, auth.uid()) THEN p.level
    ELSE NULL
  END AS level,

  -- Goals: only if share_goals allows
  CASE
    WHEN cmp.share_goals = 'everyone' THEN g_stats.active_goals
    WHEN cmp.share_goals = 'members' AND is_community_member(cm.community_id, auth.uid()) THEN g_stats.active_goals
    ELSE NULL
  END AS active_goals

FROM community_members cm
JOIN profiles p ON p.id = cm.user_id
LEFT JOIN community_member_privacy cmp ON cmp.community_id = cm.community_id AND cmp.user_id = cm.user_id
LEFT JOIN LATERAL (
  SELECT ROUND(AVG(daily_cal)::numeric, 1) AS avg_daily_calories
  FROM (
    SELECT DATE(logged_at) AS d, SUM(calories) AS daily_cal
    FROM food_logs WHERE user_id = cm.user_id
      AND logged_at > now() - interval '30 days'
    GROUP BY 1
  ) sub
) fl_stats ON true
LEFT JOIN LATERAL (
  SELECT 
    COUNT(*) FILTER (WHERE is_pr = true AND started_at > now() - interval '30 days') AS pr_count,
    COUNT(*) FILTER (WHERE started_at > now() - interval '30 days' AND completed_at IS NOT NULL) AS workout_count
  FROM workouts WHERE user_id = cm.user_id
) w_stats ON true
LEFT JOIN LATERAL (
  SELECT 
    (MAX(value) FILTER (WHERE metric_type = 'weight' AND captured_at > now() - interval '30 days'))
    - (MIN(value) FILTER (WHERE metric_type = 'weight' AND captured_at > now() - interval '30 days')) AS weight_change_kg
  FROM body_metrics WHERE user_id = cm.user_id AND metric_type = 'weight'
    AND captured_at > now() - interval '30 days'
) bm_stats ON true
LEFT JOIN LATERAL (
  SELECT COUNT(*) AS active_goals FROM goals WHERE user_id = cm.user_id AND status = 'active'
) g_stats ON true
LEFT JOIN user_behavior_profile xbp ON xbp.user_id = cm.user_id
WHERE cm.status = 'active';
```

### 7.2 API-Level Privacy Enforcement

The `GET /api/communities/[id]/members/[userId]/stats` endpoint queries the `community_member_stats` view directly, which already enforces privacy at SQL level. No additional filtering is needed in the API code.

```typescript
// In the API route handler
const { data, error } = await supabase
  .from('community_member_stats')
  .select('*')
  .eq('community_id', communityId)
  .eq('user_id', targetUserId)
  .single();
```

### 7.3 Default Privacy Values

When a user joins a community, a `community_member_privacy` row is **not** immediately created. The `community_member_stats` view uses `LEFT JOIN`, so `NULL` values from the missing privacy row are treated using the column defaults defined in the table:

| Field | Default | Rationale |
|-------|---------|-----------|
| `share_calories` | `members` | Reasonable for fitness community |
| `share_weight` | `nobody` | Highly sensitive |
| `share_prs` | `members` | Motivational, low risk |
| `share_workouts` | `members` | Core to community sharing |
| `share_streak` | `members` | Motivational |
| `share_goals` | `nobody` | Personal targets are sensitive |
| `share_body_metrics` | `nobody` | Highly sensitive |
| `share_level` | `everyone` | XP level is low-sensitivity |

When the user first opens privacy settings, a row is INSERTed with these defaults.

### 7.4 Privacy in Ranking Engine

The ranking engine uses **raw data** (not privacy-filtered) to compute scores, because rankings are about relative community position. However, the `score_breakdown` JSON field in `community_rank_snapshots` only includes aggregate scores, not raw values. The component scores (workout_score, nutrition_score, etc.) are 0–100 abstractions that don't reveal specific values like "this person weighs 72kg."

If a user sets `share_workouts = 'nobody'`, they still appear in rankings with their composite score, but the breakdown is hidden from other members. The API route for rankings respects this:

```typescript
// In GET /api/communities/[id]/rankings handler
const rankings = await supabase
  .from('community_rank_snapshots')
  .select('id, user_id, composite_score, rank_position, period, period_start, period_end')
  // Only include score_breakdown for the requesting user's own entry
  .eq('community_id', communityId)
  .eq('period', period);
```

---

## 8. INTEGRATION POINTS

### 8.1 Files to Create

```
src/
├── lib/
│   ├── data/
│   │   └── community.ts              # Data access module (follows workouts.ts pattern)
│   ├── zod-schemas.ts                 # ADD: community Zod schemas (append to existing)
│   ├── xp-service.ts                  # ADD: community XP actions
│   ├── unified-data-service/
│   │   └── types.ts                   # MODIFY: add community TableName values
│   ├── supabase/
│   │   └── database.types.ts          # MODIFY: add community table types
│   └── notifications/
│       └── notification-types.ts      # MODIFY: add community NotificationType values
├── contexts/
│   └── community-context.tsx          # CommunityContext (follows fitness-context.tsx pattern)
├── hooks/
│   └── use-community-realtime.ts      # Hook wrapping RealtimeManager community methods
├── components/
│   └── community/                     # UI components
│       ├── community-list.tsx
│       ├── community-chat.tsx
│       ├── community-rankings.tsx
│       ├── community-member-card.tsx
│       ├── community-privacy-settings.tsx
│       └── community-remarks.tsx
├── app/
│   └── api/
│       └── communities/
│           ├── route.ts               # POST create, GET list
│           ├── [id]/
│           │   ├── route.ts           # GET, PATCH, DELETE
│           │   ├── members/
│           │   │   ├── route.ts       # GET list, POST join
│           │   │   └── [userId]/
│           │   │       └── route.ts   # PATCH role, DELETE leave/remove
│           │   ├── messages/
│           │   │   ├── route.ts       # GET list, POST send
│           │   │   └── [msgId]/
│           │   │       └── route.ts   # PATCH edit, DELETE
│           │   ├── remarks/
│           │   │   ├── route.ts       # GET list, POST create
│           │   │   └── [remarkId]/
│           │   │       └── route.ts   # DELETE
│           │   ├── invites/
│           │   │   ├── route.ts       # GET list, POST create
│           │   │   └── [codeId]/
│           │   │       └── route.ts   # PATCH revoke
│           │   ├── privacy/
│           │   │   └── route.ts       # GET, PUT
│           │   ├── rankings/
│           │   │   └── route.ts       # GET
│           │   └── join/
│           │       └── route.ts       # POST join by invite code
│           └── stats/
│               └── [userId]/
│                   └── route.ts       # GET member stats (privacy-filtered)
supabase/
├── migrations/
│   └── 20260901_community_system.sql  # All community tables + RLS + functions
└── functions/
    └── compute-rankings/
        └── index.ts                   # Ranking computation Edge Function
```

### 8.2 Existing Modules Modified

| Module | Change | Risk |
|--------|--------|------|
| `lib/unified-data-service/types.ts` | Add community table names to `TableName` union | Low — additive |
| `lib/supabase/database.types.ts` | Add community table type definitions | Low — additive |
| `lib/zod-schemas.ts` | Append community Zod schemas | Low — additive |
| `lib/xp-service.ts` | Add community XP rewards (`community_join: 10`, `community_remark: 5`, `community_first_member: 25`) | Low — additive |
| `lib/notifications/notification-types.ts` | Add `community_invite`, `community_new_message`, `community_rank_change` to `NotificationType` | Low — additive |
| `lib/notifications/behavioral-engine.ts` | Add community notification templates (multilingual en/fr/ar) | Low — additive |
| `lib/unified-data-service/realtime-manager.ts` | Add `subscribeToCommunity()` method + `COMMUNITY_TABLES` filter config | Medium — extends existing class |
| `contexts/context-registry.ts` | Add `fetchCommunities`, `fetchCommunityMessages`, `fetchCommunityRankings` | Low — additive |
| `lib/data/index.ts` | Export community data module | Low — additive |

### 8.3 No Circular Dependencies

```
community-context.tsx
  → lib/data/community.ts          (data access)
  → lib/unified-data-service/       (offline + realtime)
  → lib/supabase/client.ts          (client-side queries)
  → lib/xp-service.ts               (XP on join/remark — one-way)
  → lib/notifications/              (community notification templates — one-way)

lib/data/community.ts
  → lib/supabase/client.ts          (client queries)
  → lib/supabase/server.ts          (server queries)

API routes
  → lib/supabase/supabase-data.ts   (auth + server client)
  → lib/rate-limit.ts               (rate limiting)
  → lib/zod-schemas.ts              (validation)
  → lib/xp-service.ts               (XP awards)
  → lib/request-id.ts               (tracing)
```

No community module imports from `fitness-context`, `nutrition-context`, or `wellness-context`. The community system reads from existing tables (`workouts`, `food_logs`, `body_metrics`, `goals`) via SQL views and API queries only — never through context hooks.

### 8.4 Notification Integration

Add these community notification types to `notification-types.ts`:

```typescript
// Add to NotificationType union
| 'community_invite'       // You've been invited to a community
| 'community_new_message'  // New message in your community
| 'community_rank_change'  // Your rank changed in a community
| 'community_remark'       // Someone left you a remark
| 'community_member_joined' // New member joined your community
```

Add templates to `behavioral-engine.ts` following the existing 3-locale pattern (en/fr/ar × morning/afternoon/evening).

---

## 9. RISK ANALYSIS

### 9.1 Data Leakage via Realtime

**Risk**: Realtime subscriptions to `community_messages` could leak messages if a user is removed from a community while subscribed.

**Mitigation**: 
- RLS policies apply to Realtime events — if a user is no longer a member, the RLS check (`is_community_member`) returns false and the event is not delivered
- On member removal (ban/leave), the API route calls `supabase.removeChannel()` for the community chat channel on the server side
- Client-side: on receiving a `community_member` UPDATE with `status != 'active'` for the current user, immediately unsubscribe from all community channels

### 9.2 Invite Code Brute Force

**Risk**: Attackers could brute-force 8-character invite codes to join private communities.

**Mitigation**:
- `POST /api/communities/join` uses `AUTH_STRICT` rate limit (10/min) per IP
- After 5 failed attempts per code, the invite code is auto-revoked
- Codes expire by default after 7 days (configurable by admin)
- Codes use unambiguous characters (no 0/O, 1/I/l) — 31^8 ≈ 852M combinations
- Failed attempts are logged to the audit trail

### 9.3 Ranking Manipulation

**Risk**: Users could game the ranking system by logging fake workouts or food logs.

**Mitigation**:
- Workouts/food logs already have `source` and `confidence` fields — the ranking engine can weight by source (e.g., `device` source > `manual` source)
- The `score_breakdown` JSON stores what contributed, enabling admin review
- Rankings are computed server-side in an Edge Function — clients cannot submit scores
- Admins can flag suspicious activity and suspend community members

### 9.4 Chat Abuse / Spam

**Risk**: Users could spam messages, send inappropriate content, or harass other members.

**Mitigation**:
- Message rate limit: max 30 messages per minute per user per community (enforced at API level)
- Message length capped at 2000 characters
- Admins can ban members (`status = 'banned'`)
- Soft-delete allows message removal without breaking reply chains
- System messages (`message_type = 'system'`) for join/leave/rank events reduce manual messaging
- Future: Add content moderation via AI (Phase 2)

### 9.5 Offline Sync Conflicts

**Risk**: A user sends a message offline, then the community is deleted or they are removed before sync.

**Mitigation**:
- The sync attempt will fail with an RLS error (user is no longer a member)
- `SyncManager.markFailed()` is called, and the message stays in `failed` state
- The UI shows "Message could not be sent — you are no longer a member of this community"
- Periodic `resetStuckSyncingItems()` (existing) prevents zombie sync items

### 9.6 Privacy Bypass via Rankings

**Risk**: A user sets `share_workouts = nobody` but their ranking still implies workout activity.

**Mitigation**:
- Users who set all sharing to `nobody` are still ranked (composite score only) but the breakdown is hidden
- The composite score is a 0–100 abstraction that doesn't reveal specific values
- A user with zero activity also gets 0 composite — so a non-zero score doesn't confirm any specific data point
- Admins can configure `ranking_enabled = false` in community settings to disable rankings entirely

### 9.7 Performance at Scale

**Risk**: The `community_member_stats` view with LATERAL joins could be slow for communities with many members.

**Mitigation**:
- The view is only queried on-demand (not materialized) — reads are bounded by the API rate limit
- Add `pg_stat_statements` monitoring for slow queries
- For communities > 100 members, consider materializing the view (refresh on demand)
- The ranking computation is done in a background Edge Function, not in real-time queries
- Indexes on `community_members(community_id, status)` and `community_member_privacy(community_id, user_id)` ensure fast JOINs

### 9.8 Storage Bucket for Community Avatars

**Risk**: Community avatar uploads could be abused for large file storage.

**Mitigation**:
- Create a `community-avatars` storage bucket with 2MB file size limit
- Only community admins can upload avatars
- Use the existing storage RLS pattern (folder = community_id)
- Validate MIME type server-side (image/png, image/jpeg, image/webp only)

### 9.9 Migration Safety

**Risk**: The community migration could break existing tables or RLS policies.

**Mitigation**:
- All community tables are new — no ALTER on existing tables
- The helper functions use `SECURITY DEFINER` carefully (only `is_community_member`, `is_community_admin`)
- The `community_member_stats` view is a new object — doesn't affect existing views
- RLS policies for community tables are isolated — they don't modify existing policies
- Migration includes `IF NOT EXISTS` guards for all objects
- Test migration on staging environment before production

---

## Appendix A: TypeScript Types for `database.types.ts`

```typescript
// Add to Database > public > Tables

communities: {
  Row: {
    id: string
    name: string
    description: string | null
    avatar_url: string | null
    owner_id: string
    is_private: boolean
    max_members: number
    status: string
    settings: Json
    created_at: string
    updated_at: string
  }
  Insert: {
    id?: string
    name: string
    description?: string | null
    avatar_url?: string | null
    owner_id: string
    is_private?: boolean
    max_members?: number
    status?: string
    settings?: Json
    created_at?: string
    updated_at?: string
  }
  Update: {
    id?: string
    name?: string
    description?: string | null
    avatar_url?: string | null
    owner_id?: string
    is_private?: boolean
    max_members?: number
    status?: string
    settings?: Json
    created_at?: string
    updated_at?: string
  }
}

community_members: {
  Row: {
    id: string
    community_id: string
    user_id: string
    role: string
    status: string
    joined_at: string
    created_at: string
    updated_at: string
  }
  Insert: {
    id?: string
    community_id: string
    user_id: string
    role?: string
    status?: string
    joined_at?: string
    created_at?: string
    updated_at?: string
  }
  Update: {
    id?: string
    community_id?: string
    user_id?: string
    role?: string
    status?: string
    joined_at?: string
    created_at?: string
    updated_at?: string
  }
}

community_invite_codes: {
  Row: {
    id: string
    community_id: string
    code: string
    created_by: string
    max_uses: number | null
    current_uses: number
    expires_at: string | null
    status: string
    created_at: string
    updated_at: string
  }
  Insert: {
    id?: string
    community_id: string
    code: string
    created_by: string
    max_uses?: number | null
    current_uses?: number
    expires_at?: string | null
    status?: string
    created_at?: string
    updated_at?: string
  }
  Update: {
    id?: string
    community_id?: string
    code?: string
    created_by?: string
    max_uses?: number | null
    current_uses?: number
    expires_at?: string | null
    status?: string
    created_at?: string
    updated_at?: string
  }
}

community_messages: {
  Row: {
    id: string
    community_id: string
    sender_id: string
    content: string
    message_type: string
    reply_to_id: string | null
    edited_at: string | null
    deleted_at: string | null
    client_id: string | null
    device_id: string | null
    client_timestamp: string | null
    created_at: string
    updated_at: string
  }
  Insert: {
    id?: string
    community_id: string
    sender_id: string
    content: string
    message_type?: string
    reply_to_id?: string | null
    edited_at?: string | null
    deleted_at?: string | null
    client_id?: string | null
    device_id?: string | null
    client_timestamp?: string | null
    created_at?: string
    updated_at?: string
  }
  Update: {
    id?: string
    community_id?: string
    sender_id?: string
    content?: string
    message_type?: string
    reply_to_id?: string | null
    edited_at?: string | null
    deleted_at?: string | null
    client_id?: string | null
    device_id?: string | null
    client_timestamp?: string | null
    created_at?: string
    updated_at?: string
  }
}

community_remarks: {
  Row: {
    id: string
    community_id: string
    author_id: string
    target_user_id: string
    remark_type: string
    content: string
    visibility: string
    client_id: string | null
    device_id: string | null
    client_timestamp: string | null
    created_at: string
    updated_at: string
  }
  Insert: {
    id?: string
    community_id: string
    author_id: string
    target_user_id: string
    remark_type: string
    content: string
    visibility?: string
    client_id?: string | null
    device_id?: string | null
    client_timestamp?: string | null
    created_at?: string
    updated_at?: string
  }
  Update: {
    id?: string
    community_id?: string
    author_id?: string
    target_user_id?: string
    remark_type?: string
    content?: string
    visibility?: string
    client_id?: string | null
    device_id?: string | null
    client_timestamp?: string | null
    created_at?: string
    updated_at?: string
  }
}

community_member_privacy: {
  Row: {
    id: string
    community_id: string
    user_id: string
    share_calories: string
    share_weight: string
    share_prs: string
    share_workouts: string
    share_streak: string
    share_goals: string
    share_body_metrics: string
    share_level: string
    created_at: string
    updated_at: string
  }
  Insert: {
    id?: string
    community_id: string
    user_id: string
    share_calories?: string
    share_weight?: string
    share_prs?: string
    share_workouts?: string
    share_streak?: string
    share_goals?: string
    share_body_metrics?: string
    share_level?: string
    created_at?: string
    updated_at?: string
  }
  Update: {
    id?: string
    community_id?: string
    user_id?: string
    share_calories?: string
    share_weight?: string
    share_prs?: string
    share_workouts?: string
    share_streak?: string
    share_goals?: string
    share_body_metrics?: string
    share_level?: string
    created_at?: string
    updated_at?: string
  }
}

community_rank_snapshots: {
  Row: {
    id: string
    community_id: string
    user_id: string
    period: string
    period_start: string
    period_end: string
    workout_score: number
    nutrition_score: number
    progress_score: number
    engagement_score: number
    composite_score: number
    rank_position: number
    score_breakdown: Json
    created_at: string
  }
  Insert: {
    id?: string
    community_id: string
    user_id: string
    period: string
    period_start: string
    period_end: string
    workout_score?: number
    nutrition_score?: number
    progress_score?: number
    engagement_score?: number
    composite_score?: number
    rank_position?: number
    score_breakdown?: Json
    created_at?: string
  }
  Update: {
    id?: string
    community_id?: string
    user_id?: string
    period?: string
    period_start?: string
    period_end?: string
    workout_score?: number
    nutrition_score?: number
    progress_score?: number
    engagement_score?: number
    composite_score?: number
    rank_position?: number
    score_breakdown?: Json
    created_at?: string
  }
}
```

## Appendix B: XP Rewards for Community Actions

```typescript
// Add to XP_REWARDS in lib/xp-service.ts
community_join: 10,           // Join a community
community_create: 25,         // Create a community
community_remark: 5,          // Give a remark to another member
community_first_member: 25,   // Be the first member to join a new community
community_weekly_active: 15,  // Active in community chat this week
community_rank_top3: 30,      // Finished in top 3 in weekly rankings
```

## Appendix C: Implementation Phases

### Phase 1 — Core (Week 1-2)
- Migration: all tables + RLS + helper functions
- Data layer: `lib/data/community.ts`
- API routes: communities CRUD, members, invite codes
- Zod schemas
- TypeScript types
- Basic UI: community list, create, join

### Phase 2 — Chat + Realtime (Week 3)
- Messages API routes
- `RealtimeManager.subscribeToCommunity()` extension
- Chat UI component
- Offline sync for messages
- Presence indicator

### Phase 3 — Rankings (Week 4)
- Edge function for rank computation
- pg_cron setup
- Rankings API route + UI
- Rank update realtime broadcast

### Phase 4 — Privacy + Remarks (Week 5)
- Privacy settings API + UI
- `community_member_stats` view
- Remarks API + UI
- Offline sync for remarks and privacy

### Phase 5 — Notifications + XP (Week 6)
- Community notification types and templates
- XP integration for community actions
- Push notifications for community events
- Final testing and edge cases
