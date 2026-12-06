-- 046: admins must sign in with an authenticator app (TOTP) as well as the
-- email link. is_admin() now also requires the session's assurance level to
-- be aal2, so every admin RLS policy and admin RPC that calls it needs the
-- second step too, not just the web pages.
--
-- admin_status() lets the web app tell an admin who still has to enter a code
-- ('needs_mfa') from an ordinary user ('none'), so it can send them to
-- /admin/mfa. It only reveals the caller's own status.

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO ''
AS $function$
  SELECT coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
     AND EXISTS (
       SELECT 1 FROM public.admin_users
       WHERE email = lower(coalesce(auth.jwt() ->> 'email', ''))
     );
$function$;

CREATE OR REPLACE FUNCTION public.admin_status()
RETURNS text
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO ''
AS $function$
  SELECT CASE
    WHEN NOT EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE email = lower(coalesce(auth.jwt() ->> 'email', ''))
    ) THEN 'none'
    WHEN coalesce(auth.jwt() ->> 'aal', '') = 'aal2' THEN 'admin'
    ELSE 'needs_mfa'
  END;
$function$;

REVOKE ALL ON FUNCTION public.admin_status() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_status() TO authenticated;
