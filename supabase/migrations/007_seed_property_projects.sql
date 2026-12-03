-- Seed the projects referenced by property listings.
INSERT INTO public.projects (name, slug, location, status)
VALUES
    ('Bole Atlas', 'bole-atlas', 'Bole Atlas', 'active'),
    ('Kazanchis', 'kazanchis', 'Kazanchis', 'active')
ON CONFLICT (slug) DO NOTHING;
