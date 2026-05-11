/**
 * Supabase Sign In API Route
 * 
 * Handles user login with Supabase authentication.
 * Authenticates user and sets session cookies.
 * 
 * Security Features:
 * - Distributed rate limiting (persists across restarts)
 * - Failed attempt tracking with lockout (IP-based)
 * - Email-based brute force protection (graduated cooldowns)
 * 
 * @module api/auth/signin
 */

import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import {
  checkDistributedRateLimit,
  recordDistributedFailedAttempt,
  resetDistributedFailedAttempts,
  getDistributedRateLimitHeaders,
  getClientIp,
  DISTRIBUTED_RATE_LIMITS,
} from '@/lib/distributed-rate-limit'
import {
  getOrCreateRequestId,
  getRequestIdHeaders,
  createRequestContext,
  withRequestId,
} from '@/lib/request-id'
import { logger } from '@/lib/logger'

// ═══════════════════════════════════════════════════════════════
// Email-Based Brute Force Protection
// ═══════════════════════════════════════════════════════════════
//
// Prevents credential stuffing attacks where an attacker uses many
// different IPs to brute-force a single email account. IP-based
// rate limiting alone cannot stop this pattern.
//
// Graduated cooldowns:
//   5 failed attempts  → 5 minute cooldown
//  10 failed attempts  → 30 minute cooldown

interface EmailFailedAttempt {
  count: number
  lastAttemptAt: number
  lockedUntil: number | null
}

const emailFailedAttempts = new Map<string, EmailFailedAttempt>()
const EMAIL_LOCKOUT_MAX_ENTRIES = 10000

// Cleanup stale entries periodically
function cleanupEmailLockoutMap() {
  if (emailFailedAttempts.size < EMAIL_LOCKOUT_MAX_ENTRIES) return
  const now = Date.now()
  for (const [key, entry] of emailFailedAttempts) {
    // Remove entries where lockout has expired and last attempt was > 1 hour ago
    if ((!entry.lockedUntil || entry.lockedUntil < now) && entry.lastAttemptAt < now - 60 * 60 * 1000) {
      emailFailedAttempts.delete(key)
    }
  }
  // If still over limit, evict oldest entries
  if (emailFailedAttempts.size >= EMAIL_LOCKOUT_MAX_ENTRIES) {
    const entries = [...emailFailedAttempts.entries()]
      .sort((a, b) => a[1].lastAttemptAt - b[1].lastAttemptAt)
    for (let i = 0; i < 1000 && i < entries.length; i++) {
      emailFailedAttempts.delete(entries[i][0])
    }
  }
}

function checkEmailLockout(email: string): { locked: boolean; lockedUntil: number | null; cooldownMinutes: number } {
  cleanupEmailLockoutMap()
  const entry = emailFailedAttempts.get(email)
  if (!entry || !entry.lockedUntil) {
    return { locked: false, lockedUntil: null, cooldownMinutes: 0 }
  }
  if (Date.now() < entry.lockedUntil) {
    const remainingMs = entry.lockedUntil - Date.now()
    return { locked: true, lockedUntil: entry.lockedUntil, cooldownMinutes: Math.ceil(remainingMs / 60000) }
  }
  // Lockout expired — allow but keep the count (will reset on next window)
  return { locked: false, lockedUntil: null, cooldownMinutes: 0 }
}

function recordEmailFailedAttempt(email: string): { locked: boolean; lockedUntil: number; remaining: number } {
  cleanupEmailLockoutMap()
  const now = Date.now()
  let entry = emailFailedAttempts.get(email)

  if (!entry) {
    entry = { count: 1, lastAttemptAt: now, lockedUntil: null }
    emailFailedAttempts.set(email, entry)
    return { locked: false, lockedUntil: 0, remaining: 4 }
  }

  entry.count++
  entry.lastAttemptAt = now

  // Graduated lockout: 5 attempts → 5 min, 10 attempts → 30 min
  if (entry.count >= 10) {
    entry.lockedUntil = now + 30 * 60 * 1000 // 30 minutes
    return { locked: true, lockedUntil: entry.lockedUntil, remaining: 0 }
  }
  if (entry.count >= 5) {
    entry.lockedUntil = now + 5 * 60 * 1000 // 5 minutes
    return { locked: true, lockedUntil: entry.lockedUntil, remaining: 10 - entry.count }
  }

  return { locked: false, lockedUntil: 0, remaining: 5 - entry.count }
}

