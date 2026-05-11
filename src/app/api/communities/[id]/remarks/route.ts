import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/supabase/server';
import { checkRateLimit, createRateLimitKey } from '@/lib/rate-limit';
import { CommunityService } from '@/lib/community/service';
import { communityRemarkCreateSchema } from '@/lib/community/types';

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/communities/[id]/remarks — List remarks
 * Auth required (member). Rate limit: 120/min. Query: targetUserId, type, limit.
 */
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const user = await requireAuth(request);
    const { id } = await context.params;

    const rl = checkRateLimit(createRateLimitKey(user.id, 'community-remarks-list'), { maxRequests: 120, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429, headers: { 'X-RateLimit-Remaining': String(rl.remaining) } }
      );
    }

    const { searchParams } = new URL(request.url);
    const options = {
      targetUserId: searchParams.get('targetUserId') || undefined,
      type: searchParams.get('type') || undefined,
      limit: Number(searchParams.get('limit')) || 20,
    };

    const remarks = await CommunityService.getRemarks(user.id, id, options);

    return NextResponse.json({ remarks });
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
 * POST /api/communities/[id]/remarks — Create remark
 * Auth required (member). Rate limit: 30/min. Body validated with communityRemarkCreateSchema.
 */
export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const user = await requireAuth(request);
    const { id } = await context.params;

    const rl = checkRateLimit(createRateLimitKey(user.id, 'community-remark-create'), { maxRequests: 30, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429, headers: { 'X-RateLimit-Remaining': String(rl.remaining) } }
      );
    }

    const body = await request.json();
    const parsed = communityRemarkCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    if (parsed.data.content.length > 500) {
      return NextResponse.json({ error: 'Remark content exceeds maximum length' }, { status: 400 });
    }

    const remark = await CommunityService.createRemark(user.id, id, parsed.data);

    return NextResponse.json({ success: true, data: remark }, { status: 201 });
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
