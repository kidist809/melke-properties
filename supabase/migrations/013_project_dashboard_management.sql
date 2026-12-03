ALTER TABLE public.projects
    ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'Residential',
    ADD COLUMN IF NOT EXISTS price NUMERIC(14,2) CHECK (price IS NULL OR price >= 0),
    ADD COLUMN IF NOT EXISTS negotiable BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS bedrooms INTEGER CHECK (bedrooms IS NULL OR bedrooms >= 0),
    ADD COLUMN IF NOT EXISTS showers INTEGER CHECK (showers IS NULL OR showers >= 0),
    ADD COLUMN IF NOT EXISTS area NUMERIC(12,2) CHECK (area IS NULL OR area > 0);

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.projects TO authenticated;

DROP POLICY IF EXISTS "Admins and editors can insert projects" ON public.projects;
DROP POLICY IF EXISTS "Admins and editors can update projects" ON public.projects;
DROP POLICY IF EXISTS "Admins and editors can delete projects" ON public.projects;
DROP POLICY IF EXISTS "Dashboard users can insert projects" ON public.projects;
DROP POLICY IF EXISTS "Dashboard users can update projects" ON public.projects;
DROP POLICY IF EXISTS "Dashboard users can delete projects" ON public.projects;

CREATE POLICY "Dashboard users can insert projects"
    ON public.projects FOR INSERT TO authenticated
    WITH CHECK ((SELECT public.can_view_admin()));

CREATE POLICY "Dashboard users can update projects"
    ON public.projects FOR UPDATE TO authenticated
    USING ((SELECT public.can_view_admin()))
    WITH CHECK ((SELECT public.can_view_admin()));

CREATE POLICY "Dashboard users can delete projects"
    ON public.projects FOR DELETE TO authenticated
    USING ((SELECT public.can_view_admin()));

DROP POLICY IF EXISTS "Dashboard users can upload project images" ON storage.objects;
DROP POLICY IF EXISTS "Dashboard users can delete project images" ON storage.objects;

CREATE POLICY "Dashboard users can upload project images"
    ON storage.objects FOR INSERT TO authenticated
    WITH CHECK (
        bucket_id = 'property-images'
        AND name LIKE 'projects/%'
        AND (SELECT public.can_view_admin())
    );

CREATE POLICY "Dashboard users can delete project images"
    ON storage.objects FOR DELETE TO authenticated
    USING (
        bucket_id = 'property-images'
        AND name LIKE 'projects/%'
        AND (SELECT public.can_view_admin())
    );

INSERT INTO public.projects (
    name, slug, location, description, main_image, gallery_images, status,
    featured, category, price, negotiable, bedrooms, showers, area
)
VALUES
    (
        'Bole Atlas', 'bole-atlas', 'Bole Atlas',
        'A landmark collection of contemporary apartments in Bole Atlas with sweeping city views and thoughtful detail in every finish.',
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80',
        ARRAY[
            'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=80'
        ],
        'active', true, 'አፓርታማ', 12500000, true, 3, 2, 1
    ),
    (
        'Kazanchis', 'kazanchis', 'Kazanchis',
        'Smart urban living in Kazanchis, blending premium residences with vibrant retail spaces in the heart of the city.',
        'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80',
        ARRAY[
            'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1000&q=80'
        ],
        'active', true, 'ቪላ', 18500000, false, 4, 3, 2
    )
ON CONFLICT (slug) DO UPDATE SET
    description = COALESCE(NULLIF(projects.description, ''), EXCLUDED.description),
    main_image = COALESCE(NULLIF(projects.main_image, ''), EXCLUDED.main_image),
    gallery_images = CASE
        WHEN cardinality(projects.gallery_images) = 0 THEN EXCLUDED.gallery_images
        ELSE projects.gallery_images
    END,
    featured = CASE
        WHEN projects.category = 'Residential' THEN EXCLUDED.featured
        ELSE projects.featured
    END,
    category = CASE
        WHEN projects.category = 'Residential' THEN EXCLUDED.category
        ELSE projects.category
    END,
    price = COALESCE(projects.price, EXCLUDED.price),
    negotiable = CASE
        WHEN projects.category = 'Residential' THEN EXCLUDED.negotiable
        ELSE projects.negotiable
    END,
    bedrooms = COALESCE(projects.bedrooms, EXCLUDED.bedrooms),
    showers = COALESCE(projects.showers, EXCLUDED.showers),
    area = COALESCE(projects.area, EXCLUDED.area);

NOTIFY pgrst, 'reload schema';
