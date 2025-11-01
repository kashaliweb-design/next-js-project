# 🔧 Quick Fix Guide - Access Denied Issue

## Problem: "Access denied" error after hotel approval

---

## 🎯 Step-by-Step Fix

### Step 1: Check Debug Page
1. Open browser: `http://localhost:3000/debug`
2. Login with hotel admin credentials
3. Check the information displayed:
   - ✅ Session status
   - ✅ User role
   - ✅ Hotel ID
   - ✅ **Hotel Status** (most important!)

### Step 2: Verify Hotel Status
The hotel status MUST be exactly: **"active"** (lowercase)

**Common Issues:**
- ❌ Status is "Active" (capital A) - WRONG
- ❌ Status is "ACTIVE" (all caps) - WRONG
- ❌ Status is "pending" - NOT APPROVED
- ✅ Status is "active" - CORRECT

### Step 3: Fix in Database (if needed)

#### Option A: Via Super Admin Dashboard
1. Login as Super Admin
2. Go to Hotels page
3. Find the hotel
4. Click "Approve" button
5. Verify status changes to "active"

#### Option B: Via Supabase Dashboard
1. Go to Supabase dashboard
2. Open SQL Editor
3. Run this query:
```sql
-- Check hotel status
SELECT id, name, email, status 
FROM hotels 
WHERE email = 'hotel-email@example.com';

-- Fix hotel status (if needed)
UPDATE hotels 
SET status = 'active',
    approved_date = NOW()
WHERE email = 'hotel-email@example.com';
```

### Step 4: Clear Session
1. Logout from hotel admin account
2. Close browser completely
3. Clear browser cache (Ctrl + Shift + Delete)
4. Open fresh browser window
5. Login again

---

## 🔍 Diagnostic Checklist

### Check These in Order:

1. **Is hotel approved?**
   - [ ] Go to Super Admin → Hotels
   - [ ] Find the hotel
   - [ ] Status shows "active"

2. **Is user linked to hotel?**
   - [ ] Go to Super Admin → Users
   - [ ] Find hotel admin user
   - [ ] Check hotel_id is not null

3. **Is status exactly "active"?**
   - [ ] Use debug page: `/debug`
   - [ ] Check hotel status field
   - [ ] Must be lowercase "active"

4. **Is session fresh?**
   - [ ] Logout completely
   - [ ] Clear cache
   - [ ] Login again

---

## 🐛 Common Errors & Solutions

### Error: "Access denied - Super admin cannot access hotel dashboard"
**Cause:** Logged in as super admin trying to access hotel dashboard
**Solution:** 
- Logout
- Login with hotel admin credentials
- Or go to `/super-admin/dashboard` instead

### Error: "No hotel associated with this account"
**Cause:** User record doesn't have hotel_id
**Solution:**
1. Go to Supabase → users table
2. Find the user by email
3. Update hotel_id field with correct hotel ID

### Error: "Your hotel account is not active"
**Cause:** Hotel status is not "active"
**Solution:**
1. Login as Super Admin
2. Approve the hotel
3. Verify status = "active"

### Error: "Hotel not found"
**Cause:** hotel_id in users table doesn't match any hotel
**Solution:**
1. Check users.hotel_id value
2. Check if hotel exists in hotels table
3. Fix the hotel_id reference

---

## 📊 Database Structure Check

### Required Tables:

#### hotels table:
```sql
- id (uuid)
- name (text)
- email (text)
- status (text) -- MUST be 'active'
- approved_date (timestamp)
- approved_by (uuid)
```

#### users table:
```sql
- id (uuid)
- email (text)
- role (text) -- 'hotel_admin' or 'super_admin'
- hotel_id (uuid) -- MUST match hotels.id
- full_name (text)
```

---

## ✅ Verification Steps

### After Fix, Verify:

1. **Debug Page Check:**
   ```
   /debug
   - Session: ✅ Logged in
   - User Role: hotel_admin
   - Hotel ID: [some-uuid]
   - Hotel Status: active
   - Access: ✅ YES
   ```

2. **Login Test:**
   ```
   1. Login with hotel admin
   2. Should see: "Welcome back!"
   3. Dashboard loads
   4. No "Access denied" errors
   ```

3. **Feature Test:**
   ```
   1. Can view dashboard
   2. Can create certificates
   3. Can view reports
   4. All features work
   ```

---

## 🔧 SQL Queries for Debugging

### Check hotel status:
```sql
SELECT 
  h.id,
  h.name,
  h.email,
  h.status,
  h.approved_date,
  u.email as admin_email,
  u.role
FROM hotels h
LEFT JOIN users u ON u.hotel_id = h.id
WHERE h.email = 'hotel@example.com';
```

### Fix hotel status:
```sql
UPDATE hotels 
SET 
  status = 'active',
  approved_date = NOW(),
  updated_at = NOW()
WHERE email = 'hotel@example.com';
```

### Check user-hotel link:
```sql
SELECT 
  u.email,
  u.role,
  u.hotel_id,
  h.name as hotel_name,
  h.status as hotel_status
FROM users u
LEFT JOIN hotels h ON h.id = u.hotel_id
WHERE u.email = 'admin@hotel.com';
```

### Fix user-hotel link:
```sql
UPDATE users 
SET hotel_id = '[correct-hotel-uuid]'
WHERE email = 'admin@hotel.com';
```

---

## 📞 Still Not Working?

### Check These:

1. **Browser Console Errors:**
   - Press F12
   - Go to Console tab
   - Look for red errors
   - Share screenshot

2. **Network Errors:**
   - Press F12
   - Go to Network tab
   - Try to login
   - Check for failed requests

3. **Database Logs:**
   - Go to Supabase Dashboard
   - Check Logs section
   - Look for errors

4. **Code Changes:**
   - Verify all files saved
   - Restart dev server: `npm run dev`
   - Clear Next.js cache: `rm -rf .next`

---

## 🎯 Quick Test Script

Run this in browser console after login:
```javascript
// Check session
const { data: { session } } = await supabase.auth.getSession();
console.log('Session:', session);

// Check user
const { data: user } = await supabase
  .from('users')
  .select('*, hotels(*)')
  .eq('id', session.user.id)
  .single();
console.log('User:', user);
console.log('Hotel Status:', user.hotels?.status);
```

Expected output:
```
Session: { user: {...}, ... }
User: { role: 'hotel_admin', hotel_id: '...', ... }
Hotel Status: 'active'
```

---

## ✅ Success Indicators

You'll know it's fixed when:
- ✅ No "Access denied" errors
- ✅ Dashboard loads immediately
- ✅ Welcome message shows
- ✅ All features accessible
- ✅ No automatic logout

---

**Last Updated:** October 2025
**Issue:** Access Denied After Approval
**Status:** Fixed with enhanced checks
