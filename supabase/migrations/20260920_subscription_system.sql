-- Subscription & Payment System Migration
-- Adds tables for subscription tiers, payment records, and feature flags

-- ═══════════════════════════════════════════════════════════════
-- 1. SUBSCRIPTIONS TABLE
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  plan_id text NOT NULL DEFAULT 'free' CHECK (plan_id IN ('free', 'pro', 'elite')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'trialing', 'past_due', 'canceled', 'expired', 'unpaid')),
  provider text CHECK (provider IN ('stripe', 'apple', 'google', 'edinar', NULL)),
  
  -- Stripe
  stripe_customer_id text,
  stripe_subscription_id text,
  
  -- Apple IAP
  apple_original_transaction_id text UNIQUE,
  
  -- Google Play
  google_purchase_token text,
  
  -- Billing period
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean NOT NULL DEFAULT false,
  canceled_at timestamptz,
  
  -- Trial
  trial_start timestamptz,
  trial_end timestamptz,
  
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  
  CONSTRAINT subscriptions_pkey PRIMARY KEY (id),
  CONSTRAINT subscriptions_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Index for fast user lookup
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON public.subscriptions(user_id);

-- Index for cron job: find expired cancellations
CREATE INDEX IF NOT EXISTS idx_subscriptions_status_period ON public.subscriptions(status, current_period_end)
  WHERE status = 'canceled' AND cancel_at_period_end = true;

-- ═══════════════════════════════════════════════════════════════
-- 2. PAYMENTS TABLE
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.payments (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  subscription_id uuid,
  provider text NOT NULL CHECK (provider IN ('stripe', 'apple', 'google', 'edinar')),
  provider_payment_id text,
  amount numeric NOT NULL CHECK (amount >= 0),
  currency text NOT NULL DEFAULT 'TND',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('succeeded', 'pending', 'failed', 'refunded')),
  description text DEFAULT '',
  metadata jsonb DEFAULT '{}',
  transaction_id text NOT NULL,
  
  created_at timestamptz NOT NULL DEFAULT now(),
  
  CONSTRAINT payments_pkey PRIMARY KEY (id),
  CONSTRAINT payments_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT payments_subscription_id_fkey FOREIGN KEY (subscription_id) REFERENCES public.subscriptions(id) ON DELETE SET NULL
);

-- Index for user payment history
CREATE INDEX IF NOT EXISTS idx_payments_user_id ON public.payments(user_id);

-- Index for idempotency: prevent duplicate transactions
CREATE UNIQUE INDEX IF NOT EXISTS idx_payments_transaction_id ON public.payments(transaction_id);

-- ═══════════════════════════════════════════════════════════════
-- 3. FEATURE FLAGS TABLE (optional abstraction)
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.feature_flags (
  feature_key text NOT NULL UNIQUE,
  required_plan text NOT NULL DEFAULT 'pro' CHECK (required_plan IN ('free', 'pro', 'elite')),
  description text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  
  CONSTRAINT feature_flags_pkey PRIMARY KEY (feature_key)
);

-- Seed feature flags
INSERT INTO public.feature_flags (feature_key, required_plan, description) VALUES
  ('ai_messages_unlimited', 'pro', 'Unlimited AI chat messages per day'),
  ('high_ai_priority', 'pro', 'High priority AI response queue'),
  ('priority_ai_priority', 'elite', 'Top priority AI response queue'),
  ('advanced_analytics', 'pro', 'Advanced analytics with trends and comparisons'),
  ('premium_insights', 'pro', 'AI-generated insights and recommendations'),
  ('custom_reports', 'elite', 'Custom exportable reports and data exports'),
  ('community_remarks', 'pro', 'Leave remarks and tips on member profiles'),
  ('full_ranking', 'pro', 'Full community ranking with detailed scores'),
  ('nutrition_intelligence', 'pro', 'AI-powered nutrition analysis and suggestions'),
  ('workout_programs', 'pro', 'AI-generated workout programs and plans'),
  ('priority_support', 'elite', 'Priority customer support channel'),
  ('barcode_scanning', 'pro', 'Barcode scanning for food lookup'),
  ('photo_food_scan', 'pro', 'AI food photo scanning and analysis'),
  ('body_composition', 'pro', 'Body composition analysis from progress photos'),
  ('experiments', 'pro', 'AI fitness experiments'),
  ('weekly_planner', 'pro', 'AI weekly planner'),
  ('export_data', 'pro', 'Export data in multiple formats'),
  ('meal_planning', 'pro', 'AI meal planning assistant'),
  ('gps_workouts', 'pro', 'GPS workout tracking with route recording'),
  ('custom_targets', 'pro', 'Custom nutrition and fitness targets')
ON CONFLICT (feature_key) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════
-- 4. ROW LEVEL SECURITY
-- ═══════════════════════════════════════════════════════════════

-- Users can read their own subscription
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own subscription" ON public.subscriptions
  FOR SELECT USING (auth.uid() = user_id);

-- Users can read their own payments
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own payments" ON public.payments
  FOR SELECT USING (auth.uid() = user_id);

-- Feature flags are readable by all authenticated users
ALTER TABLE public.feature_flags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users can read feature flags" ON public.feature_flags
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- ═══════════════════════════════════════════════════════════════
-- 5. UPDATED_AT TRIGGER
-- ═══════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER subscriptions_updated_at
  BEFORE UPDATE ON public.subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER feature_flags_updated_at
  BEFORE UPDATE ON public.feature_flags
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