function resetEmailFailedAttempts(email: string): void {
  emailFailedAttempts.delete(email)
}

// ═══════════════════════════════════════════════════════════════
// Validation Helpers
// ═══════════════════════════════════════════════════════════════

function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// ═══════════════════════════════════════════════════════════════
// POST /api/auth/signin
// ═══════════════════════════════════════════════════════════════

export async function POST(request: NextRequest) {
  const requestId = getOrCreateRequestId(request.headers)
  const requestContext = createRequestContext(requestId, request)
  const ip = getClientIp(request)
  
  return withRequestId(requestId, async () => {
    const startTime = Date.now()
    
    try {
      // ─── Distributed Rate Limiting ─────────────────────────────────────────
      const rateLimitResult = await checkDistributedRateLimit(ip, DISTRIBUTED_RATE_LIMITS.AUTH_STRICT)
      
      if (!rateLimitResult.success) {
        logger.warn('Sign in rate limit exceeded', {
          requestId,
          context: { ip: requestContext.ip, blocked: rateLimitResult.blocked, lockout: rateLimitResult.lockout },
        })
        
        return NextResponse.json(
          { 
            error: rateLimitResult.lockout 
              ? `Account temporarily locked. Please try again in ${Math.ceil(rateLimitResult.retryAfter / 60000)} minutes.`
              : DISTRIBUTED_RATE_LIMITS.AUTH_STRICT.message,
            requestId,
            code: rateLimitResult.lockout ? 'LOCKOUT' : 'RATE_LIMITED',
            retryAfter: rateLimitResult.retryAfter,
          },
          { 
            status: 429,
            headers: {
              ...getDistributedRateLimitHeaders(rateLimitResult, DISTRIBUTED_RATE_LIMITS.AUTH_STRICT),
              ...getRequestIdHeaders(requestId),
            },
          }
        )
      }
      

      // Strict Zod validation
      let body: any
      try {
        body = await request.json()
      } catch (e) {
        return NextResponse.json({ error: 'Invalid JSON body', requestId }, { status: 400, headers: getRequestIdHeaders(requestId) })
      }
      const { AuthSigninSchema } = await import('@/lib/validation')
      const parseResult = AuthSigninSchema.safeParse(body)
      if (!parseResult.success) {
        return NextResponse.json({
          error: 'Invalid input',
          details: parseResult.error.flatten(),
          requestId
        }, { status: 400, headers: getRequestIdHeaders(requestId) })
      }
      body = parseResult.data
      // Extra: sanitize all strings (trim)
      for (const k of Object.keys(body)) {
        if (typeof body[k] === 'string') body[k] = body[k].trim()
      }
      const { email, password } = body

      // ─── Email-Based Brute Force Check ───────────────────────────────
      // Prevents credential stuffing: attacker using many IPs to target one account
      const normalizedEmail = email.toLowerCase().trim()
      const emailLockout = checkEmailLockout(normalizedEmail)
      if (emailLockout.locked) {
        logger.warn('Sign in blocked — email lockout', {
          requestId,
          context: { email: normalizedEmail, cooldownMinutes: emailLockout.cooldownMinutes },
        })
        return NextResponse.json(
          {
            error: `Too many failed login attempts for this account. Please try again in ${emailLockout.cooldownMinutes} minutes.`,
            requestId,
            code: 'EMAIL_LOCKOUT',
            retryAfter: emailLockout.cooldownMinutes * 60 * 1000,
          },
          {
            status: 429,
            headers: {
              'Retry-After': (emailLockout.cooldownMinutes * 60).toString(),
              ...getRequestIdHeaders(requestId),
            },
          }
        )
      }

      // ─── Create Supabase Client ──────────────────────────────────
      const supabase = await createClient()

      // ─── Sign In with Supabase ───────────────────────────────────
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      })

      if (error) {
        // Record failed attempt for IP-based lockout tracking
        const failedResult = await recordDistributedFailedAttempt(ip, DISTRIBUTED_RATE_LIMITS.AUTH_STRICT)
        
        // Record failed attempt for email-based brute force protection
        const emailFailedResult = recordEmailFailedAttempt(normalizedEmail)
        
        logger.warn('Supabase sign in error', {
          requestId,
          context: { 
            email: email.toLowerCase(),
            errorCode: error.status,
            errorMessage: error.message,
            failedAttemptsRemaining: failedResult.remaining,
          },
        })

        // Handle specific Supabase errors
        if (error.message.includes('Invalid login credentials') || 
            error.message.includes('invalid_credentials')) {
          return NextResponse.json(
            { 
              error: failedResult.lockout 
                ? 'Too many failed attempts. Account temporarily locked.'
                : `Invalid email or password. ${failedResult.remaining} attempts remaining.`,
              requestId,
              remainingAttempts: failedResult.remaining,
            },
            { 
              status: 401,
              headers: getRequestIdHeaders(requestId),
            }
          )
        }

        if (error.message.includes('Email not confirmed') || 
            error.message.includes('email_not_confirmed')) {
          return NextResponse.json(
            { 
              error: 'Please verify your email before signing in. Check your inbox for the verification link.',
              requestId,
              needsVerification: true,
            },
            { 
              status: 403,
              headers: getRequestIdHeaders(requestId),
            }
          )
        }

        if (error.message.includes('too many requests') || 
            error.message.includes('over_request_rate_limit')) {
          return NextResponse.json(
            { error: 'Too many login attempts. Please wait a moment and try again.', requestId },
            { 
              status: 429,
              headers: getRequestIdHeaders(requestId),
            }
          )
        }

        return NextResponse.json(
          { error: error.message || 'Failed to sign in', requestId },
          { 
            status: error.status || 500,
            headers: getRequestIdHeaders(requestId),
          }
        )
      }

      // ─── Reset failed attempts on success ─────────────────────────────────
      await resetDistributedFailedAttempts(ip, DISTRIBUTED_RATE_LIMITS.AUTH_STRICT)
      resetEmailFailedAttempts(normalizedEmail)

      // ─── Log Success ───────────────────────────────────────────
      logger.auth('signin_success', {
        userId: data.user?.id,
        email: email.toLowerCase(),
        success: true,
      })
      
      logger.performance('signin', Date.now() - startTime)

      // ─── Return Success ───────────────────────────────────────────
      // SECURITY: Never expose tokens in API responses
      // Session is automatically managed via HTTP-only cookies by Supabase
      return NextResponse.json({
        success: true,
        message: 'Signed in successfully',
        requestId,
        user: {
          id: data.user.id,
          email: data.user.email,
          name: data.user.user_metadata?.name || null,
          avatar_url: data.user.user_metadata?.avatar_url || null,
        },
        session: {
          // Only expose non-sensitive session metadata
          expires_at: data.session.expires_at,
        },
      }, {
        headers: {
          ...getDistributedRateLimitHeaders(rateLimitResult, DISTRIBUTED_RATE_LIMITS.AUTH_STRICT),
          ...getRequestIdHeaders(requestId),
        },
      })

    } catch (error) {
      logger.error('Sign in error', error, {
        requestId,
        context: { duration: Date.now() - startTime },
      })
      
      return NextResponse.json(
        { error: 'An unexpected error occurred. Please try again.', requestId },
        { 
          status: 500,
          headers: getRequestIdHeaders(requestId),
        }
      )
    }
  })
}
