/**
 * Progress Photo by ID — Supabase-native
 * GET    /api/progress-photos/[id]
 * DELETE /api/progress-photos/[id]
 *
 * Uses admin client for DELETE — user_files RLS silently blocks
 * user-level deletes. User authorization is verified via
 * getSupabaseUser() + user.id in the WHERE clause.
 */

import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseUser } from '@/lib/supabase/supabase-data'
import { createAdminClient } from '@/lib/supabase/server'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { supabase, user } = await getSupabaseUser()

    const { data, error } = await supabase.from('user_files').select('*').eq('id', id).eq('user_id', user.id).single()
    if (error || !data) return NextResponse.json({ error: 'Photo not found' }, { status: 404 })

    return NextResponse.json({ photo: data })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({ error: 'Failed to fetch photo', details: msg }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { user } = await getSupabaseUser()

    // Use admin client — user_files RLS silently blocks user-level DELETE.
    // Query by ID only first (UUID primary key is unique), then verify ownership.
    const adminClient = createAdminClient()

    // Step 1: Find the record by ID only
    const { data: record } = await (adminClient
      .from('user_files') as any)
      .select('id, user_id, path, bucket')
      .eq('id', id)
      .maybeSingle()

    if (!record) {
      // Row doesn't exist — already deleted or invalid ID
      return NextResponse.json({ success: true, _alreadyGone: true })
    }

    // Step 2: Verify ownership
    if (record.user_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Step 3: Delete by ID only
    const { error: deleteError } = await (adminClient
      .from('user_files') as any)
      .delete()
      .eq('id', id)

    if (deleteError) throw deleteError

    // Step 4: Remove storage file (best-effort)
    if (record?.path && record?.bucket && !record.path.startsWith('data:')) {
      try {
        await adminClient.storage.from(record.bucket).remove([record.path])
      } catch { /* best-effort */ }
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({ error: 'Failed to delete photo', details: msg }, { status: 500 })
  }
}
