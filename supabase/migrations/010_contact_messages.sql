CREATE TABLE IF NOT EXISTS public.contact_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 120),
    email TEXT NOT NULL CHECK (char_length(btrim(email)) BETWEEN 3 AND 254),
    phone TEXT CHECK (phone IS NULL OR char_length(btrim(phone)) <= 40),
    subject TEXT NOT NULL CHECK (char_length(btrim(subject)) BETWEEN 1 AND 200),
    message TEXT NOT NULL CHECK (char_length(btrim(message)) BETWEEN 1 AND 5000),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at
    ON public.contact_messages (created_at DESC);

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.contact_messages FROM anon, authenticated;
GRANT INSERT ON TABLE public.contact_messages TO anon, authenticated;
GRANT SELECT ON TABLE public.contact_messages TO authenticated;

DROP POLICY IF EXISTS "Public can submit contact messages" ON public.contact_messages;
CREATE POLICY "Public can submit contact messages"
    ON public.contact_messages FOR INSERT TO anon, authenticated
    WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can read contact messages" ON public.contact_messages;
CREATE POLICY "Admins can read contact messages"
    ON public.contact_messages FOR SELECT TO authenticated
    USING ((SELECT public.is_admin()));
