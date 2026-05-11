import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/supabase/server';
import { checkRateLimit, createRateLimitKey } from '@/lib/rate-limit';
import { CommunityService } from '@/lib/community/service';
import { z } from 'zod';

interface RouteContext {
  params: Promise<{ id: string; codeId: string }>;
}

const revokeSchema = z.object({
  status: z.literal('revoked'),
});

/**
 * PATCH /api/communities/[id]/invites/[codeId] — Revoke invite code
 * Auth required (admin). Body: { status: 'revoked' }. Rate limit: 30/min.
 */
export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const user = await requireAuth(request);
    const { id, codeId } = await context.params;

    const rl = checkRateLimit(createRateLimitKey(user.id, 'community-invite-revoke'), { maxRequests: 30, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429, headers: { 'X-RateLimit-Remaining': String(rl.remaining) } }
      );
    }

    const body = await request.json();
    const parsed = revokeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const result = await CommunityService.revokeInviteCode(user.id, id, codeId);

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
