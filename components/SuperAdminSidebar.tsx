'use client';

import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Leaf, LayoutDashboard, Building2, Award, Users, Settings, LogOut, Menu, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from 'react-toastify';

export default function SuperAdminSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  async function handleLogout() {
    await supabase.auth.signOut();
    toast.success('Logged out successfully');
    router.push('/login');
  }

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/super-admin/dashboard' },
    { icon: Building2, label: 'Hotels', path: '/super-admin/hotels' },
    { icon: Award, label: 'Templates', path: '/super-admin/templates' },
    { icon: Users, label: 'Users', path: '/super-admin/users' },
    { icon: Settings, label: 'Settings', path: '/super-admin/settings' },
  ];

  return (
    <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-white/80 dark:bg-gray-900/60 backdrop-blur border-r border-gray-200/60 dark:border-gray-800/60 transition-all duration-300 flex flex-col h-screen sticky top-0`}>
      {/* Logo */}
      <div className="p-6 border-b border-gray-200/60 dark:border-gray-800/60 flex items-center justify-between">
        {sidebarOpen ? (
          <>
            <div className="flex items-center space-x-2">
              <Leaf className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-lg font-bold text-gray-900 dark:text-white">Jecoluxe</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">Super Admin</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setSidebarOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </>
        ) : (
          <Button variant="ghost" size="sm" onClick={() => setSidebarOpen(true)} className="mx-auto">
            <Menu className="h-5 w-5" />
          </Button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path;
          
          return (
            <button
              key={item.path}
              onClick={() => router.push(item.path)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                isActive
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100/70 dark:hover:bg-gray-800/60'
              }`}
            >
              <Icon className="h-5 w-5 flex-shrink-0" />
              {sidebarOpen && <span className="font-medium">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-gray-200/60 dark:border-gray-800/60">
        <button
          onClick={handleLogout}
          className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50/80 dark:hover:bg-red-950/30 transition-colors"
        >
          <LogOut className="h-5 w-5 flex-shrink-0" />
          {sidebarOpen && <span className="font-medium">Logout</span>}
        </button>
      </div>
    </aside>
  );
}
