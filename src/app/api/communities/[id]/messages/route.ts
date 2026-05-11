import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/supabase/server';
import { checkRateLimit, createRateLimitKey } from '@/lib/rate-limit';
import { CommunityService } from '@/lib/community/service';
import { communityMessageCreateSchema } from '@/lib/community/types';

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/communities/[id]/messages — List messages
 * Auth required (member). Rate limit: 120/min. Query: before, after, limit (default 50, max 100).
 */
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const user = await requireAuth(request);
    const { id } = await context.params;

    const rl = checkRateLimit(createRateLimitKey(user.id, 'community-messages-list'), { maxRequests: 120, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429, headers: { 'X-RateLimit-Remaining': String(rl.remaining) } }
      );
    }

    const { searchParams } = new URL(request.url);
    const rawLimit = Number(searchParams.get('limit')) || 50;
    const limit = Math.min(rawLimit, 100);
    const options = {
      before: searchParams.get('before') || undefined,
      after: searchParams.get('after') || undefined,
      limit,
    };

    const messages = await CommunityService.getMessages(user.id, id, options);

    return NextResponse.json({ messages, hasMore: messages.length >= limit });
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
 * POST /api/communities/[id]/messages — Send message
 * Auth required (member). Rate limit: 30/min. Body validated with communityMessageCreateSchema.
 */
export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const user = await requireAuth(request);
    const { id } = await context.params;

    const rl = checkRateLimit(createRateLimitKey(user.id, 'community-message-send'), { maxRequests: 30, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429, headers: { 'X-RateLimit-Remaining': String(rl.remaining) } }
      );
    }

    const body = await request.json();
    const parsed = communityMessageCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    // Additional content size check
    if (parsed.data.content.length > 2000) {
      return NextResponse.json({ error: 'Message content exceeds maximum length' }, { status: 400 });
    }

    const message = await CommunityService.sendMessage(user.id, id, parsed.data);

    return NextResponse.json({ message }, { status: 201 });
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
