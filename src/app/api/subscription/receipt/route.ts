/**
 * POST /api/subscription/receipt
 *
 * Verifies Apple/Google in-app purchase receipts.
 *
 * Body: { provider: 'apple' | 'google', receipt: string, transactionId?: string }
 *
 * Verifies receipts server-side with Apple/Google APIs before processing.
 * Falls back to trusting client data when verification env vars are not configured.
 *
 * Records the payment in the payments table.
 *
 * @module api/subscription/receipt
 */

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getSupabaseUser } from '@/lib/supabase/supabase-data'
import {
  checkDistributedRateLimit,
  DISTRIBUTED_RATE_LIMITS,
  getClientIp,
} from '@/lib/distributed-rate-limit'
import { recordIAPPayment, updateSubscription } from '@/lib/subscription/service'
import { verifyIAPReceipt } from '@/lib/subscription/iap-verification'

// ═══════════════════════════════════════════════════════════════
// Validation
// ═══════════════════════════════════════════════════════════════

const ReceiptBodySchema = z.object({
  provider: z.enum(['apple', 'google']),
  receipt: z.string().min(10, 'Receipt data is too short'),
  transactionId: z.string().optional(),
  plan: z.enum(['pro', 'elite']).default('pro'),
}).strict()

type ReceiptBody = z.infer<typeof ReceiptBodySchema>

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
      message: 'Too many receipt verification attempts. Please try again later.',
      prefix: 'receipt-verify',
    })
    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: 'Too many receipt verification attempts. Please try again later.', code: 'RATE_LIMITED' },
        { status: 429 }
      )
    }

    // ─── Validate Body ────────────────────────────────────────────
    let body: ReceiptBody
    try {
      const raw = await request.json()
      const parseResult = ReceiptBodySchema.safeParse(raw)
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

    // ─── Verify Receipt with Apple/Google Servers ────────────────
    let verifiedExpiresDate: string | undefined
    const verificationResult = await verifyIAPReceipt(
      body.provider,
      body.receipt,
      body.transactionId
    )

    if (verificationResult.error &&
        (verificationResult.error.includes('not configured'))) {
      // Graceful degradation: env vars not set, log warning but continue
      // so development flow is not broken.
      console.warn(
        `[IAP] Receipt verification skipped for ${body.provider}: ${verificationResult.error}. ` +
        'Configure APPLE_SHARED_SECRET / GOOGLE_SERVICE_ACCOUNT_JSON to enable verification.'
      )
    } else if (!verificationResult.verified) {
      // Verification was attempted and failed — reject the receipt
      return NextResponse.json(
        {
          error: verificationResult.error ?? 'Receipt verification failed',
          code: 'RECEIPT_INVALID',
        },
        { status: 400 }
      )
    } else {
      // Verification succeeded — use the verified data
      verifiedExpiresDate = verificationResult.expiresDate
    }

    // ─── Record IAP Payment & Activate Subscription ────────────────
    let subscription = await recordIAPPayment(
      user.id,
      body.provider,
      body.receipt,
      body.transactionId,
      body.plan
    )

    if (!subscription) {
      return NextResponse.json(
        { error: 'Failed to process receipt. Please try again.', code: 'RECEIPT_FAILED' },
        { status: 500 }
      )
    }

    // If verification provided a real expiry date, update the subscription
    // period_end instead of using the hardcoded 30-day default from recordIAPPayment.
    if (verifiedExpiresDate) {
      subscription = await updateSubscription(user.id, {
        current_period_end: verifiedExpiresDate,
      })
    }

    return NextResponse.json({
      success: true,
      subscription: {
        plan: subscription.plan_id,
        status: subscription.status,
        provider: subscription.provider,
      },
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
