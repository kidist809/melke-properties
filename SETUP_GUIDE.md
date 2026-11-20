# Melke Properties - Setup Guide

## Current Status

✅ **COMPLETED:**
- SQL Database Migration
- Project Configuration (.env.example, .gitignore, firebase.json)
- Complete CSS Styling (style.css, admin.css, responsive.css)
- All JavaScript Modules (7 files)
- Homepage (index.html)
- About Page (about.html)
- README Documentation

## Remaining Files to Create

### Public HTML Pages (4 files needed)
1. `projects.html` - List all projects
2. `project-details.html` - Single project detail page
3. `properties.html` - List all properties  
4. `property-details.html` - Single property detail page
5. `gallery.html` - Image gallery
6. `contact.html` - Contact form

### Admin HTML Pages (5 files needed)
1. `admin/login.html` - Admin login page
2. `admin/dashboard.html` - Admin dashboard
3. `admin/projects.html` - Manage projects
4. `admin/properties.html` - Manage properties
5. `admin/settings.html` - Company settings

### SEO Files (2 files needed)
1. `sitemap.xml` - SEO sitemap
2. `robots.txt` - Search engine instructions

## Quick Start Instructions

### Step 1: Create Supabase Project

1. Go to https://supabase.com
2. Create new project
3. Save your project URL and anon key
4. Copy `.env.example` to `.env`
5. Add your Supabase credentials to `.env`

### Step 2: Run Database Migration

1. Open Supabase SQL Editor
2. Copy content from `supabase/migrations/001_initial_schema.sql`
3. Paste and run the SQL
4. Verify all tables, policies, and storage bucket created

### Step 3: Create Admin User

1. Go to Supabase Dashboard > Authentication
2. Click "Add User"
3. Enter email and password
4. User profile will be auto-created

### Step 4: Remaining HTML Files

The remaining HTML files follow the same structure as index.html and about.html:
- Include the same header/navigation
- Include the same footer
- Use data-i18n attributes for translations
- Import appropriate JS modules

### Step 5: Test Locally

Open index.html in browser or use:
```bash
python -m http.server 8000
```

### Step 6: Deploy

```bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

## File Structure Reference

```
melke-properties/
├── ✅ index.html
├── ✅ about.html
├── ⏳ projects.html
├── ⏳ project-details.html
├── ⏳ properties.html
├── ⏳ property-details.html
├── ⏳ gallery.html
├── ⏳ contact.html
├── admin/
│   ├── ⏳ login.html
│   ├── ⏳ dashboard.html
│   ├── ⏳ projects.html
│   ├── ⏳ properties.html
│   └── ⏳ settings.html
├── ✅ css/ (3 files - complete)
├── ✅ js/ (7 files - complete)
├── supabase/
│   └── migrations/
│       └── ✅ 001_initial_schema.sql
├── ✅ .env.example
├── ✅ .gitignore
├── ✅ firebase.json
├── ⏳ sitemap.xml
├── ⏳ robots.txt
└── ✅ README.md
```

## Important Notes

### Environment Variables
Never commit `.env` file to Git. Only `.env.example` should be in repository.

### Supabase Keys
- Use ANON key in frontend (safe for browser)
- Never use SERVICE_ROLE key in frontend
- RLS policies protect your data

### Image Storage
- Images stored in Supabase Storage bucket `property-images`
- Max file size: 5MB per image
- Supported formats: JPG, PNG, WebP

### Authentication
- Only admin pages require authentication
- Public pages are accessible to everyone
- RLS ensures data security

### Languages
- Default: English (en)
- Secondary: Amharic (am)
- Stored in localStorage
- Switch via language buttons in header

## Testing Checklist

- [ ] Database tables created successfully
- [ ] Admin user can login
- [ ] Images can be uploaded
- [ ] Projects CRUD works
- [ ] Properties CRUD works
- [ ] Public pages display data
- [ ] Language switching works
- [ ] Mobile responsive design
- [ ] Forms submit correctly
- [ ] Telegram links work

## Support Resources

- Supabase Docs: https://supabase.com/docs
- Firebase Hosting: https://firebase.google.com/docs/hosting
- JavaScript ES Modules: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules

## Next Steps

1. **Complete remaining HTML files** - Use existing files as templates
2. **Add real content** - Replace placeholder text and images
3. **Configure Telegram** - Add official Telegram username
4. **Add company info** - Update contact details
5. **Test thoroughly** - Check all features work
6. **Deploy to Firebase** - Make site live
7. **Submit to Google** - Add to Search Console

## Quick Commands

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize project
firebase init hosting

# Deploy to Firebase
firebase deploy

# View deployed site
firebase open hosting:site
```

## Contact Information to Add

Update these in admin dashboard after deployment:

- Company Name: Melke Properties
- Locations: Bole Atlas, Kazanchis (Addis Ababa)
- Phone: [Add actual phone numbers]
- Email: [Add actual email]
- Telegram: [Add actual username]
- Office Address: [Add exact address]

## Pricing Information

From business card (to verify with owner):
- Floors 3-8: 135,000 ETB per sqm
- Floors 9-13: 140,000 ETB per sqm
- Advertised discount: 20%

**⚠️ Verify all pricing with owner before publishing**

---

Generated: November 2024
Project: Melke Properties Real Estate Website