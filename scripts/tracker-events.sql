-- Copyright (c) 2026 Forke Inc.
-- Source-Available License (Non-Commercial / Fair Source).
BEGIN;
CREATE TABLE IF NOT EXISTS public.tracker_events (
  id uuid PRIMARY KEY,
  event_name text NOT NULL CHECK (event_name IN ('page_view', 'cta_click')),
  session_id text NOT NULL,
  page_path text NOT NULL,
  cta_id text,
  created_at timestamp NOT NULL DEFAULT (now() AT TIME ZONE 'UTC'),
  CHECK ((event_name = 'cta_click') = (cta_id IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS tracker_events_created_at_idx ON public.tracker_events (created_at);
CREATE INDEX IF NOT EXISTS tracker_events_page_view_session_idx
  ON public.tracker_events (session_id, created_at) WHERE event_name = 'page_view';
CREATE INDEX IF NOT EXISTS subscribers_waitlist_session_idx
  ON public.subscribers ((attribution->>'sessionId'), created_at) WHERE attribution->>'waitlist' = 'true';
COMMIT;
