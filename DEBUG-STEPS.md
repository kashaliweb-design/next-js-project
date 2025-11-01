# 🔍 Debug Steps - Access Denied Issue

## Step 1: Browser Console Check Karo

1. **F12** press karo (Developer Tools khulega)
2. **Console** tab pe jao
3. Login karo
4. Console mein kya error dikha raha hai? Screenshot lo

## Step 2: Supabase Check Karo

Supabase SQL Editor mein yeh commands run karo:

```sql
-- Check 1: Auth users dekho
SELECT id, email, created_at 
FROM auth.users 
WHERE email = 'bitsframekashif@gmail.com';
```

**UUID copy karo jo dikhega**

```sql
-- Check 2: Public users dekho
SELECT id, email, full_name, role, hotel_id 
FROM public.users 
WHERE email = 'bitsframekashif@gmail.com';
```

**Agar empty hai toh yeh run karo:**

```sql
-- Fix: User manually add karo
INSERT INTO public.users (id, email, full_name, role)
VALUES (
    'YAHAN-AUTH-USER-KA-UUID-PASTE-KARO',
    'bitsframekashif@gmail.com',
    'Kashif',
    'super_admin'
)
ON CONFLICT (id) DO UPDATE SET role = 'super_admin';
```

## Step 3: Verify Karo

```sql
-- Verify user ban gaya
SELECT * FROM public.users WHERE email = 'bitsframekashif@gmail.com';
```

## Step 4: Login Phir Se Try Karo

1. Browser mein logout karo
2. Login page pe jao
3. Login karo
4. Ab dashboard khulna chahiye!

---

## Quick Fix (Agar upar kaam na kare):

Supabase mein:

```sql
-- Sabse pehle auth user ka UUID dekho
SELECT id FROM auth.users WHERE email = 'bitsframekashif@gmail.com';

-- Phir yeh run karo (UUID paste karke)
DELETE FROM public.users WHERE email = 'bitsframekashif@gmail.com';

INSERT INTO public.users (id, email, full_name, role)
VALUES ('UUID-YAHAN', 'bitsframekashif@gmail.com', 'Kashif Admin', 'super_admin');
```

Phir login try karo!
