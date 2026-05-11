import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/supabase/server';
import { checkRateLimit, createRateLimitKey } from '@/lib/rate-limit';
import { CommunityService } from '@/lib/community/service';
import { communityCreateSchema } from '@/lib/community/types';

/**
 * GET /api/communities — List user's communities
 * Auth required. Rate limit: 120/min.
 */
export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request);

    const rl = checkRateLimit(createRateLimitKey(user.id, 'community-list'), { maxRequests: 120, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429, headers: { 'X-RateLimit-Remaining': String(rl.remaining) } }
      );
    }

    const { searchParams } = new URL(request.url);
    const limit = Number(searchParams.get('limit')) || 20;
    const page = Number(searchParams.get('page')) || 1;
    const offset = (page - 1) * limit;

    const communities = await CommunityService.getCommunities(user.id, { limit, offset });

    return NextResponse.json({
      communities,
      pagination: { limit, offset, hasMore: communities.length >= limit },
    });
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
 * POST /api/communities — Create community
 * Auth required. Rate limit: 10/min. Body validated with communityCreateSchema.
 */
export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request);

    const rl = checkRateLimit(createRateLimitKey(user.id, 'community-create'), { maxRequests: 10, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429, headers: { 'X-RateLimit-Remaining': String(rl.remaining) } }
      );
    }

    const body = await request.json();
    const parsed = communityCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const community = await CommunityService.createCommunity(user.id, parsed.data);

    return NextResponse.json({ community }, { status: 201 });
  } catch (error: any) {
    if (error?.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error?.status === 409) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    if (error?.status === 403) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    if (error?.status === 404) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    return NextResponse.json({ error: 'Internal server error', detail: error?.message || 'Unknown error' }, { status: 500 });
  }
}
