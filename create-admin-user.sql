-- Quick Admin User Creation
-- Run this in Supabase SQL Editor

-- Step 1: Check existing auth users
SELECT id, email, created_at FROM auth.users ORDER BY created_at DESC LIMIT 5;

-- Step 2: Create admin user in public.users table
-- IMPORTANT: Replace 'YOUR-UUID-HERE' with actual UUID from Step 1

INSERT INTO public.users (id, email, full_name, role)
VALUES (
    'YOUR-UUID-HERE',  -- Replace with UUID from auth.users
    'admin@jecoluxe.com',  -- Replace with your email
    'Super Admin',
    'super_admin'
)
ON CONFLICT (id) DO UPDATE 
SET role = 'super_admin';

-- Step 3: Verify user was created
SELECT id, email, full_name, role FROM public.users WHERE role = 'super_admin';

-- ✅ Now login with:
-- Email: admin@jecoluxe.com (or your email)
-- Password: (whatever you set in Supabase Auth)
