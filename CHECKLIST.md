# Melke Properties - Deployment Checklist

Use this checklist to track your progress from setup to production.

---

## ✅ Phase 1: Initial Setup (15 minutes)

### Supabase Setup
- [ ] Create Supabase account
- [ ] Create new project "melke-properties"
- [ ] Note database password
- [ ] Wait for project initialization
- [ ] Copy Project URL
- [ ] Copy anon/public key

### Database Setup
- [ ] Open SQL Editor in Supabase
- [ ] Copy contents of `supabase/migrations/001_initial_schema.sql`
- [ ] Paste into SQL Editor
- [ ] Click "Run"
- [ ] Verify success message: "Database migration completed successfully!"
- [ ] Check tables exist: profiles, projects, properties, company_settings
- [ ] Check storage bucket exists: property-images

### Environment Configuration
- [ ] Create `.env` file (copy from `.env.example`)
- [ ] Add Supabase URL to `.env`
- [ ] Add Supabase anon key to `.env`
- [ ] Verify `.env` is in `.gitignore`

### Admin User
- [ ] Go to Supabase > Authentication
- [ ] Click "Add User"
- [ ] Enter admin email
- [ ] Enter secure password
- [ ] Save password securely
- [ ] Verify user created
- [ ] Check profile auto-created in `profiles` table

---

## ✅ Phase 2: Local Testing (10 minutes)

### Start Local Server
- [ ] Open terminal in project root
- [ ] Run: `python -m http.server 8000` or `npx serve public`
- [ ] Open browser to `http://localhost:8000`

### Test Public Pages
- [ ] Homepage loads (`/`)
- [ ] About page loads (`/about.html`)
- [ ] Projects page loads (`/projects.html`)
- [ ] Properties page loads (`/properties.html`)
- [ ] Contact page loads (`/contact.html`)
- [ ] Navigation works
- [ ] Language switching works (EN ↔ አማ)

### Test Admin Access
- [ ] Go to `/admin/login.html`
- [ ] Login with admin credentials
- [ ] Redirects to dashboard
- [ ] Dashboard displays (stats will be 0)
- [ ] Logout works

### Test Responsive Design
- [ ] Resize browser window
- [ ] Test on mobile view (dev tools)
- [ ] Test on tablet view
- [ ] Navigation collapses properly
- [ ] Images scale correctly

---

## ✅ Phase 3: Content Setup (1-2 hours)

### Company Information
- [ ] Update company name in admin settings
- [ ] Add phone number(s)
- [ ] Add email address
- [ ] Add Telegram username
- [ ] Add office address
- [ ] Verify locations (Bole Atlas, Kazanchis)

### Visual Assets
- [ ] Add company logo to `/public/assets/images/`
- [ ] Add favicon to `/public/assets/icons/`
- [ ] Update logo references in HTML files
- [ ] Test logo displays correctly

### Pricing Information
- [ ] Verify floor 3-8 pricing: 135,000 ETB/sqm
- [ ] Verify floor 9-13 pricing: 140,000 ETB/sqm
- [ ] Confirm discount: 20%
- [ ] Update in admin settings or database

### Sample Content (for testing)
- [ ] Add 1-2 test projects
- [ ] Add 3-5 test properties
- [ ] Upload sample property images
- [ ] Test image upload works
- [ ] Verify images display on public pages

---

## ✅ Phase 4: Firebase Setup (10 minutes)

### Firebase CLI Installation
- [ ] Install Node.js (if needed)
- [ ] Run: `npm install -g firebase-tools`
- [ ] Verify installation: `firebase --version`

### Firebase Configuration
- [ ] Run: `firebase login`
- [ ] Complete authentication in browser
- [ ] Run: `firebase init hosting`
- [ ] Select existing project or create new
- [ ] Set public directory: `public`
- [ ] Configure as single-page app: `No`
- [ ] Set up GitHub Actions: `No` (optional)

### Test Deployment
- [ ] Run: `firebase serve`
- [ ] Test on `http://localhost:5000`
- [ ] Verify all pages work
- [ ] Check console for errors

---

## ✅ Phase 5: Production Deployment (5 minutes)

### Pre-Deployment Checks
- [ ] All tests passing
- [ ] Images loading correctly
- [ ] Admin login working
- [ ] No console errors
- [ ] Mobile view works
- [ ] Language switching works

### Deploy to Firebase
- [ ] Run: `firebase deploy`
- [ ] Wait for deployment to complete
- [ ] Note the hosting URL
- [ ] Open site in browser
- [ ] Test all pages on production URL

### Post-Deployment Verification
- [ ] Homepage loads on production
- [ ] All pages accessible
- [ ] Admin login works
- [ ] Images load from Supabase
- [ ] No broken links
- [ ] SSL certificate active (https)

