/**
 * Subscription Service
 *
 * Server-side CRUD operations for subscriptions and payments.
 * Uses the Supabase admin client because auth is verified at the API route level.
 *
 * IMPORTANT: This module must only be imported in server-side code (API routes,
 * server components, server actions). Never import in client components.
 *
 * @module lib/subscription/service
 */

import { createAdminClient } from '@/lib/supabase/server';
import type {
  Subscription,
  SubscriptionUpdate,
  Payment,
  PaymentInsert,
  PaymentProvider,
  PlanTier,
  PlanId,
  FeatureAccess,
  UsageLimits,
  PlanDefinition,
} from './types';
import { PLANS, FREE_TIER_FEATURES, PRO_FEATURES, ELITE_FEATURES, FREE_TIER_LIMITS, PRO_LIMITS, ELITE_LIMITS } from './types';
import { getEffectivePlan } from './feature-gate';

// ============================================================================
// Custom Error
// ============================================================================

class SubscriptionServiceError extends Error {
  status: number;
  constructor(message: string, status: number = 500) {
    super(message);
    this.name = 'SubscriptionServiceError';
    this.status = status;
  }
}

// ============================================================================
// Stripe Lazy Loader
// ============================================================================

let _stripe: any = null;

async function getStripe() {
  if (!_stripe) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) return null;
    const Stripe = (await import('stripe')).default;
    _stripe = new Stripe(key);
  }
  return _stripe;
}

// ============================================================================
// Subscription CRUD
// ============================================================================

/**
 * Fetch the current subscription for a user.
 * Returns null if the user has no subscription record.
 */
export async function getSubscription(
  userId: string
): Promise<Subscription | null> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    // Table might not exist yet — degrade gracefully
    if (
      error.message?.includes('does not exist') ||
      error.message?.includes('relation')
    ) {
      return null;
    }
    throw new SubscriptionServiceError(
      `Failed to fetch subscription: ${error.message}`,
      500
    );
  }

  return (data as Subscription) ?? null;
}

/**
 * Alias for getSubscription — used by API routes.
 */
export const getSubscriptionByUserId = getSubscription;

/**
 * Fetch subscription only if it's active or trialing.
 * Returns null otherwise.
 */
export async function getActiveSubscriptionByUserId(
  userId: string
): Promise<Subscription | null> {
  const sub = await getSubscription(userId);
  if (!sub) return null;
  if (sub.status !== 'active' && sub.status !== 'trialing') return null;
  return sub;
}

/**
 * Create a new subscription for a user.
 * If the user already has an active subscription, it will be updated instead.
 */
export async function createSubscription(
  userId: string,
  plan: PlanTier,
  provider: PaymentProvider,
  options?: {
    periodStart?: string;
    periodEnd?: string;
    stripeCustomerId?: string | null;
    stripeSubscriptionId?: string | null;
    appleOriginalTransactionId?: string | null;
    googlePurchaseToken?: string | null;
    trialStart?: string | null;
    trialEnd?: string | null;
  }
): Promise<Subscription> {
  const supabase = createAdminClient();

  const now = new Date().toISOString();
  const status = options?.trialStart && options?.trialEnd ? 'trialing' : 'active';

  const insertPayload: Record<string, unknown> = {
    user_id: userId,
    plan_id: plan,
    status,
    provider,
    current_period_start: options?.periodStart ?? now,
    current_period_end: options?.periodEnd ?? null,
    cancel_at_period_end: false,
    stripe_customer_id: options?.stripeCustomerId ?? null,
    stripe_subscription_id: options?.stripeSubscriptionId ?? null,
    apple_original_transaction_id: options?.appleOriginalTransactionId ?? null,
    google_purchase_token: options?.googlePurchaseToken ?? null,
    trial_start: options?.trialStart ?? null,
    trial_end: options?.trialEnd ?? null,
  };

  const { data, error } = await supabase
    .from('subscriptions')
    .upsert(
      {
        ...insertPayload,
        updated_at: now,
      },
      {
        onConflict: 'user_id',
      }
    )
    .select()
    .single();

  if (error) {
    // Unique violation fallback: update existing subscription
    if (error.code === '23505') {
      return updateSubscription(userId, {
        plan_id: plan,
        status,
        provider,
        current_period_start: options?.periodStart ?? now,
        current_period_end: options?.periodEnd ?? null,
        cancel_at_period_end: false,
        stripe_customer_id: options?.stripeCustomerId ?? null,
        stripe_subscription_id: options?.stripeSubscriptionId ?? null,
        apple_original_transaction_id: options?.appleOriginalTransactionId ?? null,
        google_purchase_token: options?.googlePurchaseToken ?? null,
        trial_start: options?.trialStart ?? null,
        trial_end: options?.trialEnd ?? null,
      });
    }

    throw new SubscriptionServiceError(
      `Failed to create subscription: ${error.message}`,
      500
    );
  }

  return data as Subscription;
}

