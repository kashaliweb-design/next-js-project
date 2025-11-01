'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import HotelAdminSidebar from '@/components/HotelAdminSidebar';
import Footer from '@/components/Footer';
import { toast } from 'react-toastify';

export default function HotelAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isApproved, setIsApproved] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  useEffect(() => {
    checkApprovalStatus();
  }, []);

  async function checkApprovalStatus() {
    try {
      console.log('Checking approval status...');
      
      // Get current session
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session) {
        console.log('No valid session, redirecting to login');
        router.push('/login');
        return;
      }

      console.log('Fetching user data...');
      
      // First, get the user data
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('id, email, full_name, hotel_id, role')
        .eq('id', session.user.id)
        .single();

      if (userError || !userData) {
        console.error('Error fetching user data:', userError);
        toast.error('Failed to load your account information.');
        await supabase.auth.signOut();
        router.push('/login');
        return;
      }

      // If no hotel_id is associated with the user
      if (!userData.hotel_id) {
        console.error('No hotel associated with user');
        // Instead of logging out, redirect to a page where they can complete setup
        router.push('/hotel/setup');
        return;
      }

      // Now get the hotel data
      const { data: hotelData, error: hotelError } = await supabase
        .from('hotels')
        .select('id, name, status')
        .eq('id', userData.hotel_id)
        .single();

      if (hotelError || !hotelData) {
        console.error('Error fetching hotel data:', hotelError);
        toast.error('Failed to load hotel information.');
        // Don't log out, just show the error
        return;
      }

      console.log('Hotel status:', hotelData.status);

      // Handle different statuses
      switch (hotelData.status) {
        case 'pending':
          if (!window.location.pathname.includes('approval-waiting')) {
            console.log('Account pending approval, redirecting to approval waiting page');
            router.push('/hotel/approval-waiting');
          }
          break;
          
        case 'active':
          setIsApproved(true);
          break;
          
        case 'rejected':
        case 'suspended':
          toast.error(`Your account has been ${hotelData.status}. Please contact support.`);
          await supabase.auth.signOut();
          router.push('/login');
          break;
      }

      // Hotel data is already fetched above, no need to fetch again

      console.log('Hotel status:', hotelData.status);
      
      // Handle different statuses
      switch (hotelData.status) {
        case 'active':
          console.log('Account is active, redirecting to dashboard');
          setIsApproved(true);
          if (window.location.pathname.includes('approval-waiting')) {
            router.push('/hotel/dashboard');
          }
          break;
          
        case 'pending':
          console.log('Account is pending approval');
          if (!window.location.pathname.includes('approval-waiting')) {
            console.log('Redirecting to approval waiting page');
            router.push('/hotel/approval-waiting');
          } else {
            // If already on approval page, we're good
            setIsLoading(false);
          }
          return;
          
        default: // rejected, suspended, etc.
          console.log(`Account status: ${hotelData.status}`);
          toast.error(`Your account is ${hotelData.status}. Please contact support.`);
          await supabase.auth.signOut();
          router.push('/login');
          return;
      }
    } catch (error) {
      console.error('Error checking approval status:', error);
      toast.error('Failed to verify account status. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  // Show loading state only while checking initial status
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
        <div className="text-center max-w-md">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">
            Verifying your account...
          </h2>
        </div>
      </div>
    );
  }

  // If not approved and not on approval page, check status and redirect if needed
  if (!isApproved && !window.location.pathname.includes('approval-waiting')) {
    // Double check the status in a separate effect
    useEffect(() => {
      const checkStatus = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          const { data: userData } = await supabase
            .from('users')
            .select('hotel_id')
            .eq('id', session.user.id)
            .single();

          if (userData?.hotel_id) {
            const { data: hotelData } = await supabase
              .from('hotels')
              .select('status')
              .eq('id', userData.hotel_id)
              .single();

            if (hotelData?.status === 'active') {
              setIsApproved(true);
              router.replace('/hotel/dashboard');
              return;
            }
          }
        }
        
        // If we get here, redirect to approval waiting
        router.replace('/hotel/approval-waiting');
      };

      checkStatus();
    }, [router]);
    
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
        <div className="text-center max-w-md">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">
            Please wait while we verify your account...
          </h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex flex-col">
      <div className="flex flex-1 pt-16 md:pt-0">
        <HotelAdminSidebar 
          isApproved={isApproved} 
          onCollapseChange={setIsSidebarCollapsed} 
        />
        <main 
          className={`flex-1 transition-all duration-300 ease-in-out ${
            isSidebarCollapsed ? 'md:ml-16' : 'md:ml-64'
          } p-4 md:p-8 overflow-auto`}
        >
          <div className="max-w-7xl mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
}
