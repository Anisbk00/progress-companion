/**
 * GET /api/subscription
 *
 * Returns the current user's subscription info, plan details,
 * feature access summary, and usage limits.
 *
 * If no subscription exists, returns free tier defaults.
 *
 * @module api/subscription
 */

import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseUser } from '@/lib/supabase/supabase-data'
import {
  getSubscriptionByUserId,
  getPlanDefinition,
  getFeaturesForPlan,
  getLimitsForPlan,
} from '@/lib/subscription/service'
import type { SubscriptionResponse } from '@/lib/subscription/types'

export async function GET(_request: NextRequest) {
  try {
    const { user } = await getSupabaseUser()

    const subscription = await getSubscriptionByUserId(user.id)

    // Determine effective plan
    const planId = subscription?.status === 'active' || subscription?.status === 'trialing'
      ? subscription.plan_id
      : 'free'

    const plan = getPlanDefinition(planId)
    const features = getFeaturesForPlan(planId)
    const limits = getLimitsForPlan(planId)

    const response: SubscriptionResponse = {
      subscription,
      plan,
      features,
      limits,
    }

    return NextResponse.json(response)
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
