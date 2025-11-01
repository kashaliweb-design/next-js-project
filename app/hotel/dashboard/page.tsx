'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, Hotel, Certificate } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Award, Droplet, Zap, Leaf, Plus, RefreshCw, Loader2, XCircle } from 'lucide-react';
import { toast } from 'react-toastify';
import { formatNumber } from '@/lib/utils';

// Skeleton loader component
const DashboardSkeleton = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
    <div className="text-center max-w-sm w-full">
      <div className="w-16 h-16 bg-green-50 dark:bg-green-900/20 rounded-full mx-auto mb-6 flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-green-500 animate-spin" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Loading Your Dashboard</h3>
      <p className="text-gray-600 dark:text-gray-400 mb-6">
        We're preparing your sustainability insights...
      </p>
      <div className="h-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mb-6">
        <div className="h-full bg-green-500 animate-pulse"></div>
      </div>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button
          variant="outline"
          onClick={() => window.location.reload()}
          className="border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          disabled
        >
          <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
          Loading...
        </Button>
      </div>
    </div>
  </div>
);

export default function HotelDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [stats, setStats] = useState({
    totalCertificates: 0,
    issuedCertificates: 0,
    draftCertificates: 0,
    totalWaterSaved: 0,
    totalEnergySaved: 0,
    totalCarbonOffset: 0,
    totalTreesEquivalent: 0,
  });
  const [recentCertificates, setRecentCertificates] = useState<Certificate[]>([]);
  const [monthlyIssued, setMonthlyIssued] = useState<number[]>([]);
  const [monthlyWater, setMonthlyWater] = useState<number[]>([]);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);

  // Function to refresh dashboard data
  const refreshDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      await checkAuth();
      setInitialLoadComplete(true);
    } catch (error) {
      console.error('Error refreshing dashboard:', error);
      setError('Failed to load dashboard. Please try again.');
      toast.error('Failed to load dashboard. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial data load
  useEffect(() => {
    refreshDashboard();
  }, [refreshDashboard]);

  // Auto-retry mechanism
  useEffect(() => {
    if (error && retryCount < 3) {
      const timer = setTimeout(() => {
        console.log(`Retrying dashboard load (attempt ${retryCount + 1})`);
        setRetryCount(prev => prev + 1);
        refreshDashboard();
      }, 3000); // Retry after 3 seconds
      
      return () => clearTimeout(timer);
    }
  }, [error, retryCount, refreshDashboard]);

  async function checkAuth() {
    try {
      console.log('Checking authentication...');
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        console.log('No session found, redirecting to login');
        router.push('/login');
        return;
      }

      console.log('Session found, fetching user data...');
      const { data: user, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (userError) {
        console.error('Error fetching user:', userError);
        toast.error(`Failed to load user data: ${userError.message || 'Database error'}`);
        router.push('/login');
        return;
      }

      if (!user) {
        console.log('User not found');
        toast.error('User not found in database');
        router.push('/login');
        return;
      }

      console.log('User data:', {
        id: user.id,
        role: user.role,
        hotel_id: user.hotel_id
      });

      if (user.role === 'super_admin') {
        console.log('Super admin detected, redirecting');
        toast.error('Access denied - Super admin cannot access hotel dashboard');
        router.push('/login');
        return;
      }

      if (!user.hotel_id) {
        console.log('No hotel_id found');
        toast.error('No hotel associated with this account');
        router.push('/login');
        return;
      }

      console.log('Fetching hotel data...');
      const { data: hotelData, error: hotelError } = await supabase
        .from('hotels')
        .select('*')
        .eq('id', user.hotel_id)
        .single();

      if (hotelError) {
        console.error('Error fetching hotel:', hotelError);
        toast.error(`Failed to load hotel data: ${hotelError.message || 'Database error'}`);
        router.push('/login');
        return;
      }

      if (!hotelData) {
        console.log('Hotel not found');
        toast.error('Hotel not found in database');
        router.push('/login');
        return;
      }

      // Redirect non-active hotels to approval waiting page
      if (hotelData.status !== 'active') {
        console.log('Hotel status check failed:', {
          hotelId: user.hotel_id,
          hotelStatus: hotelData.status,
          hotelName: hotelData.name,
          expectedStatus: 'active'
        });

        if (hotelData.status === 'pending') {
          toast.info('Your hotel account is pending approval. Redirecting to approval page...');
        } else if (hotelData.status === 'suspended') {
          toast.error('Your hotel account has been suspended. Please contact support.');
        } else if (hotelData.status === 'rejected') {
          toast.error('Your hotel registration was rejected. Please contact support.');
        } else {
          toast.error(`Your hotel account status is: ${hotelData.status}. Please contact support.`);
        }

        // Redirect to approval waiting page instead of logging out
        setTimeout(() => {
          router.push('/hotel/approval-waiting');
        }, 1500);
        return;
      }

      console.log('Authentication successful, loading dashboard data');
      setHotel(hotelData);
      loadDashboardData(user.hotel_id);
    } catch (error: any) {
      console.error('Authentication error:', error);
      toast.error('Authentication failed. Please try logging in again.');
      router.push('/login');
    }
  }

  async function loadDashboardData(hotelId: string) {
    try {
      console.log('Loading dashboard data for hotel:', hotelId);
      setLoading(true);

      // Set a timeout for the entire operation
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

      try {
        // 1. Fetch stats in a single query using RPC if possible, or multiple parallel queries
        const [
          { data: statsData, error: statsError },
          { data: recentCerts, error: recentCertsError },
          { data: monthlyData, error: monthlyError }
        ] = await Promise.all([
          // Get basic stats
          supabase.rpc('get_hotel_dashboard_stats', { hotel_id: hotelId }),
          
          // Get recent certificates with all required fields for the Certificate type
          supabase
            .from('certificates')
            .select('*')
            .eq('hotel_id', hotelId)
            .order('created_at', { ascending: false })
            .limit(5),
          
          // Get monthly data
          supabase.rpc('get_monthly_certificate_metrics', { 
            hotel_id: hotelId,
            months: 6 
          })
        ]);

        clearTimeout(timeoutId);

        // Handle errors
        if (statsError) throw new Error(`Stats error: ${statsError.message}`);
        if (recentCertsError) throw new Error(`Recent certs error: ${recentCertsError.message}`);
        if (monthlyError) throw new Error(`Monthly data error: ${monthlyError.message}`);

        // Update state with the fetched data
        if (statsData) {
          setStats({
            totalCertificates: statsData.total_certificates || 0,
            issuedCertificates: statsData.issued_certificates || 0,
            draftCertificates: statsData.draft_certificates || 0,
            totalWaterSaved: statsData.total_water_saved || 0,
            totalEnergySaved: statsData.total_energy_saved || 0,
            totalCarbonOffset: statsData.total_carbon_offset || 0,
            totalTreesEquivalent: statsData.total_trees_equivalent || 0,
          });
        }

        if (recentCerts) {
          setRecentCertificates(recentCerts);
        }

        if (monthlyData) {
          setMonthlyIssued(monthlyData.map((m: any) => m.issued || 0));
          setMonthlyWater(monthlyData.map((m: any) => m.water_saved || 0));
        }

      } catch (error: any) {
        if (error.name === 'AbortError') {
          console.error('Dashboard data fetch timed out');
          throw new Error('Request timed out. Please check your connection and try again.');
        }
        throw error;
      } finally {
        clearTimeout(timeoutId);
      }

    } catch (error: any) {
      console.error('Failed to load dashboard data:', error);
      setError(error.message || 'Failed to load dashboard data');
      throw error; // Re-throw to be caught by the caller
    }
  }

  // Show loading state
  if (loading && !initialLoadComplete) {
    return <DashboardSkeleton />;
  }

  // Show error state
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 bg-red-50 dark:bg-red-900/20 rounded-full mx-auto mb-4 flex items-center justify-center">
            <XCircle className="h-8 w-8 text-red-500" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Error Loading Dashboard</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            {error}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              onClick={refreshDashboard}
              className="bg-primary hover:bg-primary/90 text-white"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Retrying...
                </>
              ) : (
                'Try Again'
              )}
            </Button>
            <Button
              variant="outline"
              onClick={() => router.push('/hotel/certificates')}
              disabled={loading}
            >
              Go to Certificates
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Header />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50 dark:border-gray-700/50 shadow-lg">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              {hotel?.name ? `${hotel.name} Dashboard` : 'Dashboard'}
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Track your sustainability impact</p>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={refreshDashboard}
            disabled={loading}
            className="bg-white/80 dark:bg-gray-800/80 hover:bg-white dark:hover:bg-gray-800 border-gray-300 dark:border-gray-600"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Refreshing...
              </>
            ) : (
              <>
                <RefreshCw className="mr-2 h-4 w-4" />
                Refresh
              </>
            )}
          </Button>
        </div>
        {/* Quick Actions */}
        <div className="flex flex-wrap gap-3">
          <Button 
            onClick={() => router.push('/hotel/certificates/new')}
            className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg shadow-emerald-500/20 font-semibold"
          >
            <Plus className="mr-2 h-4 w-4" />
            Create Certificate
          </Button>
          <Button 
            variant="outline" 
            onClick={() => router.push('/hotel/certificates')}
            className="bg-white/80 dark:bg-gray-800/80 hover:bg-white dark:hover:bg-gray-800 border-gray-300 dark:border-gray-600"
          >
            Manage Certificates
          </Button>
          <Button 
            variant="outline" 
            onClick={() => router.push('/hotel/certificates/bulk-upload')}
            className="bg-white/80 dark:bg-gray-800/80 hover:bg-white dark:hover:bg-gray-800 border-gray-300 dark:border-gray-600"
          >
            Bulk Upload
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-gray-200/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Certificates</CardTitle>
              <div className="p-2 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg shadow-lg shadow-emerald-500/20">
                <Award className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalCertificates}</div>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {stats.issuedCertificates} issued • {stats.draftCertificates} drafts
              </p>
              {/* Sparkline for issued */}
              {monthlyIssued.length > 0 && (
                <svg viewBox="0 0 120 30" className="mt-3 w-full h-8 text-green-500">
                  {(() => {
                    const max = Math.max(...monthlyIssued, 1);
                    const pts = monthlyIssued.map((v, i) => {
                      const x = (i / 5) * 120;
                      const y = 30 - (v / max) * 28 - 1;
                      return `${x},${y}`;
                    }).join(' ');
                    return (
                      <>
                        <polyline fill="none" stroke="currentColor" strokeWidth="2" points={pts} />
                      </>
                    );
                  })()}
                </svg>
              )}
            </CardContent>
          </Card>

          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-gray-200/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Water Saved</CardTitle>
              <div className="p-2 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-lg shadow-lg shadow-blue-500/20">
                <Droplet className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.totalWaterSaved.toLocaleString()} L
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400">Total conservation</p>
              {monthlyWater.length > 0 && (
                <svg viewBox="0 0 120 30" className="mt-3 w-full h-8 text-blue-500">
                  {(() => {
                    const max = Math.max(...monthlyWater, 1);
                    const pts = monthlyWater.map((v, i) => {
                      const x = (i / 5) * 120;
                      const y = 30 - (v / max) * 28 - 1;
                      return `${x},${y}`;
                    }).join(' ');
                    return (
                      <polyline fill="none" stroke="currentColor" strokeWidth="2" points={pts} />
                    );
                  })()}
                </svg>
              )}
            </CardContent>
          </Card>

          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-gray-200/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Energy Saved</CardTitle>
              <div className="p-2 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-lg shadow-lg shadow-yellow-500/20">
                <Zap className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.totalEnergySaved.toLocaleString()} kWh
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400">Total conservation</p>
            </CardContent>
          </Card>

          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-gray-200/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Carbon Offset</CardTitle>
              <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg shadow-lg shadow-green-500/20">
                <Leaf className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.totalCarbonOffset.toLocaleString()} kg
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                ≈ {stats.totalTreesEquivalent.toLocaleString()} trees saved
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Certificates */}
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">
                  Recent Certificates
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Latest sustainability certificates issued to guests
                </CardDescription>
              </div>
              <Button
                variant="outline"
                onClick={() => router.push('/hotel/certificates')}
                className="border-gray-200 dark:border-gray-700"
              >
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentCertificates.map((cert) => (
                <div key={cert.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-green-100 dark:bg-green-900/50 rounded-lg flex items-center justify-center">
                      <Award className="h-5 w-5 text-green-600 dark:text-green-400" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">
                        {cert.guest_name}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {cert.certificate_number}
                      </p>
                      {cert.check_in_date && cert.check_out_date && (
                        <p className="text-xs text-gray-500 dark:text-gray-500">
                          {new Date(cert.check_in_date).toLocaleDateString()} - {new Date(cert.check_out_date).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      cert.status === 'issued'
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300'
                        : cert.status === 'sent'
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300'
                        : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                    }`}>
                      {cert.status}
                    </span>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                      💧 {cert.water_saved}L • ⚡ {cert.energy_saved}kWh
                    </p>
                  </div>
                </div>
              ))}

              {recentCertificates.length === 0 && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-lg mx-auto flex items-center justify-center mb-4">
                    <Award className="h-8 w-8 text-gray-400 dark:text-gray-500" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No certificates yet</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">Start your sustainability journey</p>
                  <Button onClick={() => router.push('/hotel/certificates/new')}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Certificate
                  </Button>
                </div>
              )}
            </div>

            {recentCertificates.length > 0 && (
              <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                <Button
                  variant="outline"
                  className="w-full border-gray-200 dark:border-gray-700"
                  onClick={() => router.push('/hotel/certificates')}
                >
                  View All Certificates
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
