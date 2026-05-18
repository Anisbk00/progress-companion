/**
 * Community Service
 *
 * Handles all database operations for the Community System.
 * Uses Supabase admin client throughout because:
 * - Auth is verified at the API route level via requireAuth()
 * - RLS policies on community tables use is_community_member(community_id, auth.uid())
 *   which fails when cookie-based sessions don't propagate auth.uid() to the DB
 *   context (common on Vercel/serverless)
 * - Admin client bypasses RLS safely since we authenticate + authorize before queries
 *
 * @module lib/community/service
 */

import { createAdminClient } from '@/lib/supabase/server'
import { SUPABASE_URL } from '@/lib/supabase/config'
import { resolveAvatarUrl as sharedResolveAvatarUrl } from '@/lib/supabase/avatar'
import { logger } from '@/lib/logger'

// ─── Custom Error ────────────────────────────────────────────────

class CommunityServiceError extends Error {
  status: number
  constructor(message: string, status: number = 500) {
    super(message)
    this.name = 'CommunityServiceError'
    this.status = status
  }
}

// ─── Avatar URL Resolution (shared utility) ──────────────────

/** @see src/lib/supabase/avatar.ts for full implementation */
const resolveAvatarUrl = sharedResolveAvatarUrl

// ─── Community Service Class ─────────────────────────────────────

export class CommunityService {
  // ═══════════════════════════════════════════════════════════════
  // COMMUNITIES
  // ═══════════════════════════════════════════════════════════════

  /**
   * Create a new community and add the creator as the first member (owner).
   * Generates a default invite code.
   */
  static async createCommunity(
    userId: string,
    data: {
      name: string
      description?: string
      avatarUrl?: string | null
      isPrivate?: boolean
      maxMembers?: number
    }
  ) {
    const supabase = createAdminClient()

    // Insert community (max_members omitted when not provided — DB defaults to 50)
    const insertPayload: Record<string, unknown> = {
      name: data.name,
      description: data.description ?? null,
      avatar_url: data.avatarUrl ?? null,
      is_private: data.isPrivate ?? false,
      owner_id: userId,
    }
    if (data.maxMembers != null) {
      insertPayload.max_members = data.maxMembers
    }

    const { data: community, error: communityError } = await supabase
      .from('communities')
      .insert(insertPayload)
      .select()
      .single()

    if (communityError) {
      // Handle unique name violation (case-insensitive)
      if (communityError.code === '23505') {
        throw new CommunityServiceError(
          'A community with this name already exists',
          409
        )
      }
      throw new CommunityServiceError(
        `Failed to create community: ${communityError.message}`,
        500
      )
    }

    // Add owner as first member
    const { error: memberError } = await supabase
      .from('community_members')
      .insert({
        community_id: community.id,
        user_id: userId,
        role: 'owner',
        status: 'active',
      })

    if (memberError) {
      // Rollback: delete the community we just created
      await supabase.from('communities').delete().eq('id', community.id)
      throw new CommunityServiceError(
        `Failed to add owner as member: ${memberError.message}`,
        500
      )
    }

    // Generate default invite code
    // Step 1: Generate a random code string using the SQL function (takes no params)
    const { data: generatedCode, error: codeGenError } = await supabase.rpc('generate_invite_code')
    let inviteCode: string | null = null

    if (!codeGenError && generatedCode) {
      // Step 2: Insert the invite code record
      const { data: codeRecord, error: codeInsertError } = await supabase
        .from('community_invite_codes')
        .insert({
          community_id: community.id,
          code: generatedCode,
          created_by: userId,
        })
        .select('code')
        .single()

      if (codeInsertError) {
        // Non-fatal: community is created but invite code failed
      } else {
        inviteCode = codeRecord?.code ?? null
      }
    } else if (codeGenError) {
      // Non-fatal: community is created but invite code generation failed
    }

    // Fetch member_count
    const { count: memberCount } = await supabase
      .from('community_members')
      .select('*', { count: 'exact', head: true })
      .eq('community_id', community.id)
      .eq('status', 'active')

    return {
      ...community,
      member_count: memberCount ?? 1,
      invite_code: inviteCode,
    }
  }

  /**
   * Get all communities the user is a member of, with member_count and role.
   */
  static async getCommunities(
    userId: string,
    options?: { limit?: number; offset?: number }
  ) {
    const supabase = createAdminClient()
    const limit = options?.limit ?? 20
    const offset = options?.offset ?? 0

    const { data, error } = await supabase
      .from('community_members')
      .select(
        `
        role,
        status,
        communities (
          id,
          name,
          description,
          avatar_url,
          is_private,
          max_members,
          owner_id,
          created_at,
          updated_at
        )
      `
      )
      .eq('user_id', userId)
      .eq('status', 'active')
      .order('joined_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) {
      // If tables don't exist yet (migration not applied), return empty gracefully
      if (error.message?.includes('does not exist') || error.message?.includes('relation')) {
        return []
      }
      throw new CommunityServiceError(
        `Failed to fetch communities: ${error.message}`,
        500
      )
    }

    // Batch: count active members per community (avoids N+1 query)
    const communityIds = (data ?? [])
      .map((item: any) => item.communities?.id)
      .filter(Boolean)

    if (communityIds.length === 0) return []

    // Batch: count active members per community
    const { data: memberCounts } = await supabase
      .from('community_members')
      .select('community_id')
      .eq('status', 'active')
      .in('community_id', communityIds)

    // Aggregate counts
    const countMap = new Map<string, number>()
    for (const row of memberCounts ?? []) {
      countMap.set(row.community_id, (countMap.get(row.community_id) ?? 0) + 1)
    }

    return (data ?? [])
      .map((item: any) => {
        const community = item.communities
        if (!community) return null
        return {
          ...community,
          member_count: countMap.get(community.id) ?? 0,
          member_role: item.role,
        }
      })
      .filter(Boolean)
  }

  /**
   * Get a single community by ID. Verifies membership first.
   */
  static async getCommunityById(userId: string, communityId: string) {
    const supabase = createAdminClient()

    // Verify membership
    const membership = await this.verifyMembership(userId, communityId)

    const { data: community, error } = await supabase
      .from('communities')
      .select('*')
      .eq('id', communityId)
      .single()

    if (error) {
      throw new CommunityServiceError(
        `Failed to fetch community: ${error.message}`,
        500
      )
    }

    if (!community) {
      throw new CommunityServiceError('Community not found', 404)
    }

    // Get member count
    const { count: memberCount } = await supabase
      .from('community_members')
      .select('*', { count: 'exact', head: true })
      .eq('community_id', communityId)
      .eq('status', 'active')

    return {
      ...community,
      member_count: memberCount ?? 0,
      member_role: membership.role,
    }
  }

  /**
   * Update community details. Verifies admin role.
   */
  static async updateCommunity(
    userId: string,
    communityId: string,
    data: {
      name?: string
      description?: string
      avatarUrl?: string | null
      maxMembers?: number
      settings?: Record<string, unknown>
    }
  ) {
    const supabase = createAdminClient()

    // Verify admin
    await this.verifyAdmin(userId, communityId)

    const updatePayload: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    }
    if (data.name !== undefined) updatePayload.name = data.name
    if (data.description !== undefined) updatePayload.description = data.description
    if (data.avatarUrl !== undefined) updatePayload.avatar_url = data.avatarUrl
    if (data.maxMembers !== undefined) updatePayload.max_members = data.maxMembers
    if (data.settings !== undefined) updatePayload.settings = data.settings

    const { data: community, error } = await supabase
      .from('communities')
      .update(updatePayload)
      .eq('id', communityId)
      .select()
      .single()

    if (error) {
      throw new CommunityServiceError(
        `Failed to update community: ${error.message}`,
        500
      )
    }

