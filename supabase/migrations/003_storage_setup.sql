-- Public images are readable without sign-in. Only admins/editors may mutate them.

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'property-images',
    'property-images',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public can view images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete images" ON storage.objects;
DROP POLICY IF EXISTS "Melke public can read property images" ON storage.objects;
DROP POLICY IF EXISTS "Melke editors can upload property images" ON storage.objects;
DROP POLICY IF EXISTS "Melke editors can update property images" ON storage.objects;
DROP POLICY IF EXISTS "Melke editors can delete property images" ON storage.objects;

CREATE POLICY "Melke public can read property images"
    ON storage.objects FOR SELECT TO anon, authenticated
    USING (bucket_id = 'property-images');

CREATE POLICY "Melke editors can upload property images"
    ON storage.objects FOR INSERT TO authenticated
    WITH CHECK (
        bucket_id = 'property-images'
        AND (SELECT public.can_edit())
    );

CREATE POLICY "Melke editors can update property images"
    ON storage.objects FOR UPDATE TO authenticated
    USING (
        bucket_id = 'property-images'
        AND (SELECT public.can_edit())
    )
    WITH CHECK (
        bucket_id = 'property-images'
        AND (SELECT public.can_edit())
    );

CREATE POLICY "Melke editors can delete property images"
    ON storage.objects FOR DELETE TO authenticated
    USING (
        bucket_id = 'property-images'
        AND (SELECT public.can_edit())
    );
