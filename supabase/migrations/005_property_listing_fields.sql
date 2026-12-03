-- Fields collected by the admin property form and displayed on public listings.
ALTER TABLE public.properties
    ADD COLUMN IF NOT EXISTS property_type TEXT
        CHECK (property_type IN ('villa', 'apartment')),
    ADD COLUMN IF NOT EXISTS location TEXT,
    ADD COLUMN IF NOT EXISTS negotiable BOOLEAN NOT NULL DEFAULT false;
