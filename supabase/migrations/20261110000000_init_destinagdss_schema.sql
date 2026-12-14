-- ==============================================================================
-- DestinaGDSS: AI-Based Destination Recommendation & Group Decision Support System
-- PostgreSQL Database Schema Migration for Supabase (Production & Security Hardened FINAL)
-- Compatible with Next.js & TypeScript types in src/lib/types.ts
-- Currency: Indian Rupees (INR - ₹)
-- ==============================================================================

-- 1. Enable Required Cryptographic Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- TABLE 1: profiles
-- Extends Supabase auth.users with user name, role, and avatar.
-- Role and email are protected against direct client-side tampering.
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.profiles IS 'User profiles extending auth.users with academic roles and avatars';

-- ==============================================================================
-- TABLE 2: destinations
-- Master catalog of candidate destinations with multi-criteria baseline attributes.
-- Budgets formatted in Indian Rupees (INR - ₹).
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.destinations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    area TEXT NOT NULL,
    region TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('Beach', 'Mountain', 'Heritage', 'Urban', 'Wildlife', 'Adventure')),
    estimated_budget_per_person NUMERIC(10, 2) NOT NULL CHECK (estimated_budget_per_person > 0), -- In INR (₹)
    travel_distance_km NUMERIC(10, 2) NOT NULL CHECK (travel_distance_km >= 0),
    ideal_duration_days INTEGER NOT NULL CHECK (ideal_duration_days > 0),
    average_rating NUMERIC(3, 2) NOT NULL DEFAULT 4.50 CHECK (average_rating >= 0 AND average_rating <= 5.0),
    rating_count INTEGER NOT NULL DEFAULT 0 CHECK (rating_count >= 0),
    image_url TEXT NOT NULL,
    activities TEXT[] NOT NULL DEFAULT '{}',
    highlights TEXT[] NOT NULL DEFAULT '{}',
    best_season TEXT NOT NULL,
    description TEXT NOT NULL,
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.destinations IS 'Curated destinations with multi-criteria decision metrics and activity tags';

-- ==============================================================================
-- TABLE 3: events
-- Represents collaborative group travel events / trips (Trip in types.ts).
-- Access is restricted to event leaders, verified members, and admins.
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    origin_city TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'preferences_gathering' 
        CHECK (status IN ('preferences_gathering', 'voting_active', 'recommendation_ready')),
    leader_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    group_target_budget NUMERIC(10, 2) NOT NULL CHECK (group_target_budget > 0), -- In INR (₹)
    group_max_distance_km NUMERIC(10, 2) NOT NULL CHECK (group_max_distance_km > 0),
    group_duration_days INTEGER NOT NULL CHECK (group_duration_days > 0),
    candidate_destination_ids UUID[] NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.events IS 'Collaborative group decision travel events/trips initiated by a coordinator';

-- ==============================================================================
-- TABLE 4: event_members
-- Tracks participants in a group trip and their progression milestones.
-- Members join securely via join_event_by_code(). Direct client inserts are restricted.
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.event_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    is_leader BOOLEAN NOT NULL DEFAULT false,
    has_submitted_preferences BOOLEAN NOT NULL DEFAULT false,
    has_voted BOOLEAN NOT NULL DEFAULT false,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT unique_event_member UNIQUE (event_id, user_id)
);

COMMENT ON TABLE public.event_members IS 'Association table linking users to events with participation status';

-- ==============================================================================
-- TABLE 5: preferences
-- Multi-criteria preference profiles submitted by individual group members.
-- Protected: only verified event members can create/edit their own preferences.
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    max_budget NUMERIC(10, 2) NOT NULL CHECK (max_budget > 0), -- In INR (₹)
    max_distance_km NUMERIC(10, 2) NOT NULL CHECK (max_distance_km > 0),
    preferred_duration_days INTEGER NOT NULL CHECK (preferred_duration_days > 0),
    preferred_categories TEXT[] NOT NULL DEFAULT '{}',
    preferred_activities TEXT[] NOT NULL DEFAULT '{}',
    -- Multi-criteria importance weights (scale 1 to 10)
    weight_budget INTEGER NOT NULL DEFAULT 8 CHECK (weight_budget BETWEEN 1 AND 10),
    weight_distance INTEGER NOT NULL DEFAULT 7 CHECK (weight_distance BETWEEN 1 AND 10),
    weight_duration INTEGER NOT NULL DEFAULT 7 CHECK (weight_duration BETWEEN 1 AND 10),
    weight_activities INTEGER NOT NULL DEFAULT 9 CHECK (weight_activities BETWEEN 1 AND 10),
    weight_rating INTEGER NOT NULL DEFAULT 8 CHECK (weight_rating BETWEEN 1 AND 10),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT unique_user_event_preference UNIQUE (event_id, user_id)
);

COMMENT ON TABLE public.preferences IS 'Individual member constraints and criteria weights for group MCDA aggregation';

-- ==============================================================================
-- TABLE 6: votes
-- Peer votes and qualitative comments for candidates within an event.
-- Validates: destination must belong to event candidate shortlist.
-- Enforces: 1 vote per user per event per destination (updates existing ballot).
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.votes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    destination_id UUID NOT NULL REFERENCES public.destinations(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT unique_user_event_destination_vote UNIQUE (event_id, user_id, destination_id)
);

COMMENT ON TABLE public.votes IS 'Member ballots and star ratings for shortlisted destinations inside a trip';

-- ==============================================================================
-- TABLE 7: ratings
-- Global destination reviews and star ratings from travelers (updates average_rating).
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.ratings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    destination_id UUID NOT NULL REFERENCES public.destinations(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    review TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT unique_user_destination_rating UNIQUE (destination_id, user_id)
);

COMMENT ON TABLE public.ratings IS 'Global user ratings and reviews for destinations';

