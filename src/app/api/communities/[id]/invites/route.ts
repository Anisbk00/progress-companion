import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/supabase/server';
import { checkRateLimit, createRateLimitKey } from '@/lib/rate-limit';
import { CommunityService } from '@/lib/community/service';
import { inviteCreateSchema } from '@/lib/community/types';

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/communities/[id]/invites — List invite codes
 * Auth required (admin). Rate limit: 60/min.
 */
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const user = await requireAuth(request);
    const { id } = await context.params;

    const rl = checkRateLimit(createRateLimitKey(user.id, 'community-invites-list'), { maxRequests: 60, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429, headers: { 'X-RateLimit-Remaining': String(rl.remaining) } }
      );
    }

    const invites = await CommunityService.getInviteCodes(user.id, id);

    return NextResponse.json({ codes: invites });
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
 * POST /api/communities/[id]/invites — Create invite code
 * Auth required (admin). Body validated with inviteCreateSchema. Rate limit: 10/min.
 */
export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const user = await requireAuth(request);
    const { id } = await context.params;

    const rl = checkRateLimit(createRateLimitKey(user.id, 'community-invite-create'), { maxRequests: 10, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429, headers: { 'X-RateLimit-Remaining': String(rl.remaining) } }
      );
    }

    const body = await request.json();
    const parsed = inviteCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const invite = await CommunityService.createInviteCode(user.id, id, parsed.data);

    return NextResponse.json({ code: invite }, { status: 201 });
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
