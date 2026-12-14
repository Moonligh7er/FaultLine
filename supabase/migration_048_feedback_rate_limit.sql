-- ============================================================
-- Migration 048: rate-limit the public feedback form (2026-12-14)
-- ============================================================
-- feedback.html inserts into public.feedback with the publishable key
-- (anon INSERT is open by design: it's a public form). Until now the only
-- guard was the size constraint from migration 041. This adds a per-IP and
-- global limit, reusing anon_rate_ok() from 041, and stops callers setting
-- the triage fields themselves.

CREATE OR REPLACE FUNCTION public.guard_feedback_insert() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  -- Same role test as enforce_report_rate_limit (041): only direct API writes.
  IF coalesce(current_setting('role', true), '') NOT IN ('anon', 'authenticated') THEN RETURN NEW; END IF;
  IF NOT public.anon_rate_ok('feedback', 5, 200, interval '1 hour') THEN
    RAISE EXCEPTION 'Too many submissions, try again later' USING ERRCODE = 'P0001';
  END IF;
  NEW.status := 'new';
  NEW.votes := 0;
  NEW.created_at := now();
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.guard_feedback_insert() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS a0_guard_feedback_insert ON public.feedback;
CREATE TRIGGER a0_guard_feedback_insert
  BEFORE INSERT ON public.feedback
  FOR EACH ROW EXECUTE FUNCTION public.guard_feedback_insert();
