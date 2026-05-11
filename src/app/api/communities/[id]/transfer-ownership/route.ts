import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/api-security'
import { CommunityService } from '@/lib/community/service'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user } = await requireAuth(request)
    const { id } = await params
    const body = await request.json()
    const { targetUserId } = body

    if (!targetUserId || typeof targetUserId !== 'string') {
      return NextResponse.json({ error: 'targetUserId is required' }, { status: 400 })
    }

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const result = await CommunityService.transferOwnership(user.id, id, targetUserId)
    return NextResponse.json(result)
  } catch (error: any) {
    if (error?.status === 403) {
      return NextResponse.json({ error: 'Only the owner can transfer ownership' }, { status: 403 })
    }
    if (error?.status === 404) {
      return NextResponse.json({ error: error.message }, { status: 404 })
    }
    if (error?.status === 400) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
