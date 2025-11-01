# 🚀 Quick Start Guide

## For Supabase SQL Editor - Copy & Paste This

After npm install completes, follow these steps:

### 1️⃣ Setup Database (IMPORTANT!)

Go to: https://xpwdlclpsdydxpxgcfdh.supabase.co

Click: **SQL Editor** → **New Query**

Copy the entire contents of `supabase-schema.sql` and run it.

### 2️⃣ Create Super Admin

**First:** Create auth user in Supabase
- Go to: Authentication → Users → Add User
- Email: `admin@jecoluxe.com`
- Password: `Admin@123` (or your choice)
- Copy the UUID shown

**Second:** Run this SQL (replace UUID):
```sql
INSERT INTO public.users (id, email, full_name, role)
VALUES ('PASTE-UUID-HERE', 'admin@jecoluxe.com', 'Super Admin', 'super_admin');
```

### 3️⃣ Start Application

```bash
npm run dev
```

### 4️⃣ Open Browser

http://localhost:3000

### 5️⃣ Login

- Email: `admin@jecoluxe.com`
- Password: (what you set)

---

## 🎯 What You'll See

### Super Admin Flow:
1. Login → Super Admin Dashboard
2. Click "Hotels" → See hotel registrations
3. Approve/reject hotels
4. Assign packages (Basic/Premium)

### Hotel Admin Flow:
1. Register → Fill hotel details
2. Wait for approval (or approve as super admin)
3. Login → Hotel Dashboard
4. Click "New Certificate" → Create guest certificate
5. View Reports → See sustainability impact

---

## ✅ Test Checklist

- [ ] Database schema created in Supabase
- [ ] Super admin user created
- [ ] Can login as super admin
- [ ] Can register a test hotel
- [ ] Can approve hotel as super admin
- [ ] Can login as hotel admin
- [ ] Can create a certificate
- [ ] Can view reports
- [ ] Toastify alerts working
- [ ] Poppins font loading

---

## 🎨 UI Features

- ✅ Modern design with Poppins font
- ✅ Green sustainability theme
- ✅ Responsive (mobile-friendly)
- ✅ Toast notifications for all actions
- ✅ Smooth animations
- ✅ Clean, professional interface

---

## 📱 Pages Created

**Public:**
- `/` - Landing page
- `/login` - Login page
- `/register` - Hotel registration

**Super Admin:**
- `/super-admin/dashboard` - Main dashboard
- `/super-admin/hotels` - Hotel management

**Hotel Admin:**
- `/hotel/dashboard` - Hotel dashboard
- `/hotel/certificates` - Certificate list
- `/hotel/certificates/new` - Create certificate
- `/hotel/reports` - Sustainability reports

---

## 🔥 Key Features Implemented

### Phase 1 Must-Haves ✅
- ✅ Multi-tenant SaaS architecture
- ✅ Secure authentication (Supabase Auth)
- ✅ Hotel admin dashboard
- ✅ Certificate generation system
- ✅ Manual data entry
- ✅ Multiple certificate templates (database ready)
- ✅ White-label & co-branding options (database ready)
- ✅ Automated certificate issuance
- ✅ Basic & Premium packages
- ✅ Sustainability metrics tracking
- ✅ Exportable reports (CSV/TXT)
- ✅ Super admin controls
- ✅ Hotel approval system
- ✅ Package assignment
- ✅ System-wide analytics

### Nice-to-Haves (Partially) ✅
- ✅ Certificate personalization (messages)
- ✅ Multi-language ready (structure in place)
- ⏳ Email delivery (structure ready, needs SMTP)
- ⏳ PMS API integration (structure ready)
- ⏳ Social sharing (can be added)
- ⏳ Bulk CSV upload (can be added)

---

## 💾 Database Structure

All tables created with RLS (Row Level Security):
- Users (with roles: super_admin, hotel_admin, hotel_staff)
- Hotels (with status: pending, active, suspended, rejected)
- Certificates (with status: draft, issued, sent)
- Certificate Templates
- Sustainability Metrics
- Subscriptions
- Audit Logs

---

## 🎨 Design System

**Colors:**
- Primary: Green (#22c55e) - Sustainability theme
- Success: Green
- Warning: Yellow
- Error: Red
- Background: Gray-50

**Typography:**
- Font: Poppins (300, 400, 500, 600, 700)
- Headings: Bold, large
- Body: Regular, readable

**Components:**
- Buttons: Rounded, with hover effects
- Cards: Shadow on hover
- Inputs: Clean, bordered
- Toasts: Top-right, auto-dismiss

---

## 🔐 Security Features

- ✅ Row Level Security (RLS) policies
- ✅ Role-based access control
- ✅ Secure authentication
- ✅ Protected routes
- ✅ Audit logging ready
- ✅ Environment variables for secrets

---

## 📈 Metrics Tracked

Per Certificate:
- 💧 Water Saved (Liters)
- ⚡ Energy Saved (kWh)
- 🌱 Carbon Offset (kg CO₂)
- 🌳 Trees Equivalent

Auto-calculated based on:
- Nights stayed
- Customizable per hotel
- Manual override available

---

**Ready to go! Start with Step 1 above.** 🚀
