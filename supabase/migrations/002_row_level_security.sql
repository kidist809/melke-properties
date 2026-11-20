-- Enable RLS and define role lookup helpers plus public read access.
-- Content write policies are installed in 004_admin_roles.sql.

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_settings ENABLE ROW LEVEL SECURITY;

-- Start from no Data API privileges; grant only what the policies below require.
REVOKE ALL ON TABLE public.profiles, public.projects, public.properties, public.company_settings
    FROM anon, authenticated;
GRANT SELECT ON TABLE public.projects, public.properties TO anon, authenticated;
GRANT SELECT ON TABLE public.profiles, public.company_settings TO authenticated;

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT COALESCE(
        (SELECT p.role FROM public.profiles AS p WHERE p.id = (SELECT auth.uid())),
        'anonymous'
    );
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT (SELECT public.current_user_role()) = 'admin';
$$;

CREATE OR REPLACE FUNCTION public.can_edit()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT (SELECT public.current_user_role()) IN ('admin', 'editor');
$$;

CREATE OR REPLACE FUNCTION public.can_view_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT (SELECT public.current_user_role()) IN ('admin', 'editor', 'viewer');
$$;

REVOKE ALL ON FUNCTION public.current_user_role() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.can_edit() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.can_view_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_user_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_edit() TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_view_admin() TO authenticated;

-- Remove legacy policies so rerunning this migration cannot preserve broader grants.
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Service role full access to profiles" ON public.profiles;
DROP POLICY IF EXISTS "Public can view published projects" ON public.projects;
DROP POLICY IF EXISTS "Admins can insert projects" ON public.projects;
DROP POLICY IF EXISTS "Admins can update projects" ON public.projects;
DROP POLICY IF EXISTS "Admins can delete projects" ON public.projects;
DROP POLICY IF EXISTS "Public can view published properties" ON public.properties;
DROP POLICY IF EXISTS "Admins can view all properties" ON public.properties;
DROP POLICY IF EXISTS "Admins can insert properties" ON public.properties;
DROP POLICY IF EXISTS "Admins can update properties" ON public.properties;
DROP POLICY IF EXISTS "Admins can delete properties" ON public.properties;
DROP POLICY IF EXISTS "Public can read company settings" ON public.company_settings;
DROP POLICY IF EXISTS "Admins can insert settings" ON public.company_settings;
DROP POLICY IF EXISTS "Admins can update settings" ON public.company_settings;
DROP POLICY IF EXISTS "Admins can delete settings" ON public.company_settings;
DROP POLICY IF EXISTS "Users can read own profile" ON public.profiles;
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
DROP POLICY IF EXISTS "Only admins can update roles" ON public.profiles;
DROP POLICY IF EXISTS "Only admins can create users" ON public.profiles;
DROP POLICY IF EXISTS "Only admins can delete users" ON public.profiles;
DROP POLICY IF EXISTS "Only admins can modify settings" ON public.company_settings;

CREATE POLICY "Users can read own profile"
    ON public.profiles FOR SELECT TO authenticated
    USING (id = (SELECT auth.uid()));

CREATE POLICY "Public can read published projects"
    ON public.projects FOR SELECT TO anon, authenticated
    USING (status IN ('active', 'completed'));

CREATE POLICY "Public can read published properties"
    ON public.properties FOR SELECT TO anon, authenticated
    USING (published = true);

-- Settings may contain private operational values; expose them only to admin users.
-- No public settings read policy is created.
