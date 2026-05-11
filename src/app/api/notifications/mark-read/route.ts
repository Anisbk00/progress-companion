/**
 * Mark All Notifications as Read API Route
 * 
 * POST: Mark all notifications as read for the authenticated user
 * 
 * @module app/api/notifications/mark-read/route
 */

import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/supabase/server';
import NotificationService from '@/lib/notifications/notification-service';

export async function POST(request: Request) {
  try {
    const user = await requireAuth(request);

    await NotificationService.markAllAsRead(user.id);

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json(
      { error: 'Failed to mark all as read' },
      { status: 500 }
    );
  }
}
