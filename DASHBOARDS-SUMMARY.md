# 📊 Jecoluxe Impact Suite - Dashboards Summary

## 🎯 Total Dashboards: 2 Main Types

---

## 1️⃣ Super Admin Dashboard (Jecoluxe Team)

### 🔐 Access Level: FULL SYSTEM CONTROL

### 📍 Main Dashboard URL:
```
/super-admin/dashboard
```

### 📊 Dashboard Features:
- **System-wide Statistics:**
  - Total Hotels (All, Active, Pending, Suspended)
  - Total Certificates Issued (All hotels combined)
  - Total Sustainability Impact:
    - Water Saved (Liters)
    - Energy Saved (kWh)
    - Carbon Offset (kg CO₂)
  - Recent Hotel Registrations

### 🔗 Sub-Pages:

#### A. Hotel Management (`/super-admin/hotels`)
**Features:**
- ✅ View all hotels
- ✅ Filter by status (All, Pending, Active, Suspended, Rejected)
- ✅ Search hotels by name/email
- ✅ Approve pending hotels
- ✅ Suspend active hotels
- ✅ Reject hotel applications
- ✅ Change package type (Basic ↔ Premium)
- ✅ View hotel details

**Actions Available:**
- Approve Hotel → Changes status to "Active"
- Suspend Hotel → Changes status to "Suspended"
- Reject Hotel → Changes status to "Rejected"
- Change Package → Switch between Basic/Premium

---

#### B. Certificate Templates (`/super-admin/templates`)
**Features:**
- ✅ View all certificate templates
- ✅ See template details (name, package type)
- ✅ Toggle template active/inactive status
- ✅ Filter by package type

**Default Templates:**
1. Jecoluxe Classic (Basic)
2. Eco Warrior (Premium)
3. Luxury Green (Premium)
4. Ocean Blue (Premium)
5. Forest Guardian (Premium)

---

#### C. User Management (`/super-admin/users`)
**Features:**
- ✅ View all system users
- ✅ See user roles (Super Admin, Hotel Admin, Hotel Staff)
- ✅ View associated hotel
- ✅ Search users by name/email
- ✅ View user creation date

---

### 🎨 Super Admin Dashboard UI:
- **Color Theme:** Green (Sustainability)
- **Layout:** Card-based grid
- **Stats Cards:** 
  - Total Hotels
  - Active Hotels
  - Pending Approvals
  - Total Certificates
  - Water Saved
  - Energy Saved
  - Carbon Offset
- **Recent Activity:** Latest hotel registrations table
- **Navigation:** Quick links to all management pages

---

## 2️⃣ Hotel Admin Dashboard (Hotel Owners/Managers)

### 🔐 Access Level: HOTEL-SPECIFIC MANAGEMENT

### 📍 Main Dashboard URL:
```
/hotel/dashboard
```

### 📊 Dashboard Features:
- **Hotel-specific Statistics:**
  - Total Certificates Issued (This hotel only)
  - Sustainability Impact (This hotel only):
    - Water Saved (Liters)
    - Energy Saved (kWh)
    - Carbon Offset (kg CO₂)
    - Trees Equivalent
  - Recent Certificates (Last 5)
  - Monthly Trends

### 🔗 Sub-Pages:

#### A. Certificates List (`/hotel/certificates`)
**Features:**
- ✅ View all certificates for this hotel
- ✅ Search by guest name/email/certificate number
- ✅ Filter by status (All, Draft, Issued, Sent)
- ✅ View certificate details
- ✅ Export certificates to CSV
- ✅ Pagination support

**Certificate Information Shown:**
- Certificate Number
- Guest Name
- Guest Email
- Check-in/Check-out Dates
- Nights Stayed
- Sustainability Metrics (Water, Energy, Carbon, Trees)
- Status (Draft/Issued/Sent)
- Created Date

---

#### B. Create Certificate (`/hotel/certificates/new`)
**Features:**
- ✅ Guest Information Form:
  - Guest Name *
  - Guest Email *
  - Check-in Date *
  - Check-out Date *
  - Nights Stayed (Auto-calculated)
- ✅ Sustainability Metrics:
  - Water Saved (Auto-calculated, editable)
  - Energy Saved (Auto-calculated, editable)
  - Carbon Offset (Auto-calculated, editable)
  - Trees Equivalent (Auto-calculated, editable)
- ✅ Personalized Message (Optional)
- ✅ Save as Draft or Issue Certificate
- ✅ Auto-calculation based on nights stayed

**Auto-calculation Formula:**
- Water: 150 liters × nights
- Energy: 25 kWh × nights
- Carbon: 15 kg CO₂ × nights
- Trees: 0.5 trees × nights

---

