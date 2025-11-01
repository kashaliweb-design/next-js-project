# 🏨 Hotel Approval Process Guide

## How Hotel Approval Works

---

## 📋 Process Flow

### Step 1: Hotel Registration
1. Hotel registers on the platform
2. Account created with status: **"pending"**
3. Hotel admin receives confirmation email
4. **Cannot login yet** - Must wait for approval

### Step 2: Super Admin Approval
1. Super Admin logs in
2. Goes to **Hotels** page
3. Sees pending hotels
4. Reviews hotel details
5. Clicks **"Approve"** button (✓)
6. Hotel status changes to: **"active"**

### Step 3: Hotel Admin Access
1. Hotel admin can now login
2. Full access to dashboard
3. Can create certificates
4. Can manage settings

---

## 🔐 Login Behavior

### Before Approval (Status: "pending")
- ❌ Hotel admin **cannot login**
- ⚠️ Shows message: "Your hotel account is pending approval"
- 🔒 Automatically logged out
- ⏳ Must wait for super admin approval

### After Approval (Status: "active")
- ✅ Hotel admin **can login**
- ✅ Full dashboard access
- ✅ Can create certificates
- ✅ Can use all features

### If Suspended (Status: "suspended")
- ❌ Hotel admin **cannot login**
- ⚠️ Shows message: "Your account has been suspended"
- 📞 Must contact support

### If Rejected (Status: "rejected")
- ❌ Hotel admin **cannot login**
- ⚠️ Shows message: "Your registration was rejected"
- 📞 Must contact support

---

## 🎯 Testing the Flow

### Test Scenario 1: New Hotel Registration
1. Register new hotel
2. Try to login → Should show "pending approval" message
3. Login as super admin
4. Approve the hotel
5. Try hotel login again → Should work now ✅

### Test Scenario 2: Suspend Hotel
1. Login as super admin
2. Go to Hotels page
3. Click "Suspend" on active hotel
4. Try hotel admin login → Should show "suspended" message
5. Reactivate hotel
6. Hotel admin can login again

---

## 🔧 Super Admin Actions

### Approve Hotel
```
Status: pending → active
Result: Hotel admin can login
Email: Approval notification sent (if configured)
```

### Suspend Hotel
```
Status: active → suspended
Result: Hotel admin cannot login
Effect: Existing sessions terminated
```

### Reject Hotel
```
Status: pending → rejected
Result: Hotel admin cannot login
Effect: Registration denied
```

### Reactivate Hotel
```
Status: suspended → active
Result: Hotel admin can login again
Effect: Full access restored
```

---

## 📊 Hotel Status Values

| Status | Can Login? | Can Create Certificates? | Description |
|--------|-----------|-------------------------|-------------|
| **pending** | ❌ No | ❌ No | Waiting for approval |
| **active** | ✅ Yes | ✅ Yes | Fully operational |
| **suspended** | ❌ No | ❌ No | Temporarily disabled |
| **rejected** | ❌ No | ❌ No | Registration denied |

---

## 🐛 Troubleshooting

### Problem: Hotel approved but still can't login
**Solution:**
1. Check hotel status in database
2. Verify status is exactly "active" (lowercase)
3. Check if hotel_id is correctly linked to user
4. Clear browser cache and try again

### Problem: "Access denied" after approval
**Solution:**
1. Hotel admin should logout completely
2. Close browser
3. Open fresh browser window
4. Login again

### Problem: Approval button not working
**Solution:**
1. Check super admin permissions
2. Verify database connection
3. Check browser console for errors
4. Refresh the page

---

## 💡 Best Practices

### For Super Admins:
1. ✅ Review hotel details before approving
2. ✅ Verify hotel email and contact info
3. ✅ Check hotel documentation
4. ✅ Approve within 24 hours
5. ✅ Send welcome email after approval

### For Hotel Admins:
1. ⏳ Wait for approval notification
2. 📧 Check email for updates
3. 🔄 Don't try to login repeatedly
4. 📞 Contact support if delayed
5. ✅ Complete profile after approval

---

## 🔄 Status Change Log

All status changes are tracked:
- **approved_date**: When hotel was approved
- **approved_by**: Super admin who approved
- **created_at**: Registration date
- **updated_at**: Last status change

---

## 📝 Database Schema

```sql
-- Hotels table
hotels (
  id UUID PRIMARY KEY,
  name TEXT,
  email TEXT,
  status TEXT DEFAULT 'pending', -- pending, active, suspended, rejected
  approved_date TIMESTAMP,
  approved_by UUID,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)

-- Users table
users (
  id UUID PRIMARY KEY,
  email TEXT,
  role TEXT, -- super_admin, hotel_admin
  hotel_id UUID REFERENCES hotels(id),
  created_at TIMESTAMP
)
```

---

## ✅ Quick Checklist

### For New Hotel:
- [ ] Hotel registered successfully
- [ ] Status shows "pending"
- [ ] Cannot login (expected)
- [ ] Super admin can see in pending list

### For Super Admin:
- [ ] Can see pending hotels
- [ ] Approve button works
- [ ] Status changes to "active"
- [ ] Approved date recorded

### For Hotel Admin:
- [ ] Can login after approval
- [ ] Dashboard loads correctly
- [ ] Can create certificates
- [ ] All features accessible

---

## 🎯 Summary

**Before Fix:**
- ❌ Hotel could login even when pending
- ❌ No status check at login
- ❌ Confusing for users

**After Fix:**
- ✅ Status checked at login
- ✅ Clear error messages
- ✅ Automatic logout if not approved
- ✅ Better user experience

---

**Last Updated:** October 2025
**Version:** 1.0.0
**Status:** Fixed ✅
