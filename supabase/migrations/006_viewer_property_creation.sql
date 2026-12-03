-- Viewers may create published listings, but cannot edit existing properties.
DROP POLICY IF EXISTS "Viewers can insert published properties" ON public.properties;
CREATE POLICY "Viewers can insert published properties"
    ON public.properties FOR INSERT TO authenticated
    WITH CHECK (
        (SELECT public.current_user_role()) = 'viewer'
        AND published = true
    );

-- Viewers can upload property photos and remove only their own uploads
-- when a property insert fails. Editors and admins retain their existing policies.
DROP POLICY IF EXISTS "Viewers can upload property images" ON storage.objects;
CREATE POLICY "Viewers can upload property images"
    ON storage.objects FOR INSERT TO authenticated
    WITH CHECK (
        bucket_id = 'property-images'
        AND name LIKE 'properties/%'
        AND (SELECT public.current_user_role()) = 'viewer'
    );

DROP POLICY IF EXISTS "Viewers can delete own property image uploads" ON storage.objects;
CREATE POLICY "Viewers can delete own property image uploads"
    ON storage.objects FOR DELETE TO authenticated
    USING (
        bucket_id = 'property-images'
        AND name LIKE 'properties/%'
        AND owner_id = (SELECT auth.uid()::text)
        AND (SELECT public.current_user_role()) = 'viewer'
    );
