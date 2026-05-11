-- Add experiment_reminder notification type and preference
-- Part of the experiment reminder notification feature

-- 1. Add 'experiment_reminder' to the notification_type enum
ALTER TYPE notification_type ADD VALUE IF NOT EXISTS 'experiment_reminder';

-- 2. Add experiment_reminders_enabled column to notification_preferences
ALTER TABLE notification_preferences
  ADD COLUMN IF NOT EXISTS experiment_reminders_enabled BOOLEAN DEFAULT true;

-- 3. Backfill existing rows to have experiment_reminders_enabled = true
UPDATE notification_preferences
SET experiment_reminders_enabled = true
WHERE experiment_reminders_enabled IS NULL;
