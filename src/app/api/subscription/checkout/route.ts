/**
 * POST /api/subscription/checkout
 *
 * Creates a Stripe Checkout session for upgrading to Pro or Elite.
 *
 * Body: { plan: 'pro' | 'elite', interval: 'month' | 'year' }
 * Returns: { sessionId, url }
 *
 * Security:
 * - Authenticated via getSupabaseUser
 * - Rate limited (distributed)
 * - Validates no active subscription exists
 * - Zod-validated input
 *
 * @module api/subscription/checkout
 */

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getSupabaseUser } from '@/lib/supabase/supabase-data'
import { createAdminClient } from '@/lib/supabase/server'
import {
  checkDistributedRateLimit,
  DISTRIBUTED_RATE_LIMITS,
  getClientIp,
} from '@/lib/distributed-rate-limit'
import {
  getActiveSubscriptionByUserId,
  getOrCreateStripeCustomer,
  createCheckoutSession,
  isStripeConfigured,
} from '@/lib/subscription/service'
import type { PlanId, BillingInterval } from '@/lib/subscription/types'

// ═══════════════════════════════════════════════════════════════
// Validation
// ═══════════════════════════════════════════════════════════════

const CheckoutBodySchema = z.object({
  plan: z.enum(['pro', 'elite']),
  interval: z.enum(['month', 'year']),
}).strict()

type CheckoutBody = z.infer<typeof CheckoutBodySchema>

// ═══════════════════════════════════════════════════════════════
// POST Handler
// ═══════════════════════════════════════════════════════════════

export async function POST(request: NextRequest) {
  try {
    // ─── Authentication ────────────────────────────────────────────
    const { user } = await getSupabaseUser()

    // ─── Rate Limiting ────────────────────────────────────────────
    const ip = getClientIp(request)
    const rateLimitResult = await checkDistributedRateLimit(ip, {
      ...DISTRIBUTED_RATE_LIMITS.API_STANDARD,
      maxRequests: 10,
      message: 'Too many checkout attempts. Please try again later.',
      prefix: 'checkout',
    })
    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: rateLimitResult.lockout ? 'Account temporarily locked' : 'Too many checkout attempts. Please try again later.', code: 'RATE_LIMITED' },
        { status: 429 }
      )
    }

    // ─── Stripe Configuration Check ───────────────────────────────
    if (!isStripeConfigured()) {
      return NextResponse.json(
        { error: 'Payments not configured', code: 'PAYMENTS_NOT_CONFIGURED' },
        { status: 503 }
      )
    }

    // ─── Validate Body ────────────────────────────────────────────
    let body: CheckoutBody
    try {
      const raw = await request.json()
      const parseResult = CheckoutBodySchema.safeParse(raw)
      if (!parseResult.success) {
        return NextResponse.json(
          { error: 'Invalid input', details: parseResult.error.flatten(), code: 'VALIDATION_ERROR' },
          { status: 400 }
        )
      }
      body = parseResult.data
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON body', code: 'INVALID_JSON' },
        { status: 400 }
      )
    }

    // ─── Check for Active Subscription ────────────────────────────
    const existingSub = await getActiveSubscriptionByUserId(user.id)
    if (existingSub) {
      return NextResponse.json(
        { error: 'You already have an active subscription. Manage it in your account settings.', code: 'ALREADY_SUBSCRIBED' },
        { status: 409 }
      )
    }

    // ─── Get or Create Stripe Customer ────────────────────────────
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
        { error: 'Failed to create billing account. Please try again.', code: 'CUSTOMER_CREATE_FAILED' },
        { status: 500 }
      )
    }

    // ─── Create Checkout Session ──────────────────────────────────
    const origin = request.headers.get('origin') || process.env.NEXT_PUBLIC_APP_URL || ''
    const successUrl = `${origin}/settings?checkout=success`
    const cancelUrl = `${origin}/pricing?checkout=canceled`

    const session = await createCheckoutSession(
      customerId,
      user.id,
      body.plan as PlanId,
      body.interval as BillingInterval,
      successUrl,
      cancelUrl
    )

    if (!session) {
      return NextResponse.json(
        { error: 'Failed to create checkout session. Please try again.', code: 'CHECKOUT_CREATE_FAILED' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      sessionId: session.sessionId,
      url: session.url,
    })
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
