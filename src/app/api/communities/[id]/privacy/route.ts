import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/supabase/server';
import { checkRateLimit, createRateLimitKey } from '@/lib/rate-limit';
import { CommunityService } from '@/lib/community/service';
import { communityPrivacyUpdateSchema } from '@/lib/community/types';

/** Normalize snake_case keys from the parsed schema output to camelCase
 *  so that CommunityService.updatePrivacySettings receives the format it expects.
 */
function normalizePrivacyData(data: Record<string, unknown>) {
  const keyMap: Record<string, string> = {
    share_calories: 'shareCalories',
    share_weight: 'shareWeight',
    share_prs: 'sharePrs',
    share_workouts: 'shareWorkouts',
    share_streak: 'shareStreak',
    share_goals: 'shareGoals',
    share_body_metrics: 'shareBodyMetrics',
    share_level: 'shareLevel',
  };
  const normalized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    const normalizedKey = keyMap[key] || key;
    normalized[normalizedKey] = value;
  }
  return normalized;
}

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/communities/[id]/privacy — Get privacy settings
 * Auth required (member). Rate limit: 60/min.
 */
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const user = await requireAuth(request);
    const { id } = await context.params;

    const rl = checkRateLimit(createRateLimitKey(user.id, 'community-privacy-get'), { maxRequests: 60, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429, headers: { 'X-RateLimit-Remaining': String(rl.remaining) } }
      );
    }

    const settings = await CommunityService.getPrivacySettings(user.id, id);

    // Return raw snake_case keys to match CommunityMemberPrivacy type
    return NextResponse.json({ privacy: settings });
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
 * PUT /api/communities/[id]/privacy — Update privacy settings
 * Auth required (member, self). Body validated with communityPrivacyUpdateSchema. Rate limit: 30/min.
 */
export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const user = await requireAuth(request);
    const { id } = await context.params;

    const rl = checkRateLimit(createRateLimitKey(user.id, 'community-privacy-update'), { maxRequests: 30, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429, headers: { 'X-RateLimit-Remaining': String(rl.remaining) } }
      );
    }

    const body = await request.json();
    const parsed = communityPrivacyUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const normalizedData = normalizePrivacyData(parsed.data as Record<string, unknown>) as Record<string, string>;
    const settings = await CommunityService.updatePrivacySettings(user.id, id, normalizedData);

    // Return raw snake_case keys to match CommunityMemberPrivacy type
    return NextResponse.json({ privacy: settings });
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
    if (error?.status === 409 || error?.message?.includes('conflict')) {
      return NextResponse.json({ error: 'Conflict updating privacy settings' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
