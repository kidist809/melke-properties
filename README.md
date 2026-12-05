# Melke Properties - Real Estate Website

A professional real estate website for Melke Properties in Addis Ababa, Ethiopia. Built with vanilla JavaScript, HTML5, CSS3, and Supabase backend.

## Features

- 🏠 Modern, responsive real estate website
- 🌍 Bilingual support (English & Amharic)
- 🔐 Secure admin dashboard
- 📱 Mobile-first design
- 🎨 Premium forest green & gold theme
- 📊 Property management system
- 🖼️ Image gallery with Supabase Storage
- 📞 Telegram integration for inquiries

## Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **Hosting**: Firebase Hosting
- **Version Control**: Git & GitHub

## Project Structure

```
melke-properties/
├── index.html                  # Homepage
├── about.html                  # About Us page
├── projects.html               # Projects listing
├── project-details.html        # Single project page
├── properties.html             # Properties listing
├── property-details.html       # Single property page
├── gallery.html                # Image gallery
├── contact.html                # Contact page
├── admin/                      # Admin dashboard
│   ├── login.html
│   ├── dashboard.html
│   ├── projects.html
│   ├── properties.html
│   └── settings.html
├── css/                        # Stylesheets
│   ├── style.css              # Main styles
│   ├── admin.css              # Admin styles
│   └── responsive.css         # Responsive styles
├── js/                         # JavaScript modules
│   ├── supabase.js            # Supabase client
│   ├── translations.js        # i18n system
│   ├── auth.js                # Authentication
│   ├── main.js                # Main app logic
│   ├── projects.js            # Projects module
│   ├── properties.js          # Properties module
│   └── admin.js               # Admin utilities
├── assets/                     # Static assets
│   ├── images/
│   ├── icons/
│   └── fonts/
├── supabase/                   # Database migrations
│   └── migrations/
│       └── 001_initial_schema.sql
├── .env.example               # Environment variables template
├── .gitignore                 # Git ignore rules
├── firebase.json              # Firebase config
├── sitemap.xml               # SEO sitemap
├── robots.txt                # SEO robots file
└── README.md                 # This file
```

## Setup Instructions

### 1. Prerequisites

- Node.js (for Firebase CLI)
- Git
- A Supabase account
- A Firebase account (for hosting)

### 2. Clone the Repository

```bash
git clone https://github.com/yourusername/melke-properties.git
cd melke-properties
```

### 3. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` with your Supabase credentials:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Set Up Supabase Database

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Go to the SQL Editor
3. Run the migration file: `supabase/migrations/001_initial_schema.sql`
4. Verify tables were created successfully

### 5. Create Admin User

In Supabase Dashboard:

1. Go to Authentication > Users
2. Click "Add User"
3. Enter email and password
4. The user profile will be created automatically via trigger

### 6. Configure Storage

The SQL migration automatically creates the storage bucket. Verify in Supabase Dashboard:

1. Go to Storage
2. Check that `property-images` bucket exists
3. Verify policies are applied

### 7. Deploy to Firebase

Install Firebase CLI:

```bash
npm install -g firebase-tools
```

Login and initialize:

```bash
firebase login
firebase init hosting
```

Deploy:

```bash
firebase deploy
```

## Database Schema

### Tables

**profiles**
- Links to Supabase Auth users
- Stores admin user information

**projects**
- Real estate projects
- Contains name, location, description, images

**properties**
- Individual properties/apartments
- Linked to projects via foreign key
- Contains pricing, availability, features

**company_settings**
- Key-value configuration store
- Contact info, pricing, etc.

### Row Level Security (RLS)

- **Public**: Read-only access to published projects and properties
- **Authenticated Users**: Full access to manage content
- **Profiles**: Users can only read/update their own profile

## Admin Dashboard

The public website and admin panel are deployed to separate Firebase Hosting sites. The public Hosting site excludes `public/admin`, so admin pages are not served from the public website's domain.

### Configure and deploy the admin site

The Firebase project remains `melke-properties`; its public Hosting site is `melke-properties-public`. Create the secondary admin Hosting site once:

```bash
firebase hosting:sites:create melke-properties-admin
firebase target:apply hosting public melke-properties-public
firebase target:apply hosting admin melke-properties-admin
```

The deploy targets are recorded in `.firebaserc`. If `melke-properties-admin` is unavailable or you choose a different site ID, use that ID in the last command and update the `admin` target in `.firebaserc`.

