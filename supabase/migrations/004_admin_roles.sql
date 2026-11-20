-- Role-based access for public content, profiles, and private settings.
-- New Auth users are viewers. A project owner promotes the first administrator
-- manually in the Supabase SQL editor (instructions in MIGRATION_GUIDE.md).

ALTER TABLE public.profiles ALTER COLUMN role SET DEFAULT 'viewer';

-- Also repair the signup trigger on projects where migration 001 was already
-- applied before this secure default existed.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, role)
    VALUES (NEW.id, NEW.raw_user_meta_data ->> 'full_name', 'viewer')
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$;

-- Repeat the minimal grants here so this migration remains understandable alone.
GRANT SELECT ON TABLE public.projects, public.properties TO anon, authenticated;
GRANT SELECT ON TABLE public.profiles, public.company_settings TO authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.projects, public.properties TO authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.company_settings TO authenticated;
GRANT UPDATE (full_name, avatar_url, phone) ON TABLE public.profiles TO authenticated;

DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile fields" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all projects" ON public.projects;
DROP POLICY IF EXISTS "Admins and editors can insert projects" ON public.projects;
DROP POLICY IF EXISTS "Admins and editors can update projects" ON public.projects;
DROP POLICY IF EXISTS "Admins and editors can delete projects" ON public.projects;
DROP POLICY IF EXISTS "Admins can view all properties" ON public.properties;
DROP POLICY IF EXISTS "Admins and editors can insert properties" ON public.properties;
DROP POLICY IF EXISTS "Admins and editors can update properties" ON public.properties;
DROP POLICY IF EXISTS "Admins and editors can delete properties" ON public.properties;
DROP POLICY IF EXISTS "Admins can read settings" ON public.company_settings;
DROP POLICY IF EXISTS "Admins can insert settings" ON public.company_settings;
DROP POLICY IF EXISTS "Admins can update settings" ON public.company_settings;
DROP POLICY IF EXISTS "Admins can delete settings" ON public.company_settings;
DROP POLICY IF EXISTS "Only admins can update roles" ON public.profiles;
DROP POLICY IF EXISTS "Only admins can create users" ON public.profiles;
DROP POLICY IF EXISTS "Only admins can delete users" ON public.profiles;
DROP POLICY IF EXISTS "Only admins can modify settings" ON public.company_settings;

-- Profiles: users may read their own profile; administrators may view all.
CREATE POLICY "Admins can view all profiles"
    ON public.profiles FOR SELECT TO authenticated
    USING ((SELECT public.is_admin()));
-- The role column is intentionally not granted for browser updates. Owners
-- promote/demote accounts through the Supabase SQL editor, never user metadata.
CREATE POLICY "Users can update own profile fields"
    ON public.profiles FOR UPDATE TO authenticated
    USING (id = (SELECT auth.uid()) OR (SELECT public.is_admin()))
    WITH CHECK (id = (SELECT auth.uid()) OR (SELECT public.is_admin()));

-- Projects: public policies from 002 expose active/completed records. These
-- policies let signed-in staff view drafts and let editors/admins manage them.
CREATE POLICY "Admins can view all projects"
    ON public.projects FOR SELECT TO authenticated
    USING ((SELECT public.can_view_admin()));

CREATE POLICY "Admins and editors can insert projects"
    ON public.projects FOR INSERT TO authenticated
    WITH CHECK ((SELECT public.can_edit()));

CREATE POLICY "Admins and editors can update projects"
    ON public.projects FOR UPDATE TO authenticated
    USING ((SELECT public.can_edit()))
    WITH CHECK ((SELECT public.can_edit()));

CREATE POLICY "Admins and editors can delete projects"
    ON public.projects FOR DELETE TO authenticated
    USING ((SELECT public.can_edit()));

-- Properties: public policies from 002 expose published records only.
CREATE POLICY "Admins can view all properties"
    ON public.properties FOR SELECT TO authenticated
    USING ((SELECT public.can_view_admin()));

CREATE POLICY "Admins and editors can insert properties"
    ON public.properties FOR INSERT TO authenticated
    WITH CHECK ((SELECT public.can_edit()));

CREATE POLICY "Admins and editors can update properties"
    ON public.properties FOR UPDATE TO authenticated
    USING ((SELECT public.can_edit()))
    WITH CHECK ((SELECT public.can_edit()));

CREATE POLICY "Admins and editors can delete properties"
    ON public.properties FOR DELETE TO authenticated
    USING ((SELECT public.can_edit()));

-- Settings are private and administrator-only.
CREATE POLICY "Admins can read settings"
    ON public.company_settings FOR SELECT TO authenticated
    USING ((SELECT public.is_admin()));

CREATE POLICY "Admins can insert settings"
    ON public.company_settings FOR INSERT TO authenticated
    WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "Admins can update settings"
    ON public.company_settings FOR UPDATE TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "Admins can delete settings"
    ON public.company_settings FOR DELETE TO authenticated
    USING ((SELECT public.is_admin()));

COMMENT ON FUNCTION public.is_admin() IS 'True only for the authenticated user with the admin profile role';
COMMENT ON FUNCTION public.can_edit() IS 'True for authenticated admin and editor profiles';
COMMENT ON FUNCTION public.can_view_admin() IS 'True for authenticated admin, editor, and viewer profiles';
