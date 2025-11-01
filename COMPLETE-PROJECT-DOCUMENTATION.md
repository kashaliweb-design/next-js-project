# 🌿 Jecoluxe Impact Suite - Complete Project Documentation

## 📋 Project Overview

**Jecoluxe Impact Suite** is a cloud-based SaaS platform designed for luxury and boutique hotels to showcase their sustainability impact and enhance guest experiences through personalized sustainability certificates.

---

## 🎯 Project Type
**Multi-tenant SaaS Application** with role-based access control

---

## 🛠️ Technology Stack

### Frontend
- **Framework:** Next.js 14.1.0 (React 18.2.0)
- **Language:** TypeScript 5.x
- **Styling:** Tailwind CSS 3.3.0
- **UI Components:** Shadcn/UI (Radix UI primitives)
- **Icons:** Lucide React 0.344.0
- **Notifications:** React-Toastify 10.0.4
- **Font:** Google Poppins (300, 400, 500, 600, 700)

### Backend & Database
- **Backend:** Supabase (Backend-as-a-Service)
- **Database:** PostgreSQL (via Supabase)
- **Authentication:** Supabase Auth
- **Real-time:** Supabase Realtime
- **Storage:** Supabase Storage (ready for file uploads)

### Development Tools
- **Package Manager:** npm
- **CSS Processing:** PostCSS, Autoprefixer
- **Build Tool:** Next.js built-in bundler
- **TypeScript Config:** Strict mode enabled

---

## 👥 User Roles & Dashboards

### 1. **Super Admin** (Jecoluxe Team)
**Access:** Full system control
**Dashboard:** `/super-admin/dashboard`

**Features:**
- ✅ System-wide analytics
- ✅ Hotel management (approve/reject/suspend)
- ✅ Package assignment (Basic/Premium)
- ✅ User management
- ✅ Certificate template management
- ✅ Billing & subscription control
- ✅ System settings

**Pages:**
- `/super-admin/dashboard` - Main dashboard with stats
- `/super-admin/hotels` - Hotel management
- `/super-admin/templates` - Certificate templates
- `/super-admin/users` - User management

---

### 2. **Hotel Admin** (Hotel Owner/Manager)
**Access:** Hotel-specific management
**Dashboard:** `/hotel/dashboard`

**Features:**
- ✅ Hotel-specific analytics
- ✅ Certificate creation & management
- ✅ Sustainability metrics tracking
- ✅ Reports & exports
- ✅ Staff management (future)

**Pages:**
- `/hotel/dashboard` - Hotel dashboard with stats
- `/hotel/certificates` - View all certificates
- `/hotel/certificates/new` - Create new certificate
- `/hotel/reports` - Sustainability reports

---

### 3. **Hotel Staff** (Hotel Employees)
**Access:** Limited certificate management
**Dashboard:** `/hotel/dashboard` (same as admin but limited features)

**Features:**
- ✅ Create certificates
- ✅ View certificates
- ✅ Basic reporting

---

### 4. **Guest** (Hotel Guests)
**Access:** View their own certificates
**Dashboard:** None (certificate view only)

**Features:**
- 🔄 View sustainability certificate (future)
- 🔄 Download certificate (future)
- 🔄 Share on social media (future)

---

## 📊 Database Schema

### Tables Created:

1. **`users`** - User accounts with roles
   - Columns: id, email, full_name, role, hotel_id, created_at, updated_at
   - Roles: super_admin, hotel_admin, hotel_staff

2. **`hotels`** - Hotel information
   - Columns: id, name, email, phone, address, city, country, package_type, status, logo_url, white_label_enabled, co_branding_enabled
   - Status: pending, active, suspended, rejected
   - Packages: basic, premium

3. **`certificates`** - Guest sustainability certificates
   - Columns: id, hotel_id, certificate_number, guest_name, guest_email, check_in_date, check_out_date, nights_stayed, water_saved, energy_saved, carbon_offset, trees_equivalent, personalized_message, status
   - Status: draft, issued, sent

