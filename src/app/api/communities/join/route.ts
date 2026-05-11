import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/supabase/server';
import { checkRateLimit, createRateLimitKey } from '@/lib/rate-limit';
import { CommunityService } from '@/lib/community/service';
import { communityJoinByCodeSchema } from '@/lib/community/types';

/**
 * POST /api/communities/join — Join community by invite code
 * Auth required. Rate limit: 10/min (strict, anti-brute-force). Body validated with communityJoinByCodeSchema.
 */
export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request);

    const rl = checkRateLimit(createRateLimitKey(user.id, 'community-join'), { maxRequests: 10, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429, headers: { 'X-RateLimit-Remaining': String(rl.remaining) } }
      );
    }

    const body = await request.json();
    const parsed = communityJoinByCodeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const result = await CommunityService.joinByCode(user.id, parsed.data.code);

    return NextResponse.json({ community: result.community, member: result.member }, { status: 201 });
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
