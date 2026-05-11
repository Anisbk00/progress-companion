/**
 * GET /api/profiles/[id] — Lightweight profile lookup for chat sender resolution.
 *
 * Returns only `name` and `avatar_url` for a given profile ID.
 * Used by the community context to resolve sender names/avatars for realtime messages.
 *
 * Security: Requires authentication. Only returns minimal public-facing data.
 */

import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseUser } from '@/lib/supabase/supabase-data'
import { createAdminClient } from '@/lib/supabase/server'
import { resolveAvatarUrl } from '@/lib/supabase/avatar'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user } = await getSupabaseUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id: profileId } = await params

    // Validate UUID format to prevent injection
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    if (!uuidRegex.test(profileId)) {
      return NextResponse.json({ error: 'Invalid profile ID' }, { status: 400 })
    }

    const adminClient = createAdminClient()
    const { data: profile } = await adminClient
      .from('profiles')
      .select('id, name, avatar_url')
      .eq('id', profileId)
      .maybeSingle()

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    return NextResponse.json({
      ...profile,
      avatar_url: resolveAvatarUrl(profile.avatar_url),
    })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    if (msg === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 })
  }
}
