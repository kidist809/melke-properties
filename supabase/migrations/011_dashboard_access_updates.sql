-- Allow every valid dashboard user to review stored contact messages.
DROP POLICY IF EXISTS "Admins can read contact messages" ON public.contact_messages;
DROP POLICY IF EXISTS "Dashboard users can read contact messages" ON public.contact_messages;
CREATE POLICY "Dashboard users can read contact messages"
    ON public.contact_messages FOR SELECT TO authenticated
    USING ((SELECT public.can_view_admin()));

-- Allow every valid dashboard user to delete properties from the admin table.
DROP POLICY IF EXISTS "Admins and editors can delete properties" ON public.properties;
DROP POLICY IF EXISTS "Dashboard users can delete properties" ON public.properties;
CREATE POLICY "Dashboard users can delete properties"
    ON public.properties FOR DELETE TO authenticated
    USING ((SELECT public.can_view_admin()));

-- Property deletion also cleans up unreferenced images in the public bucket.
DROP POLICY IF EXISTS "Viewers can delete own property image uploads" ON storage.objects;
DROP POLICY IF EXISTS "Dashboard users can delete property images" ON storage.objects;
CREATE POLICY "Dashboard users can delete property images"
    ON storage.objects FOR DELETE TO authenticated
    USING (
        bucket_id = 'property-images'
        AND (SELECT public.can_view_admin())
    );
