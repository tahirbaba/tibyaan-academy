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
--
-- Run it whole, with psql or pasted into Neon's SQL Editor on the production
-- branch. It is one ALTER and one SELECT, so an editor that runs statements one
-- by one does no harm.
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