---

## ✅ Phase 6: SEO Setup (15 minutes)

### Update SEO Files
- [ ] Update domain in `sitemap.xml`
- [ ] Update domain in `robots.txt`
- [ ] Verify meta tags in all HTML pages
- [ ] Check Open Graph tags

### Google Search Console
- [ ] Create Google Search Console account
- [ ] Verify domain ownership
- [ ] Submit sitemap: `https://yourdomain.com/sitemap.xml`
- [ ] Request indexing for homepage
- [ ] Request indexing for main pages

### Optional Analytics
- [ ] Set up Google Analytics (optional)
- [ ] Add tracking code to pages
- [ ] Verify tracking works

---

## ✅ Phase 7: Final Testing (15 minutes)

### Functionality Testing
- [ ] All navigation links work
- [ ] Language switching persists
- [ ] Contact form works (check console)
- [ ] Admin CRUD operations work
- [ ] Image uploads work
- [ ] Mobile menu works
- [ ] Breadcrumbs work

### Browser Testing
- [ ] Test on Chrome
- [ ] Test on Firefox
- [ ] Test on Safari
- [ ] Test on Edge
- [ ] Test on mobile browser

### Security Testing
- [ ] Try accessing admin without login → redirects
- [ ] Try accessing protected routes → redirects
- [ ] Verify RLS policies in Supabase
- [ ] Check no credentials in browser console
- [ ] Verify HTTPS is working

---

## ✅ Phase 8: Remaining Development (Optional)

### Detail Pages (2-3 hours)
- [ ] Create `project-details.html`
- [ ] Create `property-details.html`
- [ ] Create `gallery.html`
- [ ] Test all detail pages

### Admin CRUD Pages (3-4 hours)
- [ ] Create `admin/projects.html`
- [ ] Create `admin/properties.html`
- [ ] Create `admin/settings.html`
- [ ] Test all CRUD operations

### Additional Features (as needed)
- [ ] Property search/filter
- [ ] Property comparison
- [ ] Email notifications
- [ ] Print-friendly property details
- [ ] Share buttons
- [ ] Property favorites

---

## 🎯 Success Criteria

Your website is ready when:

✅ Public pages are accessible  
✅ Admin can login and see dashboard  
✅ Content can be managed via admin panel  
✅ Images upload and display correctly  
✅ Site is mobile-responsive  
✅ Both languages work  
✅ Site is deployed to production  
✅ SSL certificate is active  
✅ No console errors  
✅ All links work  

---

## 📞 Troubleshooting

### Common Issues

**Database connection fails**
- Check `.env` file exists and has correct values
- Verify Supabase project is active
- Check anon key is correct (not service_role key)

**Admin login fails**
- Verify user exists in Supabase Authentication
- Check profile was auto-created in profiles table
- Clear browser cache and cookies
- Try different browser

**Images don't upload**
- Check storage bucket exists
- Verify storage policies are set
- Check file size (max 5MB)
- Check file type (JPG, PNG, WebP only)

**Pages show 404 on Firebase**
- Verify `firebase.json` has `"public": "public"`
- Check files exist in `/public` directory
- Redeploy: `firebase deploy`

**RLS policies blocking data**
- Check policies in Supabase > Authentication > Policies
- Verify published flag is true for public content
- Check user is authenticated for admin operations

---

## 📊 Progress Tracking

### Current Status
- [x] Database schema created
- [x] Frontend files created
- [x] JavaScript modules implemented
- [x] CSS styling complete
- [x] Core pages functional
- [x] Documentation complete
- [ ] Supabase configured
- [ ] Admin user created
- [ ] Content added
- [ ] Firebase deployed
- [ ] SEO configured
- [ ] Production ready

### Estimated Time
- ✅ Setup & Configuration: 15 min
- ✅ Local Testing: 10 min
- ⏳ Content Setup: 1-2 hours
- ⏳ Firebase Deployment: 10 min
- ⏳ SEO Setup: 15 min
- ⏳ Final Testing: 15 min

**Total Estimated Time: 2-3 hours to production**

---

## 🎉 Launch Checklist

Before announcing your website:

- [ ] All content is accurate and approved
- [ ] Contact information is verified
- [ ] Telegram username is correct
- [ ] Pricing is confirmed with owner
- [ ] All images are professional quality
- [ ] No placeholder text remains
- [ ] Legal pages added (if required)
- [ ] Privacy policy added (if required)
- [ ] Terms of service added (if required)
- [ ] Backup plan in place
- [ ] Domain name configured (if custom)

---

**Good luck with your launch! 🚀**

Remember: You can deploy with core features now and add remaining pages later!