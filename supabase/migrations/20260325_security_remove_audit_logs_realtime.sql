-- SECURITY: Remove audit_logs from realtime publication
-- Audit logs should never be broadcast to clients, even with RLS
ALTER PUBLICATION supabase_realtime DROP TABLE audit_logs;
