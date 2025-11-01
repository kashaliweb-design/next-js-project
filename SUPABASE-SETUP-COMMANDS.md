# 🔧 Supabase Setup Commands

## Step-by-Step Instructions

### 1️⃣ Open Supabase Dashboard
Go to: **https://xpwdlclpsdydxpxgcfdh.supabase.co**

---

### 2️⃣ Run Database Schema

**Click:** SQL Editor (left sidebar) → New Query

**Copy and paste the ENTIRE contents of `supabase-schema.sql` file and click RUN**

This will create:
- All database tables
- Row Level Security policies
- Indexes for performance
- Triggers for auto-updates
- Default certificate templates

---

### 3️⃣ Create Super Admin User

#### Part A: Create Auth User

1. **Click:** Authentication → Users (left sidebar)
2. **Click:** "Add User" or "Invite User" button
3. **Fill in:**
   - Email: `admin@jecoluxe.com` (or your preferred email)
   - Password: `YourSecurePassword123!` (choose a strong password)
4. **Click:** "Create User"
5. **IMPORTANT:** Copy the UUID shown in the users list (it looks like: `a1b2c3d4-e5f6-7890-abcd-ef1234567890`)

#### Part B: Link User to Database

**Go back to:** SQL Editor → New Query

**Run this command** (replace `YOUR-UUID-HERE` with the UUID you copied):

```sql
INSERT INTO public.users (id, email, full_name, role)
VALUES ('YOUR-UUID-HERE', 'admin@jecoluxe.com', 'Super Admin', 'super_admin');
```

**Example:**
```sql
-- If your UUID is: a1b2c3d4-e5f6-7890-abcd-ef1234567890
INSERT INTO public.users (id, email, full_name, role)
VALUES ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'admin@jecoluxe.com', 'Super Admin', 'super_admin');
```

---

### 4️⃣ Verify Setup

Run this query to verify your super admin was created:

```sql
SELECT * FROM public.users WHERE role = 'super_admin';
```

You should see your user with:
- ✅ Your UUID
- ✅ Email: admin@jecoluxe.com
- ✅ Full Name: Super Admin
- ✅ Role: super_admin

---

### 5️⃣ Check Default Templates

Run this to see the default certificate templates:

```sql
SELECT name, package_type, is_active FROM public.certificate_templates;
```

You should see 5 templates:
1. Jecoluxe Classic (basic)
2. Eco Warrior (premium)
3. Luxury Green (premium)
4. Ocean Blue (premium)
5. Forest Guardian (premium)

---

## ✅ Setup Complete!

Now you can:
1. Go to: http://localhost:3001/login
2. Login with:
   - Email: `admin@jecoluxe.com`
   - Password: (what you set in step 3A)
3. You'll be redirected to Super Admin Dashboard

---

## 🎯 Quick Test Commands

### Check all tables exist:
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

### View all users:
```sql
SELECT id, email, full_name, role, created_at 
FROM public.users 
ORDER BY created_at DESC;
```

### View all hotels:
```sql
SELECT name, email, status, package_type, registration_date 
FROM public.hotels 
ORDER BY registration_date DESC;
```

### View all certificates:
```sql
SELECT certificate_number, guest_name, status, water_saved, energy_saved, carbon_offset 
FROM public.certificates 
ORDER BY created_at DESC;
```

### Check sustainability metrics:
```sql
SELECT h.name as hotel_name, 
       COUNT(c.id) as total_certificates,
       SUM(c.water_saved) as total_water,
       SUM(c.energy_saved) as total_energy,
       SUM(c.carbon_offset) as total_carbon
FROM public.hotels h
LEFT JOIN public.certificates c ON h.id = c.hotel_id
GROUP BY h.name;
```

---

## 🔐 Security Check

Verify Row Level Security is enabled:

```sql
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';
```

All tables should show `rowsecurity = true`

---

## 🆘 Troubleshooting

### Error: "relation already exists"
**Solution:** The tables are already created. Skip to step 3.

### Error: "duplicate key value"
**Solution:** A user with that UUID already exists. Check if you already created it:
```sql
SELECT * FROM public.users WHERE id = 'YOUR-UUID';
```

### Error: "permission denied"
**Solution:** Make sure you're running the commands in the Supabase SQL Editor, not a local SQL client.

---

## 📝 Notes

- The UUID must match exactly between `auth.users` and `public.users`
- Email must be the same in both places
- Role must be exactly `super_admin` (lowercase, with underscore)
- After setup, you can create more users through the application UI

---

**Ready to go! 🚀**
