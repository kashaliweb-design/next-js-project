-- Fix RLS Policies for Registration
-- Run this in Supabase SQL Editor

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Users can view their own data" ON public.users;
DROP POLICY IF EXISTS "Super admins can view all users" ON public.users;
DROP POLICY IF EXISTS "Hotel staff can view their own hotel" ON public.hotels;
DROP POLICY IF EXISTS "Super admins can view all hotels" ON public.hotels;

-- Users table policies (allow registration)
CREATE POLICY "Users can view their own data" ON public.users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can insert their own data" ON public.users
    FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Super admins can do everything with users" ON public.users
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND role = 'super_admin'
        )
    );

-- Hotels table policies (allow registration)
CREATE POLICY "Hotel staff can view their own hotel" ON public.hotels
    FOR SELECT USING (
        id IN (
            SELECT hotel_id FROM public.users WHERE id = auth.uid()
        )
    );

CREATE POLICY "Anyone can insert hotels during registration" ON public.hotels
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Super admins can do everything with hotels" ON public.hotels
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND role = 'super_admin'
        )
    );

-- Update hotels policy for updates
CREATE POLICY "Hotel admins can update their own hotel" ON public.hotels
    FOR UPDATE USING (
        id IN (
            SELECT hotel_id FROM public.users 
            WHERE id = auth.uid() AND role IN ('hotel_admin', 'super_admin')
        )
    );
