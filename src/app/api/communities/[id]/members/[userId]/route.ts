import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/supabase/server';
import { checkRateLimit, createRateLimitKey } from '@/lib/rate-limit';
import { CommunityService } from '@/lib/community/service';
import { communityMemberUpdateSchema } from '@/lib/community/types';

interface RouteContext {
  params: Promise<{ id: string; userId: string }>;
}

/**
 * PATCH /api/communities/[id]/members/[userId] — Update member (role/status)
 * Auth required (admin or self). Body validated with communityMemberUpdateSchema. Rate limit: 30/min.
 */
export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const user = await requireAuth(request);
    const { id, userId: targetId } = await context.params;

    const rl = checkRateLimit(createRateLimitKey(user.id, 'community-member-update'), { maxRequests: 30, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429, headers: { 'X-RateLimit-Remaining': String(rl.remaining) } }
      );
    }

    const body = await request.json();
    const parsed = communityMemberUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    if (!parsed.data.role) {
      return NextResponse.json({ error: 'Role is required' }, { status: 400 });
    }
    const result = await CommunityService.updateMemberRole(user.id, id, targetId, parsed.data.role);

    return NextResponse.json({ success: true, data: result });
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
 * DELETE /api/communities/[id]/members/[userId] — Leave/kick member
 * Auth required (admin or self). Rate limit: 30/min.
 */
export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const user = await requireAuth(request);
    const { id, userId: targetId } = await context.params;

    const rl = checkRateLimit(createRateLimitKey(user.id, 'community-member-delete'), { maxRequests: 30, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429, headers: { 'X-RateLimit-Remaining': String(rl.remaining) } }
      );
    }

    // If the user is removing themselves, use leaveCommunity; otherwise kickMember
    if (user.id === targetId) {
      await CommunityService.leaveCommunity(user.id, id);
    } else {
      await CommunityService.kickMember(user.id, id, targetId);
    }

    return NextResponse.json({ success: true, data: { communityId: id, userId: targetId } });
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
    if (error?.status === 400) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (error?.status === 409) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
