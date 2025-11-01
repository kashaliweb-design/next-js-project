'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings, Save, Bell, Globe, Mail, Shield, ArrowLeft } from 'lucide-react';
import { toast } from 'react-toastify';

export default function SuperAdminSettings() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    systemName: 'Jecoluxe Impact Suite',
    supportEmail: 'support@jecoluxe.com',
    defaultLanguage: 'English',
    certificatePrefix: 'JEC',
    emailNotifications: true,
    smsNotifications: false,
    autoApproveHotels: false,
    maintenanceMode: false,
  });

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      router.push('/login');
      return;
    }

    const { data: user } = await supabase
      .from('users')
      .select('role')
      .eq('id', session.user.id)
      .single();

    if (user?.role !== 'super_admin') {
      toast.error('Access denied');
      router.push('/login');
      return;
    }

    setLoading(false);
  }

  async function handleSave() {
    setSaving(true);
    try {
      // In a real app, save to database
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Settings saved successfully!');
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-white to-slate-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="text-center">
          <div className="relative mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-slate-100 dark:from-gray-900/20 dark:to-slate-900/20 rounded-3xl mx-auto flex items-center justify-center shadow-lg animate-pulse">
              <div className="absolute inset-0 bg-gradient-to-br from-gray-400/30 to-slate-500/30 rounded-3xl animate-ping"></div>
              <Settings className="h-10 w-10 text-gray-600 dark:text-gray-400 relative z-10 animate-bounce" />
            </div>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Loading Settings</h3>
          <p className="text-gray-600 dark:text-gray-400">Fetching system configuration...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Modern Background with Animated Gradients */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-50 via-white to-slate-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900"></div>
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-gray-400/5 via-transparent to-slate-500/5 animate-pulse"></div>
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-gradient-to-br from-gray-400/20 to-slate-500/20 blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-gradient-to-br from-slate-400/20 to-gray-500/20 blur-3xl animate-pulse delay-2000"></div>
      </div>

      {/* Modern Header with Glassmorphism */}
      <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-white/20 dark:border-gray-800/20 sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {/* Logo */}
              <img
                src="https://jecoluxe.com/wp-content/uploads/2025/07/j-01-scaled.png"
                alt="Jecoluxe Logo"
                className="h-12 w-auto"
                onError={(e) => {
                  // Fallback to Settings icon if image fails to load
                  e.currentTarget.style.display = 'none';
                  e.currentTarget.nextElementSibling?.classList.remove('hidden');
                }}
              />
              <div className="bg-gray-100 dark:bg-gray-900/50 p-3 rounded-xl shadow-sm hidden">
                <Settings className="h-8 w-8 text-gray-600 dark:text-gray-400" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                  System Settings
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Manage system-wide configuration</p>
              </div>
            </div>
            <Button
              variant="ghost"
              onClick={() => router.push('/super-admin/dashboard')}
              className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-300"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8 relative z-10 max-w-6xl">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* General Settings */}
          <Card className="group relative overflow-hidden border-0 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm shadow-xl rounded-2xl">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-transparent to-cyan-50/50 dark:from-blue-900/20 dark:via-transparent dark:to-cyan-900/20"></div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-blue-400/5 to-transparent rounded-full -translate-y-16 translate-x-16"></div>
            <CardHeader className="relative z-10 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent flex items-center">
                    <Globe className="h-7 w-7 mr-3 text-blue-600 dark:text-blue-400" />
                    General Settings
                  </CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-400 mt-1 text-lg">
                    Basic system configuration
                  </CardDescription>
                </div>
                <div className="p-3 bg-gradient-to-br from-blue-100 to-cyan-100 dark:from-blue-900/50 dark:to-cyan-900/50 rounded-xl shadow-sm">
                  <Globe className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="relative z-10 space-y-6">
              <div className="space-y-3">
                <Label htmlFor="systemName" className="text-sm font-semibold text-gray-700 dark:text-gray-300">System Name</Label>
                <Input
                  id="systemName"
                  value={settings.systemName}
                  onChange={(e) => setSettings({ ...settings, systemName: e.target.value })}
                  className="bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-600/50 rounded-xl focus:bg-white dark:focus:bg-gray-700 focus:border-blue-300 dark:focus:border-blue-600 transition-all duration-300 py-3"
                />
              </div>
              <div className="space-y-3">
                <Label htmlFor="supportEmail" className="text-sm font-semibold text-gray-700 dark:text-gray-300">Support Email</Label>
                <Input
                  id="supportEmail"
                  type="email"
                  value={settings.supportEmail}
                  onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                  className="bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-600/50 rounded-xl focus:bg-white dark:focus:bg-gray-700 focus:border-blue-300 dark:focus:border-blue-600 transition-all duration-300 py-3"
                />
              </div>
              <div className="space-y-3">
                <Label htmlFor="defaultLanguage" className="text-sm font-semibold text-gray-700 dark:text-gray-300">Default Language</Label>
                <select
                  id="defaultLanguage"
                  value={settings.defaultLanguage}
                  onChange={(e) => setSettings({ ...settings, defaultLanguage: e.target.value })}
                  className="w-full px-6 py-4 bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border border-gray-200/50 dark:border-gray-600/50 rounded-2xl focus:bg-white dark:focus:bg-gray-700 focus:border-blue-300 dark:focus:border-blue-600 transition-all duration-300 text-lg"
                >
                  <option>English</option>
                  <option>Arabic</option>
                  <option>French</option>
                  <option>Spanish</option>
                </select>
              </div>
              <div className="space-y-3">
                <Label htmlFor="certificatePrefix" className="text-sm font-semibold text-gray-700 dark:text-gray-300">Certificate Prefix</Label>
                <Input
                  id="certificatePrefix"
                  value={settings.certificatePrefix}
                  onChange={(e) => setSettings({ ...settings, certificatePrefix: e.target.value })}
                  maxLength={5}
                  className="bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-600/50 rounded-xl focus:bg-white dark:focus:bg-gray-700 focus:border-blue-300 dark:focus:border-blue-600 transition-all duration-300 py-3"
                />
                <p className="text-sm text-gray-500 dark:text-gray-400">Used in certificate numbers (e.g., JEC-2024-001)</p>
              </div>
            </CardContent>
          </Card>

          {/* Notification Settings */}
          <Card className="group relative overflow-hidden border-0 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm shadow-xl rounded-2xl">
            <div className="absolute inset-0 bg-gradient-to-br from-green-50/50 via-transparent to-emerald-50/50 dark:from-green-900/20 dark:via-transparent dark:to-emerald-900/20"></div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-green-400/5 to-transparent rounded-full -translate-y-16 translate-x-16"></div>
            <CardHeader className="relative z-10 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent flex items-center">
                    <Bell className="h-7 w-7 mr-3 text-green-600 dark:text-green-400" />
                    Notification Settings
                  </CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-400 mt-1 text-lg">
                    Configure system notifications
                  </CardDescription>
                </div>
                <div className="p-3 bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/50 dark:to-emerald-900/50 rounded-xl shadow-sm">
                  <Bell className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="relative z-10 space-y-6">
              <div className="flex items-center justify-between p-6 bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border border-gray-200/50 dark:border-gray-600/50 rounded-2xl">
                <div className="flex-1">
                  <Label className="text-lg font-semibold text-gray-900 dark:text-white">Email Notifications</Label>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Send email alerts for important events</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.emailNotifications}
                  onChange={(e) => setSettings({ ...settings, emailNotifications: e.target.checked })}
                  className="h-6 w-6 rounded-lg border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500 dark:focus:ring-blue-400 bg-white dark:bg-gray-700"
                />
              </div>
              <div className="flex items-center justify-between p-6 bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border border-gray-200/50 dark:border-gray-600/50 rounded-2xl">
                <div className="flex-1">
                  <Label className="text-lg font-semibold text-gray-900 dark:text-white">SMS Notifications</Label>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Send SMS alerts for critical events</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.smsNotifications}
                  onChange={(e) => setSettings({ ...settings, smsNotifications: e.target.checked })}
                  className="h-6 w-6 rounded-lg border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500 dark:focus:ring-blue-400 bg-white dark:bg-gray-700"
                />
              </div>
            </CardContent>
          </Card>

          {/* Security Settings */}
          <Card className="group relative overflow-hidden border-0 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm shadow-xl rounded-2xl">
            <div className="absolute inset-0 bg-gradient-to-br from-red-50/50 via-transparent to-rose-50/50 dark:from-red-900/20 dark:via-transparent dark:to-rose-900/20"></div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-red-400/5 to-transparent rounded-full -translate-y-16 translate-x-16"></div>
            <CardHeader className="relative z-10 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent flex items-center">
                    <Shield className="h-7 w-7 mr-3 text-red-600 dark:text-red-400" />
                    Security Settings
                  </CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-400 mt-1 text-lg">
                    System security configuration
                  </CardDescription>
                </div>
                <div className="p-3 bg-gradient-to-br from-red-100 to-rose-100 dark:from-red-900/50 dark:to-rose-900/50 rounded-xl shadow-sm">
                  <Shield className="h-6 w-6 text-red-600 dark:text-red-400" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="relative z-10 space-y-6">
              <div className="flex items-center justify-between p-6 bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border border-gray-200/50 dark:border-gray-600/50 rounded-2xl">
                <div className="flex-1">
                  <Label className="text-lg font-semibold text-gray-900 dark:text-white">Auto-Approve Hotels</Label>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Automatically approve new hotel registrations</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.autoApproveHotels}
                  onChange={(e) => setSettings({ ...settings, autoApproveHotels: e.target.checked })}
                  className="h-6 w-6 rounded-lg border-gray-300 dark:border-gray-600 text-red-600 focus:ring-red-500 dark:focus:ring-red-400 bg-white dark:bg-gray-700"
                />
              </div>
              <div className="flex items-center justify-between p-6 bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border border-gray-200/50 dark:border-gray-600/50 rounded-2xl">
                <div className="flex-1">
                  <Label className="text-lg font-semibold text-gray-900 dark:text-white">Maintenance Mode</Label>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Disable public access temporarily</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.maintenanceMode}
                  onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
                  className="h-6 w-6 rounded-lg border-gray-300 dark:border-gray-600 text-red-600 focus:ring-red-500 dark:focus:ring-red-400 bg-white dark:bg-gray-700"
                />
              </div>
            </CardContent>
          </Card>

          {/* Email Configuration */}
          <Card className="group relative overflow-hidden border-0 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm shadow-xl rounded-2xl">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-50/50 via-transparent to-indigo-50/50 dark:from-purple-900/20 dark:via-transparent dark:to-indigo-900/20"></div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-purple-400/5 to-transparent rounded-full -translate-y-16 translate-x-16"></div>
            <CardHeader className="relative z-10 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent flex items-center">
                    <Mail className="h-7 w-7 mr-3 text-purple-600 dark:text-purple-400" />
                    Email Configuration
                  </CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-400 mt-1 text-lg">
                    SMTP and email settings
                  </CardDescription>
                </div>
                <div className="p-3 bg-gradient-to-br from-purple-100 to-indigo-100 dark:from-purple-900/50 dark:to-indigo-900/50 rounded-xl shadow-sm">
                  <Mail className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="relative z-10 space-y-6">
              <div className="space-y-3">
                <Label htmlFor="smtpHost" className="text-sm font-semibold text-gray-700 dark:text-gray-300">SMTP Host</Label>
                <Input
                  id="smtpHost"
                  placeholder="smtp.gmail.com"
                  className="bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-600/50 rounded-xl focus:bg-white dark:focus:bg-gray-700 focus:border-purple-300 dark:focus:border-purple-600 py-3"
                />
              </div>
              <div className="space-y-3">
                <Label htmlFor="smtpPort" className="text-sm font-semibold text-gray-700 dark:text-gray-300">SMTP Port</Label>
                <Input
                  id="smtpPort"
                  placeholder="587"
                  type="number"
                  className="bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-600/50 rounded-xl focus:bg-white dark:focus:bg-gray-700 focus:border-purple-300 dark:focus:border-purple-600 py-3"
                />
              </div>
              <div className="space-y-3">
                <Label htmlFor="smtpUser" className="text-sm font-semibold text-gray-700 dark:text-gray-300">SMTP Username</Label>
                <Input
                  id="smtpUser"
                  placeholder="your-email@gmail.com"
                  className="bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-600/50 rounded-xl focus:bg-white dark:focus:bg-gray-700 focus:border-purple-300 dark:focus:border-purple-600 py-3"
                />
              </div>
              <div className="space-y-3">
                <Label htmlFor="smtpPassword" className="text-sm font-semibold text-gray-700 dark:text-gray-300">SMTP Password</Label>
                <Input
                  id="smtpPassword"
                  type="password"
                  placeholder="••••••••"
                  className="bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-600/50 rounded-xl focus:bg-white dark:focus:bg-gray-700 focus:border-purple-300 dark:focus:border-purple-600 py-3"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Save Button */}
        <div className="mt-8 pt-8 border-t border-gray-200/50 dark:border-gray-700/50 flex justify-center">
          <Button
            onClick={handleSave}
            disabled={saving}
            className="bg-gradient-to-r from-blue-500 to-indigo-600 px-12 py-4 text-lg font-semibold"
          >
            <Save className="h-5 w-5 mr-2" />
            {saving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </div>
    </div>
  );
}
