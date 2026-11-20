# Melke Properties project summary

Static, mobile-first real estate website using HTML, CSS, and vanilla JavaScript. Firebase Hosting serves the `public/` directory; Supabase provides authentication, database access, and image storage.

## Current structure

- `public/`: public website and admin pages served by Firebase
- `public/css/`, `public/js/`, `public/assets/`: styles, browser modules, and static assets
- `supabase/migrations/`: ordered database, access policy, and storage SQL migrations
- Root configuration and setup documentation: `.env.example`, `firebase.json`, `README.md`, `SETUP_GUIDE.md`

## Content and launch status

Business contact details, Telegram username, project descriptions, images, and advertised pricing must be verified by the owner before publication. The browser must use only a Supabase publishable/anon key; RLS policies remain the authority for writes. Configure the Supabase URL/key and apply migrations before connecting live data. Admin routes require authentication and database-side administrator authorization.

This repository contains a starter implementation. Review the individual pages and policies against the live Supabase project before deployment; the presence of files alone does not mean the service is configured or production-ready.
