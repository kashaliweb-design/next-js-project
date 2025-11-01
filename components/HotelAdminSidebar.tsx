'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Leaf, LayoutDashboard, Award, FileText, Settings, LogOut, Plus, Menu, X, Sun, Moon, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase, Hotel } from '@/lib/supabase';
import { toast } from 'react-toastify';

interface HotelAdminSidebarProps {
  isApproved?: boolean;
  onCollapseChange?: (isCollapsed: boolean) => void;
}

export default function HotelAdminSidebar({ isApproved = true, onCollapseChange }: HotelAdminSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    loadHotelInfo();
    initializeDarkMode();
  }, []);

  function initializeDarkMode() {
    // Check for saved theme preference or default to light mode
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }

  const toggleDarkMode = () => {
    const newDarkMode = !isDarkMode;
    setIsDarkMode(newDarkMode);

    if (newDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const toggleCollapse = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    if (onCollapseChange) {
      onCollapseChange(newState);
    }
  };

  const handleSidebarToggle = () => {
    if (isCollapsed) {
      setIsCollapsed(false);
      if (onCollapseChange) {
        onCollapseChange(false);
      }
    } else {
      setSidebarOpen(false);
    }
  };

  async function loadHotelInfo() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data: user } = await supabase
        .from('users')
        .select('hotel_id')
        .eq('id', session.user.id)
        .single();

      if (user?.hotel_id) {
        const { data: hotelData } = await supabase
          .from('hotels')
          .select('*')
          .eq('id', user.hotel_id)
          .single();

        setHotel(hotelData);
      }
    } catch (error) {
      console.error('Error loading hotel info:', error);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    toast.success('Logged out successfully');
    router.push('/login');
  }

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/hotel/dashboard' },
    { icon: Award, label: 'Certificates', path: '/hotel/certificates' },
    { icon: FileText, label: 'Reports', path: '/hotel/reports' },
    { icon: Settings, label: 'Settings', path: '/hotel/settings' },
  ];

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900 relative">
      {/* Mobile menu button */}
      <div className="fixed top-4 left-4 z-50 md:hidden">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-40 ${
          isCollapsed ? 'w-16' : 'w-64'
        } transform ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 border-r border-slate-700/50 dark:border-gray-700/50 backdrop-blur-xl transition-all duration-300 ease-in-out md:translate-x-0 flex flex-col shadow-2xl`}
      >
        {/* Logo and Close Button */}
        <div className="flex items-center justify-between p-4 border-b border-slate-700/50 dark:border-gray-700/50 bg-slate-800/50 dark:bg-gray-800/50">
          <div className={`flex items-center space-x-3 ${isCollapsed ? 'w-full justify-center' : ''}`}>
            <div className="p-2 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl shadow-lg shadow-emerald-500/20">
              <Leaf className="h-6 w-6 text-white" />
            </div>
            {!isCollapsed && (
              <h2 className="text-lg font-bold text-white">
                {hotel?.name || 'Hotel'}
              </h2>
            )}
          </div>
          <button
            onClick={handleSidebarToggle}
            className={`p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-slate-700/50 dark:text-gray-400 dark:hover:bg-gray-700/50 transition-colors ${
              isCollapsed ? 'absolute -right-3 top-4 bg-slate-800 dark:bg-gray-800 border border-slate-600 dark:border-gray-600 shadow-lg' : 'md:hidden'
            }`}
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <X className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
          <div className="px-2 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.path;
              const isDisabled = !isApproved && item.path !== '/hotel/dashboard';

              return (
                <button
                  key={item.path}
                  onClick={() => !isDisabled && router.push(item.path)}
                  className={`w-full flex items-center ${
                    isCollapsed ? 'justify-center px-2 py-3' : 'px-4 py-3'
                  } text-sm font-medium rounded-xl transition-all duration-200 ${
                    isDisabled ? 'opacity-40 cursor-not-allowed' : 'hover:bg-slate-700/50 dark:hover:bg-gray-700/50 hover:translate-x-1'
                  } ${
                    isActive 
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/20' 
                      : 'text-gray-300 dark:text-gray-300'
                  }`}
                  disabled={isDisabled}
                  title={isCollapsed || isDisabled ? item.label : ''}
                >
                  <Icon className={`${isCollapsed ? '' : 'mr-3'} h-5 w-5 flex-shrink-0`} />
                  {!isCollapsed && <span className="font-semibold">{item.label}</span>}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Bottom Section */}
        <div className="p-3 border-t border-slate-700/50 dark:border-gray-700/50 bg-slate-800/30 dark:bg-gray-800/30 space-y-2">
          <Button
            onClick={() => isApproved && router.push('/hotel/certificates/new')}
            className={`w-full ${isCollapsed ? 'justify-center p-2' : 'justify-start'} bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg shadow-emerald-500/20 font-semibold`}
            size={isCollapsed ? 'icon' : 'sm'}
            disabled={!isApproved}
            title={isCollapsed ? 'New Certificate' : ''}
          >
            <Plus className={`${isCollapsed ? '' : 'mr-2'} h-4 w-4`} />
            {!isCollapsed && 'New Certificate'}
          </Button>
          
          <div className="flex items-center">
            <button
              onClick={toggleDarkMode}
              className={`flex items-center ${
                isCollapsed ? 'justify-center w-full p-2' : 'px-4 py-2 w-full'
              } text-sm text-gray-300 hover:text-white hover:bg-slate-700/50 dark:hover:bg-gray-700/50 rounded-lg transition-all`}
              title={isCollapsed ? (isDarkMode ? 'Light Mode' : 'Dark Mode') : ''}
            >
              {isDarkMode ? (
                <Sun className={`${isCollapsed ? '' : 'mr-3'} h-5 w-5 text-yellow-400`} />
              ) : (
                <Moon className={`${isCollapsed ? '' : 'mr-3'} h-5 w-5 text-blue-400`} />
              )}
              {!isCollapsed && <span className="font-medium">{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>}
            </button>
            
            {!isCollapsed && (
              <button
                onClick={toggleCollapse}
                className="p-2 ml-2 text-gray-400 hover:text-white hover:bg-slate-700/50 dark:hover:bg-gray-700/50 rounded-lg transition-all"
                title="Collapse sidebar"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}
          </div>
          
          <button
            onClick={handleLogout}
            className={`w-full flex items-center ${
              isCollapsed ? 'justify-center p-2' : 'px-4 py-2'
            } text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-900/20 rounded-lg transition-all`}
            title={isCollapsed ? 'Logout' : ''}
          >
            <LogOut className={`${isCollapsed ? '' : 'mr-3'} h-5 w-5`} />
            {!isCollapsed && <span className="font-medium">Logout</span>}
          </button>
          
          {!isCollapsed && (
            <div className="pt-2 px-2">
              <div className={`text-xs text-center py-1.5 rounded-lg font-medium ${
                hotel?.status === 'active' 
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                  : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
              }`}>
                {hotel?.status === 'active' ? '✓ Active' : '⏳ Pending Approval'}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
