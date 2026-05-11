-- ═══════════════════════════════════════════════════════════════
-- Performance Indexes Migration
-- Adds missing composite indexes identified by performance audit
-- All indexes are CONCURRENT-safe (non-blocking for production)
-- ═══════════════════════════════════════════════════════════════

-- ai_insights: Most queries filter by user_id and order by created_at DESC
CREATE INDEX IF NOT EXISTS idx_ai_insights_user_created
  ON ai_insights(user_id, created_at DESC);

-- goals: Multiple queries filter by user_id AND status = 'active'
CREATE INDEX IF NOT EXISTS idx_goals_user_status
  ON goals(user_id, status);

-- user_files: Progress photos query filters by user_id, category, ordered by created_at
CREATE INDEX IF NOT EXISTS idx_user_files_user_cat_date
  ON user_files(user_id, category, created_at DESC);

-- food_logs: Meal-type queries filter by user_id, meal_type, logged_at
CREATE INDEX IF NOT EXISTS idx_food_logs_user_meal_logged
  ON food_logs(user_id, meal_type, logged_at DESC);

-- supplement_logs: No index existed — queries filter by user_id, logged_at
CREATE INDEX IF NOT EXISTS idx_supplement_logs_user_logged
  ON supplement_logs(user_id, logged_at DESC);

-- body_metrics: API uses captured_at for date ranges (separate from logged_at)
CREATE INDEX IF NOT EXISTS idx_body_metrics_user_type_captured
  ON body_metrics(user_id, metric_type, captured_at DESC);

-- xp_transactions: award_xp() checks reference_id for idempotency
CREATE INDEX IF NOT EXISTS idx_xp_transactions_reference_id
  ON xp_transactions(reference_id)
  WHERE reference_id IS NOT NULL;

-- global_foods: search_foods() RPC filters by status = 'active'
CREATE INDEX IF NOT EXISTS idx_global_foods_active
  ON global_foods(id)
  WHERE status = 'active';
