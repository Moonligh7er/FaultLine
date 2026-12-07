-- 047: ai_cache.model defaulted to an old Haiku 4.5 model name. The
-- app always sets the column itself, so the default was never used; drop it
-- so the table doesn't name a retired model.
ALTER TABLE public.ai_cache ALTER COLUMN model DROP DEFAULT;
