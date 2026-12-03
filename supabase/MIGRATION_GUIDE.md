# Supabase migrations

Apply these SQL files in numerical order to a new Supabase project:

1. `migrations/001_initial_schema.sql` creates the tables, indexes, timestamps, and a signup trigger. New accounts receive the unprivileged `viewer` role.
2. `migrations/002_row_level_security.sql` enables RLS, installs role lookup helpers, grants minimal read access, and exposes only active/completed projects and published properties publicly.
3. `migrations/003_storage_setup.sql` creates the public image bucket. Everyone can view images; initially only admins and editors can upload, replace, or delete them.
4. `migrations/004_admin_roles.sql` installs role-specific read/write policies. Admins and editors can manage projects/properties; only admins can manage settings. Viewers can read admin content.
5. `migrations/005_property_listing_fields.sql` adds the property type, listing location, and negotiable fields used by the admin form and public listings.
6. `migrations/006_viewer_property_creation.sql` allows dashboard viewers to create published properties and upload their own property images; viewer edit/delete permissions are granted by later migrations.
7. `migrations/007_seed_property_projects.sql` adds Bole Atlas and Kazanchis to the database for the property form's project selector.
9. `migrations/009_viewer_property_editing.sql` allows viewers to edit property details without changing publication status.
10. `migrations/010_contact_messages.sql` stores public contact form submissions and initially allows only admins to read them.
11. `migrations/011_dashboard_access_updates.sql` allows all valid dashboard users to read contact messages and delete properties and their images.
12. `migrations/012_gallery_and_website_settings.sql` adds the editable public gallery and lets the website read only the company contact/brand settings it needs. Dashboard users can read settings; only admins can change them.
13. `migrations/013_project_dashboard_management.sql` adds persistent project form fields, seeds Bole Atlas and Kazanchis, and lets all dashboard users manage projects and project images.

Run the complete contents of each file using the Supabase SQL Editor, waiting for success before continuing. Keep the files in version control and apply them to a development project before production.

## Create the first administrator

Create the owner account in Supabase Authentication. The signup trigger creates a `viewer` profile. Then, in the Supabase SQL Editor, promote that exact Auth user using its UUID:

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE id = 'AUTH_USER_UUID';
```

Confirm the UUID against the intended user in **Authentication → Users** before running the statement. Assign `editor` or `viewer` to additional users in the same owner-controlled way. Do not put a service-role key in browser code or accept role values from user metadata.

## Access model

| Data/action | Anonymous visitor | Viewer | Editor | Admin |
|---|---:|---:|---:|---:|
| Read active/completed projects | Yes | Yes | Yes | Yes |
| Read published properties and public images | Yes | Yes | Yes | Yes |
| Read drafts and unpublished properties | No | Yes | Yes | Yes |
| Create, update, and delete projects | No | Yes | Yes | Yes |
| Create properties | No | Yes (published only) | Yes | Yes |
| Edit property details (publication status unchanged) | No | Yes | Yes | Yes |
| Delete properties and their images | No | Yes | Yes | Yes |
| Upload property images | No | Yes (property images only) | Yes | Yes |
| Upload project images | No | Yes | Yes | Yes |
| Update property images | No | No | Yes | Yes |
| Delete property images (dashboard) | No | Yes | Yes | Yes |
| Submit contact form | Yes | Yes | Yes | Yes |
| Read stored contact messages | No | Yes | Yes | Yes |
| Read gallery photos | Published only | All | All | All |
| Add, edit, publish, and delete gallery photos | No | Yes | Yes | Yes |
| Read company settings | Public website fields | Yes | Yes | Yes |
| Change company settings | No | No | No | Yes |
| Change profile roles through the browser | No | No | No | No |

Profile role changes are deliberately performed by the Supabase project owner in the SQL Editor. The profile table only grants browser updates to `full_name`, `avatar_url`, and `phone`; a role cannot be changed through the website.

## Existing Supabase projects

These files may already have been applied in an existing database. Editing a SQL file does not rerun it or change Supabase migration history. Back up the database and apply the needed migrations through the project's normal migration process (or run pending migrations such as 011–013 after previously applied migrations via SQL Editor if that is how the project is managed). These scripts replace only the policy names they own and cannot determine which existing accounts should remain administrators. Audit `public.profiles` and demote any unintended admin accounts before enabling the website.

The SQL is designed to be rerunnable for the policies, triggers, and bucket settings it owns. Do not treat rerunning schema creation as a substitute for a reviewed upgrade on a populated production database.

## Important notes

- RLS and SQL grants both apply. The migrations revoke broad browser table grants and then grant only the operations the policies need.
- The service role bypasses RLS and must remain server-side. The static site should use only the publishable/anon key.
- The image bucket is public for reading, so uploaded image URLs are public. Do not upload private documents or personal data.
- Only admins can change company settings; all dashboard roles can read them, while anonymous visitors can read only the allowlisted public contact/brand fields. Never store secrets in this table; use Supabase secrets for server-side credentials.
- No draft prices, contact details, Telegram username, or other unverified business claims are seeded.
