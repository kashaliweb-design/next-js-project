# Jecoluxe Impact Suite - Setup Guide

## 📋 Step-by-Step Setup Instructions

### Step 1: Install Dependencies ✅
The dependencies are currently being installed. Once complete, you'll have all required packages.

### Step 2: Configure Supabase Database

1. **Open Supabase SQL Editor:**
   - Go to: https://xpwdlclpsdydxpxgcfdh.supabase.co
   - Navigate to: SQL Editor (left sidebar)

2. **Run the Database Schema:**
   - Open the file `supabase-schema.sql` in this project
   - Copy ALL the contents
   - Paste into Supabase SQL Editor
   - Click "Run" to execute

3. **Create Your First Super Admin:**
   - First, create a user in Supabase Auth:
     - Go to Authentication > Users
     - Click "Invite User" or "Add User"
     - Email: `admin@jecoluxe.com` (or your preferred email)
     - Password: Create a strong password
     - Click "Create User"
   
   - Copy the user's UUID (it will be shown in the users list)
   
   - Run this SQL in SQL Editor (replace YOUR-USER-UUID):
   ```sql
   INSERT INTO public.users (id, email, full_name, role)
   VALUES ('YOUR-USER-UUID-HERE', 'admin@jecoluxe.com', 'Super Admin', 'super_admin');
   ```

### Step 3: Start the Development Server

```bash
npm run dev
```

### Step 4: Access the Application

Open your browser and go to:
- **Main Site:** http://localhost:3000
- **Login:** http://localhost:3000/login
- **Register:** http://localhost:3000/register

### Step 5: Test the Application

#### As Super Admin:
1. Login with your super admin credentials
2. You'll be redirected to `/super-admin/dashboard`
3. Test features:
   - View dashboard statistics
   - Go to Hotels Management
   - Approve/reject hotel registrations
   - Assign packages (Basic/Premium)

#### As Hotel Admin:
1. Register a new hotel at `/register`
2. Fill in all hotel details
3. Wait for super admin approval (or approve yourself as super admin)
4. Login with hotel credentials
5. You'll be redirected to `/hotel/dashboard`
6. Test features:
   - Create new certificates
   - View certificates list
   - Export reports
   - View sustainability metrics

## 🎨 Features to Test

### Certificate Creation
1. Go to: Certificates > New Certificate
2. Fill in guest details
3. Enter check-in and check-out dates (auto-calculates nights)
4. Sustainability metrics auto-calculate based on nights
5. Add personalized message (optional)
6. Save as Draft or Issue Certificate

### Reports & Analytics
1. Go to: Reports
2. View overall sustainability impact
3. See monthly breakdown
4. Export report as text file

### Super Admin Features
1. Hotel Management:
   - Approve pending hotels
   - Change package types
   - Suspend/reactivate hotels
2. System-wide analytics
3. View all certificates across hotels

## 🔐 Default Credentials

**Super Admin:**
- Email: The one you created in Supabase Auth
- Password: The one you set

**Test Hotel (after registration):**
- Register through the UI at `/register`
- Wait for super admin approval

## 🎯 Key URLs

- **Landing Page:** http://localhost:3000
- **Login:** http://localhost:3000/login
- **Register Hotel:** http://localhost:3000/register
- **Super Admin Dashboard:** http://localhost:3000/super-admin/dashboard
- **Super Admin Hotels:** http://localhost:3000/super-admin/hotels
- **Hotel Dashboard:** http://localhost:3000/hotel/dashboard
- **Create Certificate:** http://localhost:3000/hotel/certificates/new
- **View Certificates:** http://localhost:3000/hotel/certificates
- **Reports:** http://localhost:3000/hotel/reports

## 🐛 Troubleshooting

### Issue: "Failed to load dashboard data"
- **Solution:** Make sure you ran the `supabase-schema.sql` in Supabase SQL Editor

### Issue: "Access denied" when logging in
- **Solution:** Check that the user exists in both `auth.users` and `public.users` tables

### Issue: "No hotel associated with this account"
- **Solution:** Make sure the hotel was created and the user's `hotel_id` is set correctly

### Issue: Database connection errors
- **Solution:** Verify your `.env.local` file has the correct Supabase URL and API key

## 📊 Database Tables

The schema creates these tables:
- `users` - User accounts with roles
- `hotels` - Hotel information
- `certificates` - Guest certificates
- `certificate_templates` - Certificate designs
- `sustainability_metrics` - Aggregated metrics
- `subscriptions` - Hotel subscriptions
- `audit_logs` - System audit trail

## 🚀 Next Steps

1. ✅ Install dependencies (in progress)
2. ⏳ Run database schema in Supabase
3. ⏳ Create super admin user
4. ⏳ Start dev server
5. ⏳ Test the application
6. ⏳ Register test hotels
7. ⏳ Create test certificates

## 💡 Tips

- Use Chrome DevTools to inspect network requests
- Check browser console for any errors
- Toastify notifications will show success/error messages
- All forms have validation
- Sustainability metrics auto-calculate but can be manually adjusted

## 📞 Support

If you encounter any issues:
1. Check the browser console for errors
2. Check the terminal for server errors
3. Verify Supabase connection
4. Ensure all environment variables are set

---

**Powered by:**
- Next.js 14
- Supabase
- Tailwind CSS
- TypeScript
- React-Toastify
- Poppins Font
