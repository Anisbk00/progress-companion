import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/supabase/server';
import { checkRateLimit, createRateLimitKey } from '@/lib/rate-limit';
import { CommunityService } from '@/lib/community/service';

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/communities/[id]/rankings — Get rankings
 * Auth required (member). Rate limit: 60/min. Query: period (default 'weekly'), limit.
 */
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const user = await requireAuth(request);
    const { id } = await context.params;

    const rl = checkRateLimit(createRateLimitKey(user.id, 'community-rankings'), { maxRequests: 60, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429, headers: { 'X-RateLimit-Remaining': String(rl.remaining) } }
      );
    }

    const { searchParams } = new URL(request.url);
    const options = {
      period: searchParams.get('period') || 'weekly',
      limit: Number(searchParams.get('limit')) || 20,
    };

    const rankings = await CommunityService.getRankings(user.id, id, options);

    return NextResponse.json({ rankings, period: options.period as 'weekly' | 'monthly' });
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
