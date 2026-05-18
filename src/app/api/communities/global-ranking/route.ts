import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, createAdminClient } from '@/lib/supabase/server';
import { checkRateLimit, createRateLimitKey } from '@/lib/rate-limit';

// ═══════════════════════════════════════════════════════════════
// Tier derivation (from ranking engine)
// ═══════════════════════════════════════════════════════════════

function computeRankTier(score: number): string {
  if (score >= 90) return 'transcend';
  if (score >= 82) return 'legend';
  if (score >= 73) return 'master';
  if (score >= 63) return 'diamond';
  if (score >= 53) return 'platinum';
  if (score >= 43) return 'gold';
  if (score >= 33) return 'silver';
  if (score >= 23) return 'bronze';
  if (score >= 14) return 'steel';
  if (score >= 5) return 'iron';
  return 'starter';
}

// ═══════════════════════════════════════════════════════════════
// Route Context
// ═══════════════════════════════════════════════════════════════

interface RouteContext {
  params: Promise<Record<string, string>>;
}

/**
 * GET /api/communities/global-ranking — Global community leaderboard
 * Auth required. Rate limit: 30/min per user.
 * Query: period ('weekly' | 'monthly', default 'weekly'), limit (default 100, max 100)
 */
export async function GET(request: NextRequest, _context: RouteContext) {
  try {
    const user = await requireAuth(request);

    // Rate limit: 30 requests per minute per user
    const rl = checkRateLimit(
      createRateLimitKey(user.id, 'community-global-ranking'),
      { maxRequests: 30, windowMs: 60000 }
    );
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        {
          status: 429,
          headers: { 'X-RateLimit-Remaining': String(rl.remaining) },
        }
      );
    }

    // Parse query params
    const { searchParams } = new URL(request.url);
    const period = (searchParams.get('period') as 'weekly' | 'monthly') || 'weekly';
    const rawLimit = Number(searchParams.get('limit')) || 100;
    const limit = Math.min(Math.max(rawLimit, 1), 100);

    const supabase = createAdminClient();

    // ═══════════════════════════════════════════════════════════
    // Step 1: Get latest snapshot for each community (group by community_id, period)
    // We need the AVG composite_score per community as the community score
    // ═══════════════════════════════════════════════════════════

    // Fetch all active communities with status 'active'
    const { data: activeCommunities, error: communitiesError } = await supabase
      .from('communities')
      .select('id, name, description, avatar_url, is_private')
      .eq('status', 'active');

    if (communitiesError) {
      console.error('[global-ranking] Failed to fetch communities:', communitiesError);
      return NextResponse.json(
        { error: 'Failed to fetch communities' },
        { status: 500 }
      );
    }

    if (!activeCommunities || activeCommunities.length === 0) {
      return NextResponse.json({
        rankings: [],
        period,
        total_communities: 0,
        user_community_ranks: [],
      });
    }

    const communityIds = activeCommunities.map((c) => c.id);

    // Fetch active member counts for all communities
    const { data: memberData, error: memberError } = await supabase
      .from('community_members')
      .select('community_id')
      .eq('status', 'active')
      .in('community_id', communityIds);

    if (memberError) {
      console.error('[global-ranking] Failed to fetch member counts:', memberError);
      return NextResponse.json(
        { error: 'Failed to fetch member data' },
        { status: 500 }
      );
    }

    // Count members per community
    const memberCounts: Record<string, number> = {};
    for (const m of memberData ?? []) {
      memberCounts[m.community_id] = (memberCounts[m.community_id] || 0) + 1;
    }

    // Check which communities the current user is a member of
    const { data: userMemberships, error: userMemberError } = await supabase
      .from('community_members')
      .select('community_id')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .in('community_id', communityIds);

    if (userMemberError) {
      console.error('[global-ranking] Failed to fetch user memberships:', userMemberError);
    }

    const userMemberSet = new Set(
      (userMemberships ?? []).map((m) => m.community_id)
    );

    // Fetch latest rank snapshots per community for the given period
    // We get all snapshots for these communities + period, then pick the latest per community
    const { data: snapshots, error: snapshotError } = await supabase
      .from('community_rank_snapshots')
      .select('community_id, user_id, composite_score, created_at')
      .eq('period', period)
      .in('community_id', communityIds);

    if (snapshotError) {
      console.error('[global-ranking] Failed to fetch snapshots:', snapshotError);
      return NextResponse.json(
        { error: 'Failed to fetch ranking data' },
        { status: 500 }
      );
    }

    // Group snapshots by community_id, keeping only the latest batch per community
    // (snapshots are computed in batches; we want the most recent created_at per community)
    const latestSnapshotsByCommunity: Record<string, { scores: number[]; created_at: string }> = {};

    for (const snap of snapshots ?? []) {
      const existing = latestSnapshotsByCommunity[snap.community_id];
      if (!existing || snap.created_at > existing.created_at) {
        latestSnapshotsByCommunity[snap.community_id] = {
          scores: [snap.composite_score],
          created_at: snap.created_at,
        };
      } else if (snap.created_at === existing.created_at) {
        existing.scores.push(snap.composite_score);
      }
    }

    // Compute community-level composite scores (average of member scores with participation factor)
    const communityScores: Array<{
      community_id: string;
      composite_score: number;
      rank_tier: string;
    }> = [];

    for (const community of activeCommunities) {
      const cid = community.id;
      const snapshotData = latestSnapshotsByCommunity[cid];
      const memberCount = memberCounts[cid] || 0;

      if (!snapshotData || snapshotData.scores.length === 0 || memberCount === 0) {
        // Community has no ranking data yet
        communityScores.push({
          community_id: cid,
          composite_score: 0,
          rank_tier: 'starter',
        });
        continue;
      }

      const scored = snapshotData.scores.filter((s) => s > 0);
      if (scored.length === 0) {
        communityScores.push({
          community_id: cid,
          composite_score: 0,
          rank_tier: 'starter',
        });
        continue;
      }

      // Average score across scored members
      const avgScore = scored.reduce((sum, s) => sum + s, 0) / scored.length;

      // Participation scaling: same logic as board data
      const participationRatio = scored.length / memberCount;
      const participationFactor = Math.min(1, Math.pow(participationRatio, 1 / 3));
      const communityScore = Math.round(avgScore * participationFactor);

      communityScores.push({
        community_id: cid,
        composite_score: communityScore,
        rank_tier: computeRankTier(communityScore),
      });
    }

    // Sort by composite_score DESC
    communityScores.sort((a, b) => b.composite_score - a.composite_score);

    // Build ranked list
    const rankings = communityScores.slice(0, limit).map((entry, index) => {
      const community = activeCommunities.find((c) => c.id === entry.community_id);
      if (!community) return null;

      return {
        community_id: entry.community_id,
        rank: index + 1,
        name: community.name,
        description: community.description ?? undefined,
        avatar_url: community.avatar_url ?? null,
        member_count: memberCounts[entry.community_id] || 0,
        composite_score: entry.composite_score,
        rank_tier: entry.rank_tier,
        is_member: userMemberSet.has(entry.community_id),
        is_private: community.is_private,
      };
    }).filter(Boolean);

    // Build user community ranks (only communities the user is a member of)
    const userCommunityRanks = communityScores
      .filter((entry) => userMemberSet.has(entry.community_id))
      .map((entry) => {
        const globalRank = communityScores.findIndex(
          (c) => c.community_id === entry.community_id
        ) + 1;
        const community = activeCommunities.find(
          (c) => c.id === entry.community_id
        );
        return {
          community_id: entry.community_id,
          rank: globalRank,
          name: community?.name ?? '',
        };
      })
      .sort((a, b) => a.rank - b.rank);

    return NextResponse.json({
      rankings,
      period,
      total_communities: communityScores.length,
      user_community_ranks: userCommunityRanks,
    });
  } catch (error: any) {
    if (error?.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('[global-ranking] Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