-- ==============================================================================
-- TABLE 8: recommendations
-- Stores computed AI group decision support results and explainability points.
-- Writable only by event leaders and administrators. Viewable by event members.
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
    destination_id UUID NOT NULL REFERENCES public.destinations(id) ON DELETE CASCADE,
    rank INTEGER NOT NULL CHECK (rank >= 1),
    overall_score NUMERIC(5, 2) NOT NULL CHECK (overall_score BETWEEN 0 AND 100),
    budget_score NUMERIC(5, 2) NOT NULL CHECK (budget_score BETWEEN 0 AND 100),
    distance_score NUMERIC(5, 2) NOT NULL CHECK (distance_score BETWEEN 0 AND 100),
    duration_score NUMERIC(5, 2) NOT NULL CHECK (duration_score BETWEEN 0 AND 100),
    activity_score NUMERIC(5, 2) NOT NULL CHECK (activity_score BETWEEN 0 AND 100),
    rating_score NUMERIC(5, 2) NOT NULL CHECK (rating_score BETWEEN 0 AND 100),
    voting_score NUMERIC(5, 2) NOT NULL CHECK (voting_score BETWEEN 0 AND 100),
    consensus_score NUMERIC(5, 2) NOT NULL CHECK (consensus_score BETWEEN 0 AND 100),
    budget_delta NUMERIC(10, 2) NOT NULL, -- Budget difference in INR (₹)
    distance_delta NUMERIC(10, 2) NOT NULL,
    explanation_points TEXT[] NOT NULL DEFAULT '{}',
    computed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT unique_event_destination_recommendation UNIQUE (event_id, destination_id)
);

COMMENT ON TABLE public.recommendations IS 'MCDA ranked outputs, criteria score breakdowns, and XAI explanations';

-- ==============================================================================
-- Performance Optimization Indexes
-- Note: Dedicated single-column indexes on leading columns of composite UNIQUE constraints
-- (event_members(event_id), preferences(event_id), votes(event_id), ratings(destination_id),
-- recommendations(event_id), events(code)) are safely omitted to prevent duplicate index bloat.
-- Non-leading foreign keys and high-frequency filter columns are strictly indexed below.
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_destinations_category ON public.destinations(category);
CREATE INDEX IF NOT EXISTS idx_destinations_budget ON public.destinations(estimated_budget_per_person);
CREATE INDEX IF NOT EXISTS idx_destinations_created_by ON public.destinations(created_by);
CREATE INDEX IF NOT EXISTS idx_events_leader ON public.events(leader_id);
CREATE INDEX IF NOT EXISTS idx_events_candidate_destinations ON public.events USING GIN (candidate_destination_ids);
CREATE INDEX IF NOT EXISTS idx_event_members_user_id ON public.event_members(user_id);
CREATE INDEX IF NOT EXISTS idx_preferences_user_id ON public.preferences(user_id);
CREATE INDEX IF NOT EXISTS idx_votes_destination_id ON public.votes(destination_id);
CREATE INDEX IF NOT EXISTS idx_votes_user_id ON public.votes(user_id);
CREATE INDEX IF NOT EXISTS idx_ratings_user_id ON public.ratings(user_id);
CREATE INDEX IF NOT EXISTS idx_recommendations_destination_id ON public.recommendations(destination_id);

-- ==============================================================================
-- HELPER FUNCTIONS (Hardened with search_path = public, pg_temp)
-- ==============================================================================

-- Helper function: Is current session authorized as an administrator?
-- SECURITY HARDENING:
-- 1. Never checks current_user inside SECURITY DEFINER, as current_user switches to function owner (postgres).
-- 2. Checks session_user IN ('postgres', 'supabase_admin') to recognize trusted direct SQL Editor connections.
-- 3. Checks request.jwt.claim.role = 'service_role' for backend service key operations.
-- 4. For ordinary authenticated users (auth.uid() IS NOT NULL), queries public.profiles where role = 'admin'.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_jwt_role TEXT;
BEGIN
    -- 1. Check if connected from a database maintenance session (e.g. Supabase SQL Editor)
    -- session_user preserves the actual client connection identity, unlike current_user
    IF session_user IN ('postgres', 'supabase_admin') THEN
        RETURN TRUE;
    END IF;

    -- 2. Check if request is authenticated with the Supabase service_role key
    BEGIN
        v_jwt_role := current_setting('request.jwt.claim.role', true);
        IF v_jwt_role = 'service_role' THEN
            RETURN TRUE;
        END IF;
    EXCEPTION
        WHEN OTHERS THEN
            NULL;
    END;

    -- 3. For ordinary authenticated users with auth.uid(), verify role strictly via public.profiles
    IF auth.uid() IS NOT NULL THEN
        RETURN EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND role = 'admin'
        );
    END IF;

    RETURN FALSE;
END;
$$;

