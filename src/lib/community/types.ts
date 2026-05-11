import { z } from 'zod';

// ============================================================================
// Core Types (matching DB schema exactly)
// ============================================================================

// Community
export interface Community {
  id: string;
  name: string;
  description: string | null;
  avatar_url: string | null;
  owner_id: string;
  is_private: boolean;
  max_members: number;
  status: 'active' | 'archived' | 'suspended';
  settings: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface CommunityInsert {
  name: string;
  description?: string | null;
  avatar_url?: string | null;
  owner_id: string;
  is_private?: boolean;
  max_members?: number;
  settings?: Record<string, unknown>;
}

export interface CommunityUpdate {
  name?: string;
  description?: string | null;
  max_members?: number;
  settings?: Record<string, unknown>;
}

// Community Member
export interface CommunityMember {
  id: string;
  community_id: string;
  user_id: string;
  role: 'owner' | 'admin' | 'member';
  status: 'active' | 'banned' | 'left' | 'kicked';
  joined_at: string;
  created_at: string;
  updated_at: string;
  // Joined from profiles
  user_name?: string;
  user_avatar?: string;
}

// Invite Code
export interface CommunityInviteCode {
  id: string;
  community_id: string;
  code: string;
  created_by: string;
  max_uses: number | null;
  current_uses: number;
  expires_at: string | null;
  status: 'active' | 'revoked' | 'expired';
  created_at: string;
  updated_at: string;
}

// Message
export interface CommunityMessage {
  id: string;
  community_id: string;
  sender_id: string;
  content: string;
  message_type: 'text' | 'system' | 'remark_notification';
  reply_to_id: string | null;
  edited_at: string | null;
  deleted_at: string | null;
  client_id: string | null;
  device_id: string | null;
  client_timestamp: string | null;
  created_at: string;
  updated_at: string;
  // Joined
  sender_name?: string;
  sender_avatar?: string;
}

// Remark
export interface CommunityRemark {
  id: string;
  community_id: string;
  author_id: string;
  target_user_id: string;
  remark_type: 'nutrition_tip' | 'workout_tip' | 'encouragement' | 'general';
  content: string;
  visibility: 'public' | 'community' | 'private';
  client_id: string | null;
  device_id: string | null;
  client_timestamp: string | null;
  created_at: string;
  updated_at: string;
  // Joined
  author_name?: string;
  target_name?: string;
}

// Privacy
export interface CommunityMemberPrivacy {
  id: string;
  community_id: string;
  user_id: string;
  share_calories: 'everyone' | 'members' | 'nobody';
  share_weight: 'everyone' | 'members' | 'nobody';
  share_prs: 'everyone' | 'members' | 'nobody';
  share_workouts: 'everyone' | 'members' | 'nobody';
  share_streak: 'everyone' | 'members' | 'nobody';
  share_goals: 'everyone' | 'members' | 'nobody';
  share_body_metrics: 'everyone' | 'members' | 'nobody';
  share_level: 'everyone' | 'members' | 'nobody';
  created_at: string;
  updated_at: string;
}

// Rank Snapshot
export interface CommunityRankSnapshot {
  id: string;
  community_id: string;
  user_id: string;
  period: 'weekly' | 'monthly';
  period_start: string;
  period_end: string;
  workout_score: number;
  nutrition_score: number;
  progress_score: number;
  engagement_score: number;
  composite_score: number;
  rank_position: number;
  score_breakdown: Record<string, unknown>;
  created_at: string;
  // Joined
  user_name?: string;
  user_avatar?: string;
}

// Enhanced Member (with ranking + online status)
export interface CommunityMemberEnhanced extends CommunityMember {
  rank_position?: number;
  composite_score?: number;
  is_online?: boolean;
}

export interface TodayWorkout {
  name: string;
  activity_type: string | null;
  workout_type: string | null;
  duration_minutes: number | null;
  calories_burned: number | null;
  total_volume: number | null;
}

export interface ActiveGoal {
  id: string;
  goal_type: string;
  current_value: number;
  target_value: number;
  unit: string;
  deadline: string | null;
}

export interface UserProfileInfo {
  primary_goal: string | null;
  height_cm: number | null;
  target_weight_kg: number | null;
  activity_level: string | null;
  fitness_level: string | null;
}

// Detailed Member Stats (extended with daily/weekly data)
export interface CommunityMemberStatsDetailed extends CommunityMemberStats {
  calories_today?: number | null;
  protein_today?: number | null;
  carbs_today?: number | null;
  fat_today?: number | null;
  workouts_completed_today?: number | null;
  today_workouts?: TodayWorkout[] | null;
  current_weight?: number | null;
  goal_progress_percent?: number | null;
  active_goals?: ActiveGoal[] | null;
  weekly_consistency_score?: number | null;
  top_pr_highlight?: { exercise_name: string; weight_kg: number; reps: number; logged_at: string } | null;
  user_profile?: UserProfileInfo | null;
}

// Member Stats (from the privacy-aware view)
export interface CommunityMemberStats {
  community_id: string;
  user_id: string;
  user_name: string | null;
  user_avatar: string | null;
  avg_daily_calories: number | null;
  weight_change_kg: number | null;
  pr_count: number | null;
  workout_count: number | null;
  current_streak: number | null;
  level: number | null;
  active_goals_count: number | null;
}

// ============================================================================
// Zod Schemas
// ============================================================================

export const communityCreateSchema = z
  .object({
    name: z.string().min(3).max(50),
    description: z.string().max(500).optional(),
    avatarUrl: z.string().max(5242880).optional().nullable(),
    isPrivate: z.boolean().default(true),
    maxMembers: z.number().int().min(2).max(500).optional(),
  })
  .strict();

export const communityUpdateSchema = z
  .object({
    name: z.string().min(3).max(50).optional(),
    description: z.string().max(500).optional(),
    avatarUrl: z.string().max(5242880).optional().nullable(),
    maxMembers: z.number().int().min(2).max(500).optional(),
    settings: z.record(z.string(), z.unknown()).optional(),
  })
  .strict();

export const communityJoinByCodeSchema = z
  .object({
    code: z
      .string()
      .length(8)
      .regex(/^[A-HJ-NP-Z2-9]+$/i, 'Invalid invite code format'),
  })
  .strict();

export const inviteCreateSchema = z
  .object({
    maxUses: z.number().int().min(1).max(100).optional(),
    expiresAt: z.string().datetime().optional(),
  })
  .strict();

export const communityMemberUpdateSchema = z
  .object({
    role: z.enum(['admin', 'member']).optional(),
    status: z.enum(['active', 'banned', 'kicked']).optional(),
  })
  .strict();

export const communityMessageCreateSchema = z
  .object({
    content: z.string().min(1).max(2000),
    messageType: z.enum(['text', 'system']).default('text'),
    replyToId: z.string().uuid().optional(),
    clientId: z.string().max(100).optional(),
  })
  .strict();

export const communityRemarkCreateSchema = z
  .object({
    targetUserId: z.string().uuid(),
    remarkType: z.enum([
      'nutrition_tip',
      'workout_tip',
      'encouragement',
      'general',
    ]),
    content: z.string().min(1).max(500),
    visibility: z.enum(['public', 'community', 'private']).default('community'),
    clientId: z.string().max(100).optional(),
  })
  .strict();

export const communityPrivacyUpdateSchema = z
  .object({
    // camelCase keys (API contract)
    shareCalories: z.enum(['everyone', 'members', 'nobody']).optional(),
    shareWeight: z.enum(['everyone', 'members', 'nobody']).optional(),
    sharePrs: z.enum(['everyone', 'members', 'nobody']).optional(),
    shareWorkouts: z.enum(['everyone', 'members', 'nobody']).optional(),
    shareStreak: z.enum(['everyone', 'members', 'nobody']).optional(),
    shareGoals: z.enum(['everyone', 'members', 'nobody']).optional(),
    shareBodyMetrics: z.enum(['everyone', 'members', 'nobody']).optional(),
    shareLevel: z.enum(['everyone', 'members', 'nobody']).optional(),
    // snake_case keys (frontend compatibility)
    share_calories: z.enum(['everyone', 'members', 'nobody']).optional(),
    share_weight: z.enum(['everyone', 'members', 'nobody']).optional(),
    share_prs: z.enum(['everyone', 'members', 'nobody']).optional(),
    share_workouts: z.enum(['everyone', 'members', 'nobody']).optional(),
    share_streak: z.enum(['everyone', 'members', 'nobody']).optional(),
    share_goals: z.enum(['everyone', 'members', 'nobody']).optional(),
    share_body_metrics: z.enum(['everyone', 'members', 'nobody']).optional(),
    share_level: z.enum(['everyone', 'members', 'nobody']).optional(),
  });

// ============================================================================
// Zod Schema Type Exports
// ============================================================================

export type CommunityCreateInput = z.infer<typeof communityCreateSchema>;
export type CommunityUpdateInput = z.infer<typeof communityUpdateSchema>;
export type CommunityJoinByCodeInput = z.infer<typeof communityJoinByCodeSchema>;
export type InviteCreateInput = z.infer<typeof inviteCreateSchema>;
export type CommunityMemberUpdateInput = z.infer<typeof communityMemberUpdateSchema>;
export type CommunityMessageCreateInput = z.infer<typeof communityMessageCreateSchema>;
export type CommunityRemarkCreateInput = z.infer<typeof communityRemarkCreateSchema>;
export type CommunityPrivacyUpdateInput = z.infer<typeof communityPrivacyUpdateSchema>;

// ============================================================================
// API Response Types
// ============================================================================

export interface CommunityListResponse {
  communities: (Community & { member_count: number; member_role: string })[];
  pagination: { limit: number; offset: number; hasMore: boolean };
}

export interface CommunityMemberListResponse {
  members: CommunityMember[];
  pagination: { limit: number; offset: number; hasMore: boolean };
}

export interface CommunityMessageListResponse {
  messages: CommunityMessage[];
  hasMore: boolean;
}

export interface CommunityRankingListResponse {
  rankings: CommunityRankSnapshot[];
  period: 'weekly' | 'monthly';
}
