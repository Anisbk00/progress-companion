import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/supabase/server';
import { checkRateLimit, createRateLimitKey } from '@/lib/rate-limit';
import { CommunityService } from '@/lib/community/service';

interface RouteContext {
  params: Promise<{ id: string; remarkId: string }>;
}

/**
 * DELETE /api/communities/[id]/remarks/[remarkId] — Delete remark
 * Auth required (author or admin). Rate limit: 30/min.
 */
export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const user = await requireAuth(request);
    const { id, remarkId } = await context.params;

    const rl = checkRateLimit(createRateLimitKey(user.id, 'community-remark-delete'), { maxRequests: 30, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429, headers: { 'X-RateLimit-Remaining': String(rl.remaining) } }
      );
    }

    await CommunityService.deleteRemark(user.id, id, remarkId);

    return NextResponse.json({ success: true, data: { id: remarkId } });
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
