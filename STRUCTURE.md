# Melke Properties - Project Structure

```
melke-properties/
│
├── public/
│   ├── admin/
│   │   ├── login.html
│   │   └── dashboard.html
│   │
│   ├── css/
│   │   ├── style.css
│   │   ├── admin.css
│   │   └── responsive.css
│   │
│   ├── js/
│   │   ├── supabase.js
│   │   ├── translations.js
│   │   ├── auth.js
│   │   ├── main.js
│   │   ├── projects.js
│   │   ├── properties.js
│   │   └── admin.js
│   │
│   ├── assets/
│   │   ├── images/
│   │   └── icons/
│   │
│   ├── index.html
│   ├── about.html
│   ├── contact.html
│   ├── projects.html
│   ├── properties.html
│   ├── robots.txt
│   └── sitemap.xml
│
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql
│
├── .env.example
├── .gitignore
├── firebase.json
├── README.md
├── PROJECT_SUMMARY.md
├── SETUP_GUIDE.md
└── STRUCTURE.md (this file)
```

## Directory Breakdown

### `/public` - Public Website Files
All files served to users. This is the Firebase hosting directory.

#### `/public/admin` - Admin Dashboard
- `login.html` - Admin authentication page
- `dashboard.html` - Admin dashboard with statistics

#### `/public/css` - Stylesheets
- `style.css` - Main public website styles (forest green & gold theme)
- `admin.css` - Admin dashboard styles
- `responsive.css` - Mobile-first responsive design

#### `/public/js` - JavaScript Modules
- `supabase.js` - Supabase client configuration
- `translations.js` - Bilingual translation system (EN/AM)
- `auth.js` - Authentication and user management
- `main.js` - Main application initialization
- `projects.js` - Projects module (CRUD operations)
- `properties.js` - Properties module (CRUD operations)
- `admin.js` - Admin dashboard utilities

#### `/public/assets` - Static Assets
- `images/` - Static images (logos, backgrounds)
- `icons/` - Icons and favicon

#### Public HTML Pages
- `index.html` - Homepage
- `about.html` - About Us page
- `contact.html` - Contact page
- `projects.html` - Projects listing
- `properties.html` - Properties listing
- `robots.txt` - SEO robots file
- `sitemap.xml` - SEO sitemap

### `/supabase` - Database Files
#### `/supabase/migrations`
- `001_initial_schema.sql` - Complete database schema

### Root Configuration Files
- `.env.example` - Environment variables template
- `.gitignore` - Git ignore rules
- `firebase.json` - Firebase hosting configuration (points to /public)
- `README.md` - Complete project documentation
- `PROJECT_SUMMARY.md` - Project completion summary
- `SETUP_GUIDE.md` - Setup instructions
- `STRUCTURE.md` - This file

## File Paths Reference

### HTML Files Use These Paths:
```html
<!-- CSS -->
<link rel="stylesheet" href="/css/style.css">
<link rel="stylesheet" href="/css/admin.css">
<link rel="stylesheet" href="/css/responsive.css">

<!-- JavaScript -->
<script type="module" src="/js/main.js"></script>
<script type="module">
  import { getProjects } from './js/projects.js';
  import { getProperties } from './js/properties.js';
</script>

<!-- Images -->
<img src="/assets/images/logo.png">
<link rel="icon" href="/assets/icons/favicon.png">
```

### Navigation Links:
```html
<a href="/index.html">Home</a>
<a href="/about.html">About</a>
<a href="/projects.html">Projects</a>
<a href="/properties.html">Properties</a>
<a href="/contact.html">Contact</a>
<a href="/admin/login.html">Admin Login</a>
```

## Firebase Hosting Configuration

The `firebase.json` is configured to serve the `/public` directory:

```json
{
  "hosting": {
    "public": "public",
    ...
  }
}
```

This means:
- `/public/index.html` → `https://yoursite.com/`
- `/public/about.html` → `https://yoursite.com/about.html`
- `/public/admin/login.html` → `https://yoursite.com/admin/login.html`

## Development Server

When running locally:

```bash
# From project root
python -m http.server 8000
# OR
npx serve public

# Access at: http://localhost:8000
```

## Deployment

```bash
# Deploy everything in /public to Firebase
firebase deploy
```

## Notes

- All paths in HTML are absolute (start with `/`)
- All assets are served from `/public` in production
- Environment variables go in `.env` (not tracked in git)
- Database schema is in `/supabase/migrations`
- Configuration files stay in project root

✅ Structure matches specification exactly!