-- Helper function: Is current user a verified member of the given event?
CREATE OR REPLACE FUNCTION public.is_event_member(p_event_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    IF auth.uid() IS NULL THEN
        RETURN FALSE;
    END IF;

    RETURN EXISTS (
        SELECT 1 FROM public.event_members
        WHERE event_id = p_event_id AND user_id = auth.uid()
    );
END;
$$;

-- Trigger Function: Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER 
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS update_profiles_timestamp ON public.profiles;
CREATE TRIGGER update_profiles_timestamp BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS update_destinations_timestamp ON public.destinations;
CREATE TRIGGER update_destinations_timestamp BEFORE UPDATE ON public.destinations FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS update_events_timestamp ON public.events;
CREATE TRIGGER update_events_timestamp BEFORE UPDATE ON public.events FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS update_preferences_timestamp ON public.preferences;
CREATE TRIGGER update_preferences_timestamp BEFORE UPDATE ON public.preferences FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS update_votes_timestamp ON public.votes;
CREATE TRIGGER update_votes_timestamp BEFORE UPDATE ON public.votes FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS update_ratings_timestamp ON public.ratings;
CREATE TRIGGER update_ratings_timestamp BEFORE UPDATE ON public.ratings FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ==============================================================================
-- AUTHENTICATION & PROFILE PRIVILEGE ESCALATION SECURITY
-- ==============================================================================

-- 1. Sync Supabase auth.users to public.profiles
-- The role is HARDCODED to 'user'. User-controlled raw_user_meta_data is never trusted.
-- Automatically inserts initial profile and synchronizes verified email updates from auth.users.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
LANGUAGE plpgsql 
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    INSERT INTO public.profiles (id, name, email, role, avatar_url)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'name', split_part(COALESCE(NEW.email, 'user@destinagdss.edu'), '@', 1)),
        COALESCE(NEW.email, NEW.id::text || '@destinagdss.edu'),
        'user', -- STRICT: Never accept role from user-controlled metadata
        COALESCE(
            NEW.raw_user_meta_data->>'avatar_url',
            'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80'
        )
    )
    ON CONFLICT (id) DO UPDATE SET
        email = EXCLUDED.email; -- Sync email updates initiated strictly by auth.users

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT OR UPDATE OF email ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2. Restrict Profile Updates:
-- Normal users can ONLY update their 'name' and 'avatar_url'.
-- Email updates are verified directly against auth.users (no client-settable GUCs).
-- Role modifications are strictly blocked for ordinary users.
CREATE OR REPLACE FUNCTION public.enforce_profile_update_restrictions()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_auth_email TEXT;
BEGIN
    -- If caller is not an administrator:
    IF NOT public.is_admin() THEN
        -- Prevent changing role
        IF NEW.role IS DISTINCT FROM OLD.role THEN
            RAISE EXCEPTION 'Privilege Violation: Normal users cannot modify their own role.';
        END IF;

        -- Prevent changing email directly to anything other than the verified auth.users email
        IF NEW.email IS DISTINCT FROM OLD.email THEN
            SELECT email INTO v_auth_email FROM auth.users WHERE id = NEW.id;
            IF v_auth_email IS NULL OR NEW.email IS DISTINCT FROM v_auth_email THEN
                RAISE EXCEPTION 'Security Violation: Email cannot be altered directly via profile API. Please update your email through Supabase Auth.';
            END IF;
        END IF;

        -- Prevent changing primary key id
        IF NEW.id <> OLD.id THEN
            RAISE EXCEPTION 'Integrity Violation: Profile ID is immutable.';
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_updates ON public.profiles;
CREATE TRIGGER trg_protect_profile_updates
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.enforce_profile_update_restrictions();

