/**
 * POST /api/subscription/webhook
 *
 * Handles Stripe webhook events for subscription lifecycle.
 *
 * Supported events:
 * - checkout.session.completed  → Activate subscription
 * - customer.subscription.updated → Update status/period
 * - customer.subscription.deleted → Mark as expired
 * - invoice.payment_failed       → Mark as past_due
 *
 * SECURITY:
 * - Verifies Stripe webhook signature using STRIPE_WEBHOOK_SECRET
 * - NEVER trusts client data — all state comes from Stripe
 * - ALWAYS returns 200 (even on processing errors) to prevent retries
 * - Uses raw body for signature verification
 *
 * @module api/subscription/webhook
 */

import { NextRequest, NextResponse } from 'next/server'
import {
  handleCheckoutCompleted,
  handleSubscriptionUpdated,
  handleSubscriptionDeleted,
  handlePaymentFailed,
} from '@/lib/subscription/service'

// ═══════════════════════════════════════════════════════════════
// POST Handler
// ═══════════════════════════════════════════════════════════════

export async function POST(request: NextRequest) {
  // SECURITY: Always return 200 to prevent Stripe retries, even on errors.
  // Stripe will retry 5xx responses. For webhook processing errors,
  // we log the issue and investigate manually.
  try {
    // ─── Check Webhook Configuration ──────────────────────────────
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
    if (!webhookSecret) {
      return NextResponse.json({ received: true }, { status: 200 })
    }

    // ─── Get Raw Body for Signature Verification ──────────────────
    const body = await request.text()
    const signature = request.headers.get('stripe-signature')

    if (!signature) {
      return NextResponse.json({ received: true }, { status: 200 })
    }

    // ─── Verify Signature & Construct Event ───────────────────────
    let event: any
    try {
      const Stripe = (await import('stripe')).default
      event = Stripe.webhooks.constructEvent(body, signature, webhookSecret)
    } catch (err: any) {
      // SECURITY: Return 400 for bad signatures (Stripe will NOT retry)
      return NextResponse.json(
        { error: 'Invalid signature', code: 'INVALID_SIGNATURE' },
        { status: 400 }
      )
    }

    // ─── Handle Events ────────────────────────────────────────────
    const eventType = event.type
    const data = event.data.object

    switch (eventType) {
      case 'checkout.session.completed': {
        await handleCheckoutCompleted(
          data.subscription,
          data.customer,
          data.metadata?.user_id,
          data.metadata?.plan,
          data.metadata?.interval,
          // Period info comes from the subscription object, not the session
          0, // Will be populated via subscription.updated event
          0
        )
        break
      }

      case 'customer.subscription.updated': {
        await handleSubscriptionUpdated(
          data.id,
          data.status,
          data.current_period_start,
          data.current_period_end,
          data.cancel_at_period_end
        )
        break
      }

      case 'customer.subscription.deleted': {
        await handleSubscriptionDeleted(data.id)
        break
      }

      case 'invoice.payment_failed': {
        if (data.subscription) {
          await handlePaymentFailed(data.subscription)
        }
        break
      }

      default:
    }

    return NextResponse.json({ received: true }, { status: 200 })
  } catch (error) {
    // SECURITY: ALWAYS return 200 to prevent Stripe retries.
    // Log the error for manual investigation.
    return NextResponse.json({ received: true }, { status: 200 })
  }
}