/**
 * Update an existing subscription.
 * Returns the updated subscription record.
 */
export async function updateSubscription(
  userId: string,
  updates: SubscriptionUpdate
): Promise<Subscription> {
  const supabase = createAdminClient();

  const updatePayload: Record<string, unknown> = {
    ...updates,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('subscriptions')
    .update(updatePayload)
    .eq('user_id', userId)
    .select()
    .single();

  if (error) {
    throw new SubscriptionServiceError(
      `Failed to update subscription: ${error.message}`,
      500
    );
  }

  if (!data) {
    throw new SubscriptionServiceError('Subscription not found', 404);
  }

  return data as Subscription;
}

/**
 * Update subscription status with optional additional fields.
 * Used by cancel/reactivate API routes.
 */
export async function updateSubscriptionStatus(
  userId: string,
  status: string,
  extraFields?: Record<string, unknown>
): Promise<Subscription> {
  return updateSubscription(userId, {
    status: status as any,
    ...extraFields,
  } as SubscriptionUpdate);
}

/**
 * Cancel a subscription at the end of the current billing period.
 * The user retains access until the period expires.
 */
export async function cancelSubscription(
  userId: string
): Promise<Subscription> {
  const supabase = createAdminClient();

  const existing = await getSubscription(userId);
  if (!existing) {
    throw new SubscriptionServiceError('No subscription found', 404);
  }

  if (existing.status === 'canceled') {
    throw new SubscriptionServiceError(
      'Subscription is already canceled',
      400
    );
  }

  if (existing.status === 'expired') {
    throw new SubscriptionServiceError(
      'Cannot cancel an expired subscription',
      400
    );
  }

  const { data, error } = await supabase
    .from('subscriptions')
    .update({
      status: 'canceled',
      cancel_at_period_end: true,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', userId)
    .select()
    .single();

  if (error) {
    throw new SubscriptionServiceError(
      `Failed to cancel subscription: ${error.message}`,
      500
    );
  }

  return data as Subscription;
}

/**
 * Reactivate a canceled subscription that hasn't expired yet.
 */
export async function reactivateSubscription(
  userId: string
): Promise<Subscription> {
  const supabase = createAdminClient();

  const existing = await getSubscription(userId);
  if (!existing) {
    throw new SubscriptionServiceError('No subscription found', 404);
  }

  if (existing.status !== 'canceled') {
    throw new SubscriptionServiceError(
      'Only canceled subscriptions can be reactivated',
      400
    );
  }

  if (existing.current_period_end) {
    const periodEnd = new Date(existing.current_period_end);
    if (periodEnd <= new Date()) {
      throw new SubscriptionServiceError(
        'Cannot reactivate: billing period has ended. Please subscribe again.',
        400
      );
    }
  }

  const { data, error } = await supabase
    .from('subscriptions')
    .update({
      status: 'active',
      cancel_at_period_end: false,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', userId)
    .select()
    .single();

  if (error) {
    throw new SubscriptionServiceError(
      `Failed to reactivate subscription: ${error.message}`,
      500
    );
  }

  return data as Subscription;
}

/**
 * Expire a subscription that has passed its billing period.
 */
export async function expireSubscription(
  userId: string
): Promise<Subscription> {
  const supabase = createAdminClient();

  const existing = await getSubscription(userId);
  if (!existing) {
    throw new SubscriptionServiceError('No subscription found', 404);
  }

  if (existing.status !== 'canceled') {
    throw new SubscriptionServiceError(
      'Only canceled subscriptions can be expired',
      400
    );
  }

  const { data, error } = await supabase
    .from('subscriptions')
    .update({
      status: 'expired',
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', userId)
    .select()
    .single();

  if (error) {
    throw new SubscriptionServiceError(
      `Failed to expire subscription: ${error.message}`,
      500
    );
  }

  return data as Subscription;
}

/**
 * Change the plan of an active subscription.
 */
export async function changePlan(
  userId: string,
  newPlan: PlanTier
): Promise<Subscription> {
  const supabase = createAdminClient();

  const existing = await getSubscription(userId);
  if (!existing) {
    throw new SubscriptionServiceError('No subscription found', 404);
  }

  const effectivePlan = getEffectivePlan(existing);
  if (effectivePlan === 'free') {
    throw new SubscriptionServiceError(
      'Cannot change plan on an inactive subscription',
      400
    );
  }

  if (existing.plan_id === newPlan) {
    return existing;
  }

  const { data, error } = await supabase
    .from('subscriptions')
    .update({
      plan_id: newPlan,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', userId)
    .select()
    .single();

  if (error) {
    throw new SubscriptionServiceError(
      `Failed to change plan: ${error.message}`,
      500
    );
  }

  return data as Subscription;
}

// ============================================================================
// Plan Definition Helpers (for API routes)
// ============================================================================

/**
 * Get the full plan definition for a plan ID.
 */
export function getPlanDefinition(planId: PlanId): PlanDefinition {
  return PLANS[planId] ?? PLANS.free;
}

/**
 * Get feature access booleans for a plan.
 */
export function getFeaturesForPlan(planId: PlanId): FeatureAccess {
  switch (planId) {
    case 'elite': return ELITE_FEATURES;
    case 'pro': return PRO_FEATURES;
    default: return FREE_TIER_FEATURES;
  }
}

/**
 * Get usage limits for a plan.
 */
export function getLimitsForPlan(planId: PlanId): UsageLimits {
  switch (planId) {
    case 'elite': return ELITE_LIMITS;
    case 'pro': return PRO_LIMITS;
    default: return FREE_TIER_LIMITS;
  }
}

// ============================================================================
// Payment Recording
// ============================================================================

/**
 * Record a payment transaction.
 */
export async function recordPayment(
  paymentData: PaymentInsert
): Promise<Payment> {
  const supabase = createAdminClient();

  const insertPayload: Record<string, unknown> = {
    user_id: paymentData.user_id,
    subscription_id: paymentData.subscription_id ?? null,
    provider: paymentData.provider,
    amount: paymentData.amount,
    currency: paymentData.currency,
    status: paymentData.status ?? 'pending',
    transaction_id: paymentData.transaction_id,
    metadata: paymentData.metadata ?? null,
  };

  const { data, error } = await supabase
    .from('payments')
    .insert(insertPayload)
    .select()
    .single();

  if (error) {
    throw new SubscriptionServiceError(
      `Failed to record payment: ${error.message}`,
      500
    );
  }

  return data as Payment;
}

/**
 * Get all payments for a user.
 */
export async function getPayments(
  userId: string,
  options?: { limit?: number; offset?: number }
): Promise<Payment[]> {
  const supabase = createAdminClient();
  const limit = options?.limit ?? 50;
  const offset = options?.offset ?? 0;

  const { data, error } = await supabase
    .from('payments')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    if (
      error.message?.includes('does not exist') ||
      error.message?.includes('relation')
    ) {
      return [];
    }
    throw new SubscriptionServiceError(
      `Failed to fetch payments: ${error.message}`,
      500
    );
  }

  return (data ?? []) as Payment[];
}

/**
 * Update a payment's status.
 */
export async function updatePaymentStatus(
  paymentId: string,
  newStatus: Payment['status']
): Promise<Payment> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from('payments')
    .update({ status: newStatus })
    .eq('id', paymentId)
    .select()
    .single();

  if (error) {
    throw new SubscriptionServiceError(
      `Failed to update payment status: ${error.message}`,
      500
    );
  }

  if (!data) {
    throw new SubscriptionServiceError('Payment not found', 404);
  }

  return data as Payment;
}

/**
 * Get a payment by its transaction ID.
 */
export async function getPaymentByTransactionId(
  transactionId: string
): Promise<Payment | null> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from('payments')
    .select('*')
    .eq('transaction_id', transactionId)
    .maybeSingle();

  if (error) {
    if (
      error.message?.includes('does not exist') ||
      error.message?.includes('relation')
    ) {
      return null;
    }
    throw new SubscriptionServiceError(
      `Failed to fetch payment: ${error.message}`,
      500
    );
  }

  return (data as Payment) ?? null;
}

// ============================================================================
// Stripe Integration
// ============================================================================

/**
 * Check if Stripe is properly configured.
 */
export function isStripeConfigured(): boolean {
  return !!process.env.STRIPE_SECRET_KEY;
}

/**
 * Get or create a Stripe customer for a user.
 * Stores the customer ID in the subscriptions table.
 */
export async function getOrCreateStripeCustomer(
  userId: string,
  email: string | null,
  name: string | null
): Promise<string | null> {
  const stripe = await getStripe();
  if (!stripe) return null;

  // Check if user already has a Stripe customer ID
  const existing = await getSubscription(userId);
  if (existing?.stripe_customer_id) {
    return existing.stripe_customer_id;
  }

  // Create new customer
  const customerParams: Record<string, unknown> = {
    metadata: { user_id: userId },
  };
  if (email) customerParams.email = email;
  if (name) customerParams.name = name;

  const customer = await stripe.customers.create(customerParams);
  const customerId = customer.id;

  // Store customer ID
  if (existing) {
    await updateSubscription(userId, { stripe_customer_id: customerId });
  } else {
    // Create a free-tier placeholder so we can store the customer ID
    const supabase = createAdminClient();
    await supabase.from('subscriptions').upsert({
      user_id: userId,
      plan_id: 'free',
      status: 'active',
      stripe_customer_id: customerId,
    }, { onConflict: 'user_id' });
  }

  return customerId;
}

/**
 * Create a Stripe Checkout session.
 */
export async function createCheckoutSession(
  customerId: string,
  userId: string,
  planId: PlanId,
  interval: 'month' | 'year',
  successUrl: string,
  cancelUrl: string
): Promise<{ sessionId: string; url: string } | null> {
  const stripe = await getStripe();
  if (!stripe) return null;

  // Price IDs should be configured in environment variables
  const priceKey = `STRIPE_PRICE_${planId.toUpperCase()}_${interval.toUpperCase()}`;
  const priceId = process.env[priceKey];

  if (!priceId) {
    return null;
  }

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: {
      user_id: userId,
      plan: planId,
      interval,
    },
    subscription_data: {
      metadata: {
        user_id: userId,
        plan: planId,
      },
    },
  });

  return { sessionId: session.id, url: session.url };
}

/**
 * Create a Stripe Customer Portal session.
 */
export async function createPortalSession(
  customerId: string,
  returnUrl: string
): Promise<string | null> {
  const stripe = await getStripe();
  if (!stripe) return null;

  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  });

  return session.url;
}

/**
 * Cancel a subscription in Stripe.
 */
export async function cancelStripeSubscription(
  stripeSubscriptionId: string
): Promise<void> {
  const stripe = await getStripe();
  if (!stripe) return;

  await stripe.subscriptions.update(stripeSubscriptionId, {
    cancel_at_period_end: true,
  });
}

/**
 * Reactivate a subscription in Stripe.
 */
export async function reactivateStripeSubscription(
  stripeSubscriptionId: string
): Promise<void> {
  const stripe = await getStripe();
  if (!stripe) return;

  await stripe.subscriptions.update(stripeSubscriptionId, {
    cancel_at_period_end: false,
  });
}

// ============================================================================
// Webhook Handlers
// ============================================================================

/**
 * Handle checkout.session.completed — activate subscription.
 */
export async function handleCheckoutCompleted(
  stripeSubscriptionId: string,
  stripeCustomerId: string,
  userId: string | undefined,
  plan: string | undefined,
  interval: string | undefined,
  periodStart: number,
  periodEnd: number
): Promise<void> {
  const supabase = createAdminClient();

  // Try to find user by metadata in Stripe, or by customer ID
  let targetUserId = userId;

  if (!targetUserId) {
    // Look up by stripe_customer_id in subscriptions table
    const { data: sub } = await supabase
      .from('subscriptions')
      .select('user_id')
      .eq('stripe_customer_id', stripeCustomerId)
      .maybeSingle();
    targetUserId = sub?.user_id ?? null;
  }

  if (!targetUserId) {
    return;
  }

  const validPlan = (plan === 'pro' || plan === 'elite') ? plan : 'pro';

  const now = new Date();
  const pStart = periodStart ? new Date(periodStart * 1000).toISOString() : now.toISOString();
  const pEnd = periodEnd ? new Date(periodEnd * 1000).toISOString() : undefined;

  await createSubscription(targetUserId, validPlan, 'stripe', {
    periodStart: pStart,
    periodEnd: pEnd,
    stripeCustomerId,
    stripeSubscriptionId,
  });

  // Record the payment
  await recordPayment({
    user_id: targetUserId,
    provider: 'stripe',
    amount: validPlan === 'elite' ? 49.9 : 19.9,
    currency: 'TND',
    status: 'succeeded',
    transaction_id: `checkout_${stripeSubscriptionId}_${Date.now()}`,
    metadata: { stripeSubscriptionId, plan: validPlan, interval },
  });
}

/**
 * Handle customer.subscription.updated — sync status and period.
 */
export async function handleSubscriptionUpdated(
  stripeSubscriptionId: string,
  status: string,
  periodStart: number,
  periodEnd: number,
  cancelAtPeriodEnd: boolean
): Promise<void> {
  const supabase = createAdminClient();

  const { data: sub } = await supabase
    .from('subscriptions')
    .select('user_id')
    .eq('stripe_subscription_id', stripeSubscriptionId)
    .maybeSingle();

  if (!sub) {
    return;
  }

  // Map Stripe status to our status
  let ourStatus: string;
  switch (status) {
    case 'active': ourStatus = 'active'; break;
    case 'trialing': ourStatus = 'trialing'; break;
    case 'past_due': ourStatus = 'past_due'; break;
    case 'canceled': ourStatus = 'canceled'; break;
    case 'unpaid': ourStatus = 'unpaid'; break;
    default: ourStatus = 'active';
  }

  await supabase
    .from('subscriptions')
    .update({
      status: ourStatus,
      current_period_start: new Date(periodStart * 1000).toISOString(),
      current_period_end: new Date(periodEnd * 1000).toISOString(),
      cancel_at_period_end: cancelAtPeriodEnd,
      canceled_at: cancelAtPeriodEnd ? (!cancelAtPeriodEnd ? null : undefined) : null,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', sub.user_id);
}

/**
 * Handle customer.subscription.deleted — mark as expired.
 */
export async function handleSubscriptionDeleted(
  stripeSubscriptionId: string
): Promise<void> {
  const supabase = createAdminClient();

  const { data: sub } = await supabase
    .from('subscriptions')
    .select('user_id')
    .eq('stripe_subscription_id', stripeSubscriptionId)
    .maybeSingle();

  if (!sub) {
    return;
  }

  await supabase
    .from('subscriptions')
    .update({
      status: 'expired',
      cancel_at_period_end: false,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', sub.user_id);
}

/**
 * Handle invoice.payment_failed — mark as past_due.
 */
export async function handlePaymentFailed(
  stripeSubscriptionId: string
): Promise<void> {
  const supabase = createAdminClient();

  const { data: sub } = await supabase
    .from('subscriptions')
    .select('user_id, plan_id')
    .eq('stripe_subscription_id', stripeSubscriptionId)
    .maybeSingle();

  if (!sub) {
    return;
  }

  await supabase
    .from('subscriptions')
    .update({
      status: 'past_due',
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', sub.user_id);

  // Record the failed payment
  await recordPayment({
    user_id: sub.user_id,
    provider: 'stripe',
    amount: sub.plan_id === 'elite' ? 49.9 : 19.9,
    currency: 'TND',
    status: 'failed',
    transaction_id: `failed_${stripeSubscriptionId}_${Date.now()}`,
    metadata: { stripeSubscriptionId, reason: 'invoice.payment_failed' },
  });
}

// ============================================================================
// IAP (Apple/Google) Payment Handler
// ============================================================================

/**
 * Record an Apple or Google in-app purchase and activate the subscription.
 * NOTE: Full receipt verification should be implemented in production.
 */
export async function recordIAPPayment(
  userId: string,
  provider: 'apple' | 'google',
  receipt: string,
  transactionId?: string,
  plan: PlanId = 'pro'
): Promise<Subscription> {
  // Idempotency: check if this transaction was already recorded
  if (transactionId) {
    const existing = await getPaymentByTransactionId(transactionId);
    if (existing) {
      // Already processed — return the subscription
      const sub = await getSubscription(userId);
      if (sub) return sub;
    }
  }

  const txId = transactionId || `iap_${provider}_${userId}_${Date.now()}`;

  // Create or update subscription
  const subscription = await createSubscription(userId, plan, provider, {
    appleOriginalTransactionId: provider === 'apple' ? transactionId : null,
    googlePurchaseToken: provider === 'google' ? transactionId : null,
    periodStart: new Date().toISOString(),
    // Assume 1 month for IAP — real implementation would parse receipt expiry
    periodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
  });

  // Record the payment
  await recordPayment({
    user_id: userId,
    provider,
    amount: plan === 'elite' ? 49.9 : 19.9,
    currency: 'TND',
    status: 'succeeded',
    transaction_id: txId,
    metadata: { receipt: receipt.substring(0, 200), plan },
  });

  return subscription;
}

// ============================================================================
// Batch Operations (for cron/webhooks)
// ============================================================================

/**
 * Find all subscriptions that are canceled but past their period end.
 */
export async function findExpiredCancellations(): Promise<Subscription[]> {
  const supabase = createAdminClient();

  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('status', 'canceled')
    .eq('cancel_at_period_end', true)
    .lt('current_period_end', now)
    .order('current_period_end', { ascending: true });

  if (error) {
    if (
      error.message?.includes('does not exist') ||
      error.message?.includes('relation')
    ) {
      return [];
    }
    throw new SubscriptionServiceError(
      `Failed to find expired cancellations: ${error.message}`,
      500
    );
  }

  return (data ?? []) as Subscription[];
}

/**
 * Bulk-expire subscriptions that are past their period end.
 */
export async function bulkExpireSubscriptions(): Promise<number> {
  const expired = await findExpiredCancellations();

  if (expired.length === 0) {
    return 0;
  }

  const supabase = createAdminClient();
  const userIds = expired.map((s) => s.user_id);
  const now = new Date().toISOString();

  const { error } = await supabase
    .from('subscriptions')
    .update({
      status: 'expired',
      cancel_at_period_end: false,
      updated_at: now,
    })
    .in('user_id', userIds);

  if (error) {
    throw new SubscriptionServiceError(
      `Failed to bulk expire subscriptions: ${error.message}`,
      500
    );
  }

  return expired.length;
}
