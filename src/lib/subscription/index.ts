/**
 * Subscription Module Index
 *
 * Central re-export point for the entire subscription system.
 *
 * IMPORTANT: Service functions are server-side only.
 * Do not import these in client components.
 *
 * @module lib/subscription
 */

// ─── Core Types ──────────────────────────────────────────────────────────────

export type {
  PlanId,
  PlanTier,
  BillingInterval,
  SubscriptionStatus,
  Subscription,
  SubscriptionRecord,
  SubscriptionInsert,
  SubscriptionUpdate,
  SubscriptionCache,
  Payment,
  PaymentRecord,
  PaymentInsert,
  PaymentProvider,
  PaymentStatus,
  FeatureAccess,
  UsageLimits,
  PlanDefinition,
  FeatureFlag,
  PlanConfig,
  RateLimitResult,
  SubscriptionResponse,
  CheckoutResponse,
  PortalResponse,
  ReceiptVerifyBody,
} from './types';

export {
  PLAN_IDS,
  BILLING_INTERVALS,
  ACTIVE_SUBSCRIPTION_STATUSES,
  FREE_TIER_FEATURES,
  PRO_FEATURES,
  ELITE_FEATURES,
  FREE_TIER_LIMITS,
  PRO_LIMITS,
  ELITE_LIMITS,
  PLANS,
  PLAN_FEATURES,
} from './types';

// ─── Plan Configurations & Helpers ────────────────────────────────────────────

export {
  PLAN_HIERARCHY,
  getPlanConfig,
  hasFeature,
  isLimitEnabled,
  getPlanLimit,
  isPlanAtLeast,
} from './plans';

// ─── Feature Gate (safe for type-checking on client) ─────────────────────────

export {
  FEATURE_FLAGS,
  canAccessFeature,
  getEffectivePlan,
  getAccessibleFeatures,
  getUpgradeFeatures,
  getLimit,
  checkRateLimit,
} from './feature-gate';

// ─── Service (SERVER-SIDE ONLY) ───────────────────────────────────────────────

export {
  // CRUD
  getSubscription,
  getSubscriptionByUserId,
  getActiveSubscriptionByUserId,
  createSubscription,
  updateSubscription,
  updateSubscriptionStatus,
  cancelSubscription,
  reactivateSubscription,
  expireSubscription,
  changePlan,
  // Plan helpers
  getPlanDefinition,
  getFeaturesForPlan,
  getLimitsForPlan,
  // Payments
  recordPayment,
  recordIAPPayment,
  getPayments,
  updatePaymentStatus,
  getPaymentByTransactionId,
  // Stripe
  isStripeConfigured,
  getOrCreateStripeCustomer,
  createCheckoutSession,
  createPortalSession,
  cancelStripeSubscription,
  reactivateStripeSubscription,
  // Webhook handlers
  handleCheckoutCompleted,
  handleSubscriptionUpdated,
  handleSubscriptionDeleted,
  handlePaymentFailed,
  // Batch
  findExpiredCancellations,
  bulkExpireSubscriptions,
} from './service';
