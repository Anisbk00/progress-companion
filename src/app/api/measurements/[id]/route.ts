/**
 * Measurements API — Individual measurement operations
 * DELETE /api/measurements/[id] — delete a measurement
 */

import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseUser } from '@/lib/supabase/supabase-data'

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { supabase, user } = await getSupabaseUser()
    const { id } = await params

    if (!id) {
      return NextResponse.json({ error: 'Measurement ID required' }, { status: 400 })
    }

    // Ensure user can only delete their own measurements
    const { error } = await supabase
      .from('body_metrics')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) throw error

    return NextResponse.json({ success: true, deleted: id })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    if (msg === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    return NextResponse.json(
      { error: 'Failed to delete measurement', details: msg },
      { status: 500 }
    )
  }
}
