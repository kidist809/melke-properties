-- Viewers may edit property details, but cannot change publication status.
DROP POLICY IF EXISTS "Viewers can update properties" ON public.properties;
CREATE POLICY "Viewers can update properties"
    ON public.properties FOR UPDATE TO authenticated
    USING ((SELECT public.current_user_role()) = 'viewer')
    WITH CHECK ((SELECT public.current_user_role()) = 'viewer');

CREATE OR REPLACE FUNCTION public.prevent_viewer_property_publish_changes()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    IF (SELECT public.current_user_role()) = 'viewer'
       AND NEW.published IS DISTINCT FROM OLD.published THEN
        RAISE EXCEPTION USING
            ERRCODE = '42501',
            MESSAGE = 'Viewers cannot change property publication status';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guard_viewer_property_publish_status ON public.properties;
CREATE TRIGGER guard_viewer_property_publish_status
    BEFORE UPDATE OF published ON public.properties
    FOR EACH ROW
    EXECUTE FUNCTION public.prevent_viewer_property_publish_changes();
