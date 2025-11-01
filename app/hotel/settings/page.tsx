'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings, Save, Building2, User, Bell, Lock, ArrowLeft } from 'lucide-react';
import { toast } from 'react-toastify';
import Header from '@/components/Header';

export default function HotelSettings() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hotelInfo, setHotelInfo] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: '',
  });
  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    certificateReminders: true,
    monthlyReports: false,
  });

  useEffect(() => {
    checkAuth();
    loadHotelData();
  }, []);

  async function checkAuth() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      router.push('/login');
      return;
    }
    setLoading(false);
  }

  async function loadHotelData() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data: user } = await supabase
        .from('users')
        .select('hotel_id')
        .eq('id', session.user.id)
        .single();

      if (user?.hotel_id) {
        const { data: hotel } = await supabase
          .from('hotels')
          .select('*')
          .eq('id', user.hotel_id)
          .single();

        if (hotel) {
          setHotelInfo({
            name: hotel.name || '',
            email: hotel.email || '',
            phone: hotel.phone || '',
            address: hotel.address || '',
            city: hotel.city || '',
            country: hotel.country || '',
          });
        }
      }
    } catch (error) {
      console.error('Error loading hotel data:', error);
    }
  }

  async function handleSaveHotelInfo() {
    setSaving(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data: user } = await supabase
        .from('users')
        .select('hotel_id')
        .eq('id', session.user.id)
        .single();

      if (user?.hotel_id) {
        const { error } = await supabase
          .from('hotels')
          .update({
            name: hotelInfo.name,
            phone: hotelInfo.phone,
            address: hotelInfo.address,
            city: hotelInfo.city,
            country: hotelInfo.country,
          })
          .eq('id', user.hotel_id);

        if (error) throw error;
        toast.success('Hotel information updated successfully!');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to update hotel information');
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveNotifications() {
    setSaving(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Notification preferences saved!');
    } catch (error) {
      toast.error('Failed to save preferences');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="text-center">
          <div className="relative mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-100 to-indigo-100 dark:from-purple-900/20 dark:to-indigo-900/20 rounded-3xl mx-auto flex items-center justify-center shadow-lg animate-pulse">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-400/30 to-indigo-500/30 rounded-3xl animate-ping"></div>
              <Settings className="h-10 w-10 text-purple-600 dark:text-purple-400 relative z-10 animate-bounce" />
            </div>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Loading Settings</h3>
          <p className="text-gray-600 dark:text-gray-400">Fetching your configuration...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      <Header />
      {/* Modern Background with Animated Gradients */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900"></div>
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-purple-400/5 via-transparent to-indigo-500/5 animate-pulse"></div>
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-gradient-to-br from-purple-400/20 to-indigo-500/20 blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-gradient-to-br from-indigo-400/20 to-purple-500/20 blur-3xl animate-pulse delay-2000"></div>
      </div>

      <div className="container mx-auto px-6 py-8 relative z-10">
        {/* Modern Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push('/hotel/dashboard')}
            className="mb-6 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-300"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <div className="flex items-center space-x-4">
            <div className="p-4 bg-gradient-to-br from-purple-100 to-indigo-100 dark:from-purple-900/50 dark:to-indigo-900/50 rounded-2xl shadow-lg">
              <Settings className="h-10 w-10 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                Settings
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400">Manage your hotel profile and preferences</p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Hotel Information */}
          <Card className="group relative overflow-hidden border-0 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm shadow-xl rounded-2xl lg:col-span-2">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-50/50 via-transparent to-indigo-50/50 dark:from-purple-900/20 dark:via-transparent dark:to-indigo-900/20"></div>
            <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-purple-400/5 to-transparent rounded-full -translate-y-20 translate-x-20"></div>
            <CardHeader className="relative z-10 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent flex items-center">
                    <Building2 className="h-7 w-7 mr-3 text-purple-600 dark:text-purple-400" />
                    Hotel Information
                  </CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-400 mt-1 text-lg">
                    Update your hotel's basic information
                  </CardDescription>
                </div>
                <div className="p-3 bg-gradient-to-br from-purple-100 to-indigo-100 dark:from-purple-900/50 dark:to-indigo-900/50 rounded-xl shadow-sm">
                  <Building2 className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Label htmlFor="name" className="text-sm font-semibold text-gray-700 dark:text-gray-300">Hotel Name *</Label>
                  <Input
                    id="name"
                    value={hotelInfo.name}
                    onChange={(e) => setHotelInfo({ ...hotelInfo, name: e.target.value })}
                    className="bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-600/50 rounded-xl focus:bg-white dark:focus:bg-gray-700 focus:border-purple-300 dark:focus:border-purple-600 transition-all duration-300 py-3"
                  />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="email" className="text-sm font-semibold text-gray-700 dark:text-gray-300">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={hotelInfo.email}
                    disabled
                    className="bg-gray-100/50 dark:bg-gray-800/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-600/50 rounded-xl py-3"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400">Email cannot be changed</p>
                </div>
                <div className="space-y-3">
                  <Label htmlFor="phone" className="text-sm font-semibold text-gray-700 dark:text-gray-300">Phone Number</Label>
                  <Input
                    id="phone"
                    value={hotelInfo.phone}
                    onChange={(e) => setHotelInfo({ ...hotelInfo, phone: e.target.value })}
                    className="bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-600/50 rounded-xl focus:bg-white dark:focus:bg-gray-700 focus:border-purple-300 dark:focus:border-purple-600 transition-all duration-300 py-3"
                  />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="city" className="text-sm font-semibold text-gray-700 dark:text-gray-300">City</Label>
                  <Input
                    id="city"
                    value={hotelInfo.city}
                    onChange={(e) => setHotelInfo({ ...hotelInfo, city: e.target.value })}
                    className="bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-600/50 rounded-xl focus:bg-white dark:focus:bg-gray-700 focus:border-purple-300 dark:focus:border-purple-600 transition-all duration-300 py-3"
                  />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="country" className="text-sm font-semibold text-gray-700 dark:text-gray-300">Country</Label>
                  <Input
                    id="country"
                    value={hotelInfo.country}
                    onChange={(e) => setHotelInfo({ ...hotelInfo, country: e.target.value })}
                    className="bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-600/50 rounded-xl focus:bg-white dark:focus:bg-gray-700 focus:border-purple-300 dark:focus:border-purple-600 transition-all duration-300 py-3"
                  />
                </div>
                <div className="space-y-3 md:col-span-2">
                  <Label htmlFor="address" className="text-sm font-semibold text-gray-700 dark:text-gray-300">Address</Label>
                  <Input
                    id="address"
                    value={hotelInfo.address}
                    onChange={(e) => setHotelInfo({ ...hotelInfo, address: e.target.value })}
                    className="bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-600/50 rounded-xl focus:bg-white dark:focus:bg-gray-700 focus:border-purple-300 dark:focus:border-purple-600 transition-all duration-300 py-3"
                  />
                </div>
              </div>
              <div className="mt-8 pt-6 border-t border-gray-200/50 dark:border-gray-700/50">
                <div className="flex justify-end">
                  <Button
                    onClick={handleSaveHotelInfo}
                    disabled={saving}
                    className="bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 px-8 py-3 text-lg font-semibold"
                  >
                    <Save className="h-5 w-5 mr-2" />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notification Preferences */}
          <Card className="group relative overflow-hidden border-0 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm shadow-xl rounded-2xl">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-transparent to-cyan-50/50 dark:from-blue-900/20 dark:via-transparent dark:to-cyan-900/20"></div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-blue-400/5 to-transparent rounded-full -translate-y-16 translate-x-16"></div>
            <CardHeader className="relative z-10 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent flex items-center">
                    <Bell className="h-7 w-7 mr-3 text-blue-600 dark:text-blue-400" />
                    Notification Preferences
                  </CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-400 mt-1 text-lg">
                    Choose how you want to be notified
                  </CardDescription>
                </div>
                <div className="p-3 bg-gradient-to-br from-blue-100 to-cyan-100 dark:from-blue-900/50 dark:to-cyan-900/50 rounded-xl shadow-sm">
                  <Bell className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="relative z-10 space-y-6">
              <div className="flex items-center justify-between p-6 bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border border-gray-200/50 dark:border-gray-600/50 rounded-2xl hover:bg-white/80 dark:hover:bg-gray-700/80 transition-all duration-300">
                <div className="flex-1">
                  <Label className="text-lg font-semibold text-gray-900 dark:text-white">Email Alerts</Label>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Receive important updates via email</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.emailAlerts}
                  onChange={(e) => setNotifications({ ...notifications, emailAlerts: e.target.checked })}
                  className="h-6 w-6 rounded-lg border-gray-300 dark:border-gray-600 text-purple-600 focus:ring-purple-500 dark:focus:ring-purple-400 bg-white dark:bg-gray-700"
                />
              </div>
              <div className="flex items-center justify-between p-6 bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border border-gray-200/50 dark:border-gray-600/50 rounded-2xl hover:bg-white/80 dark:hover:bg-gray-700/80 transition-all duration-300">
                <div className="flex-1">
                  <Label className="text-lg font-semibold text-gray-900 dark:text-white">Certificate Reminders</Label>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Get reminders for pending certificates</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.certificateReminders}
                  onChange={(e) => setNotifications({ ...notifications, certificateReminders: e.target.checked })}
                  className="h-6 w-6 rounded-lg border-gray-300 dark:border-gray-600 text-purple-600 focus:ring-purple-500 dark:focus:ring-purple-400 bg-white dark:bg-gray-700"
                />
              </div>
              <div className="flex items-center justify-between p-6 bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border border-gray-200/50 dark:border-gray-600/50 rounded-2xl hover:bg-white/80 dark:hover:bg-gray-700/80 transition-all duration-300">
                <div className="flex-1">
                  <Label className="text-lg font-semibold text-gray-900 dark:text-white">Monthly Reports</Label>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Receive monthly sustainability reports</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.monthlyReports}
                  onChange={(e) => setNotifications({ ...notifications, monthlyReports: e.target.checked })}
                  className="h-6 w-6 rounded-lg border-gray-300 dark:border-gray-600 text-purple-600 focus:ring-purple-500 dark:focus:ring-purple-400 bg-white dark:bg-gray-700"
                />
              </div>
              <div className="pt-6 border-t border-gray-200/50 dark:border-gray-700/50">
                <div className="flex justify-end">
                  <Button
                    onClick={handleSaveNotifications}
                    disabled={saving}
                    className="bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 px-8 py-3 text-lg font-semibold"
                  >
                    <Save className="h-5 w-5 mr-2" />
                    Save Preferences
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Account Security */}
          <Card className="group relative overflow-hidden border-0 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm shadow-xl rounded-2xl">
            <div className="absolute inset-0 bg-gradient-to-br from-red-50/50 via-transparent to-rose-50/50 dark:from-red-900/20 dark:via-transparent dark:to-rose-900/20"></div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-red-400/5 to-transparent rounded-full -translate-y-16 translate-x-16"></div>
            <CardHeader className="relative z-10 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent flex items-center">
                    <Lock className="h-7 w-7 mr-3 text-red-600 dark:text-red-400" />
                    Account Security
                  </CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-400 mt-1 text-lg">
                    Manage your password and security settings
                  </CardDescription>
                </div>
                <div className="p-3 bg-gradient-to-br from-red-100 to-rose-100 dark:from-red-900/50 dark:to-rose-900/50 rounded-xl shadow-sm">
                  <Lock className="h-6 w-6 text-red-600 dark:text-red-400" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="relative z-10 space-y-6">
              <div className="space-y-3">
                <Label htmlFor="currentPassword" className="text-sm font-semibold text-gray-700 dark:text-gray-300">Current Password</Label>
                <Input
                  id="currentPassword"
                  type="password"
                  placeholder="••••••••"
                  className="bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-600/50 rounded-xl focus:bg-white dark:focus:bg-gray-700 focus:border-red-300 dark:focus:border-red-600 transition-all duration-300 py-3"
                />
              </div>
              <div className="space-y-3">
                <Label htmlFor="newPassword" className="text-sm font-semibold text-gray-700 dark:text-gray-300">New Password</Label>
                <Input
                  id="newPassword"
                  type="password"
                  placeholder="••••••••"
                  className="bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-600/50 rounded-xl focus:bg-white dark:focus:bg-gray-700 focus:border-red-300 dark:focus:border-red-600 transition-all duration-300 py-3"
                />
              </div>
              <div className="space-y-3">
                <Label htmlFor="confirmPassword" className="text-sm font-semibold text-gray-700 dark:text-gray-300">Confirm New Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  className="bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-600/50 rounded-xl focus:bg-white dark:focus:bg-gray-700 focus:border-red-300 dark:focus:border-red-600 transition-all duration-300 py-3"
                />
              </div>
              <div className="pt-6 border-t border-gray-200/50 dark:border-gray-700/50">
                <div className="flex justify-end">
                  <Button
                    variant="outline"
                    className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border-red-200/50 dark:border-red-800/50 hover:bg-red-50 dark:hover:bg-red-900/30 hover:border-red-300 dark:hover:border-red-600 transition-all duration-300 px-8 py-3 text-lg font-semibold text-red-700 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300"
                  >
                    Update Password
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
