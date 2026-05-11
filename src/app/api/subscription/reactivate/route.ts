/**
 * POST /api/subscription/reactivate
 *
 * Reactivates a previously canceled subscription that is still within
 * its billing period (cancel_at_period_end was set to true).
 *
 * - Sets cancel_at_period_end = false in DB
 * - Reactivates in Stripe if applicable
 * - Rate limited (distributed)
 *
 * @module api/subscription/reactivate
 */

import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseUser } from '@/lib/supabase/supabase-data'
import {
  checkDistributedRateLimit,
  DISTRIBUTED_RATE_LIMITS,
  getClientIp,
} from '@/lib/distributed-rate-limit'
import {
  getSubscriptionByUserId,
  updateSubscriptionStatus,
  reactivateStripeSubscription,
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
      message: 'Too many reactivation attempts. Please try again later.',
      prefix: 'subscription-reactivate',
    })
    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: 'Too many reactivation attempts. Please try again later.', code: 'RATE_LIMITED' },
        { status: 429 }
      )
    }

    // ─── Verify Subscription Exists with cancel_at_period_end ─────
    const subscription = await getSubscriptionByUserId(user.id)
    if (!subscription) {
      return NextResponse.json(
        { error: 'No subscription found', code: 'NO_SUBSCRIPTION' },
        { status: 404 }
      )
    }

    if (!subscription.cancel_at_period_end) {
      return NextResponse.json(
        { error: 'Subscription is not scheduled for cancellation', code: 'NOT_CANCELED' },
        { status: 400 }
      )
    }

    // ─── Reactivate in DB ─────────────────────────────────────────
    await updateSubscriptionStatus(user.id, 'active', {
      cancel_at_period_end: false,
      canceled_at: null,
    })

    // ─── Reactivate in Stripe ─────────────────────────────────────
    if (subscription.stripe_subscription_id) {
      await reactivateStripeSubscription(subscription.stripe_subscription_id)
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
