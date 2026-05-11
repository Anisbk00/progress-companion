/**
 * GET /api/subscription/manage
 *
 * Returns a Stripe Customer Portal URL for managing the user's
 * subscription (update payment method, view invoices, cancel, etc.)
 *
 * Security:
 * - Authenticated via getSupabaseUser
 * - Requires STRIPE_SECRET_KEY
 *
 * @module api/subscription/manage
 */

import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseUser } from '@/lib/supabase/supabase-data'
import {
  getOrCreateStripeCustomer,
  createPortalSession,
  isStripeConfigured,
} from '@/lib/subscription/service'

export async function GET(request: NextRequest) {
  try {
    // ─── Authentication ────────────────────────────────────────────
    const { user } = await getSupabaseUser()

    // ─── Stripe Configuration Check ───────────────────────────────
    if (!isStripeConfigured()) {
      return NextResponse.json(
        { error: 'Payments not configured', code: 'PAYMENTS_NOT_CONFIGURED' },
        { status: 503 }
      )
    }

    // ─── Get or Create Stripe Customer ────────────────────────────
    const { createAdminClient } = await import('@/lib/supabase/server')
    const admin = createAdminClient()
    const { data: profile } = await admin
      .from('profiles' as any)
      .select('email, name')
      .eq('id', user.id)
      .maybeSingle() as any

    const email = profile?.email || user.email || null
    const name = profile?.name || user.user_metadata?.name || null

    const customerId = await getOrCreateStripeCustomer(user.id, email, name)
    if (!customerId) {
      return NextResponse.json(
        { error: 'No billing account found. Please start a subscription first.', code: 'NO_CUSTOMER' },
        { status: 404 }
      )
    }

    // ─── Create Portal Session ────────────────────────────────────
    const origin = request.headers.get('origin') || process.env.NEXT_PUBLIC_APP_URL || ''
    const returnUrl = `${origin}/settings`

    const portalUrl = await createPortalSession(customerId, returnUrl)
    if (!portalUrl) {
      return NextResponse.json(
        { error: 'Failed to open billing portal. Please try again.', code: 'PORTAL_FAILED' },
        { status: 500 }
      )
    }

    return NextResponse.json({ url: portalUrl })
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return NextResponse.json(
        { error: 'Authentication required', code: 'UNAUTHORIZED' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    )
  }
}
