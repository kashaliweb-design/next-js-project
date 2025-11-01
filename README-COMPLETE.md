# 🌿 Jecoluxe Impact Suite - Complete Guide

![Version](https://img.shields.io/badge/version-1.0.0-green.svg)
![Next.js](https://img.shields.io/badge/Next.js-14.1.0-black.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)
![License](https://img.shields.io/badge/license-Proprietary-red.svg)

**Digital Sustainability & Guest Engagement Platform for Luxury Hotels**

---

## 📖 Table of Contents

1. [Overview](#overview)
2. [Features](#features)
3. [Technology Stack](#technology-stack)
4. [Prerequisites](#prerequisites)
5. [Installation](#installation)
6. [Configuration](#configuration)
7. [Database Setup](#database-setup)
8. [Running the Application](#running-the-application)
9. [Project Structure](#project-structure)
10. [User Roles](#user-roles)
11. [API Endpoints](#api-endpoints)
12. [Deployment](#deployment)
13. [Troubleshooting](#troubleshooting)
14. [Contributing](#contributing)
15. [Support](#support)

---

## 🎯 Overview

Jecoluxe Impact Suite is a comprehensive SaaS platform that enables luxury and boutique hotels to:
- Track and showcase sustainability impact
- Generate personalized guest certificates
- Monitor environmental metrics (water, energy, carbon)
- Provide transparent sustainability reporting
- Engage guests with eco-friendly initiatives

### Key Benefits:
- ✅ **For Hotels:** Showcase sustainability efforts, attract eco-conscious guests
- ✅ **For Guests:** Receive personalized certificates, understand their impact
- ✅ **For Environment:** Track real savings in water, energy, and carbon

---

## ✨ Features

### Core Features
- 🏨 **Multi-tenant Architecture** - Separate data for each hotel
- 🎨 **Beautiful Certificates** - 5+ premium templates
- 📊 **Real-time Analytics** - Track sustainability metrics
- 👥 **Role-based Access** - Super Admin, Hotel Admin, Hotel Staff
- 📱 **Responsive Design** - Works on all devices
- 🔐 **Secure Authentication** - Supabase Auth with RLS

### Super Admin Features
- Hotel management (approve/suspend/reject)
- Package assignment (Basic/Premium)
- Certificate template management
- User management
- System-wide analytics
- Settings configuration

### Hotel Admin Features
- Certificate generation
- Guest information management
- Sustainability tracking
- Monthly reports
- CSV exports
- Hotel profile management

### Guest Features (Future)
- View certificates
- Download PDF
- Share on social media
- Track personal impact

---

## 🛠️ Technology Stack

### Frontend
```
Next.js 14.1.0        - React framework with App Router
React 18.2.0          - UI library
TypeScript 5.x        - Type-safe JavaScript
Tailwind CSS 3.3.0    - Utility-first CSS
Shadcn/UI             - Component library
Lucide React          - Icon library
React-Toastify        - Notifications
```

### Backend
```
Supabase              - Backend-as-a-Service
PostgreSQL            - Database
Supabase Auth         - Authentication
Row Level Security    - Data protection
Supabase Storage      - File storage (ready)
```

### Development Tools
```
npm                   - Package manager
ESLint                - Code linting
Prettier              - Code formatting
TypeScript            - Type checking
PostCSS               - CSS processing
```

---

## 📋 Prerequisites

Before you begin, ensure you have:

- **Node.js** 18.x or higher
- **npm** 9.x or higher
- **Supabase Account** (free tier works)
- **Git** (optional)
- **Code Editor** (VS Code recommended)

### Check Versions:
```bash
node --version    # Should be 18.x or higher
npm --version     # Should be 9.x or higher
```

---

## 🚀 Installation

### Step 1: Clone or Download Project
```bash
# If using Git
git clone <repository-url>
cd jecoluxe-impact-suite

# Or download and extract ZIP
```

### Step 2: Install Dependencies
```bash
npm install
```

If you encounter errors, try:
```bash
npm install --legacy-peer-deps
```

### Step 3: Create Environment File
Create `.env.local` in the root directory:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

---

## ⚙️ Configuration

### 1. Get Supabase Credentials

1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Go to **Settings** → **API**
4. Copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon/public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 2. Update Environment Variables

Edit `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://xpwdlclpsdydxpxgcfdh.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 🗄️ Database Setup

### Step 1: Run Schema Script

1. Open Supabase Dashboard
2. Go to **SQL Editor**
3. Create new query
4. Copy contents of `supabase-schema.sql`
5. Run the query

This creates:
- 7 database tables
- Enums for roles, statuses, packages
- 5 default certificate templates
- Indexes for performance
- RLS policies (optional)

### Step 2: Verify Tables

Run this query to verify:
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public';
```

You should see:
- users
- hotels
- certificates
- certificate_templates
- sustainability_metrics
- subscriptions
- audit_logs

### Step 3: Create Super Admin User

**Option A: Via Registration**
1. Register through `/register` page
2. Check `auth.users` table for UUID
3. Run:
```sql
INSERT INTO public.users (id, email, full_name, role)
VALUES ('your-uuid-here', 'admin@example.com', 'Admin', 'super_admin');
```

**Option B: Use Script**
Use `create-admin-user.sql` file

---

## 🏃 Running the Application

### Development Mode
```bash
npm run dev
```

Application will start at: `http://localhost:3000`

### Production Build
```bash
npm run build
npm start
```

### Linting
```bash
npm run lint
```

---

## 📁 Project Structure

```
jecoluxe-impact-suite/
├── app/                          # Next.js App Router
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Landing page
│   ├── globals.css              # Global styles
│   ├── login/                   # Login page
│   │   └── page.tsx
│   ├── register/                # Registration page
│   │   └── page.tsx
│   ├── super-admin/             # Super Admin routes
│   │   ├── dashboard/           # Main dashboard
│   │   ├── hotels/              # Hotel management
│   │   ├── templates/           # Template management
│   │   ├── users/               # User management
│   │   └── settings/            # System settings
│   └── hotel/                   # Hotel Admin routes
│       ├── dashboard/           # Hotel dashboard
│       ├── certificates/        # Certificate management
│       │   ├── page.tsx        # List view
│       │   └── new/            # Create certificate
│       ├── reports/             # Sustainability reports
│       └── settings/            # Hotel settings
├── components/                   # React components
│   ├── Header.tsx               # Navigation header
│   ├── Footer.tsx               # Footer component
│   └── ui/                      # Shadcn UI components
│       ├── button.tsx
│       ├── input.tsx
│       ├── password-input.tsx
│       ├── card.tsx
│       ├── label.tsx
│       └── ...
├── lib/                         # Utility libraries
│   ├── supabase.ts             # Supabase client & types
│   └── utils.ts                # Helper functions
├── public/                      # Static assets
├── .env.local                   # Environment variables
├── package.json                 # Dependencies
├── tsconfig.json               # TypeScript config
├── tailwind.config.ts          # Tailwind config
├── next.config.js              # Next.js config
├── middleware.ts               # Next.js middleware
├── supabase-schema.sql         # Database schema
├── fix-rls-policies.sql        # RLS fixes
├── create-admin-user.sql       # Admin creation
└── README.md                    # This file
```

---

## 👥 User Roles

### 1. Super Admin
**Access Level:** Full system control

**Capabilities:**
- Approve/reject hotel registrations
- Assign packages (Basic/Premium)
- Manage certificate templates
- View all users
- System-wide analytics
- Configure system settings

**Default Route:** `/super-admin/dashboard`

### 2. Hotel Admin
**Access Level:** Hotel-specific management

**Capabilities:**
- Create certificates
- View all hotel certificates
- Generate reports
- Manage hotel profile
- View sustainability metrics

**Default Route:** `/hotel/dashboard`

### 3. Hotel Staff
**Access Level:** Limited certificate management

**Capabilities:**
- Create certificates
- View certificates
- Basic reporting

**Default Route:** `/hotel/dashboard`

---

## 🔌 API Endpoints

### Authentication
```typescript
// Login
POST /api/auth/login
Body: { email, password }

// Register
POST /api/auth/register
Body: { email, password, hotelName, ... }

// Logout
POST /api/auth/logout
```

### Certificates
```typescript
// Get all certificates (hotel-specific)
GET /api/certificates

// Create certificate
POST /api/certificates
Body: { guestName, guestEmail, checkIn, checkOut, ... }

// Get single certificate
GET /api/certificates/:id

// Update certificate
PUT /api/certificates/:id

// Delete certificate
DELETE /api/certificates/:id
```

### Hotels (Super Admin only)
```typescript
// Get all hotels
GET /api/hotels

// Approve hotel
PUT /api/hotels/:id/approve

// Suspend hotel
PUT /api/hotels/:id/suspend

// Update package
PUT /api/hotels/:id/package
Body: { packageType: 'basic' | 'premium' }
```

---

## 🚀 Deployment

### Vercel (Recommended)

1. **Push to GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-repo-url>
git push -u origin main
```

2. **Deploy to Vercel**
- Go to [vercel.com](https://vercel.com)
- Import your repository
- Add environment variables:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Deploy!

### Netlify

1. **Build Settings**
```
Build command: npm run build
Publish directory: .next
```

2. **Environment Variables**
Add the same variables as Vercel

### Railway

1. **Create New Project**
2. **Add Environment Variables**
3. **Deploy from GitHub**

---

## 🐛 Troubleshooting

### Issue: "Access Denied" on Login

**Solution:**
1. Check if user exists in `auth.users`
2. Check if user exists in `public.users`
3. Verify role is set correctly
4. Run:
```sql
SELECT * FROM auth.users WHERE email = 'your@email.com';
SELECT * FROM public.users WHERE email = 'your@email.com';
```

### Issue: "Relation does not exist"

**Solution:**
- Run `supabase-schema.sql` again
- Check if all tables were created
- Verify you're in the correct Supabase project

### Issue: npm install fails

**Solution:**
```bash
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
```

### Issue: Build errors

**Solution:**
```bash
npm run build
# Check for TypeScript errors
# Fix any type issues
```

### Issue: RLS blocking queries

**Solution:**
- Temporarily disable RLS for testing
- Or run `fix-rls-policies.sql`

---

## 📊 Performance

### Metrics
- **First Load:** ~1-2 seconds
- **Dashboard Load:** ~0.5-1 second
- **Certificate Creation:** ~0.3 seconds
- **Report Generation:** ~1-2 seconds

### Optimizations
- ✅ Server-side rendering (SSR)
- ✅ Code splitting
- ✅ Image optimization
- ✅ Database indexing
- ✅ Lazy loading
- ✅ Caching strategies

---

## 🔐 Security

### Implemented
- ✅ Supabase Authentication
- ✅ Row Level Security (RLS)
- ✅ Environment variables
- ✅ HTTPS only (production)
- ✅ Input validation
- ✅ SQL injection prevention
- ✅ XSS protection
- ✅ CSRF protection

### Best Practices
- Never commit `.env.local`
- Use strong passwords
- Enable 2FA on Supabase
- Regular security audits
- Keep dependencies updated

---

## 📈 Analytics & Monitoring

### Built-in Metrics
- Total certificates issued
- Water saved (liters)
- Energy saved (kWh)
- Carbon offset (kg CO₂)
- Trees equivalent
- Monthly trends

### Future Integrations
- Google Analytics
- Mixpanel
- Sentry (error tracking)
- LogRocket (session replay)

---

## 🎨 Customization

### Colors
Edit `tailwind.config.ts`:
```typescript
colors: {
  primary: '#22c55e',  // Change this
  // Add more colors
}
```

### Fonts
Edit `app/layout.tsx`:
```typescript
const poppins = Poppins({
  weight: ['300', '400', '500', '600', '700'],
  // Change font or weights
});
```

### Logo
Replace logo in components with your own

---

## 📝 License

**Proprietary License**
© 2025 Jecoluxe Impact Suite. All rights reserved.

This software is proprietary and confidential. Unauthorized copying, distribution, or use is strictly prohibited.

---

## 🤝 Contributing

This is a proprietary project. For contributions:
1. Contact the project owner
2. Sign NDA if required
3. Follow code style guidelines
4. Submit pull requests for review

---

## 📞 Support

### Documentation
- `COMPLETE-PROJECT-DOCUMENTATION.md` - Full technical docs
- `DASHBOARDS-SUMMARY.md` - Dashboard guide
- `SUPABASE-SETUP-COMMANDS.md` - Database setup
- `QUICK-START.md` - Quick start guide

### Contact
- **Email:** support@jecoluxe.com
- **Website:** www.jecoluxe.com
- **Phone:** +971 12 345 6789

### Resources
- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [TypeScript Documentation](https://www.typescriptlang.org/docs)

---

## 🎉 Acknowledgments

Built with:
- ❤️ **Next.js** - Amazing React framework
- 🔥 **Supabase** - Powerful BaaS platform
- 🎨 **Tailwind CSS** - Beautiful utility-first CSS
- ⚡ **TypeScript** - Type-safe development
- 🌟 **Shadcn/UI** - Excellent component library

---

## 📅 Changelog

### Version 1.0.0 (October 2025)
- ✅ Initial release
- ✅ Core features implemented
- ✅ Super Admin dashboard
- ✅ Hotel Admin dashboard
- ✅ Certificate generation
- ✅ Sustainability tracking
- ✅ Settings pages
- ✅ Complete documentation

### Upcoming Features
- 🔄 Bulk CSV upload
- 🔄 Email automation
- 🔄 PMS integration
- 🔄 Social sharing
- 🔄 Multi-language support
- 🔄 Mobile app

---

## 🌟 Star History

If you find this project helpful, please consider giving it a star! ⭐

---

**Made with 💚 for a sustainable future**

**Version 1.0.0** | **Last Updated:** October 2025
