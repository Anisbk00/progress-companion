import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/supabase/server';
import { checkRateLimit, createRateLimitKey } from '@/lib/rate-limit';
import { createAdminClient } from '@/lib/supabase/server';

/**
 * GET /api/communities/check-name?name=xxx
 * Check if a community name is available (not already taken).
 * Auth required. Rate limit: 30/min.
 */
export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request);

    const rl = checkRateLimit(createRateLimitKey(user.id, 'community-check-name'), { maxRequests: 30, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429, headers: { 'X-RateLimit-Remaining': String(rl.remaining) } }
      );
    }

    const { searchParams } = new URL(request.url);
    const name = searchParams.get('name')?.trim();

    if (!name || name.length < 3 || name.length > 50) {
      return NextResponse.json({ available: false, reason: 'Name must be 3-50 characters' });
    }

    const supabase = createAdminClient();
    const { count, error } = await supabase
      .from('communities')
      .select('*', { count: 'exact', head: true })
      .ilike('name', name)
      .eq('status', 'active');

    if (error) {
      return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }

    return NextResponse.json({ available: (count ?? 0) === 0 });
  } catch (error: any) {
    if (error?.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
