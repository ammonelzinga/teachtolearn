-- reset-db.sql
-- WARNING: This will drop all objects in the public schema (tables, views, indexes, enums) and cannot be undone.
-- Make a backup/export before running.
-- Recommended: use Supabase UI Backup or pg_dump before running.

-- 1) Drop all tables (public schema) safely
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') LOOP
    EXECUTE format('DROP TABLE IF EXISTS public.%I CASCADE;', r.tablename);
  END LOOP;
END$$;

-- 2) Drop all enum types in public schema
DO $$
DECLARE
  tp RECORD;
BEGIN
  FOR tp IN (
    SELECT t.typname FROM pg_type t
    JOIN pg_namespace n ON t.typnamespace = n.oid
    WHERE n.nspname = 'public' AND t.typtype = 'e'
  ) LOOP
    EXECUTE format('DROP TYPE IF EXISTS public.%I CASCADE;', tp.typname);
  END LOOP;
END$$;

-- 3) Drop indexes (leftover) - most will be dropped with tables, but try to remove any orphaned indexes
DO $$
DECLARE
  ix RECORD;
BEGIN
  FOR ix IN (SELECT indexname FROM pg_indexes WHERE schemaname = 'public') LOOP
    EXECUTE format('DROP INDEX IF EXISTS public.%I CASCADE;', ix.indexname);
  END LOOP;
END$$;

-- 4) Optionally, you may want to re-run your schema file now (supabase-schema.sql)
-- 
-- NOTE: This script does NOT touch the `auth` schema or any extensions. It only affects objects in the `public` schema.
-- Run in Supabase SQL editor or via psql connected to your database.