4. **`certificate_templates`** - Certificate designs
   - Columns: id, name, description, template_url, thumbnail_url, package_type, is_default, is_active
   - 5 default templates included

5. **`sustainability_metrics`** - Aggregated impact data
   - Columns: id, hotel_id, month, year, total_certificates, total_water_saved, total_energy_saved, total_carbon_offset

6. **`subscriptions`** - Hotel subscription plans
   - Columns: id, hotel_id, package_type, start_date, end_date, is_active, payment_status

7. **`audit_logs`** - System activity tracking
   - Columns: id, user_id, action, table_name, record_id, old_data, new_data, ip_address

---

## 🎨 Design System

### Color Palette:
- **Primary Green:** `#22c55e` (Sustainability theme)
- **Success:** Green shades
- **Warning:** Yellow/Amber
- **Error:** Red
- **Background:** Gray-50 to Gray-900
- **Text:** Gray-700 to Gray-900

### Typography:
- **Font Family:** Poppins
- **Weights:** 300 (Light), 400 (Regular), 500 (Medium), 600 (Semibold), 700 (Bold)
- **Headings:** 600-700 weight
- **Body:** 400 weight
- **Small text:** 300-400 weight

### Components:
- **Buttons:** Primary (green), Secondary (outline), Ghost
- **Cards:** White background with shadow
- **Inputs:** Border with focus ring
- **Toasts:** Top-right position, 3s auto-close
- **Icons:** Lucide React (consistent style)

---

## 🔐 Security Features

### Authentication:
- ✅ Supabase Auth (email/password)
- ✅ Session management
- ✅ Protected routes
- ✅ Role-based access control

### Database Security:
- ✅ Row Level Security (RLS) policies
- ✅ Foreign key constraints
- ✅ Unique constraints
- ✅ Indexed columns for performance

### Data Protection:
- ✅ Environment variables for secrets
- ✅ HTTPS only (production)
- ✅ Input validation
- ✅ SQL injection prevention (Supabase)

---

## 📦 Features Implemented

### ✅ Phase 1 - Must-Have Features

#### Core Platform:
- ✅ Cloud-based SaaS (multi-tenant)
- ✅ Hotel admin dashboard
- ✅ Guest certificate generation
- ✅ Manual data entry
- ✅ Responsive design (mobile-friendly)

#### Sustainability Certificate System:
- ✅ Default Jecoluxe-branded certificate
- ✅ Multiple templates (5 included)
- ✅ Manual certificate generation
- ✅ Auto-calculated metrics (water, energy, carbon, trees)
- ✅ Personalized messages
- ✅ Certificate numbering system

#### Subscription Packages:
- ✅ Basic package (1 template, Jecoluxe branding)
- ✅ Premium package (5 templates, advanced features)
- ✅ Package assignment by super admin

#### Admin & Reporting Dashboard:
- ✅ Total certificates issued
- ✅ Sustainability impact metrics
- ✅ Monthly breakdown reports
- ✅ Exportable reports (CSV/TXT)

#### Super Admin Features:
- ✅ Hotel management (add/approve/suspend)
- ✅ Package assignment
- ✅ Template management
- ✅ User management
- ✅ System-wide analytics

#### UI/UX:
- ✅ Modern design with Poppins font
- ✅ Toast notifications
- ✅ Header with navigation
- ✅ Footer with links
- ✅ Password show/hide toggle
- ✅ Loading states
- ✅ Error handling

---

## 🔄 Features Pending (Nice-to-Have)

### Phase 1 - Nice-to-Have:
- 🔄 Bulk CSV/Excel upload
- 🔄 Automated email delivery
- 🔄 PMS API integration
- 🔄 Social media sharing
- 🔄 Multi-language (Arabic/English)
- 🔄 In-dashboard notifications
- 🔄 Gamification leaderboard
- 🔄 White-label option (premium)
- 🔄 Co-branding option (premium)
- 🔄 Automated certificate on checkout

---

## 📁 Project Structure

