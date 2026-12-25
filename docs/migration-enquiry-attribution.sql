-- =============================================================================
-- enrollment_requests: where the enquiry came from             (NOT YET RUN)
--
-- Tested on a local PostgreSQL 16 built from schema.ts, run twice: the second
-- pass changed nothing. NOT yet verified on a Neon branch cloned from
-- production, and NOT run on production.
-- =============================================================================
-- Adds one nullable column. Nothing is dropped and no existing row is touched.
--
--   attribution  the ad, campaign or site that brought the visitor
--                (NULL = enquiry made before this column existed)
--
-- The code tolerates the column being absent: an enquiry is saved without its
-- source and an alert is emailed. So nothing breaks if the deploy lands first,
-- but no source is recorded until this has run.
--
-- Idempotent: IF NOT EXISTS, so a second run changes nothing.
-- One transaction: any error rolls it back.
--
-- Run with:
--   psql "$DIRECT_URL" --single-transaction -v ON_ERROR_STOP=1 \
--        -f docs/migration-enquiry-attribution.sql
--
-- Do NOT paste into a SQL editor that autocommits statement by statement.
-- =============================================================================

ALTER TABLE "public"."enrollment_requests"
  ADD COLUMN IF NOT EXISTS "attribution" jsonb;

-- ── Verification ────────────────────────────────────────────────────────────
-- Expect exactly one row: attribution | jsonb | YES
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'enrollment_requests'
  AND column_name = 'attribution';
