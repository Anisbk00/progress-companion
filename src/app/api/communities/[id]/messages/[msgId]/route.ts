import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/supabase/server';
import { checkRateLimit, createRateLimitKey } from '@/lib/rate-limit';
import { CommunityService } from '@/lib/community/service';

// PATCH /api/communities/[id]/messages/[msgId] — Edit message
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; msgId: string }> }
) {
  try {
    const user = await requireAuth(request);
    const { id, msgId } = await params;

    const rl = checkRateLimit(createRateLimitKey(user.id, 'community-msg-edit'), { maxRequests: 30, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
    }

    const body = await request.json();
    const { content } = body;
    if (!content || typeof content !== 'string' || content.trim().length === 0 || content.length > 2000) {
      return NextResponse.json({ error: 'Content must be 1-2000 characters' }, { status: 400 });
    }

    const message = await CommunityService.editMessage(user.id, id, msgId, content.trim());
    return NextResponse.json({ success: true, data: message });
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

// DELETE /api/communities/[id]/messages/[msgId] — Soft-delete message
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; msgId: string }> }
) {
  try {
    const user = await requireAuth(request);
    const { id, msgId } = await params;

    const rl = checkRateLimit(createRateLimitKey(user.id, 'community-msg-delete'), { maxRequests: 30, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
    }

    await CommunityService.deleteMessage(user.id, id, msgId);
    return NextResponse.json({ success: true });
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
