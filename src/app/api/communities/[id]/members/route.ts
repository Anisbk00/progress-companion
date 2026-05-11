import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/supabase/server';
import { checkRateLimit, createRateLimitKey } from '@/lib/rate-limit';
import { CommunityService } from '@/lib/community/service';

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/communities/[id]/members — List members
 * Auth required (member). Rate limit: 120/min. Query: limit, offset, status.
 */
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const user = await requireAuth(request);
    const { id } = await context.params;

    const rl = checkRateLimit(createRateLimitKey(user.id, 'community-members-list'), { maxRequests: 120, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429, headers: { 'X-RateLimit-Remaining': String(rl.remaining) } }
      );
    }

    const { searchParams } = new URL(request.url);
    const onlineUserIdsParam = searchParams.get('onlineUserIds');
    const options = {
      limit: Number(searchParams.get('limit')) || 20,
      offset: Number(searchParams.get('offset')) || 0,
      status: searchParams.get('status') || undefined,
      onlineUserIds: onlineUserIdsParam
        ? onlineUserIdsParam.split(',').filter(Boolean)
        : undefined,
    };

    const members = await CommunityService.getMembers(user.id, id, options);

    return NextResponse.json({ members, pagination: { limit: options.limit, offset: options.offset ?? 0, hasMore: members.length >= (options.limit || 20) } });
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

/**
 * POST /api/communities/[id]/members — Not used (join via invite code)
 * Returns 405 Method Not Allowed.
 */
export async function POST() {
  return NextResponse.json(
    { error: 'Method not allowed. Use /api/communities/join to join a community.' },
    { status: 405 }
  );
}
