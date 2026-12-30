-- ============================================================================
-- Trinetra Academy — Supabase Security Fix
-- Fixes CRITICAL issues:
--   1. rls_disabled_in_public  (Table publicly accessible)
--   2. sensitive_columns_exposed (Sensitive data publicly accessible)
--
-- SAFE FOR PRODUCTION:
--   The backend connects directly to PostgreSQL via Prisma (postgres role),
--   which automatically bypasses RLS. The frontend never queries Supabase
--   Data API directly. Running this blocks unauthorized public API access
--   without affecting Trinetra Academy's live website or backend.
--
-- HOW TO RUN:
--   Supabase Dashboard -> SQL Editor -> New Query -> Paste & click "Run"
-- ============================================================================

-- 1. Enable Row-Level Security (RLS) on every application table
ALTER TABLE IF EXISTS public.students               ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.teachers               ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.questions              ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.submissions            ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.otp_sessions           ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.materials              ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.marketing_items        ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.enrolled_students      ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.leaderboard_overrides  ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.whatsapp_sessions      ENABLE ROW LEVEL SECURITY;

-- 2. Also enable RLS on any other tables in public schema (e.g. _prisma_migrations)
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT tablename
    FROM pg_tables
    WHERE schemaname = 'public'
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', r.tablename);
  END LOOP;
END $$;

-- 3. Revoke direct public Data API access (anon & authenticated roles)
REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM anon, authenticated;
REVOKE ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public FROM anon, authenticated;

-- 4. Prevent future tables created in public from exposing public API access
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  REVOKE ALL ON TABLES FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  REVOKE ALL ON SEQUENCES FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  REVOKE ALL ON FUNCTIONS FROM anon, authenticated;

-- 5. Verify: should return 0 rows (meaning NO public table has RLS disabled)
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND rowsecurity = false;
