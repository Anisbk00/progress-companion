/**
 * Database Migration API
 * 
 * Checks and applies pending migrations to the Supabase database.
 * SECURITY: Requires admin authentication
 * 
 * GET /api/admin/migrate - Check migration status
 * POST /api/admin/migrate - Apply migrations
 */

import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { requireAuth } from '@/lib/supabase/server';
import { isAdmin } from '@/lib/api-security';

/**
 * Check if authenticated user has admin privileges.
 * Uses the single source of truth from api-security.ts.
 */
async function requireAdmin(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    
    // Delegate to centralized admin check
    if (!isAdmin(user.email)) {
      return { authorized: false, error: 'Admin access required' };
    }
    
    return { authorized: true, user };
  } catch (error) {
    return { 
      authorized: false, 
      error: error instanceof Error ? error.message : 'Authentication required' 
    };
  }
}

export async function GET(request: NextRequest) {
  const authResult = await requireAdmin(request);
  if (!authResult.authorized) {
    return NextResponse.json({ error: authResult.error }, { status: 401 });
  }
  
  try {
    const adminClient = createAdminClient();
    
    // Check if setup columns exist by trying to select
    const { data, error } = await adminClient
      .from('user_settings')
      .select('setup_completed, setup_completed_at, setup_skipped, last_suggestion_at')
      .limit(1);
    
    if (error) {
      return NextResponse.json({
        migrated: false,
        error: 'Setup tracking fields do not exist',
      });
    }

    return NextResponse.json({
      migrated: true,
      message: 'Setup tracking fields exist',
    });
  } catch (error) {
    return NextResponse.json({
      migrated: false,
      error: 'Migration check failed',
    });
  }
}
