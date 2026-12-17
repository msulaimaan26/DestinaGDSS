-- ==============================================================================
-- DestinaGDSS: Username-Based Authentication Migration
-- Non-destructive migration: preserves all 8 existing tables, RLS, and data.
-- Adds unique normalized username support to public.profiles and updates
-- handle_new_user() to populate username on registration.
-- ==============================================================================

-- 1. Add username column to public.profiles if not already present
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS username TEXT;

-- 2. Backfill any existing profiles that have NULL username
UPDATE public.profiles
SET username = LOWER(
  REGEXP_REPLACE(
    COALESCE(NULLIF(SPLIT_PART(email, '@', 1), ''), 'user'),
    '[^a-zA-Z0-9_]',
    '_',
    'g'
  ) || '_' || SUBSTRING(id::text, 1, 6)
)
WHERE username IS NULL OR TRIM(username) = '';

-- 3. Enforce NOT NULL and case-insensitive uniqueness on username
ALTER TABLE public.profiles
ALTER COLUMN username SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_username_lower
  ON public.profiles (LOWER(username));

-- 4. Ensure username format constraint (3-30 chars, alphanumeric + underscore)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'profiles_username_format_check'
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_username_format_check
      CHECK (username ~ '^[a-z0-9_]{3,30}$');
  END IF;
END $$;

-- 5. Update handle_new_user() trigger to store normalized username from metadata
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_raw_username TEXT;
    v_clean_username TEXT;
BEGIN
    v_raw_username := LOWER(TRIM(COALESCE(NEW.raw_user_meta_data->>'username', '')));
    v_clean_username := REGEXP_REPLACE(v_raw_username, '[^a-z0-9_]', '_', 'g');

    IF v_clean_username = '' OR LENGTH(v_clean_username) < 3 THEN
        v_clean_username := LOWER(
            REGEXP_REPLACE(
                COALESCE(NULLIF(SPLIT_PART(COALESCE(NEW.email, 'user'), '@', 1), ''), 'user'),
                '[^a-zA-Z0-9_]',
                '_',
                'g'
            ) || '_' || SUBSTRING(NEW.id::text, 1, 6)
        );
    END IF;

    INSERT INTO public.profiles (id, name, username, email, role, avatar_url)
    VALUES (
        NEW.id,
        COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'name'), ''), v_clean_username),
        LEFT(v_clean_username, 30),
        COALESCE(NEW.email, NEW.id::text || '@destinagdss.app'),
        'user',
        COALESCE(
            NEW.raw_user_meta_data->>'avatar_url',
            'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80'
        )
    )
    ON CONFLICT (id) DO UPDATE SET
        email = EXCLUDED.email;

    RETURN NEW;
END;
$$;