The admin deployment is staged from `public/admin` and `public/js` so it contains the admin panel and its required modules, not the public website. Prepare it and deploy either site independently:

```bash
node prepare-admin-hosting.js
firebase deploy --only hosting:public
firebase deploy --only hosting:admin
```

The admin panel is available at `https://melke-properties-admin.web.app/admin/login.html` by default. To use a custom address such as `admin.example.com`, add it to the admin Hosting site in the Firebase console and complete the DNS verification steps Firebase provides. If the public site has a custom domain, set `PUBLIC_SITE_URL` to that URL before running the staging script so admin links to the public site use the correct address.

For example, in PowerShell:

```powershell
$env:PUBLIC_SITE_URL = "https://example.com"
node prepare-admin-hosting.js
```

Both Hosting sites use this Firebase project and share its configured services.

### Default Credentials

Create your admin user in Supabase Authentication panel.

### Features

- Dashboard overview with statistics
- Project management (CRUD operations)
- Property management (CRUD operations)
- Image upload and management
- Company settings configuration
- Secure authentication

## Customization

### Colors

Edit CSS variables in `css/style.css`:

```css
:root {
  --primary-green: #1a472a;
  --gold: #c9a227;
  /* ... */
}
```

### Languages

Edit translations in `js/translations.js`:

```javascript
export const translations = {
  en: { /* English translations */ },
  am: { /* Amharic translations */ }
};
```

### Company Information

Update company settings through:
1. Admin dashboard > Settings
2. Or directly in Supabase `company_settings` table

## Features to Implement

### Telegram Integration

Update the Telegram username in company settings:

```sql
UPDATE company_settings 
SET value = 'your_telegram_username' 
WHERE key = 'telegram_username';
```

### Contact Information

Add phone numbers and email:

```sql
UPDATE company_settings SET value = '+251912345678' WHERE key = 'phone_primary';
UPDATE company_settings SET value = 'info@melkeproperties.com' WHERE key = 'email';
```

## SEO Optimization

The site includes:

- Semantic HTML structure
- Meta tags for description and keywords
- Open Graph tags for social sharing
- `sitemap.xml` for search engines
- `robots.txt` configuration
- Alt text for images
- Responsive images

### Submit to Google

1. Verify domain in [Google Search Console](https://search.google.com/search-console)
2. Submit sitemap: `https://yourdomain.com/sitemap.xml`
3. Request indexing for main pages

## Security Best Practices

✅ Environment variables for sensitive data
✅ Row Level Security enabled on all tables
✅ Server-side validation via RLS policies
✅ Secure authentication with Supabase Auth
✅ Input sanitization
✅ HTTPS only (enforced by Firebase)
✅ Content Security Policy headers

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Performance

- Lazy loading for images
- Optimized CSS and JavaScript
- CDN delivery via Firebase
- Compressed assets
- Minimal dependencies

## Troubleshooting

### Supabase Connection Issues

1. Verify `.env` file has correct credentials
2. Check Supabase project status
3. Verify RLS policies are configured
4. Check browser console for errors

### Admin Login Not Working

1. Verify user exists in Supabase Auth
2. Check that profile was created (trigger should auto-create)
3. Verify RLS policies on profiles table
4. Clear browser cache and cookies

### Images Not Loading

1. Verify storage bucket exists and is public
2. Check storage policies allow public read
3. Verify image URLs are correct
4. Check file size limits (max 5MB)

## Development

### Local Development

Simply open `index.html` in a browser or use a local server:

```bash
# Python
python -m http.server 8000

# Node.js
npx serve

# VS Code Live Server extension
```

### Code Style

- Use ES6+ JavaScript features
- Follow semantic HTML practices
- BEM methodology for CSS class names
- Modular JavaScript (ES modules)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

© 2024 Melke Properties. All rights reserved.

## Support

For support or questions:
- Email: [placeholder - add after confirmation]
- Telegram: [@placeholder - add after confirmation]
- Phone: [placeholder - add after confirmation]

## Roadmap

- [ ] Advanced property search and filtering
- [ ] Property comparison feature
- [ ] Virtual tour integration
- [ ] Mortgage calculator
- [ ] Email notifications for new properties
- [ ] Blog/News section
- [ ] Client testimonials
- [ ] Map integration for locations
- [ ] PDF brochure generation
- [ ] Multi-currency support

## Credits

Built with ❤️ for Melke Properties

**Developer**: [Your Name]
**Design**: Custom premium theme
**Icons**: Material Design Icons
**Fonts**: Google Fonts (Noto Sans, Playfair Display)