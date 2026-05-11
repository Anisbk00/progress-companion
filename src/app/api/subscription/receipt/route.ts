/**
 * POST /api/subscription/receipt
 *
 * Verifies Apple/Google in-app purchase receipts.
 *
 * Body: { provider: 'apple' | 'google', receipt: string, transactionId?: string }
 *
 * For now, stores the receipt data and marks the subscription as active.
 * Full receipt verification with Apple/Google APIs can be added later.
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
import { recordIAPPayment } from '@/lib/subscription/service'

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

    // ─── Record IAP Payment & Activate Subscription ────────────────
    // NOTE: Full receipt verification with Apple/Google APIs should
    // be implemented in production. For now, we trust the receipt
    // data from the authenticated device and store it.
    const subscription = await recordIAPPayment(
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

    // NOTE: Server-side receipt verification should be implemented before
    // processing high-value transactions at scale. Current implementation
    // trusts the authenticated device's receipt data.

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