#### C. Sustainability Reports (`/hotel/reports`)
**Features:**
- ✅ Overall Impact Summary:
  - Total Certificates
  - Total Water Saved
  - Total Energy Saved
  - Total Carbon Offset
  - Trees Equivalent
- ✅ Monthly Breakdown:
  - Certificates per month
  - Impact metrics per month
  - Trend analysis
- ✅ Export Report (TXT format)
- ✅ Date range filtering

---

### 🎨 Hotel Dashboard UI:
- **Color Theme:** Green (Sustainability)
- **Layout:** Card-based grid
- **Stats Cards:**
  - Total Certificates
  - Water Saved
  - Energy Saved
  - Carbon Offset
  - Trees Equivalent
- **Recent Activity:** Latest certificates table
- **Quick Actions:** 
  - Create New Certificate
  - View All Certificates
  - Generate Report

---

## 3️⃣ Hotel Staff Dashboard (Future Enhancement)

### 🔐 Access Level: LIMITED CERTIFICATE MANAGEMENT

**Note:** Currently uses same dashboard as Hotel Admin but with restricted permissions (planned for future).

**Planned Features:**
- ✅ Create certificates only
- ✅ View certificates only
- ❌ Cannot access reports
- ❌ Cannot manage hotel settings
- ❌ Cannot manage other staff

---

## 📱 Responsive Design

### All Dashboards Support:
- ✅ Desktop (1920px+)
- ✅ Laptop (1366px - 1920px)
- ✅ Tablet (768px - 1366px)
- ✅ Mobile (320px - 768px)

### Mobile Features:
- Hamburger menu navigation
- Collapsible cards
- Touch-friendly buttons
- Optimized tables (horizontal scroll)
- Bottom navigation (future)

---

## 🎨 Common UI Elements Across All Dashboards

### Navigation:
- **Header:** Logo, Menu, User Profile, Logout
- **Sidebar:** (Future enhancement)
- **Breadcrumbs:** Current page location

### Components:
- **Cards:** White background, shadow, rounded corners
- **Buttons:** Primary (green), Secondary (outline), Ghost
- **Tables:** Striped rows, hover effects, sortable
- **Forms:** Labeled inputs, validation, error messages
- **Modals:** Confirmation dialogs, details view
- **Toasts:** Success (green), Error (red), Info (blue)

### Icons:
- Building2 - Hotels
- Award - Certificates
- Leaf - Sustainability
- Users - User Management
- Settings - Configuration
- TrendingUp - Analytics
- LogOut - Sign Out

---

## 📊 Dashboard Comparison

| Feature | Super Admin | Hotel Admin | Hotel Staff |
|---------|-------------|-------------|-------------|
| View All Hotels | ✅ | ❌ | ❌ |
| Approve Hotels | ✅ | ❌ | ❌ |
| Manage Templates | ✅ | ❌ | ❌ |
| View All Users | ✅ | ❌ | ❌ |
| System Analytics | ✅ | ❌ | ❌ |
| Hotel Analytics | ✅ | ✅ | ❌ |
| Create Certificates | ✅ | ✅ | ✅ |
| View Certificates | ✅ | ✅ | ✅ |
| Generate Reports | ✅ | ✅ | ❌ |
| Export Data | ✅ | ✅ | ❌ |

---

## 🔐 Access Control

### Route Protection:
- `/super-admin/*` → Only Super Admin
- `/hotel/*` → Hotel Admin & Hotel Staff
- `/login` → Public
- `/register` → Public
- `/` → Public (Landing page)

### Authentication Flow:
1. User logs in
2. System checks role in `public.users` table
3. Redirects to appropriate dashboard:
   - `super_admin` → `/super-admin/dashboard`
   - `hotel_admin` → `/hotel/dashboard`
   - `hotel_staff` → `/hotel/dashboard`

---

## 📈 Dashboard Performance

### Load Times (Estimated):
- Super Admin Dashboard: ~1-2 seconds
- Hotel Dashboard: ~0.5-1 second
- Certificate List: ~0.5-1 second (with pagination)
- Reports: ~1-2 seconds (with calculations)

### Optimization:
- ✅ Server-side rendering (SSR)
- ✅ Data caching
- ✅ Lazy loading
- ✅ Pagination (50 items per page)
- ✅ Indexed database queries

---

## 🎯 Summary

**Total Dashboards:** 2 main types (Super Admin, Hotel Admin)
**Total Pages:** 8+ pages
**Total Features:** 30+ features
**User Roles:** 3 roles (Super Admin, Hotel Admin, Hotel Staff)

**All dashboards are:**
- ✅ Fully functional
- ✅ Mobile responsive
- ✅ Secure with role-based access
- ✅ Real-time data updates
- ✅ Modern UI with Poppins font
- ✅ Toast notifications
- ✅ Error handling

---

**Built with ❤️ for sustainability and luxury hotels**
