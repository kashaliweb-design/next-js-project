'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Clock, CheckCircle, Mail, Phone, MapPin, Calendar, RefreshCw, Check, XCircle } from 'lucide-react';
import { toast } from 'react-toastify';
import Header from '@/components/Header';
import { format } from 'date-fns';

interface HotelWithDetails {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  status: 'pending' | 'active' | 'suspended' | 'rejected';
  package_type: 'basic' | 'premium';
  created_at: string;
  updated_at: string;
  contact_person?: string;
  contact_phone?: string;
  contact_email?: string;
  registration_date?: string;
  package_details?: {
    name: string;
    features: string[];
  };
}

export default function ApprovalWaitingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [hotel, setHotel] = useState<HotelWithDetails | null>(null);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Format time elapsed into human readable format
  const formatTimeElapsed = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  };

  const checkHotelStatus = useCallback(async (hotelId: string) => {
    try {
      const { data, error } = await supabase
        .from('hotels')
        .select('status')
        .eq('id', hotelId)
        .single();

      if (error) throw error;

      if (data.status === 'active') {
        router.push('/hotel/dashboard');
      } else if (['rejected', 'suspended'].includes(data.status)) {
        toast.error(`Your account has been ${data.status}. Please contact support.`);
        await supabase.auth.signOut();
        router.push('/login');
      }
    } catch (error) {
      console.error('Error checking hotel status:', error);
    }
  }, [router]);

  const checkAuth = useCallback(async () => {
    try {
      setLoading(true);
      
      // Check for active session
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session) {
        toast.error('Please sign in to continue');
        router.push('/login');
        return;
      }

      // Get user data
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('id, email, full_name, hotel_id')
        .eq('id', session.user.id)
        .single();

      if (userError || !userData) {
        console.error('Error loading user:', userError);
        toast.error(userError?.message || 'Failed to load your account information');
        await supabase.auth.signOut();
        router.push('/login');
        return;
      }

      // Verify hotel association
      if (!userData.hotel_id) {
        toast.error('No hotel is associated with your account');
        router.push('/hotel/setup');
        return;
      }

      // Get hotel data
      const { data: hotelData, error: hotelError } = await supabase
        .from('hotels')
        .select('*')
        .eq('id', userData.hotel_id)
        .single();

      if (hotelError || !hotelData) {
        console.error('Error loading hotel:', hotelError);
        toast.error('Failed to load hotel information');
        return;
      }

      // Format hotel data with additional details
      const formattedHotel: HotelWithDetails = {
        ...hotelData,
        contact_person: userData.full_name || 'Not specified',
        contact_phone: 'Not provided', // Phone field removed as it doesn't exist in users table
        contact_email: userData.email,
        registration_date: format(new Date(hotelData.created_at), 'MMMM d, yyyy'),
        package_details: {
          name: hotelData.package_type === 'premium' ? 'Premium Package' : 'Basic Package',
          features: hotelData.package_type === 'premium' 
            ? [
                'Unlimited certificates',
                'Advanced analytics',
                'Priority support',
                'Custom branding',
                'API access'
              ] 
            : [
                'Up to 100 certificates/month',
                'Basic analytics',
                'Email support',
                'Standard branding'
              ]
        }
      };

      setHotel(formattedHotel);
      
      // If hotel is already approved, redirect to dashboard
      if (hotelData.status === 'active') {
        router.push('/hotel/dashboard');
        return;
      }
      
      // If hotel is rejected or suspended, show appropriate message
      if (['rejected', 'suspended'].includes(hotelData.status)) {
        toast.error(`Your account has been ${hotelData.status}. Please contact support.`);
        await supabase.auth.signOut();
        router.push('/login');
        return;
      }
    } catch (error) {
      console.error('Authentication error:', error);
      toast.error('An error occurred. Please try again.');
      await supabase.auth.signOut();
      router.push('/login');
    } finally {
      setLoading(false);
    }
  }, [router]);

  const refreshStatus = useCallback(() => {
    if (hotel?.id) {
      setIsRefreshing(true);
      checkHotelStatus(hotel.id).finally(() => setIsRefreshing(false));
    }
  }, [hotel?.id, checkHotelStatus]);

  useEffect(() => {
    let isMounted = true;
    let timer: NodeJS.Timeout;
    let statusCheckInterval: NodeJS.Timeout;

    const init = async () => {
      try {
        await checkAuth();
        
        if (!isMounted) return;
        
        // Update time elapsed every second
        timer = setInterval(() => {
          setTimeElapsed(prev => prev + 1);
        }, 1000);

        // Check status every 30 seconds
        statusCheckInterval = setInterval(() => {
          if (hotel?.id) {
            checkHotelStatus(hotel.id);
          }
        }, 30000);
      } catch (error) {
        console.error('Initialization error:', error);
        toast.error('Failed to initialize. Please refresh the page.');
      }
    };

    // Add a small delay to prevent rapid state updates
    const initTimeout = setTimeout(init, 100);

    return () => {
      isMounted = false;
      clearTimeout(initTimeout);
      clearInterval(timer);
      clearInterval(statusCheckInterval);
    };
  }, [checkAuth, checkHotelStatus, hotel?.id]);

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-grow flex items-center justify-center p-4">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading your account information...</p>
          </div>
        </main>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-grow flex items-center justify-center p-4">
          <div className="text-center">
            <div className="h-5 w-5 rounded-full bg-red-100 flex items-center justify-center">
              <span className="text-red-500 text-lg">×</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Account Not Found</h2>
            <p className="text-gray-600 mb-6">We couldn't find your hotel account information.</p>
            <Button onClick={() => router.push('/login')}>
              Return to Login
            </Button>
          </div>
        </main>
        <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-4">
          <div className="container mx-auto px-4 text-center text-gray-500 dark:text-gray-400 text-sm">
            © {new Date().getFullYear()} Your Company Name. All rights reserved.
          </div>
        </footer>
      </div>
    );
  }

  const statusConfig = {
    pending: {
      icon: Clock,
      title: 'Account Pending Approval',
      description: 'Your hotel registration is under review. Please wait for admin approval.',
      bgColor: 'bg-yellow-50 dark:bg-yellow-900/20',
      iconColor: 'text-yellow-600 dark:text-yellow-400',
      borderColor: 'border-yellow-200 dark:border-yellow-800',
    },
    rejected: {
      icon: XCircle,
      title: 'Registration Rejected',
      description: 'Your hotel registration has been rejected. Please contact support for more information.',
      bgColor: 'bg-red-50 dark:bg-red-900/20',
      iconColor: 'text-red-600 dark:text-red-400',
      borderColor: 'border-red-200 dark:border-red-800',
    },
    suspended: {
      icon: XCircle,
      title: 'Account Suspended',
      description: 'Your hotel account has been suspended. Please contact support.',
      bgColor: 'bg-red-50 dark:bg-red-900/20',
      iconColor: 'text-red-600 dark:text-red-400',
      borderColor: 'border-red-200 dark:border-red-800',
    },
  };

  const config = statusConfig[hotel?.status as keyof typeof statusConfig] || statusConfig.pending;
  const StatusIcon = config.icon;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <Card className="border-0 shadow-lg overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-800 text-white">
              <div className="flex items-center space-x-3">
                <StatusIcon className="h-8 w-8" />
                <div>
                  <CardTitle className="text-2xl font-bold">{config.title}</CardTitle>
                  <CardDescription className="text-blue-100">
                    {config.description}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-6">
                <div className={`${config.bgColor} border-l-4 ${config.borderColor} p-4 rounded-r`}>
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <StatusIcon className={`h-5 w-5 ${config.iconColor}`} />
                    </div>
                    <div className="ml-3">
                      <p className={`text-sm ${hotel?.status === 'pending' ? 'text-yellow-700 dark:text-yellow-300' : 'text-red-700 dark:text-red-300'}`}>
                        <span className="font-medium">{config.title}.</span> {config.description}
                      </p>
                    </div>
                  </div>
                </div>

                {hotel && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">Your Hotel Details</h3>
                    <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-lg">
                      <div className="px-4 py-5 sm:px-6">
                        <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white">
                          {hotel.name}
                        </h3>
                        <p className="mt-1 max-w-2xl text-sm text-gray-500 dark:text-gray-400">
                          Registration submitted on {hotel.registration_date}
                        </p>
                      </div>
                      <div className="border-t border-gray-200 dark:border-gray-700">
                        <dl>
                          <div className="bg-gray-50 dark:bg-gray-800 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500 dark:text-gray-300">Contact Email</dt>
                            <dd className="mt-1 text-sm text-gray-900 dark:text-white sm:mt-0 sm:col-span-2">
                              <div className="flex items-center">
                                <Mail className="h-5 w-5 text-gray-400 mr-2" />
                                {hotel.contact_email}
                              </div>
                            </dd>
                          </div>
                          {hotel.contact_phone && (
                            <div className="bg-white dark:bg-gray-900 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                              <dt className="text-sm font-medium text-gray-500 dark:text-gray-300">Phone</dt>
                              <dd className="mt-1 text-sm text-gray-900 dark:text-white sm:mt-0 sm:col-span-2">
                                <div className="flex items-center">
                                  <Phone className="h-5 w-5 text-gray-400 mr-2" />
                                  {hotel.contact_phone}
                                </div>
                              </dd>
                            </div>
                          )}
                          {(hotel.address || hotel.city || hotel.country) && (
                            <div className="bg-gray-50 dark:bg-gray-800 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                              <dt className="text-sm font-medium text-gray-500 dark:text-gray-300">Location</dt>
                              <dd className="mt-1 text-sm text-gray-900 dark:text-white sm:mt-0 sm:col-span-2">
                                <div className="flex items-start">
                                  <MapPin className="h-5 w-5 text-gray-400 mr-2 mt-0.5 flex-shrink-0" />
                                  <div>
                                    {hotel.address && <div>{hotel.address}</div>}
                                    <div>{[hotel.city, hotel.country].filter(Boolean).join(', ')}</div>
                                  </div>
                                </div>
                              </dd>
                            </div>
                          )}
                          <div className="bg-white dark:bg-gray-900 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500 dark:text-gray-300">Account Status</dt>
                            <dd className="mt-1 text-sm sm:mt-0 sm:col-span-2">
                              <span className={`px-2.5 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                hotel?.status === 'pending' 
                                  ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-500'
                                  : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-500'
                              }`}>
                                {hotel?.status === 'pending' ? 'Pending Approval' : 
                                 hotel?.status === 'rejected' ? 'Registration Rejected' : 'Account Suspended'}
                              </span>
                              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                {config.description}
                              </p>
                            </dd>
                          </div>
                          <div className="bg-gray-50 dark:bg-gray-800 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500 dark:text-gray-300">Package Details</dt>
                            <dd className="mt-1 text-sm text-gray-900 dark:text-white sm:mt-0 sm:col-span-2">
                              <div className="flex flex-col">
                                <p className="text-sm">{hotel.package_details?.name}</p>
                                <ul className="list-disc pl-4 mt-2">
                                  {hotel.package_details?.features.map((feature, index) => (
                                    <li key={index} className="text-sm">{feature}</li>
                                  ))}
                                </ul>
                              </div>
                            </dd>
                          </div>
                        </dl>
                      </div>
                    </div>
                  </div>
                )}

                {hotel?.status === 'pending' && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-400 p-4 rounded-r">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <CheckCircle className="h-5 w-5 text-blue-500" />
                      </div>
                      <div className="ml-3">
                        <h3 className="text-sm font-medium text-blue-800 dark:text-blue-200">What's Next?</h3>
                        <div className="mt-2 text-sm text-blue-700 dark:text-blue-300 space-y-2">
                          <p>• You'll receive an email notification once your account is approved.</p>
                          <p>• This page will automatically refresh when your account is approved.</p>
                          <p>• For any questions, please contact our support team.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="text-sm text-gray-500 dark:text-gray-400 mb-4 sm:mb-0">
                    <p>Page will auto-refresh in: <span className="font-medium">{30 - (timeElapsed % 30)}s</span></p>
                    <p className="text-xs mt-1">Last checked: {new Date().toLocaleTimeString()}</p>
                  </div>
                  <Button 
                    onClick={refreshStatus}
                    variant="outline"
                    className="w-full sm:w-auto"
                    disabled={isRefreshing}
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    {isRefreshing ? 'Refreshing...' : 'Check Status Now'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 py-4">
        <div className="container mx-auto px-4 text-center text-sm text-gray-500 dark:text-gray-400">
          © {new Date().getFullYear()} Hotel Management System. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
