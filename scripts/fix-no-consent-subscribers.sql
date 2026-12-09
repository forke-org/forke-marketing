-- Fixes waitlist subscribers saved before signups recorded their source without analytics consent.
-- 1. Fills a missing country from a page visit in the same session, where one exists.
-- 2. Relabels source 'no_consent' as 'unknown': the real source was never recorded, so it can't be recovered.
-- Run with: psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f scripts/fix-no-consent-subscribers.sql

\echo 'Before'
SELECT
  count(*) FILTER (WHERE source = 'no_consent') AS no_consent,
  count(*) FILTER (WHERE coalesce(attribution->>'country', '') = '') AS missing_country
FROM subscribers;

BEGIN;

WITH visit_country AS (
  SELECT DISTINCT ON (s.id) s.id, upper(v.country) AS country
  FROM subscribers s
  JOIN page_visits v ON v.session_id = s.attribution->>'sessionId'
  WHERE coalesce(s.attribution->>'country', '') = ''
    AND v.country ~ '^[A-Za-z]{2}$'
    AND upper(v.country) <> 'XX'
  ORDER BY s.id, v.created_at
)
UPDATE subscribers s
SET attribution = coalesce(s.attribution, '{}'::jsonb) || jsonb_build_object('country', vc.country)
FROM visit_country vc
WHERE s.id = vc.id;

UPDATE subscribers SET source = 'unknown' WHERE source = 'no_consent';

COMMIT;

\echo 'After'
SELECT
  count(*) FILTER (WHERE source = 'no_consent') AS no_consent,
  count(*) FILTER (WHERE source = 'unknown') AS unknown_source,
  count(*) FILTER (WHERE coalesce(attribution->>'country', '') = '') AS missing_country
FROM subscribers;
