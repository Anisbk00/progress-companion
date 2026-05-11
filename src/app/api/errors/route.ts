/**
 * Errors API — lightweight client-side error reporting
 * POST /api/errors — log a client error
 *
 * SECURITY: Requires authentication. Rate-limited (5 req/min per IP) to prevent abuse/spam.
 * Auth is checked via the middleware-set x-auth-status header first (lightweight),
 * then falls back to a full Supabase session check.
 */

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { checkDistributedRateLimit, getClientIp, distributedRateLimitExceededResponse, DISTRIBUTED_RATE_LIMITS } from '@/lib/distributed-rate-limit'
import { createSecureApiResponse } from '@/lib/api-security'
import { getSupabaseUser } from '@/lib/supabase/auth-helpers'

export async function POST(request: NextRequest) {
  // SECURITY: Require authentication before accepting error reports
  // First try the lightweight middleware-set header check
  const authError = createSecureApiResponse(request)
  if (authError) {
    // Fallback to full session check (covers cases where middleware header isn't set yet)
    const user = await getSupabaseUser()
    if (!user) {
      return NextResponse.json({ logged: false, error: 'Authentication required' }, { status: 401 })
    }
  }

  // SECURITY: Rate limit error reports — 5 per minute per IP
  const ip = getClientIp(request)
  const rateResult = await checkDistributedRateLimit(ip, {
    windowMs: 60 * 1000,
    maxRequests: 5,
    blockDurationMs: 5 * 60 * 1000,
    prefix: 'errors',
    message: 'Too many error reports. Please try again later.',
  })
  if (!rateResult.success) {
    return distributedRateLimitExceededResponse(rateResult, {
      prefix: 'errors',
      message: 'Too many error reports. Please try again later.',
    })
  }

  try {
    // Strict schema: only allow safe fields
    const ErrorReportSchema = z.object({
      message: z.string().max(1024),
      stack: z.string().max(4096).optional(),
      url: z.string().url().max(2048).optional(),
      userAgent: z.string().max(512).optional(),
      timestamp: z.string().max(32).optional(),
      extra: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional()
    }).strict()

    let body: any
    try {
      body = await request.json()
    } catch {
      return NextResponse.json({ logged: false, error: 'Invalid JSON body' }, { status: 400 })
    }
    const parseResult = ErrorReportSchema.safeParse(body)
    if (!parseResult.success) {
      return NextResponse.json({ logged: false, error: 'Invalid input', details: parseResult.error.flatten() }, { status: 400 })
    }
    // Sanitize all strings (trim)
    const safe = parseResult.data as Record<string, unknown>
    for (const k of Object.keys(safe)) {
      if (typeof safe[k] === 'string') safe[k] = (safe[k] as string).trim()
    }
    import('@/lib/logger').then(({ logger }) => {
      logger.error('Client error reported', null, { safe });
    }).catch(() => {});
    import('@/lib/error-monitoring').then(({ captureError }) => {
      captureError(new Error('Client error reported'), {
        category: 'client',
        additionalData: safe,
      });
    }).catch(() => {});
    return NextResponse.json({ logged: true })
  } catch {
    return NextResponse.json({ logged: false }, { status: 500 })
  }
}
