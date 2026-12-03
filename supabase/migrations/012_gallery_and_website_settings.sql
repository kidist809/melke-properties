CREATE TABLE IF NOT EXISTS public.gallery_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 160),
    title_am TEXT CHECK (title_am IS NULL OR char_length(btrim(title_am)) <= 160),
    image_url TEXT NOT NULL CHECK (char_length(btrim(image_url)) BETWEEN 1 AND 2048),
    alt_text TEXT CHECK (alt_text IS NULL OR char_length(btrim(alt_text)) <= 240),
    alt_text_am TEXT CHECK (alt_text_am IS NULL OR char_length(btrim(alt_text_am)) <= 240),
    is_published BOOLEAN NOT NULL DEFAULT true,
    sort_order INTEGER NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_gallery_items_public_order
    ON public.gallery_items (is_published, sort_order, created_at DESC);

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    NEW.updated_at := now();
    RETURN NEW;
END;
$$;

ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.gallery_items FROM anon, authenticated;
GRANT SELECT ON TABLE public.gallery_items TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.gallery_items TO authenticated;

DROP POLICY IF EXISTS "Public can view published gallery items" ON public.gallery_items;
DROP POLICY IF EXISTS "Dashboard users can view all gallery items" ON public.gallery_items;
DROP POLICY IF EXISTS "Dashboard users can insert gallery items" ON public.gallery_items;
DROP POLICY IF EXISTS "Dashboard users can update gallery items" ON public.gallery_items;
DROP POLICY IF EXISTS "Dashboard users can delete gallery items" ON public.gallery_items;

CREATE POLICY "Public can view published gallery items"
    ON public.gallery_items FOR SELECT TO anon, authenticated
    USING (is_published = true);

CREATE POLICY "Dashboard users can view all gallery items"
    ON public.gallery_items FOR SELECT TO authenticated
    USING ((SELECT public.can_view_admin()));

CREATE POLICY "Dashboard users can insert gallery items"
    ON public.gallery_items FOR INSERT TO authenticated
    WITH CHECK ((SELECT public.can_view_admin()));

CREATE POLICY "Dashboard users can update gallery items"
    ON public.gallery_items FOR UPDATE TO authenticated
    USING ((SELECT public.can_view_admin()))
    WITH CHECK ((SELECT public.can_view_admin()));

CREATE POLICY "Dashboard users can delete gallery items"
    ON public.gallery_items FOR DELETE TO authenticated
    USING ((SELECT public.can_view_admin()));

DROP POLICY IF EXISTS "Dashboard users can upload gallery images" ON storage.objects;
CREATE POLICY "Dashboard users can upload gallery images"
    ON storage.objects FOR INSERT TO authenticated
    WITH CHECK (
        bucket_id = 'property-images'
        AND name LIKE 'gallery/%'
        AND (SELECT public.can_view_admin())
    );

-- Only website-facing settings are visible to anonymous visitors. Dashboard
-- users can read all settings; existing admin-only write policies stay intact.
REVOKE ALL ON TABLE public.company_settings FROM anon;
GRANT SELECT ON TABLE public.company_settings TO anon;

DROP POLICY IF EXISTS "Dashboard users can read settings" ON public.company_settings;
DROP POLICY IF EXISTS "Website can read public settings" ON public.company_settings;

CREATE POLICY "Dashboard users can read settings"
    ON public.company_settings FOR SELECT TO authenticated
    USING ((SELECT public.can_view_admin()));

CREATE POLICY "Website can read public settings"
    ON public.company_settings FOR SELECT TO anon, authenticated
    USING (key IN ('company_name', 'company_name_am', 'phone_primary', 'email', 'telegram_username'));

DROP TRIGGER IF EXISTS set_gallery_items_updated_at ON public.gallery_items;
CREATE TRIGGER set_gallery_items_updated_at
    BEFORE UPDATE ON public.gallery_items
    FOR EACH ROW
    EXECUTE FUNCTION public.set_updated_at();

NOTIFY pgrst, 'reload schema';
