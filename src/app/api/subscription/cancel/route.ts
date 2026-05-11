/**
 * POST /api/subscription/cancel
 *
 * Cancels the user's subscription at the end of the current billing period.
 * The user retains access until the period ends.
 *
 * - Sets cancel_at_period_end = true in DB
 * - Cancels in Stripe if applicable
 * - Rate limited (distributed)
 *
 * @module api/subscription/cancel
 */

import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseUser } from '@/lib/supabase/supabase-data'
import {
  checkDistributedRateLimit,
  DISTRIBUTED_RATE_LIMITS,
  getClientIp,
} from '@/lib/distributed-rate-limit'
import {
  getActiveSubscriptionByUserId,
  updateSubscriptionStatus,
  cancelStripeSubscription,
} from '@/lib/subscription/service'

export async function POST(request: NextRequest) {
  try {
    // ─── Authentication ────────────────────────────────────────────
    const { user } = await getSupabaseUser()

    // ─── Rate Limiting ────────────────────────────────────────────
    const ip = getClientIp(request)
    const rateLimitResult = await checkDistributedRateLimit(ip, {
      ...DISTRIBUTED_RATE_LIMITS.API_STANDARD,
      maxRequests: 5,
      message: 'Too many cancel attempts. Please try again later.',
      prefix: 'subscription-cancel',
    })
    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: 'Too many cancel attempts. Please try again later.', code: 'RATE_LIMITED' },
        { status: 429 }
      )
    }

    // ─── Verify Active Subscription Exists ────────────────────────
    const subscription = await getActiveSubscriptionByUserId(user.id)
    if (!subscription) {
      return NextResponse.json(
        { error: 'No active subscription found', code: 'NO_SUBSCRIPTION' },
        { status: 404 }
      )
    }

    // ─── Cancel in DB ─────────────────────────────────────────────
    await updateSubscriptionStatus(user.id, 'canceled', {
      cancel_at_period_end: true,
      canceled_at: new Date().toISOString(),
    })

    // ─── Cancel in Stripe ─────────────────────────────────────────
    if (subscription.stripe_subscription_id) {
      await cancelStripeSubscription(subscription.stripe_subscription_id)
    }

    return NextResponse.json({ success: true })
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
