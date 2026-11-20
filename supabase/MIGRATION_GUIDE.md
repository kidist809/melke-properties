# Supabase migrations

Apply these SQL files in numerical order to a new Supabase project:

1. `migrations/001_initial_schema.sql` creates the tables, indexes, timestamps, and a signup trigger. New accounts receive the unprivileged `viewer` role.
2. `migrations/002_row_level_security.sql` enables RLS, installs role lookup helpers, grants minimal read access, and exposes only active/completed projects and published properties publicly.
3. `migrations/003_storage_setup.sql` creates the public image bucket. Everyone can view images; only admins and editors can upload, replace, or delete them.
4. `migrations/004_admin_roles.sql` installs role-specific read/write policies. Admins and editors can manage projects/properties; only admins can manage settings. Viewers can read admin content.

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
| Create/update/delete projects and properties | No | No | Yes | Yes |
| Upload/update/delete property images | No | No | Yes | Yes |
| Read or change company settings | No | No | No | Yes |
| Change profile roles through the browser | No | No | No | No |

Profile role changes are deliberately performed by the Supabase project owner in the SQL Editor. The profile table only grants browser updates to `full_name`, `avatar_url`, and `phone`; a role cannot be changed through the website.

## Existing Supabase projects

These files may already have been applied in an existing database. Editing a SQL file does not rerun it or change Supabase migration history. Back up the database and apply the corrected policies, bucket rules, and signup trigger through the project's normal migration process (or run corrected 002, 003, and 004 in order via SQL Editor if that is how the project is managed). These scripts replace the legacy policy names used by this project, but cannot determine which existing accounts should remain administrators. Audit `public.profiles` and demote any unintended admin accounts before enabling the website.

The SQL is designed to be rerunnable for the policies, triggers, and bucket settings it owns. Do not treat rerunning schema creation as a substitute for a reviewed upgrade on a populated production database.

## Important notes

- RLS and SQL grants both apply. The migrations revoke broad browser table grants and then grant only the operations the policies need.
- The service role bypasses RLS and must remain server-side. The static site should use only the publishable/anon key.
- The image bucket is public for reading, so uploaded image URLs are public. Do not upload private documents or personal data.
- The settings table is private to admins. Keep secrets out of it; use Supabase secrets for server-side credentials.
- No draft prices, contact details, Telegram username, or other unverified business claims are seeded.