    return community
  }

  /**
   * Delete a community. Verifies ownership. Cascade handles members/messages/etc.
   */
  static async deleteCommunity(userId: string, communityId: string) {
    const supabase = createAdminClient()

    // Verify ownership
    await this.verifyOwnership(userId, communityId)

    const { error } = await supabase
      .from('communities')
      .delete()
      .eq('id', communityId)

    if (error) {
      throw new CommunityServiceError(
        `Failed to delete community: ${error.message}`,
        500
      )
    }

    return { success: true, communityId }
  }

  // ═══════════════════════════════════════════════════════════════
  // MEMBERS
  // ═══════════════════════════════════════════════════════════════

  /**
   * Get members of a community with profile info, rank data, and online status.
   * Verifies membership. Batched queries — no N+1.
   */
  static async getMembers(
    userId: string,
    communityId: string,
    options?: {
      limit?: number
      offset?: number
      status?: string
      onlineUserIds?: string[]
    }
  ) {
    const supabase = createAdminClient()
    const limit = options?.limit ?? 50
    const offset = options?.offset ?? 0
    const onlineUserIds = options?.onlineUserIds

    // Verify membership
    await this.verifyMembership(userId, communityId)

    // Fetch members without the profiles join (no direct FK from
    // community_members.user_id to profiles.id — only to auth.users.id)
    let query = supabase
      .from('community_members')
      .select(
        `
        id,
        user_id,
        role,
        status,
        joined_at
      `
      )
      .eq('community_id', communityId)
      .range(offset, offset + limit - 1)
      .order('joined_at', { ascending: true })

    if (options?.status) {
      query = query.eq('status', options.status)
    }

    const { data: members, error } = await query

    if (error) {
      throw new CommunityServiceError(
        `Failed to fetch members: ${error.message}`,
        500
      )
    }

    if (!members || members.length === 0) {
      return []
    }

    // Collect unique user IDs for batched queries
    const userIds = [...new Set(members.map((m: any) => m.user_id))]

    // Fetch profiles (batch)
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, name, avatar_url')
      .in('id', userIds)

    const profileMap = new Map(
      (profiles ?? []).map((p: any) => [p.id, p])
    )

    // Build online set for O(1) lookup
    const onlineSet = onlineUserIds
      ? new Set(onlineUserIds)
      : null

    // Fetch latest weekly rank snapshots for all members (batch)
    let rankMap = new Map<string, { rank_position: number; composite_score: number }>()
    try {
      const { data: rankSnapshots } = await supabase
        .from('community_rank_snapshots')
        .select('user_id, rank_position, composite_score')
        .eq('community_id', communityId)
        .eq('period', 'weekly')
        .in('user_id', userIds)
        .order('created_at', { ascending: false })

      // Deduplicate: keep only the latest snapshot per user
      for (const snap of rankSnapshots ?? []) {
        if (!rankMap.has(snap.user_id)) {
          rankMap.set(snap.user_id, {
            rank_position: snap.rank_position,
            composite_score: snap.composite_score,
          })
        }
      }
    } catch {
      // Rank snapshots table may not exist yet — degrade gracefully
    }

    return members.map((member: any) => {
      const profile = profileMap.get(member.user_id)
      const rank = rankMap.get(member.user_id)
      return {
        ...member,
        profiles: profile ? {
          ...profile,
          avatar_url: resolveAvatarUrl(profile.avatar_url),
        } : null,
        rank_position: rank?.rank_position,
        composite_score: rank?.composite_score,
        is_online: onlineSet ? onlineSet.has(member.user_id) : undefined,
      }
    })
  }

  /**
   * Leave a community. Owner cannot leave (must delete or transfer).
   */
  static async leaveCommunity(userId: string, communityId: string) {
    const supabase = createAdminClient()

    // Check membership
    const { data: member, error: memberError } = await supabase
      .from('community_members')
      .select('id, role, status')
      .eq('community_id', communityId)
      .eq('user_id', userId)
      .eq('status', 'active')
      .single()

    if (memberError || !member) {
      throw new CommunityServiceError('Not a member of this community', 403)
    }

    if (member.role === 'owner') {
      throw new CommunityServiceError(
        'Owner cannot leave the community. Transfer ownership or delete the community instead.',
        400
      )
    }

    const { error } = await supabase
      .from('community_members')
      .update({ status: 'left' })
      .eq('id', member.id)

    if (error) {
      throw new CommunityServiceError(
        `Failed to leave community: ${error.message}`,
        500
      )
    }

    return { success: true }
  }

  /**
   * Update a member's role. Verifies admin. Cannot demote owner.
   */
  static async updateMemberRole(
    adminUserId: string,
    communityId: string,
    targetUserId: string,
    role: 'admin' | 'member'
  ) {
    const supabase = createAdminClient()

    // Verify admin
    await this.verifyAdmin(adminUserId, communityId)

    // Cannot change owner's role
    const { data: targetMember, error: targetError } = await supabase
      .from('community_members')
      .select('id, role')
      .eq('community_id', communityId)
      .eq('user_id', targetUserId)
      .eq('status', 'active')
      .single()

    if (targetError || !targetMember) {
      throw new CommunityServiceError('Target member not found', 404)
    }

    if (targetMember.role === 'owner') {
      throw new CommunityServiceError('Cannot change the role of the owner', 400)
    }

    const { data, error } = await supabase
      .from('community_members')
      .update({ role })
      .eq('id', targetMember.id)
      .select()
      .single()

    if (error) {
      throw new CommunityServiceError(
        `Failed to update member role: ${error.message}`,
        500
      )
    }

    return data
  }

  /**
   * Kick a member from a community. Verifies admin. Cannot kick owner.
   */
  static async kickMember(
    adminUserId: string,
    communityId: string,
    targetUserId: string
  ) {
    const supabase = createAdminClient()

    // Verify admin
    await this.verifyAdmin(adminUserId, communityId)

    // Find target member
    const { data: targetMember, error: targetError } = await supabase
      .from('community_members')
      .select('id, role')
      .eq('community_id', communityId)
      .eq('user_id', targetUserId)
      .eq('status', 'active')
      .single()

    if (targetError || !targetMember) {
      throw new CommunityServiceError('Target member not found', 404)
    }

    if (targetMember.role === 'owner') {
      throw new CommunityServiceError('Cannot kick the owner', 400)
    }

    const { error } = await supabase
      .from('community_members')
      .update({ status: 'kicked' })
      .eq('id', targetMember.id)

    if (error) {
      throw new CommunityServiceError(
        `Failed to kick member: ${error.message}`,
        500
      )
    }

    return { success: true }
  }

  /**
   * Transfer community ownership to another member.
   * Verifies current user is owner. Target must be an active member.
   * Swaps roles: current owner → member, target → owner.
   * Updates the communities.owner_id column.
   */
  static async transferOwnership(currentUserId: string, communityId: string, targetUserId: string) {
    const supabase = createAdminClient()

    // Verify current user is owner
    await this.verifyOwnership(currentUserId, communityId)

    // Verify target is an active member (not the owner themselves)
    const { data: targetMember, error: targetError } = await supabase
      .from('community_members')
      .select('id, role')
      .eq('community_id', communityId)
      .eq('user_id', targetUserId)
      .eq('status', 'active')
      .single()

    if (targetError || !targetMember) {
      throw new CommunityServiceError('Target user is not a member of this community', 404)
    }

    if (targetUserId === currentUserId) {
      throw new CommunityServiceError('Cannot transfer ownership to yourself', 400)
    }

    // Swap roles: current owner → member, target → owner
    const { error: demoteError } = await supabase
      .from('community_members')
      .update({ role: 'member' })
      .eq('community_id', communityId)
      .eq('user_id', currentUserId)
      .eq('role', 'owner')

    if (demoteError) {
      throw new CommunityServiceError(`Failed to transfer ownership: ${demoteError.message}`, 500)
    }

    const { error: promoteError } = await supabase
      .from('community_members')
      .update({ role: 'owner' })
      .eq('community_id', communityId)
      .eq('user_id', targetUserId)

    if (promoteError) {
      // Attempt rollback
      await supabase
        .from('community_members')
        .update({ role: 'owner' })
        .eq('community_id', communityId)
        .eq('user_id', currentUserId)
      throw new CommunityServiceError(`Failed to transfer ownership: ${promoteError.message}`, 500)
    }

    // Update communities.owner_id
    const { error: updateOwnerError } = await supabase
      .from('communities')
      .update({ owner_id: targetUserId })
      .eq('id', communityId)

    if (updateOwnerError) {
      throw new CommunityServiceError(`Failed to update community owner: ${updateOwnerError.message}`, 500)
    }

    return { success: true, newOwnerId: targetUserId }
  }

  // ═══════════════════════════════════════════════════════════════
  // INVITE CODES
  // ═══════════════════════════════════════════════════════════════

  /**
   * Create an invite code. Verifies admin role.
   */
  static async createInviteCode(
    userId: string,
    communityId: string,
    options?: { maxUses?: number; expiresAt?: string }
  ) {
    const supabase = createAdminClient()

    // Verify admin
    await this.verifyAdmin(userId, communityId)

    // Step 1: Generate a random code string using the SQL function (takes no params)
    const { data: generatedCode, error: genError } = await supabase.rpc('generate_invite_code')

    if (genError || !generatedCode) {
      throw new CommunityServiceError(
        `Failed to generate invite code: ${genError?.message ?? 'No code returned'}`,
        500
      )
    }

    // Step 2: Insert the invite code record with metadata
    const { data: codeRecord, error: insertError } = await supabase
      .from('community_invite_codes')
      .insert({
        community_id: communityId,
        code: generatedCode,
        created_by: userId,
        max_uses: options?.maxUses ?? null,
        expires_at: options?.expiresAt ?? null,
      })
      .select()
      .single()

    if (insertError) {
      throw new CommunityServiceError(
        `Failed to create invite code: ${insertError.message}`,
        500
      )
    }

    return codeRecord
  }

  /**
   * Get all invite codes for a community. Verifies admin.
   */
  static async getInviteCodes(userId: string, communityId: string) {
    const supabase = createAdminClient()

    // Verify admin
    await this.verifyAdmin(userId, communityId)

    const { data, error } = await supabase
      .from('community_invite_codes')
      .select('*')
      .eq('community_id', communityId)
      .order('created_at', { ascending: false })

    if (error) {
      throw new CommunityServiceError(
        `Failed to fetch invite codes: ${error.message}`,
        500
      )
    }

    return data ?? []
  }

  /**
   * Join a community using an invite code.
   * Validates code, checks limits, and adds member.
   */
  static async joinByCode(userId: string, code: string) {
    const supabase = createAdminClient()

    // Look up active code
    const { data: inviteCode, error: codeError } = await supabase
      .from('community_invite_codes')
      .select('*')
      .eq('code', code)
      .eq('status', 'active')
      .single()

    if (codeError || !inviteCode) {
      throw new CommunityServiceError(
        'Invalid or expired invite code',
        404
      )
    }

    // Check expiration
    if (inviteCode.expires_at && new Date(inviteCode.expires_at) < new Date()) {
      throw new CommunityServiceError('Invite code has expired', 400)
    }

    // Check max uses
    if (
      inviteCode.max_uses !== null &&
      inviteCode.current_uses >= inviteCode.max_uses
    ) {
      throw new CommunityServiceError(
        'Invite code has reached its maximum uses',
        400
      )
    }

    const communityId = inviteCode.community_id

    // Check if community is full
    const { data: community } = await supabase
      .from('communities')
      .select('id, name, description, is_private, max_members, owner_id, created_at, updated_at')
      .eq('id', communityId)
      .single()

    if (!community) {
      throw new CommunityServiceError('Community not found', 404)
    }

    const { count: activeCount } = await supabase
      .from('community_members')
      .select('*', { count: 'exact', head: true })
      .eq('community_id', communityId)
      .eq('status', 'active')

    if (
      community.max_members &&
      (activeCount ?? 0) >= community.max_members
    ) {
      throw new CommunityServiceError('Community is full', 400)
    }

    // Check if already a member
    const { data: existingMember } = await supabase
      .from('community_members')
      .select('id, status')
      .eq('community_id', communityId)
      .eq('user_id', userId)
      .single()

    if (existingMember) {
      if (existingMember.status === 'active') {
        throw new CommunityServiceError(
          'You are already a member of this community',
          409
        )
      }
      // Re-activate previously left/kicked member
      const { error: reactivateError } = await supabase
        .from('community_members')
        .update({ status: 'active', role: 'member' })
        .eq('id', existingMember.id)

      if (reactivateError) {
        throw new CommunityServiceError(
          `Failed to rejoin community: ${reactivateError.message}`,
          500
        )
      }
    } else {
      // Insert new member
      const { error: insertError } = await supabase
        .from('community_members')
        .insert({
          community_id: communityId,
          user_id: userId,
          role: 'member',
          status: 'active',
        })

      if (insertError) {
        throw new CommunityServiceError(
          `Failed to join community: ${insertError.message}`,
          500
        )
      }
    }

    // Atomic increment via RPC to prevent race conditions
    const { error: incrementError } = await supabase.rpc('increment_invite_code_uses', {
      p_code_id: inviteCode.id,
    })

    if (incrementError?.message?.includes('function') || incrementError?.message?.includes('does not exist')) {
      // Fallback: non-atomic increment (acceptable for low-traffic communities)
      const { error: fallbackError } = await supabase
        .from('community_invite_codes')
        .update({ current_uses: inviteCode.current_uses + 1 })
        .eq('id', inviteCode.id)
    } else if (incrementError) {
    }

    // If max uses reached, update status
    if (
      inviteCode.max_uses !== null &&
      inviteCode.current_uses + 1 >= inviteCode.max_uses
    ) {
      await supabase
        .from('community_invite_codes')
        .update({ status: 'exhausted' })
        .eq('id', inviteCode.id)
    }

    // Get updated member count
    const { count: newCount } = await supabase
      .from('community_members')
      .select('*', { count: 'exact', head: true })
      .eq('community_id', communityId)
      .eq('status', 'active')

    return {
      community: {
        ...community,
        member_count: newCount ?? 0,
      },
      member: {
        user_id: userId,
        role: 'member',
        status: 'active',
      },
    }
  }

  /**
   * Revoke an invite code. Verifies admin.
   */
  static async revokeInviteCode(
    userId: string,
    communityId: string,
    codeId: string
  ) {
    const supabase = createAdminClient()

    // Verify admin
    await this.verifyAdmin(userId, communityId)

    const { error } = await supabase
      .from('community_invite_codes')
      .update({ status: 'revoked' })
      .eq('id', codeId)
      .eq('community_id', communityId)

    if (error) {
      throw new CommunityServiceError(
        `Failed to revoke invite code: ${error.message}`,
        500
      )
    }

    return { success: true }
  }

  // ═══════════════════════════════════════════════════════════════
  // MESSAGES
  // ═══════════════════════════════════════════════════════════════

  /**
   * Get messages for a community. Verifies membership. Paginated by created_at cursor.
   */
  static async getMessages(
    userId: string,
    communityId: string,
    options?: { before?: string; after?: string; limit?: number }
  ) {
    const supabase = createAdminClient()
    const limit = options?.limit ?? 50

    // Verify membership
    await this.verifyMembership(userId, communityId)

    let query = supabase
      .from('community_messages')
      .select('*')
      .eq('community_id', communityId)
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (options?.before) {
      query = query.lt('created_at', options.before)
    }
    if (options?.after) {
      query = query.gt('created_at', options.after)
    }

    const { data: messages, error } = await query

    if (error) {
      throw new CommunityServiceError(
        `Failed to fetch messages: ${error.message}`,
        500
      )
    }

    // Enrich messages with sender profile info
    if (!messages || messages.length === 0) {
      return []
    }

    const senderIds = [...new Set(messages.map((m: any) => m.sender_id))]
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, name, avatar_url')
      .in('id', senderIds)

    const profileMap = new Map(
      (profiles ?? []).map((p: any) => [p.id, p])
    )

    return messages.map((msg: any) => {
      const profile = profileMap.get(msg.sender_id)
      return {
        ...msg,
        sender: profile ? {
          ...profile,
          avatar_url: resolveAvatarUrl(profile.avatar_url),
        } : null,
      }
    })
  }

  /**
   * Send a message to a community. Supports idempotency via client_id.
   */
  static async sendMessage(
    userId: string,
    communityId: string,
    data: {
      content: string
      messageType?: string
      replyToId?: string
      clientId?: string
    }
  ) {
    const supabase = createAdminClient()

    // Verify membership
    await this.verifyMembership(userId, communityId)

    // Idempotency check via client_id
    if (data.clientId) {
      const { data: existing } = await supabase
        .from('community_messages')
        .select('*')
        .eq('community_id', communityId)
        .eq('sender_id', userId)
        .eq('client_id', data.clientId)
        .maybeSingle()

      if (existing) {
        // Return existing message with sender info
        const { data: senderProfile } = await supabase
          .from('profiles')
          .select('id, name, avatar_url')
          .eq('id', userId)
          .single()

        return {
          ...existing,
          sender: senderProfile ? {
            ...senderProfile,
            avatar_url: resolveAvatarUrl(senderProfile.avatar_url),
          } : null,
        }
      }
    }

    const insertPayload: Record<string, unknown> = {
      community_id: communityId,
      sender_id: userId,
      content: CommunityService.sanitizeContent(data.content),
      message_type: data.messageType ?? 'text',
      reply_to_id: data.replyToId ?? null,
      client_id: data.clientId ?? null,
    }

    const { data: message, error } = await supabase
      .from('community_messages')
      .insert(insertPayload)
      .select()
      .single()

    if (error) {
      throw new CommunityServiceError(
        `Failed to send message: ${error.message}`,
        500
      )
    }

    // Fetch sender profile
    const { data: senderProfile } = await supabase
      .from('profiles')
      .select('id, name, avatar_url')
      .eq('id', userId)
      .single()

    // Fire-and-forget: notify other community members about the new message
    // Non-blocking — does not delay the message response
    CommunityService.notifyMembersOnMessage(
      communityId,
      userId,
      senderProfile?.name ?? 'Someone',
      data.content,
      message.message_type
    ).catch(() => {})

    return {
      ...message,
      sender: senderProfile ? {
        ...senderProfile,
        avatar_url: resolveAvatarUrl(senderProfile.avatar_url),
      } : null,
    }
  }

  /**
   * Notify community members about a new message.
   * Rate-limited: max 1 push per community per member per 30 minutes.
   * Fire-and-forget — errors are swallowed to avoid blocking the sender.
   */
  private static async notifyMembersOnMessage(
    communityId: string,
    senderId: string,
    senderName: string,
    messageContent: string,
    messageType: string | undefined
  ): Promise<void> {
    try {
      // Don't notify for system messages
      if (messageType === 'system' || messageType === 'remark_notification') return

      const supabase = createAdminClient()

      // Get all active members except the sender
      const { data: members } = await supabase
        .from('community_members')
        .select('user_id')
        .eq('community_id', communityId)
        .eq('status', 'active')
        .neq('user_id', senderId)

      if (!members || members.length === 0) return

      // Get community name for notification context
      const { data: community } = await supabase
        .from('communities')
        .select('name')
        .eq('id', communityId)
        .single()

      const communityName = community?.name ?? 'Community'
      const truncatedContent = messageContent.length > 80
        ? messageContent.slice(0, 80) + '…'
        : messageContent

      const now = new Date()
      // 30-minute throttle window bucket (e.g., "2024-01-15T14:00" for 14:00-14:30)
      const throttleBucket = new Date(
        Math.floor(now.getTime() / (30 * 60 * 1000)) * (30 * 60 * 1000)
      ).toISOString()

      // Check global notification preferences (skip users who disabled notifications entirely)
      const { data: disabledPrefs } = await supabase
        .from('notification_preferences' as any)
        .select('user_id')
        .eq('notifications_enabled', false)
        .in('user_id', members.map((m: any) => m.user_id))

      const disabledUserIds = new Set(
        (disabledPrefs ?? []).map((p: any) => p.user_id)
      )

      // Create throttled notifications for each eligible member
      const recipients = members
        .filter((m: any) => !disabledUserIds.has(m.user_id))

      if (recipients.length === 0) return

      // Batch insert notifications with throttle_key to prevent duplicates
      const notifications = recipients.map((member: any) => ({
        user_id: member.user_id,
        type: 'community_message',
        title: `${senderName} in ${communityName}`,
        body: truncatedContent,
        scheduled_for: now.toISOString(),
        status: 'pending',
        throttle_key: `community_msg:${communityId}:${member.user_id}:${throttleBucket}`,
        deep_link: '/community',
        action_data: {
          community_id: communityId,
          sender_id: senderId,
          triggered_by: 'community_message',
        },
        generated_by_ai: false,
      }))

      // Insert in batches of 50 to avoid payload size limits
      const BATCH_SIZE = 50
      for (let i = 0; i < notifications.length; i += BATCH_SIZE) {
        const batch = notifications.slice(i, i + BATCH_SIZE)
        await supabase
          .from('notifications')
          .upsert(batch, {
            onConflict: 'throttle_key',
            ignoreDuplicates: true,
          })
      }
    } catch (error) {
      // Swallow errors — notification failure must never block message sending
      logger.error('CommunityService: Failed to notify members', error)
    }
  }

  /**
   * Edit a message. Only the sender can edit.
   */
  static async editMessage(
    userId: string,
    communityId: string,
    messageId: string,
    content: string
  ) {
    const supabase = createAdminClient()

    // Verify membership
    await this.verifyMembership(userId, communityId)

    // Verify sender
    const { data: message, error: fetchError } = await supabase
      .from('community_messages')
      .select('id, sender_id')
      .eq('id', messageId)
      .eq('community_id', communityId)
      .is('deleted_at', null)
      .single()

    if (fetchError || !message) {
      throw new CommunityServiceError('Message not found', 404)
    }

    if (message.sender_id !== userId) {
      throw new CommunityServiceError(
        'You can only edit your own messages',
        403
      )
    }

    const { data: updated, error } = await supabase
      .from('community_messages')
      .update({
        content: CommunityService.sanitizeContent(content),
        edited_at: new Date().toISOString(),
      })
      .eq('id', messageId)
      .select()
      .single()

    if (error) {
      throw new CommunityServiceError(
        `Failed to edit message: ${error.message}`,
        500
      )
    }

    return updated
  }

  /**
   * Soft-delete a message. Only the sender can delete.
   */
  static async deleteMessage(
    userId: string,
    communityId: string,
    messageId: string
  ) {
    const supabase = createAdminClient()

    // Verify membership
    await this.verifyMembership(userId, communityId)

    // Verify sender
    const { data: message, error: fetchError } = await supabase
      .from('community_messages')
      .select('id, sender_id')
      .eq('id', messageId)
      .eq('community_id', communityId)
      .is('deleted_at', null)
      .single()

    if (fetchError || !message) {
      throw new CommunityServiceError('Message not found', 404)
    }

    if (message.sender_id !== userId) {
      // Allow admins to delete any message in their community
      try {
        await this.verifyAdmin(userId, communityId)
      } catch {
        throw new CommunityServiceError(
          'You can only delete your own messages or you need admin privileges',
          403
        )
      }
    }

    const { error } = await supabase
      .from('community_messages')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', messageId)

    if (error) {
      throw new CommunityServiceError(
        `Failed to delete message: ${error.message}`,
        500
      )
    }

    return { success: true }
  }

  // ═══════════════════════════════════════════════════════════════
  // REMARKS
  // ═══════════════════════════════════════════════════════════════

  /**
   * Get remarks for a community. Verifies membership.
   */
  static async getRemarks(
    userId: string,
    communityId: string,
    options?: { targetUserId?: string; type?: string; limit?: number }
  ) {
    const supabase = createAdminClient()
    const limit = options?.limit ?? 50

    // Verify membership
    await this.verifyMembership(userId, communityId)

    let query = supabase
      .from('community_remarks')
      .select('*')
      .eq('community_id', communityId)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (options?.targetUserId) {
      query = query.eq('target_user_id', options.targetUserId)
    }
    if (options?.type) {
      query = query.eq('remark_type', options.type)
    }

    const { data: remarks, error } = await query

    if (error) {
      throw new CommunityServiceError(
        `Failed to fetch remarks: ${error.message}`,
        500
      )
    }

    if (!remarks || remarks.length === 0) {
      return []
    }

    // Enrich with author and target profile info
    const allUserIds = [
      ...new Set([
        ...remarks.map((r: any) => r.author_id),
        ...remarks.map((r: any) => r.target_user_id),
      ]),
    ]

    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, name, avatar_url')
      .in('id', allUserIds)

    const profileMap = new Map(
      (profiles ?? []).map((p: any) => [p.id, p])
    )

    return remarks.map((remark: any) => ({
      ...remark,
      author: profileMap.get(remark.author_id) ?? null,
      target_user: profileMap.get(remark.target_user_id) ?? null,
    }))
  }

  /**
   * Create a remark. Verifies membership of both author and target.
   */
  static async createRemark(
    userId: string,
    communityId: string,
    data: {
      targetUserId: string
      remarkType: string
      content: string
      visibility?: string
      clientId?: string
    }
  ) {
    const supabase = createAdminClient()

    // Verify author's membership
    await this.verifyMembership(userId, communityId)

    // Verify target's membership
    const { data: targetMembership, error: targetError } = await supabase
      .from('community_members')
      .select('id')
      .eq('community_id', communityId)
      .eq('user_id', data.targetUserId)
      .eq('status', 'active')
      .maybeSingle()

    if (targetError || !targetMembership) {
      throw new CommunityServiceError(
        'Target user is not a member of this community',
        400
      )
    }

    // Idempotency check via client_id
    if (data.clientId) {
      const { data: existing } = await supabase
        .from('community_remarks')
        .select('*')
        .eq('community_id', communityId)
        .eq('author_id', userId)
        .eq('client_id', data.clientId)
        .maybeSingle()

      if (existing) {
        return existing
      }
    }

    const insertPayload: Record<string, unknown> = {
      community_id: communityId,
      author_id: userId,
      target_user_id: data.targetUserId,
      remark_type: data.remarkType,
      content: CommunityService.sanitizeContent(data.content),
      visibility: data.visibility ?? 'public',
      client_id: data.clientId ?? null,
    }

    const { data: remark, error } = await supabase
      .from('community_remarks')
      .insert(insertPayload)
      .select()
      .single()

    if (error) {
      throw new CommunityServiceError(
        `Failed to create remark: ${error.message}`,
        500
      )
    }

    return remark
  }

  /**
   * Delete a remark. Author or admin can delete.
   */
  static async deleteRemark(
    userId: string,
    communityId: string,
    remarkId: string
  ) {
    const supabase = createAdminClient()

    // Verify membership
    await this.verifyMembership(userId, communityId)

    // Get the remark
    const { data: remark, error: fetchError } = await supabase
      .from('community_remarks')
      .select('id, author_id')
      .eq('id', remarkId)
      .eq('community_id', communityId)
      .single()

    if (fetchError || !remark) {
      throw new CommunityServiceError('Remark not found', 404)
    }

    // Check if user is author or admin
    const isAuthor = remark.author_id === userId
    let isAdmin = false

    if (!isAuthor) {
      try {
        await this.verifyAdmin(userId, communityId)
        isAdmin = true
      } catch {
        // Not an admin
      }
    }

    if (!isAuthor && !isAdmin) {
      throw new CommunityServiceError(
        'Only the author or an admin can delete this remark',
        403
      )
    }

    const { error } = await supabase
      .from('community_remarks')
      .delete()
      .eq('id', remarkId)

    if (error) {
      throw new CommunityServiceError(
        `Failed to delete remark: ${error.message}`,
        500
      )
    }

    return { success: true }
  }

  // ═══════════════════════════════════════════════════════════════
  // PRIVACY SETTINGS
  // ═══════════════════════════════════════════════════════════════

  /**
   * Get user's own privacy settings for a community.
   * Auto-creates defaults if not exists.
   */
  static async getPrivacySettings(userId: string, communityId: string) {
    const supabase = createAdminClient()

    // Verify membership
    await this.verifyMembership(userId, communityId)

    const { data: settings, error } = await supabase
      .from('community_member_privacy')
      .select('*')
      .eq('community_id', communityId)
      .eq('user_id', userId)
      .maybeSingle()

    if (error) {
      throw new CommunityServiceError(
        `Failed to fetch privacy settings: ${error.message}`,
        500
      )
    }

    // Auto-create defaults if not exists (table has NOT NULL DEFAULT on all share_* columns)
    if (!settings) {
      const { data: newSettings, error: createError } = await supabase
        .from('community_member_privacy')
        .insert({
          community_id: communityId,
          user_id: userId,
        })
        .select()
        .single()

      if (createError) {
        throw new CommunityServiceError(
          `Failed to create default privacy settings: ${createError.message}`,
          500
        )
      }

      return newSettings
    }

    return settings
  }

  /**
   * Upsert privacy settings. Only the user can update their own.
   */
  static async updatePrivacySettings(
    userId: string,
    communityId: string,
    data: Record<string, string>
  ) {
    const supabase = createAdminClient()

    // Verify membership
    await this.verifyMembership(userId, communityId)

    // Map camelCase API keys to snake_case database columns
    const columnMap: Record<string, string> = {
      shareCalories: 'share_calories',
      shareWeight: 'share_weight',
      sharePrs: 'share_prs',
      shareWorkouts: 'share_workouts',
      shareStreak: 'share_streak',
      shareGoals: 'share_goals',
      shareBodyMetrics: 'share_body_metrics',
      shareLevel: 'share_level',
    }

    const updatePayload: Record<string, string> = {
      updated_at: new Date().toISOString(),
    }
    for (const [key, value] of Object.entries(data)) {
      const col = columnMap[key] || key
      updatePayload[col] = value
    }

    const { data: settings, error } = await supabase
      .from('community_member_privacy')
      .upsert(
        {
          community_id: communityId,
          user_id: userId,
          ...updatePayload,
        },
        {
          onConflict: 'community_id,user_id',
        }
      )
      .select()
      .single()

    if (error) {
      // If PostgREST reports "Unrecognized key", the share_* columns may not
      // exist yet (migration not applied). Retry with only the safe columns.
      if (error.message?.includes('Unrecognized key')) {
        const safePayload: Record<string, string> = {
          updated_at: new Date().toISOString(),
        }
        // Only include columns that are known to exist on the base table
        for (const [key, value] of Object.entries(data)) {
          const col = columnMap[key]
          if (col) {
            // Skip share_* columns — they may be missing
            continue
          }
          safePayload[key] = value
        }

        const { data: retrySettings, error: retryError } = await supabase
          .from('community_member_privacy')
          .upsert(
            {
              community_id: communityId,
              user_id: userId,
              ...safePayload,
            },
            {
              onConflict: 'community_id,user_id',
            }
          )
          .select()
          .single()

        if (retryError) {
          throw new CommunityServiceError(
            `Failed to update privacy settings: ${retryError.message}`,
            500
          )
        }

        return retrySettings
      }

      throw new CommunityServiceError(
        `Failed to update privacy settings: ${error.message}`,
        500
      )
    }

    return settings
  }

  // ═══════════════════════════════════════════════════════════════
  // RANKINGS
  // ═══════════════════════════════════════════════════════════════

  /**
   * Get rankings for a community. Verifies membership.
   */
  static async getRankings(
    userId: string,
    communityId: string,
    options?: { period?: string; limit?: number }
  ) {
    const supabase = createAdminClient()
    const limit = options?.limit ?? 50

    // Verify membership
    await this.verifyMembership(userId, communityId)

    let query = supabase
      .from('community_rank_snapshots')
      .select('*')
      .eq('community_id', communityId)
      .order('rank_position', { ascending: true })
      .limit(limit)

    if (options?.period) {
      query = query.eq('period', options.period)
    }

    const { data: rankings, error } = await query

    if (error) {
      throw new CommunityServiceError(
        `Failed to fetch rankings: ${error.message}`,
        500
      )
    }

    if (!rankings || rankings.length === 0) {
      return []
    }

    // Enrich with user profile info
    const userIds = [...new Set(rankings.map((r: any) => r.user_id))]
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, name, avatar_url')
      .in('id', userIds)

    const profileMap = new Map(
      (profiles ?? []).map((p: any) => [p.id, p])
    )

    return rankings.map((rank: any) => ({
      ...rank,
      profile: profileMap.get(rank.user_id) ?? null,
    }))
  }

  // ═══════════════════════════════════════════════════════════════
  // STATS
  // ═══════════════════════════════════════════════════════════════

  /**
   * Get detailed member stats for a target user. Verifies requesting user is a member.
   * Returns privacy-filtered stats from the community_member_stats view,
   * plus additional daily/weekly data computed from raw tables.
   * All new fields respect privacy flags from community_member_privacy.
   */
  static async getMemberStats(
    requestingUserId: string,
    communityId: string,
    targetUserId: string
  ) {
    const supabase = createAdminClient()

    // Verify requesting user's membership
    await this.verifyMembership(requestingUserId, communityId)

    // ── Step 1: Fetch base stats from the view (optional — gracefully degrades) ──
    let baseStats: Record<string, unknown> | null = null
    try {
      const { data: stats } = await supabase
        .from('community_member_stats')
        .select('*')
        .eq('community_id', communityId)
        .eq('user_id', targetUserId)
        .maybeSingle()
      baseStats = stats as Record<string, unknown> | null
    } catch {
      // View doesn't exist — continue without base stats
    }

    // ── Step 2: Fetch privacy settings for the target user ──
    let privacySettings: Record<string, string> | null = null
    if (requestingUserId !== targetUserId) {
      try {
        const { data: pData } = await supabase
          .from('community_member_privacy')
          .select('*')
          .eq('community_id', communityId)
          .eq('user_id', targetUserId)
          .maybeSingle()
        privacySettings = pData as Record<string, string> | null
      } catch {
        // Privacy columns may not exist yet; treat as default (visible)
      }

      // If all sensitive stats are set to 'nobody', return a privacy message
      if (privacySettings) {
        const allPrivate = (
          privacySettings.share_calories === 'nobody' &&
          privacySettings.share_weight === 'nobody' &&
          privacySettings.share_workouts === 'nobody' &&
          privacySettings.share_body_metrics === 'nobody'
        )
        if (allPrivate) {
          return {
            user_id: targetUserId,
            community_id: communityId,
            message: 'This user has set their stats to private.',
          }
        }
      }
    }

    // Privacy helper: returns true if the field is allowed to be shown
    const isFieldVisible = (fieldName: string): boolean => {
      if (requestingUserId === targetUserId) return true
      if (!privacySettings) return true // default: visible
      const value = privacySettings[fieldName]
      if (value === 'nobody') return false
      if (value === 'everyone') return true
      if (value === 'members') return true // requesting user is verified member
      return true
    }

    // ── Step 3: Fetch additional detailed data (batched, all in parallel) ──
    const today = new Date()
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate()).toISOString()
    const sevenDaysAgo = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 7).toISOString()

    const [
      foodLogsResult,
      workoutsTodayResult,
      latestWeightResult,
      activeGoalsResult,
      weeklyActivityResult,
      recentPRsResult,
      recentProgressLogsResult,
      userProfileResult,
    ] = await Promise.all([
      // Calories & full macros today
      supabase
        .from('food_logs')
        .select('calories, protein, carbs, fat, logged_at')
        .eq('user_id', targetUserId)
        .gte('logged_at', todayStart),
      // Workouts completed today (with details)
      supabase
        .from('workouts')
        .select('id, created_at, name, activity_type, workout_type, duration_minutes, calories_burned, total_volume')
        .eq('user_id', targetUserId)
        .gte('created_at', todayStart),
      // Current weight (latest)
      supabase
        .from('body_metrics')
        .select('value, captured_at')
        .eq('user_id', targetUserId)
        .eq('metric_type', 'weight')
        .order('captured_at', { ascending: false })
        .limit(1),
      // Active goals (for progress % + detail list)
      supabase
        .from('goals')
        .select('id, goal_type, current_value, target_value, unit, status, deadline')
        .eq('user_id', targetUserId)
        .in('status', ['active', 'in_progress']),
      // Weekly consistency: days with at least 1 workout in last 7 days
      supabase
        .from('workouts')
        .select('created_at')
        .eq('user_id', targetUserId)
        .gte('created_at', sevenDaysAgo),
      // Recent PRs (last 10)
      supabase
        .from('weight_progress_logs')
        .select('exercise_name, weight_kg, reps, sets, estimated_1rm, muscle_group, pr_type, logged_at')
        .eq('user_id', targetUserId)
        .eq('is_pr', true)
        .order('logged_at', { ascending: false })
        .limit(10),
      // Recent exercise logs (last 30 days, for strength progress)
      supabase
        .from('weight_progress_logs')
        .select('exercise_name, weight_kg, reps, sets, estimated_1rm, muscle_group, is_pr, pr_type, logged_at')
        .eq('user_id', targetUserId)
        .gte('logged_at', sevenDaysAgo)
        .order('logged_at', { ascending: false }),
      // User profile (fitness goal, height, etc.)
      supabase
        .from('user_profiles')
        .select('primary_goal, height_cm, target_weight_kg, activity_level, fitness_level')
        .eq('user_id', targetUserId)
        .maybeSingle(),
    ])

    // ── Step 4: Compute derived fields ──

    // calories_today, protein_today, carbs_today, fat_today (privacy: share_calories)
    let caloriesToday: number | null = null
    let proteinToday: number | null = null
    let carbsToday: number | null = null
    let fatToday: number | null = null
    if (isFieldVisible('share_calories')) {
      const foodLogs = foodLogsResult.data ?? []
      caloriesToday = foodLogs.reduce((sum: number, log: any) => sum + (log.calories ?? 0), 0) || null
      proteinToday = foodLogs.reduce((sum: number, log: any) => sum + (log.protein ?? 0), 0) || null
      carbsToday = foodLogs.reduce((sum: number, log: any) => sum + (log.carbs ?? 0), 0) || null
      fatToday = foodLogs.reduce((sum: number, log: any) => sum + (log.fat ?? 0), 0) || null
    }

    // workouts_completed_today + today's workout details (privacy: share_workouts)
    let workoutsToday: number | null = null
    let todayWorkouts: any[] | null = null
    if (isFieldVisible('share_workouts')) {
      const wData = workoutsTodayResult.data ?? []
      workoutsToday = wData.length || null
      if (wData.length > 0) {
        todayWorkouts = wData.map((w: any) => ({
          name: w.name ?? w.activity_type ?? 'Workout',
          activity_type: w.activity_type ?? null,
          workout_type: w.workout_type ?? null,
          duration_minutes: w.duration_minutes ?? null,
          calories_burned: w.calories_burned ?? null,
          total_volume: w.total_volume ?? null,
        }))
      }
    }

    // current_weight (privacy: share_weight — this is a weight-specific field)
    let currentWeight: number | null = null
    if (isFieldVisible('share_weight')) {
      const weightRows = latestWeightResult.data ?? []
      if (weightRows.length > 0) {
        currentWeight = weightRows[0].value ?? null
      }
    }

    // goal_progress_percent + active goals list (privacy: share_goals)
    let goalProgressPercent: number | null = null
    let activeGoalsList: any[] | null = null
    if (isFieldVisible('share_goals')) {
      const activeGoals = activeGoalsResult.data ?? []
      if (activeGoals.length > 0) {
        activeGoalsList = activeGoals.map((g: any) => ({
          id: g.id,
          goal_type: g.goal_type,
          current_value: g.current_value ?? 0,
          target_value: g.target_value ?? 1,
          unit: g.unit ?? '',
          deadline: g.deadline ?? null,
        }))
        const totalProgress = activeGoals.reduce((sum: number, g: any) => {
          const target = g.target_value && g.target_value > 0 ? g.target_value : 1
          const current = g.current_value ?? 0
          return sum + Math.min((current / target) * 100, 100)
        }, 0)
        goalProgressPercent = Math.round(totalProgress / activeGoals.length)
      }
    }

    // weekly_consistency_score
    // Days with at least 1 workout or food log in last 7 days / 7 * 100
    let weeklyConsistency: number | null = null

    const activeDays = new Set<string>()
    for (const w of (workoutsTodayResult.data ?? [])) {
      const day = w.created_at?.substring(0, 10)
      if (day) activeDays.add(day)
    }
    // Also use the weekly workouts for the full 7-day range
    for (const w of (weeklyActivityResult.data ?? [])) {
      const day = w.created_at?.substring(0, 10)
      if (day) activeDays.add(day)
    }
    for (const f of (foodLogsResult.data ?? [])) {
      const day = f.logged_at?.substring(0, 10)
      if (day) activeDays.add(day)
    }
    weeklyConsistency = Math.round((activeDays.size / 7) * 100)

    // Recent PRs list (privacy: share_prs)
    let recentPRs: any[] | null = null
    let prCount: number | null = null
    if (isFieldVisible('share_prs')) {
      const prRows = recentPRsResult.data ?? []
      if (prRows.length > 0) {
        recentPRs = prRows.map((pr: any) => ({
          exercise_name: pr.exercise_name ?? '',
          weight_kg: pr.weight_kg ?? 0,
          reps: pr.reps ?? 0,
          sets: pr.sets ?? 0,
          estimated_1rm: pr.estimated_1rm ?? null,
          muscle_group: pr.muscle_group ?? null,
          pr_type: pr.pr_type ?? null,
          logged_at: pr.logged_at ?? '',
        }))
        prCount = prRows.length
      }
    }

    // Recent exercise logs (privacy: share_workouts)
    let recentProgressLogs: any[] | null = null
    let strengthStats: { total_volume: number | null; total_sets: number | null; unique_exercises: number | null } | null = null
    if (isFieldVisible('share_workouts')) {
      const logs = recentProgressLogsResult.data ?? []
      if (logs.length > 0) {
        recentProgressLogs = logs.slice(0, 30).map((l: any) => ({
          exercise_name: l.exercise_name ?? '',
          weight_kg: l.weight_kg ?? 0,
          reps: l.reps ?? 0,
          sets: l.sets ?? 0,
          estimated_1rm: l.estimated_1rm ?? null,
          muscle_group: l.muscle_group ?? null,
          is_pr: l.is_pr ?? false,
          pr_type: l.pr_type ?? null,
          logged_at: l.logged_at ?? '',
        }))
        const totalVolume = logs.reduce((sum: number, l: any) => sum + ((l.weight_kg ?? 0) * (l.reps ?? 0) * (l.sets ?? 0)), 0)
        const totalSets = logs.reduce((sum: number, l: any) => sum + (l.sets ?? 0), 0)
        const uniqueExercises = new Set(logs.map((l: any) => l.exercise_name)).size
        strengthStats = { total_volume: totalVolume || null, total_sets: totalSets || null, unique_exercises: uniqueExercises || null }
      }
    }

    // User profile info (privacy: share_body_metrics)
    let userProfile: any = null
    if (isFieldVisible('share_body_metrics')) {
      const p = userProfileResult.data
      if (p) {
        userProfile = {
          primary_goal: p.primary_goal ?? null,
          height_cm: p.height_cm ?? null,
          target_weight_kg: p.target_weight_kg ?? null,
          activity_level: p.activity_level ?? null,
          fitness_level: p.fitness_level ?? null,
        }
      }
    }

    // Community member photos (always visible — no privacy gate, user chose to upload them)
    let communityPhotos: any[] = []
    const { data: communityPhotosData } = await supabase
      .from('user_files')
      .select('id, path, created_at')
      .eq('user_id', targetUserId)
      .eq('entity_type', 'community_member')
      .eq('entity_id', communityId)
      .eq('category', 'community_photo')
      .order('created_at', { ascending: false })
      .limit(2)

    if (communityPhotosData && communityPhotosData.length > 0) {
      const bucketInfo = await supabase.storage.getBucket('progress-photos').then(r => r.data).catch(() => null)
      const isPublicBucket = bucketInfo?.public === true
      communityPhotos = await Promise.all(communityPhotosData.map(async (p: any) => {
        let imageUrl: string | null = null
        if (p.path) {
          if (p.path.startsWith('data:') || p.path.startsWith('http')) {
            imageUrl = p.path
          } else if (isPublicBucket) {
            const { data } = supabase.storage.from('progress-photos').getPublicUrl(p.path)
            imageUrl = data?.publicUrl ?? null
          } else {
            const { data: signedData } = await supabase.storage
              .from('progress-photos')
              .createSignedUrl(p.path, 3600)
            imageUrl = signedData?.signedUrl ?? null
          }
        }
        return {
          id: p.id,
          imageUrl,
          createdAt: p.created_at,
        }
      }))
    }

    // ── Step 5: Return combined result ──
    return {
      community_id: communityId,
      user_id: targetUserId,
      user_name: (baseStats as any)?.user_name ?? null,
      user_avatar: (baseStats as any)?.user_avatar ?? null,
      avg_daily_calories: (baseStats as any)?.avg_daily_calories ?? null,
      weight_change_kg: (baseStats as any)?.weight_change_kg ?? null,
      pr_count: prCount ?? (baseStats as any)?.pr_count ?? null,
      workout_count: (baseStats as any)?.workout_count ?? null,
      current_streak: (baseStats as any)?.current_streak ?? null,
      level: (baseStats as any)?.level ?? null,
      active_goals_count: (baseStats as any)?.active_goals_count ?? null,
      calories_today: caloriesToday,
      protein_today: proteinToday,
      carbs_today: carbsToday,
      fat_today: fatToday,
      workouts_completed_today: workoutsToday,
      today_workouts: todayWorkouts,
      current_weight: currentWeight,
      goal_progress_percent: goalProgressPercent,
      active_goals: activeGoalsList,
      weekly_consistency_score: weeklyConsistency,
      top_pr_highlight: recentPRs?.[0] ?? null,
      recent_prs: recentPRs,
      recent_progress_logs: recentProgressLogs,
      strength_stats: strengthStats,
      user_profile: userProfile,
      progress_photos: communityPhotos,
    }
  }

  // ═══════════════════════════════════════════════════════════════
  // HELPERS
  // ═══════════════════════════════════════════════════════════════

  /**
   * Verify that a user is an active member of a community.
   * Returns the member record or throws 403.
   */
  private static async verifyMembership(userId: string, communityId: string) {
    const supabase = createAdminClient()

    const { data: member, error } = await supabase
      .from('community_members')
      .select('*')
      .eq('community_id', communityId)
      .eq('user_id', userId)
      .eq('status', 'active')
      .maybeSingle()

    if (error) {
      // If community tables don't exist yet (migration not applied), return 404
      if (error.message?.includes('does not exist') || error.message?.includes('relation')) {
        throw new CommunityServiceError(
          'Community system is not yet available',
          404
        )
      }
      throw new CommunityServiceError(
        `Membership verification failed: ${error.message}`,
        500
      )
    }

    if (!member) {
      throw new CommunityServiceError(
        'You are not a member of this community',
        403
      )
    }

    return member
  }

  /**
   * Verify that a user has admin or owner role in a community.
   * Returns the member record or throws 403.
   */
  private static async verifyAdmin(userId: string, communityId: string) {
    const supabase = createAdminClient()

    const { data: member, error } = await supabase
      .from('community_members')
      .select('*')
      .eq('community_id', communityId)
      .eq('user_id', userId)
      .eq('status', 'active')
      .in('role', ['admin', 'owner'])
      .maybeSingle()

    if (error) {
      // If community tables don't exist yet (migration not applied), return 404
      if (error.message?.includes('does not exist') || error.message?.includes('relation')) {
        throw new CommunityServiceError(
          'Community system is not yet available',
          404
        )
      }
      throw new CommunityServiceError(
        `Admin verification failed: ${error.message}`,
        500
      )
    }

    if (!member) {
      throw new CommunityServiceError(
        'You do not have admin privileges in this community',
        403
      )
    }

    return member
  }

  /**
   * Verify that a user is the owner of a community.
   * Returns the community record or throws 403.
   */
  private static async verifyOwnership(userId: string, communityId: string) {
    const supabase = createAdminClient()

    const { data: community, error } = await supabase
      .from('communities')
      .select('*')
      .eq('id', communityId)
      .eq('owner_id', userId)
      .single()

    if (error) {
      // If community tables don't exist yet (migration not applied), return 404
      if (error.message?.includes('does not exist') || error.message?.includes('relation')) {
        throw new CommunityServiceError(
          'Community system is not yet available',
          404
        )
      }
      // PGRST116 = no rows returned (community not found)
      if (error.code === 'PGRST116') {
        throw new CommunityServiceError(
          'You are not the owner of this community',
          403
        )
      }
      throw new CommunityServiceError(
        `Ownership verification failed: ${error.message}`,
        500
      )
    }

    if (!community) {
      throw new CommunityServiceError(
        'You are not the owner of this community',
        403
      )
    }

    return community
  }

  // ═══════════════════════════════════════════════════════════════
  // BOARD — Performance Dashboard
  // ═══════════════════════════════════════════════════════════════

  /**
   * Get comprehensive board data: community stats, rankings, and activity signals.
   * All queries are optimized for <200ms response.
   */
  static async getBoardData(
    userId: string,
    communityId: string,
    period: 'weekly' | 'monthly' = 'weekly'
  ) {
    const supabase = createAdminClient()

    // Verify membership
    await this.verifyMembership(userId, communityId)

    // ── Step 1: Fetch member IDs (needed for cross-table queries) ──
    const { data: activeMembers } = await supabase
      .from('community_members')
      .select('user_id')
      .eq('community_id', communityId)
      .eq('status', 'active')

    const memberUserIds = (activeMembers ?? []).map((m: any) => m.user_id)
    const hasMembers = memberUserIds.length > 0

    // ── Step 2: Parallel data fetch ──
    const now = Date.now()
    const weekAgo = new Date(now - 7 * 86400000).toISOString()
    const todayStart = new Date(new Date().setHours(0, 0, 0, 0)).toISOString()

    const [communityRes, membersRes, rankingsRes, activeWorkoutsRes, foodTrackingRes, recentPRsRes] = await Promise.all([
      // 1. Community info
      supabase
        .from('communities')
        .select('id, name, description, avatar_url, created_at')
        .eq('id', communityId)
        .single(),

      // 2. Active member count
      supabase
        .from('community_members')
        .select('user_id', { count: 'exact', head: true })
        .eq('community_id', communityId)
        .eq('status', 'active'),

      // 3. Current period rankings (ordered newest first for delta calc)
      supabase
        .from('community_rank_snapshots')
        .select('*')
        .eq('community_id', communityId)
        .eq('period', period)
        .order('created_at', { ascending: false })
        .limit(500),

      // 4. Members who worked out in last 7 days
      hasMembers
        ? supabase
            .from('workouts')
            .select('user_id')
            .in('user_id', memberUserIds)
            .gte('started_at', weekAgo)
        : Promise.resolve({ data: [], error: null }),

      // 5. Members tracking food today
      hasMembers
        ? supabase
            .from('food_logs')
            .select('user_id')
            .in('user_id', memberUserIds)
            .gte('logged_at', todayStart)
        : Promise.resolve({ data: [], error: null }),

      // 6. Recent PRs (last 7 days)
      hasMembers
        ? supabase
            .from('weight_progress_logs')
            .select('user_id, exercise_name, weight_kg, reps')
            .in('user_id', memberUserIds)
            .eq('is_pr', true)
            .gte('logged_at', weekAgo)
            .order('logged_at', { ascending: false })
            .limit(20)
        : Promise.resolve({ data: [], error: null }),
    ])

    const community = communityRes.data
    const memberCount = membersRes.count ?? 0
    let allRankings = rankingsRes.data ?? []

    // ── Compute snapshots for current period ──
    // Always recompute to ensure join-date-aware scoring is applied.
    // Internal caching inside computeAndSaveSnapshots prevents redundant work.
    if (hasMembers) {
      try {
        const computedSnapshots = await this.computeAndSaveSnapshots(
          communityId,
          memberUserIds,
          period,
        )

        if (computedSnapshots.length > 0) {
          // Re-fetch all rankings to include newly computed ones
          const { data: refreshedRankings } = await supabase
            .from('community_rank_snapshots')
            .select('*')
            .eq('community_id', communityId)
            .eq('period', period)
            .order('created_at', { ascending: false })
            .limit(500)
          allRankings = refreshedRankings ?? allRankings
        }
      } catch (computeErr) {
      }
    }

    // ── Split rankings into current (latest set) and previous set ──
    // Rankings are ordered by created_at DESC, so first N entries with unique user_ids = current period
    const seenUserIds = new Set<string>()
    const currentRankings: any[] = []
    const previousRankings: any[] = []

    for (const r of allRankings) {
      if (!seenUserIds.has(r.user_id)) {
        seenUserIds.add(r.user_id)
        currentRankings.push(r)
      } else {
        previousRankings.push(r)
      }
    }

    // Sort current rankings by rank_position
    currentRankings.sort((a: any, b: any) => (a.rank_position ?? 999) - (b.rank_position ?? 999))

    // ── Enrich current rankings with user profiles ──
    const rankUserIds = [...new Set(currentRankings.map((r: any) => r.user_id))]
    let profileMap = new Map<string, any>()
    if (rankUserIds.length > 0) {
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, name, avatar_url')
        .in('id', rankUserIds)
      if (profiles) {
        profileMap = new Map(profiles.map((p: any) => [p.id, p]))
      }
    }

    const enrichedRankings = currentRankings.map((r: any) => ({
      ...r,
      user_name: profileMap.get(r.user_id)?.name ?? null,
      user_avatar: profileMap.get(r.user_id)?.avatar_url ?? null,
    }))

    // ── Compute community stats ──
    const scoredMembers = currentRankings.filter((r: any) => r.composite_score > 0)

    const avgWorkout = scoredMembers.length > 0
      ? Math.round(scoredMembers.reduce((s: number, r: any) => s + r.workout_score, 0) / scoredMembers.length)
      : 0
    const avgNutrition = scoredMembers.length > 0
      ? Math.round(scoredMembers.reduce((s: number, r: any) => s + r.nutrition_score, 0) / scoredMembers.length)
      : 0
    const avgProgress = scoredMembers.length > 0
      ? Math.round(scoredMembers.reduce((s: number, r: any) => s + r.progress_score, 0) / scoredMembers.length)
      : 0
    const avgEngagement = scoredMembers.length > 0
      ? Math.round(scoredMembers.reduce((s: number, r: any) => s + r.engagement_score, 0) / scoredMembers.length)
      : 0

    // Community score = average of four sub-scores, penalized by participation ratio
    // A 500-member community with 1 active person should not score the same as a 1-member
    // community where that person is active. Participation ratio scales the score.
    const participationRatio = memberCount > 0 ? scoredMembers.length / memberCount : 0
    const rawCommunityScore = scoredMembers.length > 0
      ? Math.round((avgWorkout + avgNutrition + avgProgress + avgEngagement) / 4)
      : 0
    // Participation scaling: full score only if >= 50% of members are active.
    // At 1/500 (0.2%), score is multiplied by ~0.27 (cube root dampening).
    // This prevents 1 super-active person from inflating a dead community's score.
    const participationFactor = Math.min(1, Math.pow(participationRatio, 1 / 3))
    const communityScore = Math.round(rawCommunityScore * participationFactor)

    // ── Rank tier ──
    const rankTier = this.computeRankTier(communityScore)

    // ── Score delta (current vs previous period) ──
    let scoreDelta: number | null = null
    if (communityScore > 0 && previousRankings.length > 0) {
      const prevScored = previousRankings.filter((r: any) => r.composite_score > 0)
      if (prevScored.length > 0) {
        const prevAvgW = Math.round(prevScored.reduce((s: number, r: any) => s + r.workout_score, 0) / prevScored.length)
        const prevAvgN = Math.round(prevScored.reduce((s: number, r: any) => s + r.nutrition_score, 0) / prevScored.length)
        const prevAvgP = Math.round(prevScored.reduce((s: number, r: any) => s + r.progress_score, 0) / prevScored.length)
        const prevAvgE = Math.round(prevScored.reduce((s: number, r: any) => s + r.engagement_score, 0) / prevScored.length)
        const prevCommunityScore = Math.round((prevAvgW + prevAvgN + prevAvgP + prevAvgE) / 4)
        scoreDelta = communityScore - prevCommunityScore
      }
    }

    // ── Activity signals (intelligent daily completion data) ──
    const signals: Array<{ type: 'positive' | 'warning' | 'neutral'; icon: string; message: string }> = []

    // Fetch intelligent daily data for signals (only if members exist)
    let dailyFoodAgg: Map<string, { calories: number; protein: number; carbs: number; fat: number }> = new Map()
    let dailyWaterAgg: Map<string, number> = new Map()
    let todayWorkoutUserIds: string[] = []
    let memberGoals: Map<string, { calories_target?: number; protein_target_g?: number; carbs_target_g?: number; fat_target_g?: number; water_target_ml?: number }> = new Map()

    if (hasMembers && memberCount > 0) {
      try {
        // Fetch goals for members
        const { data: goalsData } = await supabase
          .from('goals')
          .select('user_id, calories_target, protein_target_g, carbs_target_g, fat_target_g, water_target_ml')
          .in('user_id', memberUserIds)
          .eq('status', 'active')

        for (const g of goalsData ?? []) {
          // Merge goals per user (take latest non-null values)
          const existing = memberGoals.get(g.user_id) ?? {}
          if (g.calories_target) existing.calories_target = g.calories_target
          if (g.protein_target_g) existing.protein_target_g = g.protein_target_g
          if (g.carbs_target_g) existing.carbs_target_g = g.carbs_target_g
          if (g.fat_target_g) existing.fat_target_g = g.fat_target_g
          if (g.water_target_ml) existing.water_target_ml = g.water_target_ml
          memberGoals.set(g.user_id, existing)
        }

        // Aggregate food logs per user for today (calories + macros)
        const { data: todayFoodData } = await supabase
          .from('food_logs')
          .select('user_id, calories, protein, carbs, fat')
          .in('user_id', memberUserIds)
          .gte('logged_at', todayStart)

        for (const f of todayFoodData ?? []) {
          const uid = f.user_id
          const existing = dailyFoodAgg.get(uid) ?? { calories: 0, protein: 0, carbs: 0, fat: 0 }
          existing.calories += Number(f.calories) || 0
          existing.protein += Number(f.protein) || 0
          existing.carbs += Number(f.carbs) || 0
          existing.fat += Number(f.fat) || 0
          dailyFoodAgg.set(uid, existing)
        }

        // Aggregate water intake per user for today (from body_metrics where metric_type='water')
        const { data: todayWaterData } = await supabase
          .from('body_metrics')
          .select('user_id, value')
          .in('user_id', memberUserIds)
          .eq('metric_type', 'water')
          .gte('captured_at', todayStart)

        for (const w of todayWaterData ?? []) {
          const uid = w.user_id
          dailyWaterAgg.set(uid, (dailyWaterAgg.get(uid) ?? 0) + Number(w.value))
        }

        // Get today's workout users
        const { data: todayWorkouts } = await supabase
          .from('workouts')
          .select('user_id')
          .in('user_id', memberUserIds)
          .gte('started_at', todayStart)
        todayWorkoutUserIds = [...new Set((todayWorkouts ?? []).map((w: any) => w.user_id))]
      } catch {
        // Signals are non-critical; don't block board data on fetch errors
      }
    }

    const pct = (n: number) => memberCount > 0 ? Math.round((n / memberCount) * 100) : 0

    // 1. Today's workout completion
    if (todayWorkoutUserIds.length > 0) {
      const p = pct(todayWorkoutUserIds.length)
      signals.push({
        type: p >= 50 ? 'positive' : 'neutral',
        icon: 'workout',
        message: `${todayWorkoutUserIds.length}/${memberCount} members completed a workout today (${p}%)`,
      })
    } else if (memberCount > 0) {
      signals.push({ type: 'neutral', icon: 'workout', message: 'No workouts logged today yet' })
    }

    // 2. Calorie target completion today
    let calorieHitCount = 0
    let calorieTrackingCount = 0
    for (const [uid, food] of dailyFoodAgg) {
      calorieTrackingCount++
      const target = memberGoals.get(uid)?.calories_target
      if (target && food.calories >= target * 0.9) calorieHitCount++ // within 90% = hit
    }
    if (calorieTrackingCount > 0) {
      const p = pct(calorieHitCount)
      signals.push({
        type: calorieHitCount === calorieTrackingCount && calorieTrackingCount > 1 ? 'positive' : 'neutral',
        icon: 'nutrition',
        message: `${calorieHitCount}/${calorieTrackingCount} tracking members hit their calorie target today`,
      })
    } else if (dailyFoodAgg.size > 0) {
      signals.push({
        type: 'neutral',
        icon: 'nutrition',
        message: `${dailyFoodAgg.size} members are tracking nutrition today`,
      })
    }

    // 3. Protein target completion today
    let proteinHitCount = 0
    let proteinTrackingCount = 0
    for (const [uid, food] of dailyFoodAgg) {
      proteinTrackingCount++
      const target = memberGoals.get(uid)?.protein_target_g
      if (target && food.protein >= target * 0.9) proteinHitCount++
    }
    if (proteinTrackingCount > 0 && proteinHitCount > 0) {
      signals.push({
        type: proteinHitCount === proteinTrackingCount ? 'positive' : 'neutral',
        icon: 'protein',
        message: `${proteinHitCount}/${proteinTrackingCount} members hit their protein goal today`,
      })
    }

    // 4. Hydration / water intake today
    let waterHitCount = 0
    let waterTrackingCount = dailyWaterAgg.size
    for (const [uid, waterMl] of dailyWaterAgg) {
      const target = memberGoals.get(uid)?.water_target_ml || 2000 // default 2L
      if (waterMl >= target * 0.9) waterHitCount++
    }
    if (waterTrackingCount > 0) {
      const p = pct(waterHitCount)
      signals.push({
        type: p >= 50 ? 'positive' : 'neutral',
        icon: 'water',
        message: `${waterHitCount}/${waterTrackingCount} members reached their water goal today (${p}%)`,
      })
    }

    // 5. Weekly workout streak (how many members worked out this week)
    const weeklyWorkoutUserIds = [...new Set((activeWorkoutsRes.data ?? []).map((w: any) => w.user_id))]
    if (weeklyWorkoutUserIds.length > 0) {
      const wp = pct(weeklyWorkoutUserIds.length)
      signals.push({
        type: wp >= 60 ? 'positive' : 'neutral',
        icon: 'consistency',
        message: `${weeklyWorkoutUserIds.length}/${memberCount} members active this week (${wp}%)`,
      })
    }

    // 6. PR signal
    const recentPRs = recentPRsRes.data ?? []
    if (recentPRs.length > 0) {
      signals.push({ type: 'positive', icon: 'pr', message: `${recentPRs.length} new personal record${recentPRs.length > 1 ? 's' : ''} this week` })
    }

    // 7. Score trend signal
    if (scoreDelta !== null && scoreDelta !== 0) {
      signals.push({
        type: scoreDelta > 0 ? 'positive' : 'warning',
        icon: 'trend',
        message: scoreDelta > 0
          ? `Community score improved by +${scoreDelta} points`
          : `Community score dropped by ${scoreDelta} points`,
      })
    }

    // 8. Community tier milestone
    if (communityScore >= 80) {
      signals.push({ type: 'positive', icon: 'milestone', message: `Community performing at ${rankTier} level!` })
    }

    return {
      community: {
        id: community?.id ?? communityId,
        name: community?.name ?? '',
        avatar_url: community?.avatar_url ?? null,
        description: community?.description ?? null,
        member_count: memberCount,
        community_score: communityScore,
        rank_tier: rankTier,
        score_delta: scoreDelta,
        avg_workout_score: avgWorkout,
        avg_nutrition_score: avgNutrition,
        avg_progress_score: avgProgress,
        avg_engagement_score: avgEngagement,
      },
      rankings: enrichedRankings,
      period,
      signals: signals.slice(0, 6),
    }
  }

  /**
   * Compute and persist rank snapshots for all active members of a community.
   * Uses real data from workouts, food_logs, weight_progress_logs, community_messages, body_metrics.
   * Returns the newly created snapshots sorted by rank_position.
   */
  private static async computeAndSaveSnapshots(
    communityId: string,
    memberUserIds: string[],
    period: 'weekly' | 'monthly',
  ): Promise<any[]> {
    const supabase = createAdminClient()

    // ── Period boundaries ──
    const now = new Date()
    const periodDays = period === 'weekly' ? 7 : 30
    const periodEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999)
    const periodStart = new Date(periodEnd.getTime() - (periodDays - 1) * 86400000)
    periodStart.setHours(0, 0, 0, 0)

    const periodStartISO = periodStart.toISOString()
    const periodEndISO = periodEnd.toISOString()

    // ── Fetch each member's join date — only count activity AFTER joining ──
    // This prevents brand-new communities from inheriting the user's global app history.
    const { data: memberRows } = await supabase
      .from('community_members')
      .select('user_id, joined_at')
      .eq('community_id', communityId)
      .eq('status', 'active')
      .in('user_id', memberUserIds)

    const joinDateMap = new Map<string, Date>()
    for (const row of memberRows ?? []) {
      joinDateMap.set(row.user_id, new Date(row.joined_at))
    }
    const periodStartStr = periodStart.toISOString().split('T')[0] // YYYY-MM-DD
    const periodEndStr = periodEnd.toISOString().split('T')[0]

    if (memberUserIds.length === 0) return []

    // ── Parallel fetch of all scoring data for members ──
    const [
      workoutsRes,
      foodLogsRes,
      prLogsRes,
      messagesRes,
      weightLogsRes,
    ] = await Promise.all([
      // Workouts in period
      supabase
        .from('workouts')
        .select('user_id, started_at, duration_minutes, total_volume, total_sets, total_reps, calories_burned, activity_type')
        .in('user_id', memberUserIds)
        .gte('started_at', periodStartISO)
        .lte('started_at', periodEndISO),

      // Food logs in period
      supabase
        .from('food_logs')
        .select('user_id, logged_at, calories, protein, carbs, fat')
        .in('user_id', memberUserIds)
        .gte('logged_at', periodStartISO)
        .lte('logged_at', periodEndISO),

      // PRs in period
      supabase
        .from('weight_progress_logs')
        .select('user_id, logged_at, exercise_name, weight_kg, reps, sets, estimated_1rm, is_pr, pr_type')
        .in('user_id', memberUserIds)
        .eq('is_pr', true)
        .gte('logged_at', periodStartISO)
        .lte('logged_at', periodEndISO),

      // Messages sent in period
      supabase
        .from('community_messages')
        .select('sender_id, created_at')
        .eq('community_id', communityId)
        .in('sender_id', memberUserIds)
        .gte('created_at', periodStartISO)
        .lte('created_at', periodEndISO),

      // Weight logs in period (for progress tracking)
      supabase
        .from('body_metrics')
        .select('user_id, value, metric_type, captured_at')
        .in('user_id', memberUserIds)
        .eq('metric_type', 'weight')
        .gte('captured_at', periodStartISO)
        .lte('captured_at', periodEndISO)
        .order('captured_at', { ascending: true }),
    ])

    const workouts = (workoutsRes.data ?? []) as any[]
    const foodLogs = (foodLogsRes.data ?? []) as any[]
    const prLogs = (prLogsRes.data ?? []) as any[]
    const messages = (messagesRes.data ?? []) as any[]
    const weightLogs = (weightLogsRes.data ?? []) as any[]

    // ── Per-member aggregation maps ──
    const memberWorkouts = new Map<string, any[]>()
    const memberPRs = new Map<string, any[]>()
    const memberWeights = new Map<string, number[]>()
    // Food logs & messages are filtered per-member during score computation (join-date aware)

    for (const w of workouts) {
      const arr = memberWorkouts.get(w.user_id) ?? []
      arr.push(w)
      memberWorkouts.set(w.user_id, arr)
    }
    for (const pr of prLogs) {
      const arr = memberPRs.get(pr.user_id) ?? []
      arr.push(pr)
      memberPRs.set(pr.user_id, arr)
    }
    for (const w of weightLogs) {
      const arr = memberWeights.get(w.user_id) ?? []
      arr.push(Number(w.value))
      memberWeights.set(w.user_id, arr)
    }

    // ── Score computation per member ──
    // Cache age is kept short (5 min) to ensure join-date-aware scores update promptly.
    // The delete-and-insert per member handles staleness regardless.
    const SNAPSHOTS_CACHE_MAX_AGE_MS = 5 * 60000 // 5 minutes for all periods

    const snapshots: any[] = []

    for (const userId of memberUserIds) {
      const joinedAt = joinDateMap.get(userId) ?? new Date()

      // Check if a recent snapshot exists (cache hit)
      const { data: existingSnapshot } = await supabase
        .from('community_rank_snapshots')
        .select('id, created_at')
        .eq('community_id', communityId)
        .eq('user_id', userId)
        .eq('period', period)
        .eq('period_start', periodStartStr)
        .order('created_at', { ascending: false })
        .limit(1)

      if (existingSnapshot && existingSnapshot.length > 0) {
        const snap = existingSnapshot[0] as any
        const age = Date.now() - new Date(snap.created_at).getTime()
        // Invalidate cache if snapshot is older than cache window OR if the member
        // joined after the snapshot was computed (ensures join-date fix takes effect)
        if (age < SNAPSHOTS_CACHE_MAX_AGE_MS && joinedAt <= new Date(snap.created_at)) {
          // Fetch the full snapshot
          const { data: fullSnap } = await supabase
            .from('community_rank_snapshots')
            .select('*')
            .eq('id', snap.id)
            .single()
          if (fullSnap) {
            snapshots.push(fullSnap)
            continue // Use cached snapshot
          }
        }
      }

      // ── Effective activity window: max(periodStart, joined_at) → periodEnd ──
      // Only count activity that occurred AFTER the user joined the community.
      const effectiveStart = joinedAt > periodStart ? joinedAt : periodStart
      // Floor at 3 days: prevents single-day activity from scoring 100% of any target.
      // A user who joins and does 1 thing on day 1 should not get inflated scores.
      const effectiveDays = Math.max(3, Math.ceil((periodEnd.getTime() - effectiveStart.getTime()) / 86400000))

      // ── Pre-filter all per-member data by effective start (join-date aware) ──
      const uWorkouts = (memberWorkouts.get(userId) ?? []).filter(
        (w: any) => new Date(w.started_at) >= effectiveStart
      )
      const uWeights = (memberWeights.get(userId) ?? []).filter(
        (_v: number, _i: number, arr: number[]) => {
          // weightLogs don't carry timestamps at per-value level; skip if joined mid-period
          return joinedAt <= periodStart
        }
      )
      // Scale ideal targets to the effective window (not the full period)
      const dayRatio = Math.min(1, effectiveDays / periodDays)

      // ── Activity gate: require minimum meaningful activity to earn any score ──
      // A user who just joined and did nothing should have 0 across the board.
      const hasWorkouts = uWorkouts.length > 0
      // Only count food logs and messages after joining
      const userFoodLogs = foodLogs.filter((f: any) => f.user_id === userId && new Date(f.logged_at) >= effectiveStart)
      const userMsgCount = (messages ?? []).filter(
        (m: any) => m.sender_id === userId && new Date(m.created_at) >= effectiveStart
      ).length
      const foodDays = new Set(userFoodLogs.map((f: any) => f.logged_at.split('T')[0]))
      const hasNutrition = foodDays.size > 0
      const hasEngagement = userMsgCount > 0
      const uPRs = (memberPRs.get(userId) ?? []).filter(
        (pr: any) => new Date(pr.logged_at) >= effectiveStart
      )
      // Count total active features (features with real activity)
      const activeFeaturesCount = [
        hasWorkouts,
        hasNutrition,
        hasEngagement,
        uPRs.length > 0,
        uWeights.length > 0,
      ].filter(Boolean).length

      // If zero activity across the board, short-circuit to all zeros
      if (activeFeaturesCount === 0) {
        const zeroSnapshot = {
          community_id: communityId,
          user_id: userId,
          period,
          period_start: periodStartStr,
          period_end: periodEndStr,
          workout_score: 0,
          nutrition_score: 0,
          progress_score: 0,
          engagement_score: 0,
          composite_score: 0,
          rank_position: 0,
          score_breakdown: { workout: { frequency_days: 0, total_sets: 0, total_minutes: 0 }, nutrition: { logging_days: 0, total_entries: 0, daily_avg_calories: 0 }, progress: { pr_count: 0, weight_logs: 0 }, engagement: { messages_sent: 0, active_features: 0 } },
        }
        await supabase.from('community_rank_snapshots').delete().eq('community_id', communityId).eq('user_id', userId).eq('period', period).eq('period_start', periodStartStr)
        const { data: zeroInserted } = await supabase.from('community_rank_snapshots').insert(zeroSnapshot).select().single()
        if (zeroInserted) snapshots.push(zeroInserted)
        continue
      }

      // ── Compute workout_score (0-100) ──
      let workoutScore = 0
      if (hasWorkouts) {
        // Frequency component (0-40): how many days worked out relative to ideal
        const workoutDays = new Set(uWorkouts.map((w: any) => w.started_at.split('T')[0])).size
        // Floor at 2: prevents 1 workout day = 100% frequency (especially in monthly with tiny dayRatio)
        const idealDays = Math.max(2, Math.round((period === 'weekly' ? 4 : 14) * dayRatio))
        const freqScore = Math.min(40, Math.round((workoutDays / idealDays) * 40))

        // Volume component (0-35): total sets across all workouts
        const totalSets = uWorkouts.reduce((s: number, w: any) => s + (w.total_sets || 0), 0)
        const idealSets = Math.max(2, Math.round((period === 'weekly' ? 60 : 240) * dayRatio))
        const volumeScore = Math.min(35, Math.round((Math.min(totalSets, idealSets) / idealSets) * 35))

        // Duration component (0-25): total minutes
        const totalMinutes = uWorkouts.reduce((s: number, w: any) => s + (w.duration_minutes || 0), 0)
        const idealMinutes = Math.max(2, Math.round((period === 'weekly' ? 200 : 800) * dayRatio))
        const durationScore = Math.min(25, Math.round((Math.min(totalMinutes, idealMinutes) / idealMinutes) * 25))

        workoutScore = freqScore + volumeScore + durationScore
      }

      // ── Compute nutrition_score (0-100) ──
      const foodCals = userFoodLogs.map((f: any) => f.calories)
      let nutritionScore = 0
      if (hasNutrition) {
        // Logging adherence (0-60): days logged / effective window days
        const adherenceRatio = foodDays.size / effectiveDays
        const adherenceScore = Math.min(60, Math.round(adherenceRatio * 60))

        // Calorie consistency (0-40): low coefficient of variation in daily calories
        // Requires at least 2 days of logging to earn consistency credit
        const dailyCals = new Map<string, number>()
        for (const f of userFoodLogs) {
          const day = f.logged_at.split('T')[0]
          dailyCals.set(day, (dailyCals.get(day) ?? 0) + f.calories)
        }
        const calValues = Array.from(dailyCals.values())
        let consistencyScore = 0
        if (calValues.length >= 2) {
          const mean = calValues.reduce((a, b) => a + b, 0) / calValues.length
          const variance = calValues.reduce((s, v) => s + (v - mean) ** 2, 0) / calValues.length
          const cv = Math.sqrt(variance) / (mean || 1) // coefficient of variation
          // CV < 0.15 = very consistent = 40, CV > 0.5 = inconsistent = 0
          consistencyScore = Math.max(0, Math.round(40 * (1 - Math.min(cv / 0.5, 1))))
        }
        // No free points for logging just 1 day — consistency requires sustained effort.

        nutritionScore = adherenceScore + consistencyScore
      }

      // ── Compute progress_score (0-100) ──
      // Only count weight logs from when user was a member (join-date filtered above)
      const scaledWeights = uWeights
      let progressScore = 0

      // PR component (0-50): number of PRs achieved
      if (uPRs.length > 0) {
        const prScore = Math.min(50, uPRs.length * 15) // cap at ~3 PRs for full score
        progressScore += prScore
      }

      // Weight tracking component (0-30): logging weight consistently
      if (scaledWeights.length > 0) {
        const idealWeightLogs = Math.max(1, Math.round(periodDays * 0.5 * dayRatio))
        const weightTrackingScore = Math.min(30, Math.round((Math.min(scaledWeights.length, effectiveDays) / idealWeightLogs) * 30))
        progressScore += weightTrackingScore
      }

      // Improvement component (0-20): weight trending toward target (or just direction)
      if (scaledWeights.length >= 2) {
        const first = scaledWeights[0]
        const last = scaledWeights[scaledWeights.length - 1]
        const change = last - first
        const changePct = Math.abs(change) / (first || 1)
        const improvementScore = Math.min(20, Math.round(changePct * 100))
        progressScore = Math.min(100, progressScore + improvementScore)
      }

      progressScore = Math.min(100, progressScore)

      // ── Compute engagement_score (0-100) ──
      // Messages are already community-scoped (filtered by community_id in query)
      // and join-date filtered above (userMsgCount)
      let engagementScore = 0

      // Messaging component (0-50)
      // Floor at 3: prevents 1 chat message from scoring full engagement points
      const idealMessages = Math.max(3, Math.round((period === 'weekly' ? 10 : 30) * dayRatio))
      const msgScore = Math.min(50, Math.round((Math.min(userMsgCount, idealMessages) / idealMessages) * 50))
      engagementScore += msgScore

      // Activity breadth component (0-30): using multiple features
      // Requires at least 3 active features to earn breadth points
      // (2 features like 1 msg + 1 food log is too easy to game)
      // Scaled to max 30 (was 50) — breadth is supplementary, not dominant
      const breadthScore = activeFeaturesCount >= 3 ? Math.round((activeFeaturesCount / 5) * 30) : 0
      engagementScore += breadthScore

      engagementScore = Math.min(100, engagementScore)

      // ── Composite score (weighted) ──
      const compositeScore = Math.round(
        workoutScore * 0.30 +
        nutritionScore * 0.30 +
        progressScore * 0.20 +
        engagementScore * 0.20
      )

      // ── Build score_breakdown for transparency ──
      const scoreBreakdown: Record<string, any> = {
        workout: {
          frequency_days: hasWorkouts ? new Set(uWorkouts.map((w: any) => w.started_at.split('T')[0])).size : 0,
          total_sets: hasWorkouts ? uWorkouts.reduce((s: number, w: any) => s + (w.total_sets || 0), 0) : 0,
          total_minutes: hasWorkouts ? uWorkouts.reduce((s: number, w: any) => s + (w.duration_minutes || 0), 0) : 0,
        },
        nutrition: {
          logging_days: foodDays.size,
          total_entries: userFoodLogs.length,
          daily_avg_calories: foodCals.length > 0 ? Math.round(foodCals.reduce((a, b) => a + b, 0) / foodDays.size) : 0,
        },
        progress: {
          pr_count: uPRs.length,
          weight_logs: scaledWeights.length,
        },
        engagement: {
          messages_sent: userMsgCount,
          active_features: activeFeaturesCount,
        },
      }

      // ── Delete stale snapshot for this member/period before inserting ──
      await supabase
        .from('community_rank_snapshots')
        .delete()
        .eq('community_id', communityId)
        .eq('user_id', userId)
        .eq('period', period)
        .eq('period_start', periodStartStr)

      // ── Insert fresh snapshot ──
      const { data: inserted, error: insertErr } = await supabase
        .from('community_rank_snapshots')
        .insert({
          community_id: communityId,
          user_id: userId,
          period,
          period_start: periodStartStr,
          period_end: periodEndStr,
          workout_score: workoutScore,
          nutrition_score: nutritionScore,
          progress_score: progressScore,
          engagement_score: engagementScore,
          composite_score: compositeScore,
          rank_position: 0, // will be assigned after all computed
          score_breakdown: scoreBreakdown,
        })
        .select()
        .single()

      if (inserted) {
        snapshots.push(inserted)
      } else if (insertErr) {
      }
    }

    // ── Assign rank_positions based on composite_score ──
    snapshots.sort((a: any, b: any) => (b.composite_score ?? 0) - (a.composite_score ?? 0))
    for (let i = 0; i < snapshots.length; i++) {
      snapshots[i].rank_position = i + 1
      await supabase
        .from('community_rank_snapshots')
        .update({ rank_position: i + 1 })
        .eq('id', snapshots[i].id)
    }

    return snapshots
  }

  /**
   * Compute rank tier from community score.
   * Tiers are fitness-themed and progressively harder to reach.
   * Top tier (Transcend) requires ~1 year of consistent 93%+ scores.
   */
  private static computeRankTier(score: number): string {
    // Competitive-grade tiers calibrated to V3 engine power-law curves.
    // Score distribution (weekly composite):
    //   0-10  → Starter/Iron  (casual, minimal activity)
    //   10-18 → Steel/Bronze  (light but consistent activity)
    //   18-28 → Bronze/Silver (building habits, some tracking)
    //   28-40 → Silver/Gold   (consistent effort, multi-domain)
    //   40-52 → Gold/Platinum (dedicated, 3-5 workouts/week + food tracking)
    //   52-63 → Platinum/Diamond (serious, 5+ workouts/week + good macros)
    //   63-75 → Diamond/Master (elite, near-daily training + perfect tracking)
    //   75-83 → Master/Legend  (extraordinary, months of sustained excellence)
    //   83-92 → Legend (top-tier, year+ dedication)
    //   92+   → Transcend (top 1%, truly exceptional)
    if (score >= 92) return 'transcend'
    if (score >= 83) return 'legend'
    if (score >= 75) return 'master'
    if (score >= 63) return 'diamond'
    if (score >= 52) return 'platinum'
    if (score >= 40) return 'gold'
    if (score >= 28) return 'silver'
    if (score >= 18) return 'bronze'
    if (score >= 10) return 'steel'
    if (score >= 3) return 'iron'
    return 'starter'
  }

  /**
   * Sanitize user-generated content to prevent XSS.
   * Strips HTML tags and normalizes whitespace.
   */
  private static sanitizeContent(content: string): string {
    return content
      .replace(/<[^>]*>/g, '') // Strip HTML tags
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '') // Remove control chars
      .trim()
  }
}
