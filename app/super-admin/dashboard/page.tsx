'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, Hotel, Certificate } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Award, Leaf, TrendingUp, LogOut } from 'lucide-react';
import { toast } from 'react-toastify';

export default function SuperAdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalHotels: 0,
    activeHotels: 0,
    pendingHotels: 0,
    totalCertificates: 0,
    totalWaterSaved: 0,
    totalEnergySaved: 0,
    totalCarbonOffset: 0,
  });
  const [recentHotels, setRecentHotels] = useState<Hotel[]>([]);
  const [monthlyIssued, setMonthlyIssued] = useState<number[]>([]);
  const [monthlyWater, setMonthlyWater] = useState<number[]>([]);

  useEffect(() => {
    checkAuth();
    loadDashboardData();
  }, []);

  async function checkAuth() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      router.push('/login');
      return;
    }

    const { data: user, error } = await supabase
      .from('users')
      .select('role')
      .eq('id', session.user.id)
      .single();

    if (error || !user) {
      console.error('User not found in database:', error);
      toast.error('Access denied - User not found in database');
      await supabase.auth.signOut();
      router.push('/login');
      return;
    }

    if (user.role !== 'super_admin') {
      toast.error('Access denied - Super admin access required');
      router.push('/login');
    }
  }

  async function loadDashboardData() {
    try {
      // Get hotel stats
      const { data: hotels, error: hotelsError } = await supabase
        .from('hotels')
        .select('*')
        .order('created_at', { ascending: false });

      if (hotelsError) throw hotelsError;

      const totalHotels = hotels?.length || 0;
      const activeHotels = hotels?.filter(h => h.status === 'active').length || 0;
      const pendingHotels = hotels?.filter(h => h.status === 'pending').length || 0;

      // Get certificate stats
      const { data: certificates, error: certsError } = await supabase
        .from('certificates')
        .select('water_saved, energy_saved, carbon_offset, created_at, status');

      if (certsError) throw certsError;

      const totalCertificates = certificates?.length || 0;
      const totalWaterSaved = certificates?.reduce((sum, cert) => sum + (cert.water_saved || 0), 0) || 0;
      const totalEnergySaved = certificates?.reduce((sum, cert) => sum + (cert.energy_saved || 0), 0) || 0;
      const totalCarbonOffset = certificates?.reduce((sum, cert) => sum + (cert.carbon_offset || 0), 0) || 0;

      setStats({
        totalHotels,
        activeHotels,
        pendingHotels,
        totalCertificates,
        totalWaterSaved,
        totalEnergySaved,
        totalCarbonOffset,
      });

      setRecentHotels(hotels?.slice(0, 5) || []);

      // Build last 6 months trend arrays from certificates
      const now = new Date();
      const months: { key: string; issued: number; water: number }[] = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
        months.push({ key, issued: 0, water: 0 });
      }
      (certificates || []).forEach((c: any) => {
        const d = new Date(c.created_at);
        const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
        const bucket = months.find(m => m.key === key);
        if (bucket) {
          if (c.status === 'issued' || c.status === 'sent') bucket.issued += 1;
          bucket.water += c.water_saved || 0;
        }
      });
      setMonthlyIssued(months.map(m => m.issued));
      setMonthlyWater(months.map(m => m.water));
    } catch (error: any) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    toast.success('Logged out successfully');
    router.push('/login');
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg mx-auto flex items-center justify-center mb-4 animate-pulse">
            <Building2 className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Loading Dashboard</h3>
          <p className="text-gray-600 dark:text-gray-400">Fetching platform data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent">
      <div className="px-6 py-6 space-y-6">
        {/* Page Heading */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">Super Admin Dashboard</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">Platform overview and quick actions</p>
          </div>
          <div className="hidden md:flex items-center gap-2">
            <Button variant="outline" onClick={() => router.push('/super-admin/hotels')}>Manage Hotels</Button>
            <Button variant="outline" onClick={() => router.push('/super-admin/users')}>Manage Users</Button>
            <Button onClick={() => router.push('/super-admin/templates')}>Create Template</Button>
          </div>
        </div>

        {/* Quick Actions (mobile) */}
        <div className="md:hidden grid grid-cols-2 gap-3">
          <Button variant="outline" onClick={() => router.push('/super-admin/hotels')}>Hotels</Button>
          <Button variant="outline" onClick={() => router.push('/super-admin/users')}>Users</Button>
        </div>

        {/* KPI Cards */}
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-white/70 dark:bg-gray-800/60 backdrop-blur border-gray-200/60 dark:border-gray-700/60 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Hotels</CardTitle>
              <Building2 className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalHotels}</div>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {stats.activeHotels} active • {stats.pendingHotels} pending
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/70 dark:bg-gray-800/60 backdrop-blur border-gray-200/60 dark:border-gray-700/60 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Certificates</CardTitle>
              <Award className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalCertificates}</div>
              <p className="text-xs text-gray-600 dark:text-gray-400">Across all hotels</p>
              {monthlyIssued.length > 0 && (
                <svg viewBox="0 0 120 30" className="mt-3 w-full h-8 text-emerald-500">
                  {(() => {
                    const max = Math.max(...monthlyIssued, 1);
                    const pts = monthlyIssued.map((v, i) => {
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

          <Card className="bg-white/70 dark:bg-gray-800/60 backdrop-blur border-gray-200/60 dark:border-gray-700/60 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Water Saved</CardTitle>
              <TrendingUp className="h-4 w-4 text-cyan-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.totalWaterSaved.toLocaleString()} L
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400">Platform impact</p>
              {monthlyWater.length > 0 && (
                <svg viewBox="0 0 120 30" className="mt-3 w-full h-8 text-cyan-500">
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

          <Card className="bg-white/70 dark:bg-gray-800/60 backdrop-blur border-gray-200/60 dark:border-gray-700/60 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Carbon Offset</CardTitle>
              <Leaf className="h-4 w-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.totalCarbonOffset.toLocaleString()} kg
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400">CO₂ equivalent</p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Hotels */}
        <Card className="bg-white/70 dark:bg-gray-800/60 backdrop-blur border-gray-200/60 dark:border-gray-700/60 shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">
                  Recent Hotel Registrations
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Latest hotels that have registered on the platform
                </CardDescription>
              </div>
              <Button
                variant="outline"
                onClick={() => router.push('/super-admin/hotels')}
                className="border-gray-200/60 dark:border-gray-700/60"
              >
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {recentHotels.length > 0 ? (
              <div className="space-y-4">
                {recentHotels.map((hotel) => (
                  <div key={hotel.id} className="flex items-center justify-between p-4 bg-gray-50/70 dark:bg-gray-700/40 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-blue-100/80 dark:bg-blue-900/40 rounded-lg flex items-center justify-center">
                        <Building2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white">{hotel.name}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{hotel.email}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-500">{hotel.city}, {hotel.country}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        hotel.status === 'active'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300'
                          : hotel.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                      }`}>
                        {hotel.status}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-500 capitalize">
                        {hotel.package_type}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100/70 dark:bg-gray-700/60 rounded-lg mx-auto flex items-center justify-center mb-4">
                  <Building2 className="h-8 w-8 text-gray-400 dark:text-gray-500" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No hotels yet</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">Start growing your network</p>
                <Button onClick={() => router.push('/super-admin/hotels')}>
                  Manage Hotels
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
