import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/supabase/server';
import { checkRateLimit, createRateLimitKey } from '@/lib/rate-limit';
import { CommunityService } from '@/lib/community/service';

interface RouteContext {
  params: Promise<{ id: string; userId: string }>;
}

/**
 * GET /api/communities/[id]/members/[userId]/stats — Get member stats (privacy-filtered)
 * Auth required (member). Rate limit: 60/min.
 */
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const user = await requireAuth(request);
    const { id, userId: targetId } = await context.params;

    const rl = checkRateLimit(createRateLimitKey(user.id, 'community-member-stats'), { maxRequests: 60, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429, headers: { 'X-RateLimit-Remaining': String(rl.remaining) } }
      );
    }

    const stats = await CommunityService.getMemberStats(user.id, id, targetId);

    return NextResponse.json({ stats });
  } catch (error: any) {
    if (error?.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error?.status === 403) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    if (error?.status === 404) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