```
jecoluxe-impact-suite/
├── app/                          # Next.js app directory
│   ├── layout.tsx               # Root layout with Header/Footer
│   ├── page.tsx                 # Landing page
│   ├── globals.css              # Global styles
│   ├── login/
│   │   └── page.tsx            # Login page
│   ├── register/
│   │   └── page.tsx            # Hotel registration
│   ├── super-admin/
│   │   ├── dashboard/          # Super admin dashboard
│   │   ├── hotels/             # Hotel management
│   │   ├── templates/          # Template management
│   │   └── users/              # User management
│   └── hotel/
│       ├── dashboard/          # Hotel dashboard
│       ├── certificates/       # Certificate management
│       │   └── new/           # Create certificate
│       └── reports/            # Sustainability reports
├── components/
│   ├── Header.tsx              # Navigation header
│   ├── Footer.tsx              # Footer component
│   └── ui/                     # Shadcn UI components
│       ├── button.tsx
│       ├── input.tsx
│       ├── password-input.tsx
│       ├── card.tsx
│       └── label.tsx
├── lib/
│   ├── supabase.ts             # Supabase client & types
│   └── utils.ts                # Utility functions
├── public/                      # Static assets
├── .env.local                   # Environment variables
├── package.json                 # Dependencies
├── tsconfig.json               # TypeScript config
├── tailwind.config.ts          # Tailwind config
├── next.config.js              # Next.js config
└── supabase-schema.sql         # Database schema

```

---

## 🚀 Getting Started

### Prerequisites:
- Node.js 18+ installed
- Supabase account
- Git (optional)

### Installation Steps:

1. **Install Dependencies:**
```bash
npm install
```

2. **Setup Environment Variables:**
Create `.env.local` file:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

3. **Setup Database:**
- Go to Supabase SQL Editor
- Run `supabase-schema.sql` file
- Create super admin user

4. **Start Development Server:**
```bash
npm run dev
```

5. **Open Browser:**
```
http://localhost:3000
```

---

## 🎯 Default Credentials

### Super Admin:
- Create manually in Supabase
- Role: `super_admin`

### Test Hotel Admin:
- Register through `/register` page
- Wait for super admin approval
- Role: `hotel_admin`

---

## 📊 Sustainability Metrics Calculation

### Auto-calculated per night:
- **Water Saved:** 150 liters/night
- **Energy Saved:** 25 kWh/night
- **Carbon Offset:** 15 kg CO₂/night
- **Trees Equivalent:** 0.5 trees/night

*These values can be manually adjusted per certificate.*

---

## 🌐 Deployment

### Recommended Platforms:
1. **Vercel** (Best for Next.js)
2. **Netlify**
3. **AWS Amplify**
4. **Railway**

### Environment Variables Needed:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Build Command:
```bash
npm run build
```

### Start Command:
```bash
npm start
```

---

## 📈 Performance Optimizations

- ✅ Server-side rendering (SSR)
- ✅ Image optimization (Next.js)
- ✅ Code splitting
- ✅ Lazy loading
- ✅ Database indexing
- ✅ Caching strategies

---

## 🐛 Known Issues & Solutions

### Issue 1: Access Denied on Login
**Solution:** User must exist in both `auth.users` and `public.users` tables

### Issue 2: RLS Policies Blocking
**Solution:** Temporarily disable RLS or use provided fix-rls-policies.sql

### Issue 3: CSP Warnings
**Solution:** Already fixed in next.config.js

---

## 📞 Support

For issues or questions:
- Email: info@jecoluxe.com
- Documentation: Check README.md files
- Database: Check supabase-schema.sql comments

---

## 📝 License

Proprietary - Jecoluxe Impact Suite
All rights reserved © 2025

---

## 🎉 Project Status

**Current Version:** 1.0.0 (Phase 1)
**Status:** ✅ Production Ready (Core Features)
**Last Updated:** October 2025

---

**Built with ❤️ using Next.js, TypeScript, Supabase, and Tailwind CSS**