-- 3. Administrator Promotion Procedure
-- Can be called from Supabase SQL Editor (maintenance session) or by an existing administrator.
CREATE OR REPLACE FUNCTION public.promote_user_to_admin(target_email TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_target_id UUID;
BEGIN
    -- Strictly require caller to be an administrator or maintenance session
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Unauthorized: Only existing administrators or SQL Editor sessions can promote users.';
    END IF;

    -- Lookup target user
    SELECT id INTO v_target_id 
    FROM public.profiles 
    WHERE LOWER(email) = LOWER(TRIM(target_email));

    IF v_target_id IS NULL THEN
        RAISE EXCEPTION 'User with email "%" was not found in registered profiles.', target_email;
    END IF;

    UPDATE public.profiles
    SET role = 'admin', updated_at = now()
    WHERE id = v_target_id;

    RETURN format('Success: User %s has been granted the administrator role.', target_email);
END;
$$;

-- Revoke execute on promote function from PUBLIC; only authenticated callers may invoke it (and will be checked by is_admin)
REVOKE ALL ON FUNCTION public.promote_user_to_admin(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.promote_user_to_admin(TEXT) TO authenticated;

-- ==============================================================================
-- VALIDATION TRIGGERS: CANDIDATE DESTINATIONS & SHORTLIST INTEGRITY
-- ==============================================================================

-- 1. Validate that all UUIDs in events.candidate_destination_ids exist in public.destinations,
-- AND protect existing votes and recommendations when a shortlist is modified on UPDATE.
CREATE OR REPLACE FUNCTION public.validate_event_candidate_destinations()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_invalid_ids UUID[];
    v_removed_ids UUID[];
    v_conflict_dest_name TEXT;
BEGIN
    -- 1. Validate that all UUIDs in candidate_destination_ids exist in public.destinations
    IF NEW.candidate_destination_ids IS NOT NULL AND cardinality(NEW.candidate_destination_ids) > 0 THEN
        SELECT ARRAY_AGG(cand_id)
        INTO v_invalid_ids
        FROM UNNEST(NEW.candidate_destination_ids) AS cand_id
        WHERE NOT EXISTS (
            SELECT 1 FROM public.destinations d WHERE d.id = cand_id
        );

        IF v_invalid_ids IS NOT NULL AND cardinality(v_invalid_ids) > 0 THEN
            RAISE EXCEPTION 'Validation Error: candidate_destination_ids contains invalid or nonexistent destination UUID(s): %', v_invalid_ids;
        END IF;
    END IF;

    -- 2. On UPDATE: Protect existing votes and recommendations if destinations are removed from shortlist
    IF TG_OP = 'UPDATE' AND OLD.candidate_destination_ids IS NOT NULL THEN
        SELECT ARRAY_AGG(old_id)
        INTO v_removed_ids
        FROM UNNEST(OLD.candidate_destination_ids) AS old_id
        WHERE NOT (COALESCE(NEW.candidate_destination_ids, '{}') @> ARRAY[old_id]);

        IF v_removed_ids IS NOT NULL AND cardinality(v_removed_ids) > 0 THEN
            -- Check for dependent votes in this event
            v_conflict_dest_name := NULL;
            SELECT COALESCE(d.name, v.destination_id::text) INTO v_conflict_dest_name
            FROM public.votes v
            LEFT JOIN public.destinations d ON d.id = v.destination_id
            WHERE v.event_id = OLD.id AND v.destination_id = ANY(v_removed_ids)
            LIMIT 1;

            IF v_conflict_dest_name IS NOT NULL THEN
                RAISE EXCEPTION 'Referential Integrity Error: Cannot remove destination "%" from event shortlist because group members have already cast votes for it. Delete or reset the associated event votes before removing the destination.', v_conflict_dest_name;
            END IF;

            -- Check for dependent recommendations in this event
            v_conflict_dest_name := NULL;
            SELECT COALESCE(d.name, r.destination_id::text) INTO v_conflict_dest_name
            FROM public.recommendations r
            LEFT JOIN public.destinations d ON d.id = r.destination_id
            WHERE r.event_id = OLD.id AND r.destination_id = ANY(v_removed_ids)
            LIMIT 1;

            IF v_conflict_dest_name IS NOT NULL THEN
                RAISE EXCEPTION 'Referential Integrity Error: Cannot remove destination "%" from event shortlist because computed AI recommendations already reference it. Clear the existing recommendations before modifying the candidate shortlist.', v_conflict_dest_name;
            END IF;
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_validate_event_candidates ON public.events;
CREATE TRIGGER trg_validate_event_candidates
    BEFORE INSERT OR UPDATE OF candidate_destination_ids ON public.events
    FOR EACH ROW EXECUTE FUNCTION public.validate_event_candidate_destinations();

-- 2. Validate that destination_id in public.votes belongs to the event's candidate_destination_ids
-- Concurrency: Acquires FOR SHARE lock on event row to serialize against concurrent shortlist modifications
CREATE OR REPLACE FUNCTION public.validate_vote_destination_shortlist()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_is_candidate BOOLEAN;
BEGIN
    -- Concurrency Protection: Acquire shared row lock on event to serialize against simultaneous shortlist updates
    SELECT (candidate_destination_ids @> ARRAY[NEW.destination_id])
    INTO v_is_candidate
    FROM public.events
    WHERE id = NEW.event_id
    FOR SHARE;

    IF v_is_candidate IS NOT TRUE THEN
        RAISE EXCEPTION 'Validation Error: Destination % is not in the shortlisted candidate destinations for event %.',
            NEW.destination_id, NEW.event_id;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_validate_vote_destination ON public.votes;
CREATE TRIGGER trg_validate_vote_destination
    BEFORE INSERT OR UPDATE OF event_id, destination_id ON public.votes
    FOR EACH ROW EXECUTE FUNCTION public.validate_vote_destination_shortlist();

-- 3. Validate that destination_id in public.recommendations belongs to the event's candidate shortlist
-- Runs BEFORE INSERT OR UPDATE OF event_id, destination_id to ensure validity of the NEW event
-- Concurrency: Acquires FOR SHARE lock on event row to serialize against concurrent shortlist modifications
CREATE OR REPLACE FUNCTION public.validate_recommendation_destination()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_is_valid BOOLEAN;
BEGIN
    -- Concurrency Protection: Acquire shared row lock on event to serialize against simultaneous shortlist updates
    SELECT (candidate_destination_ids @> ARRAY[NEW.destination_id])
    INTO v_is_valid
    FROM public.events 
    WHERE id = NEW.event_id
    FOR SHARE;

    IF v_is_valid IS NOT TRUE THEN
        RAISE EXCEPTION 'Validation Error: Recommendation destination % is not in candidate shortlist for event %.',
            NEW.destination_id, NEW.event_id;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_validate_recommendation_destination ON public.recommendations;
CREATE TRIGGER trg_validate_recommendation_destination
    BEFORE INSERT OR UPDATE OF event_id, destination_id ON public.recommendations
    FOR EACH ROW EXECUTE FUNCTION public.validate_recommendation_destination();

-- 4. Prevent deletion of destinations that are currently shortlisted in active events
-- Prevents stale/orphaned UUIDs from remaining in events.candidate_destination_ids
-- Uses GIN-accelerated array containment operator (@>)
CREATE OR REPLACE FUNCTION public.prevent_deletion_of_shortlisted_destinations()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_event_titles TEXT;
BEGIN
    SELECT string_agg(title || ' (' || code || ')', ', ')
    INTO v_event_titles
    FROM public.events
    WHERE candidate_destination_ids @> ARRAY[OLD.id];

    IF v_event_titles IS NOT NULL THEN
        RAISE EXCEPTION 'Referential Integrity Error: Cannot delete destination "%" (ID: %) because it is shortlisted in the following group event(s): %. Remove it from those events before deleting.',
            OLD.name, OLD.id, v_event_titles;
    END IF;

    RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_shortlisted_dest_deletion ON public.destinations;
CREATE TRIGGER trg_prevent_shortlisted_dest_deletion
    BEFORE DELETE ON public.destinations
    FOR EACH ROW EXECUTE FUNCTION public.prevent_deletion_of_shortlisted_destinations();

-- ==============================================================================
-- EVENT CREATION & SECURE INVITATION JOINING
-- ==============================================================================

-- 1. Automatically register event creator as the leader in event_members
CREATE OR REPLACE FUNCTION public.handle_new_event_leader()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    INSERT INTO public.event_members (event_id, user_id, is_leader, has_submitted_preferences, has_voted)
    VALUES (NEW.id, NEW.leader_id, true, false, false)
    ON CONFLICT (event_id, user_id) DO UPDATE SET is_leader = true;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_new_event_leader ON public.events;
CREATE TRIGGER trg_new_event_leader
    AFTER INSERT ON public.events
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_event_leader();

-- 2. Secure Function: Join an event via valid invitation code
-- Prevents users from arbitrarily joining private events without possessing the secret code.
CREATE OR REPLACE FUNCTION public.join_event_by_code(p_trip_code TEXT)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_event_id UUID;
    v_clean_code TEXT;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required: You must be logged in to join an event.';
    END IF;

    v_clean_code := UPPER(TRIM(p_trip_code));

    SELECT id INTO v_event_id
    FROM public.events
    WHERE code = v_clean_code;

    IF v_event_id IS NULL THEN
        RAISE EXCEPTION 'Invalid trip code: No active event found matching passkey "%".', p_trip_code;
    END IF;

    -- Insert membership record securely
    INSERT INTO public.event_members (event_id, user_id, is_leader, has_submitted_preferences, has_voted)
    VALUES (v_event_id, auth.uid(), false, false, false)
    ON CONFLICT (event_id, user_id) DO NOTHING;

    RETURN v_event_id;
END;
$$;

-- 3. Protect event_members fields from unauthorized modification:
-- Blocks leaders and members from tampering with has_voted or has_submitted_preferences.
-- These flags are maintained exclusively by the automated trigger sync routines.
CREATE OR REPLACE FUNCTION public.protect_event_member_records()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_actual_has_pref BOOLEAN;
    v_actual_has_voted BOOLEAN;
BEGIN
    -- Prevent altering event_id or user_id
    IF NEW.event_id <> OLD.event_id OR NEW.user_id <> OLD.user_id THEN
        RAISE EXCEPTION 'Integrity Violation: Cannot alter event_id or user_id on membership.';
    END IF;

    -- Only administrator or event leader can modify is_leader
    IF NEW.is_leader IS DISTINCT FROM OLD.is_leader THEN
        IF NOT (public.is_admin() OR EXISTS (SELECT 1 FROM public.events WHERE id = OLD.event_id AND leader_id = auth.uid())) THEN
            RAISE EXCEPTION 'Privilege Violation: Only event leaders or administrators can modify leadership status.';
        END IF;
    END IF;

    -- Strict submission flag integrity: Flags must ALWAYS reflect ground-truth table records
    -- Prevents ordinary clients or event leaders from manually falsifying submission flags
    IF NEW.has_submitted_preferences IS DISTINCT FROM OLD.has_submitted_preferences THEN
        SELECT EXISTS (
            SELECT 1 FROM public.preferences 
            WHERE event_id = NEW.event_id AND user_id = NEW.user_id
        ) INTO v_actual_has_pref;

        IF NEW.has_submitted_preferences <> v_actual_has_pref THEN
            RAISE EXCEPTION 'Security Violation: Member preference submission flag cannot be manually altered. It is automatically maintained by the system.';
        END IF;
    END IF;

    IF NEW.has_voted IS DISTINCT FROM OLD.has_voted THEN
        SELECT EXISTS (
            SELECT 1 FROM public.votes 
            WHERE event_id = NEW.event_id AND user_id = NEW.user_id
        ) INTO v_actual_has_voted;

        IF NEW.has_voted <> v_actual_has_voted THEN
            RAISE EXCEPTION 'Security Violation: Member voting flag cannot be manually altered. It is automatically maintained by the system.';
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_event_member_updates ON public.event_members;
CREATE TRIGGER trg_protect_event_member_updates
    BEFORE UPDATE ON public.event_members
    FOR EACH ROW EXECUTE FUNCTION public.protect_event_member_records();

-- ==============================================================================
-- RATINGS & DESTINATION AVERAGE RECALCULATION TRIGGER
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.recalculate_destination_rating()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_dest_ids UUID[] := '{}';
    v_dest_id UUID;
BEGIN
    IF TG_OP = 'INSERT' THEN
        v_dest_ids := ARRAY[NEW.destination_id];
    ELSIF TG_OP = 'UPDATE' THEN
        IF NEW.destination_id <> OLD.destination_id THEN
            v_dest_ids := ARRAY[OLD.destination_id, NEW.destination_id];
        ELSE
            v_dest_ids := ARRAY[NEW.destination_id];
        END IF;
    ELSIF TG_OP = 'DELETE' THEN
        v_dest_ids := ARRAY[OLD.destination_id];
    END IF;

    FOREACH v_dest_id IN ARRAY v_dest_ids LOOP
        UPDATE public.destinations
        SET 
            average_rating = COALESCE((
                SELECT ROUND(AVG(rating)::numeric, 2)
                FROM public.ratings
                WHERE destination_id = v_dest_id
            ), 4.50),
            rating_count = (
                SELECT COUNT(*)::integer
                FROM public.ratings
                WHERE destination_id = v_dest_id
            ),
            updated_at = now()
        WHERE id = v_dest_id;
    END LOOP;

    RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trigger_recalculate_destination_rating ON public.ratings;
CREATE TRIGGER trigger_recalculate_destination_rating
    AFTER INSERT OR UPDATE OR DELETE ON public.ratings
    FOR EACH ROW EXECUTE FUNCTION public.recalculate_destination_rating();

-- ==============================================================================
-- MILESTONE TRACKING TRIGGERS (Synchronizes flags on INSERT, UPDATE, and DELETE)
-- Prevents stale 'has_submitted_preferences' or 'has_voted' after record deletion
-- Changes are validated by protect_event_member_records against actual table state
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.sync_preference_submission_flag()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_event_id UUID;
    v_user_id UUID;
    v_has_pref BOOLEAN;
BEGIN
    IF TG_OP = 'DELETE' THEN
        v_event_id := OLD.event_id;
        v_user_id := OLD.user_id;
    ELSE
        v_event_id := NEW.event_id;
        v_user_id := NEW.user_id;
    END IF;

    SELECT EXISTS (
        SELECT 1 FROM public.preferences 
        WHERE event_id = v_event_id AND user_id = v_user_id
    ) INTO v_has_pref;

    UPDATE public.event_members
    SET has_submitted_preferences = v_has_pref
    WHERE event_id = v_event_id AND user_id = v_user_id;

    RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trigger_preference_sync ON public.preferences;
CREATE TRIGGER trigger_preference_sync
    AFTER INSERT OR UPDATE OR DELETE ON public.preferences
    FOR EACH ROW EXECUTE FUNCTION public.sync_preference_submission_flag();

CREATE OR REPLACE FUNCTION public.sync_vote_submission_flag()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_event_id UUID;
    v_user_id UUID;
    v_has_voted BOOLEAN;
BEGIN
    IF TG_OP = 'DELETE' THEN
        v_event_id := OLD.event_id;
        v_user_id := OLD.user_id;
    ELSE
        v_event_id := NEW.event_id;
        v_user_id := NEW.user_id;
    END IF;

    SELECT EXISTS (
        SELECT 1 FROM public.votes 
        WHERE event_id = v_event_id AND user_id = v_user_id
    ) INTO v_has_voted;

    UPDATE public.event_members
    SET has_voted = v_has_voted
    WHERE event_id = v_event_id AND user_id = v_user_id;

    RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trigger_vote_sync ON public.votes;
CREATE TRIGGER trigger_vote_sync
    AFTER INSERT OR UPDATE OR DELETE ON public.votes
    FOR EACH ROW EXECUTE FUNCTION public.sync_vote_submission_flag();

-- ==============================================================================
-- IMMUTABLE RELATIONSHIP ENFORCEMENT TRIGGERS
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.protect_immutable_preference_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    IF NEW.event_id <> OLD.event_id OR NEW.user_id <> OLD.user_id THEN
        RAISE EXCEPTION 'Immutable Field Violation: Cannot alter event_id or user_id on preferences.';
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_preference_ids ON public.preferences;
CREATE TRIGGER trg_protect_preference_ids
    BEFORE UPDATE ON public.preferences
    FOR EACH ROW EXECUTE FUNCTION public.protect_immutable_preference_fields();

CREATE OR REPLACE FUNCTION public.protect_immutable_vote_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    IF NEW.event_id <> OLD.event_id OR NEW.user_id <> OLD.user_id OR NEW.destination_id <> OLD.destination_id THEN
        RAISE EXCEPTION 'Immutable Field Violation: Cannot reassign event, user, or destination on an existing vote.';
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_vote_ids ON public.votes;
CREATE TRIGGER trg_protect_vote_ids
    BEFORE UPDATE ON public.votes
    FOR EACH ROW EXECUTE FUNCTION public.protect_immutable_vote_fields();

CREATE OR REPLACE FUNCTION public.protect_immutable_recommendation_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    IF NEW.event_id <> OLD.event_id OR NEW.destination_id <> OLD.destination_id THEN
        RAISE EXCEPTION 'Immutable Field Violation: Cannot reassign event or destination on an existing recommendation record.';
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_recommendation_ids ON public.recommendations;
CREATE TRIGGER trg_protect_recommendation_ids
    BEFORE UPDATE ON public.recommendations
    FOR EACH ROW EXECUTE FUNCTION public.protect_immutable_recommendation_fields();

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS across all 8 tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recommendations ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------------------------
-- 1. RLS: profiles
-- Protects sensitive emails from arbitrary public scraping.
-- Accessible by: own user, system administrators, or verified co-members of shared trips.
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "profiles_select_policy" ON public.profiles;
CREATE POLICY "profiles_select_policy"
    ON public.profiles FOR SELECT
    TO authenticated
    USING (
        id = auth.uid() 
        OR public.is_admin()
        OR id IN (
            SELECT em_other.user_id
            FROM public.event_members em_self
            JOIN public.event_members em_other ON em_self.event_id = em_other.event_id
            WHERE em_self.user_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "profiles_update_policy" ON public.profiles;
CREATE POLICY "profiles_update_policy"
    ON public.profiles FOR UPDATE
    TO authenticated
    USING (id = auth.uid() OR public.is_admin())
    WITH CHECK (id = auth.uid() OR public.is_admin());

-- ------------------------------------------------------------------------------
-- 2. RLS: destinations
-- Readable by all users. Modifications restricted strictly to administrators.
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "destinations_select_policy" ON public.destinations;
CREATE POLICY "destinations_select_policy"
    ON public.destinations FOR SELECT
    TO authenticated, anon
    USING (true);

DROP POLICY IF EXISTS "destinations_admin_insert" ON public.destinations;
CREATE POLICY "destinations_admin_insert"
    ON public.destinations FOR INSERT
    TO authenticated
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "destinations_admin_update" ON public.destinations;
CREATE POLICY "destinations_admin_update"
    ON public.destinations FOR UPDATE
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "destinations_admin_delete" ON public.destinations;
CREATE POLICY "destinations_admin_delete"
    ON public.destinations FOR DELETE
    TO authenticated
    USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- 3. RLS: events
-- Private by default: only event leaders, verified members, and admins can view.
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "events_select_policy" ON public.events;
CREATE POLICY "events_select_policy"
    ON public.events FOR SELECT
    TO authenticated
    USING (
        leader_id = auth.uid() 
        OR public.is_event_member(id) 
        OR public.is_admin()
    );

DROP POLICY IF EXISTS "events_insert_policy" ON public.events;
CREATE POLICY "events_insert_policy"
    ON public.events FOR INSERT
    TO authenticated
    WITH CHECK (leader_id = auth.uid());

DROP POLICY IF EXISTS "events_update_policy" ON public.events;
CREATE POLICY "events_update_policy"
    ON public.events FOR UPDATE
    TO authenticated
    USING (leader_id = auth.uid() OR public.is_admin())
    WITH CHECK (leader_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "events_delete_policy" ON public.events;
CREATE POLICY "events_delete_policy"
    ON public.events FOR DELETE
    TO authenticated
    USING (leader_id = auth.uid() OR public.is_admin());

-- ------------------------------------------------------------------------------
-- 4. RLS: event_members
-- Member roster is visible only to event participants and admins.
-- Direct client insertion is restricted to leaders/admins. Regular members join via join_event_by_code().
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "event_members_select_policy" ON public.event_members;
CREATE POLICY "event_members_select_policy"
    ON public.event_members FOR SELECT
    TO authenticated
    USING (
        public.is_event_member(event_id)
        OR public.is_admin()
        OR EXISTS (SELECT 1 FROM public.events WHERE id = event_id AND leader_id = auth.uid())
    );

DROP POLICY IF EXISTS "event_members_insert_policy" ON public.event_members;
CREATE POLICY "event_members_insert_policy"
    ON public.event_members FOR INSERT
    TO authenticated
    WITH CHECK (
        public.is_admin() 
        OR EXISTS (SELECT 1 FROM public.events WHERE id = event_id AND leader_id = auth.uid())
    );

DROP POLICY IF EXISTS "event_members_update_policy" ON public.event_members;
CREATE POLICY "event_members_update_policy"
    ON public.event_members FOR UPDATE
    TO authenticated
    USING (
        public.is_admin() 
        OR EXISTS (SELECT 1 FROM public.events WHERE id = event_id AND leader_id = auth.uid())
    )
    WITH CHECK (
        public.is_admin() 
        OR EXISTS (SELECT 1 FROM public.events WHERE id = event_id AND leader_id = auth.uid())
    );

DROP POLICY IF EXISTS "event_members_delete_policy" ON public.event_members;
CREATE POLICY "event_members_delete_policy"
    ON public.event_members FOR DELETE
    TO authenticated
    USING (
        (user_id = auth.uid() AND is_leader = false) -- Member can voluntarily leave
        OR EXISTS (SELECT 1 FROM public.events WHERE id = event_id AND leader_id = auth.uid()) -- Leader can kick
        OR public.is_admin() -- Admin can remove
    );

-- ------------------------------------------------------------------------------
-- 5. RLS: preferences
-- Members can only read preferences within their own event, and edit only their own.
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "preferences_select_policy" ON public.preferences;
CREATE POLICY "preferences_select_policy"
    ON public.preferences FOR SELECT
    TO authenticated
    USING (public.is_event_member(event_id) OR public.is_admin());

DROP POLICY IF EXISTS "preferences_insert_policy" ON public.preferences;
CREATE POLICY "preferences_insert_policy"
    ON public.preferences FOR INSERT
    TO authenticated
    WITH CHECK (
        user_id = auth.uid() 
        AND public.is_event_member(event_id)
    );

DROP POLICY IF EXISTS "preferences_update_policy" ON public.preferences;
CREATE POLICY "preferences_update_policy"
    ON public.preferences FOR UPDATE
    TO authenticated
    USING (
        user_id = auth.uid() 
        AND public.is_event_member(event_id)
    )
    WITH CHECK (
        user_id = auth.uid() 
        AND public.is_event_member(event_id)
    );

DROP POLICY IF EXISTS "preferences_delete_policy" ON public.preferences;
CREATE POLICY "preferences_delete_policy"
    ON public.preferences FOR DELETE
    TO authenticated
    USING (
        user_id = auth.uid() 
        OR public.is_admin()
    );

-- ------------------------------------------------------------------------------
-- 6. RLS: votes
-- Members can only vote in events where they are verified members.
-- Validates: destination_id must be in the event's candidate_destination_ids.
-- Duplicate prevention: UNIQUE(event_id, user_id, destination_id) enables updates.
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "votes_select_policy" ON public.votes;
CREATE POLICY "votes_select_policy"
    ON public.votes FOR SELECT
    TO authenticated
    USING (public.is_event_member(event_id) OR public.is_admin());

DROP POLICY IF EXISTS "votes_insert_policy" ON public.votes;
CREATE POLICY "votes_insert_policy"
    ON public.votes FOR INSERT
    TO authenticated
    WITH CHECK (
        user_id = auth.uid() 
        AND public.is_event_member(event_id)
        AND EXISTS (
            SELECT 1 FROM public.events e 
            WHERE e.id = event_id AND e.candidate_destination_ids @> ARRAY[destination_id]
        )
    );

DROP POLICY IF EXISTS "votes_update_policy" ON public.votes;
CREATE POLICY "votes_update_policy"
    ON public.votes FOR UPDATE
    TO authenticated
    USING (
        user_id = auth.uid() 
        AND public.is_event_member(event_id)
    )
    WITH CHECK (
        user_id = auth.uid() 
        AND public.is_event_member(event_id)
        AND EXISTS (
            SELECT 1 FROM public.events e 
            WHERE e.id = event_id AND e.candidate_destination_ids @> ARRAY[destination_id]
        )
    );

DROP POLICY IF EXISTS "votes_delete_policy" ON public.votes;
CREATE POLICY "votes_delete_policy"
    ON public.votes FOR DELETE
    TO authenticated
    USING (
        user_id = auth.uid() 
        OR public.is_admin()
    );

-- ------------------------------------------------------------------------------
-- 7. RLS: ratings
-- Global destination ratings are viewable by all. Users can manage only their own rating.
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "ratings_select_policy" ON public.ratings;
CREATE POLICY "ratings_select_policy"
    ON public.ratings FOR SELECT
    TO authenticated, anon
    USING (true);

DROP POLICY IF EXISTS "ratings_insert_policy" ON public.ratings;
CREATE POLICY "ratings_insert_policy"
    ON public.ratings FOR INSERT
    TO authenticated
    WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "ratings_update_policy" ON public.ratings;
CREATE POLICY "ratings_update_policy"
    ON public.ratings FOR UPDATE
    TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "ratings_delete_policy" ON public.ratings;
CREATE POLICY "ratings_delete_policy"
    ON public.ratings FOR DELETE
    TO authenticated
    USING (user_id = auth.uid() OR public.is_admin());

-- ------------------------------------------------------------------------------
-- 8. RLS: recommendations
-- Normal members can VIEW computed recommendations.
-- Only EVENT LEADERS and ADMINISTRATORS can INSERT or UPDATE recommendation scores.
-- Prevents ordinary participants from fabricating or overwriting GDSS results.
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "recommendations_select_policy" ON public.recommendations;
CREATE POLICY "recommendations_select_policy"
    ON public.recommendations FOR SELECT
    TO authenticated
    USING (public.is_event_member(event_id) OR public.is_admin());

DROP POLICY IF EXISTS "recommendations_insert_policy" ON public.recommendations;
CREATE POLICY "recommendations_insert_policy"
    ON public.recommendations FOR INSERT
    TO authenticated
    WITH CHECK (
        public.is_admin() 
        OR EXISTS (
            SELECT 1 FROM public.events 
            WHERE id = event_id AND leader_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "recommendations_update_policy" ON public.recommendations;
CREATE POLICY "recommendations_update_policy"
    ON public.recommendations FOR UPDATE
    TO authenticated
    USING (
        public.is_admin() 
        OR EXISTS (
            SELECT 1 FROM public.events 
            WHERE id = event_id AND leader_id = auth.uid()
        )
    )
    WITH CHECK (
        public.is_admin() 
        OR EXISTS (
            SELECT 1 FROM public.events 
            WHERE id = event_id AND leader_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "recommendations_delete_policy" ON public.recommendations;
CREATE POLICY "recommendations_delete_policy"
    ON public.recommendations FOR DELETE
    TO authenticated
    USING (
        public.is_admin() 
        OR EXISTS (
            SELECT 1 FROM public.events 
            WHERE id = event_id AND leader_id = auth.uid()
        )
    );

-- ==============================================================================
-- FUNCTION PERMISSIONS (Least Privilege)
-- ==============================================================================
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

REVOKE ALL ON FUNCTION public.is_event_member(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_event_member(UUID) TO authenticated;

REVOKE ALL ON FUNCTION public.join_event_by_code(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.join_event_by_code(TEXT) TO authenticated;

-- ==============================================================================
-- INITIAL SEED DATA: 8 Curated Realistic Indian Destinations from destinations.ts
-- Currency: Indian Rupees (INR - ₹) calibrated for authentic Indian travel costs
-- ==============================================================================
INSERT INTO public.destinations (
    id, name, area, region, category, estimated_budget_per_person, travel_distance_km,
    ideal_duration_days, average_rating, rating_count, image_url, activities, highlights,
    best_season, description
) VALUES
(
    '11111111-1111-4111-8111-111111111101',
    'Goa Coastal Haven',
    'South & North Goa',
    'West Coast',
    'Beach',
    18500.00, -- ₹18,500 per person
    420.00,
    4,
    4.70,
    320,
    'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80',
    ARRAY['Water Sports', 'Beach Camping', 'Nightlife', 'Seafood Dining', 'Scuba Diving'],
    ARRAY['Pristine Palolem beach', 'UNESCO churches of Old Goa', 'Dudhsagar waterfalls trek'],
    'November to February',
    'A vibrant blend of sun-drenched golden sands, Portuguese architecture, water sports, and beachside shacks with bustling seafood dining.'
),
(
    '11111111-1111-4111-8111-111111111102',
    'Manali & Solang Valley',
    'Kullu District',
    'Himalayan North',
    'Mountain',
    22000.00, -- ₹22,000 per person
    540.00,
    5,
    4.80,
    410,
    'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=800&q=80',
    ARRAY['Paragliding', 'River Rafting', 'Snow Trekking', 'Camping', 'Photography'],
    ARRAY['Atal Tunnel scenic drive', 'Solang Valley adventure sports', 'Old Manali cafes and apple orchards'],
    'October to May',
    'Majestic snow-capped peaks, pine forests, and high-altitude mountain passes offering thrilling adventures and panoramic vistas.'
),
(
    '11111111-1111-4111-8111-111111111103',
    'Jaipur Pink City',
    'Rajasthan Heritage Circuit',
    'North-West',
    'Heritage',
    12500.00, -- ₹12,500 per person
    260.00,
    3,
    4.60,
    290,
    'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=800&q=80',
    ARRAY['Fort Tours', 'Museums & Architecture', 'Cultural Folk Shows', 'Bazaar Shopping', 'Local Street Food'],
    ARRAY['Amber Fort elephant ride & sound show', 'Hawa Mahal façade', 'City Palace courtyards'],
    'October to March',
    'Immerse in royal heritage, grand palaces, opulent sandstone architecture, and traditional handicraft bazaars steeped in history.'
),
(
    '11111111-1111-4111-8111-111111111104',
    'Munnar & Tea Highlands',
    'Idukki District',
    'Western Ghats',
    'Mountain',
    15000.00, -- ₹15,000 per person
    380.00,
    4,
    4.90,
    380,
    'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
    ARRAY['Tea Plantation Trek', 'Photography', 'Wildlife Spotting', 'Nature Walks', 'Ayurvedic Wellness'],
    ARRAY['Eravikulam National Park (Nilgiri Tahr)', 'Mattupetty Dam boat rides', 'Rolling emerald tea terraces'],
    'September to March',
    'Cascading mist, lush rolling emerald tea plantations, and cool mountain breezes in the heart of the Western Ghats mountain range.'
),
(
    '11111111-1111-4111-8111-111111111105',
    'Rishikesh Adventure & Yoga',
    'Dehradun Region',
    'Himalayan Foothills',
    'Adventure',
    11500.00, -- ₹11,500 per person
    240.00,
    3,
    4.70,
    450,
    'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80',
    ARRAY['River Rafting', 'Bungee Jumping', 'Riverside Camping', 'Yoga & Meditation', 'Hiking'],
    ARRAY['Ganges Grade IV white water rapids', 'Shivpuri luxury cliff camps', 'Triveni Ghat evening Aarti ceremony'],
    'September to November & March to May',
    'The adrenaline capital with white water rapids, bungee platforms, and serene spiritual yoga retreats alongside the holy Ganges.'
),
(
    '11111111-1111-4111-8111-111111111106',
    'Jim Corbett Safari Wilderness',
    'Nainital District',
    'Terai Belt',
    'Wildlife',
    19500.00, -- ₹19,500 per person
    310.00,
    3,
    4.50,
    215,
    'https://images.unsplash.com/photo-1534567153574-2b12153a87f0?auto=format&fit=crop&w=800&q=80',
    ARRAY['Jeep Safari', 'Wildlife Spotting', 'Bird Watching', 'Jungle Resorts', 'Photography'],
    ARRAY['Royal Bengal Tiger zone safaris', 'Dhikala grasslands panorama', 'Kosi river angling and stays'],
    'November to June',
    'Ancient wildlife national park renowned for its dense sal forests, Royal Bengal Tigers, wild elephant herds, and luxury jungle lodges.'
),
(
    '11111111-1111-4111-8111-111111111107',
    'Udaipur City of Lakes',
    'Mewar Region',
    'North-West',
    'Heritage',
    16000.00, -- ₹16,000 per person
    410.00,
    3,
    4.80,
    340,
    'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80',
    ARRAY['Lake Boat Cruises', 'Heritage Architecture', 'Rooftop Dining', 'Museum Tours', 'Photography'],
    ARRAY['Lake Pichola sunset boat cruise', 'City Palace museum complex', 'Jag Mandir island palace'],
    'October to March',
    'Romantic lakeside setting with palace architecture, scenic boat rides on tranquil waters, and rooftop cafes overlooking historic forts.'
),
(
    '11111111-1111-4111-8111-111111111108',
    'Pondicherry French Quarter',
    'Coastal Tamil Nadu & Puducherry',
    'Coromandel Coast',
    'Beach',
    13000.00, -- ₹13,000 per person
    350.00,
    3,
    4.60,
    260,
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
    ARRAY['Bicycle Tours', 'French Bakery Cafe Hopping', 'Surfing', 'Meditation & Wellness', 'Beach Walks'],
    ARRAY['White Town colonial boulevards', 'Auroville Matrimandir', 'Promenade seaside walkway'],
    'October to March',
    'Charming French colonial streets, pastel mustard villas, artisanal boulangeries, surf beaches, and quiet contemplative retreats.'
)
ON CONFLICT (id) DO UPDATE SET
    estimated_budget_per_person = EXCLUDED.estimated_budget_per_person,
    average_rating = EXCLUDED.average_rating,
    rating_count = EXCLUDED.rating_count;
