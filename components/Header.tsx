'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Button } from '@/components/ui/button';
import { Leaf, Menu, X, LogOut, User, Sun, Moon, Bell, Check } from 'lucide-react';
import Link from 'next/link';

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  useEffect(() => {
    checkUser();
    // Check for saved theme preference or default to light mode
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  async function checkUser() {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      setUser(session.user);

      // Get user role
      const { data: userData } = await supabase
        .from('users')
        .select('role')
        .eq('id', session.user.id)
        .single();

      if (userData) {
        setUserRole(userData.role);
        await loadNotifications(session.user.id, userData.role);
        subscribeNotifications(session.user.id, userData.role);
      }
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
    setUserRole(null);
    router.push('/');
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

  const isActive = (path: string) => pathname === path;

  async function loadNotifications(userId: string, role: string) {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .or(`recipient_id.eq.${userId},recipient_role.eq.${role}`)
        .order('created_at', { ascending: false })
        .limit(20);
      if (!error) {
        setNotifications(data || []);
        setUnreadCount((data || []).filter((n: any) => !n.read).length);
      }
    } catch {}
  }

  async function subscribeNotifications(userId: string, role: string) {
    try {
      // Subscribe to notifications table changes
      const notificationsChannel = supabase
        .channel('notifications-realtime')
        .on('postgres_changes', 
          { 
            event: 'INSERT', 
            schema: 'public', 
            table: 'notifications' 
          }, 
          (payload) => {
            const n = payload.new as any;
            if (n.recipient_id === userId || n.recipient_role === role) {
              // Show toast for new notifications
              toast.info(n.message, {
                position: 'top-right',
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                theme: isDarkMode ? 'dark' : 'light',
              });
              
              setNotifications(prev => [n, ...prev].slice(0, 20));
              setUnreadCount(c => c + 1);
            }
          }
        )
        .subscribe();

      // Subscribe to hotel status changes for real-time updates
      const hotelsChannel = supabase
        .channel('hotels-realtime')
        .on('postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'hotels',
            filter: `id=eq.${userId}`
          },
          async (payload) => {
            const hotel = payload.new as any;
            if (hotel.status === 'active') {
              // Create a notification for account approval
              const { data: notification, error } = await supabase
                .from('notifications')
                .insert([
                  {
                    user_id: userId,
                    recipient_id: userId,
                    type: 'account_approved',
                    message: 'Your account has been approved! You can now access all features.',
                    read: false,
                    metadata: { hotel_id: hotel.id }
                  }
                ])
                .select()
                .single();

              if (notification) {
                // Show toast for account approval
                toast.success('🎉 Your account has been approved!', {
                  position: 'top-right',
                  autoClose: 10000,
                  hideProgressBar: false,
                  closeOnClick: true,
                  pauseOnHover: true,
                  draggable: true,
                  theme: isDarkMode ? 'dark' : 'light',
                });

                // Update notifications list
                setNotifications(prev => [notification, ...prev].slice(0, 20));
                setUnreadCount(c => c + 1);

                // If on approval waiting page, redirect to dashboard after a short delay
                if (window.location.pathname.includes('approval-waiting')) {
                  setTimeout(() => {
                    router.push('/hotel/dashboard');
                  }, 2000);
                }
              }
            }
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(notificationsChannel);
        supabase.removeChannel(hotelsChannel);
      };
    } catch (error) {
      console.error('Error setting up real-time subscriptions:', error);
    }
  }

  async function markAsRead(notificationId?: string) {
    try {
      if (notificationId) {
        await supabase.from('notifications').update({ read: true }).eq('id', notificationId);
        setNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, read: true } : n));
        setUnreadCount(c => Math.max(0, c - 1));
      } else {
        await supabase.from('notifications').update({ read: true }).in('id', notifications.filter(n => !n.read).map(n => n.id));
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        setUnreadCount(0);
      }
    } catch {}
  }

  return (
    <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2 hover:opacity-80 transition">
            <img
              src="https://jecoluxe.com/wp-content/uploads/2025/07/j-01-scaled.png"
              alt="Jecoluxe Logo"
              className="h-12 w-auto"
              onError={(e) => {
                // Fallback to Leaf icon if image fails to load
                e.currentTarget.style.display = 'none';
                e.currentTarget.nextElementSibling?.classList.remove('hidden');
              }}
            />
            <div className="bg-primary/10 p-2 rounded-lg hidden">
              <Leaf className="h-6 w-6 text-primary" />
            </div>
          </Link>

          {/* Center Navigation - Desktop */}
          <nav className="hidden md:flex items-center space-x-1">
            {!user ? (
              <>
                <Link href="/">
                  <Button
                    variant={isActive('/') ? 'default' : 'ghost'}
                    className="font-medium text-black dark:text-gray-100 hover:text-black dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-100/10 relative after:content-[''] after:absolute after:w-full after:scale-x-0 after:h-0.5 after:bottom-0 after:left-0 after:bg-black dark:after:bg-gray-100 after:origin-bottom-right after:transition-transform after:duration-300 hover:after:scale-x-100 hover:after:origin-bottom-left"
                  >
                    Home
                  </Button>
                </Link>
                <Link href="/#features">
                  <Button variant="ghost" className="font-medium text-black dark:text-gray-100 hover:text-black dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-100/10 relative after:content-[''] after:absolute after:w-full after:scale-x-0 after:h-0.5 after:bottom-0 after:left-0 after:bg-black dark:after:bg-gray-100 after:origin-bottom-right after:transition-transform after:duration-300 hover:after:scale-x-100 hover:after:origin-bottom-left">
                    Features
                  </Button>
                </Link>
                <Link href="/#pricing">
                  <Button variant="ghost" className="font-medium text-black dark:text-gray-100 hover:text-black dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-100/10 relative after:content-[''] after:absolute after:w-full after:scale-x-0 after:h-0.5 after:bottom-0 after:left-0 after:bg-black dark:after:bg-gray-100 after:origin-bottom-right after:transition-transform after:duration-300 hover:after:scale-x-100 hover:after:origin-bottom-left">
                    Pricing
                  </Button>
                </Link>
              </>
            ) : userRole === 'super_admin' ? (
              <>
                <Link href="/super-admin/dashboard">
                  <Button
                    variant={isActive('/super-admin/dashboard') ? 'default' : 'ghost'}
                    className="font-medium text-black dark:text-gray-100 hover:text-black dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-100/10 relative after:content-[''] after:absolute after:w-full after:scale-x-0 after:h-0.5 after:bottom-0 after:left-0 after:bg-black dark:after:bg-gray-100 after:origin-bottom-right after:transition-transform after:duration-300 hover:after:scale-x-100 hover:after:origin-bottom-left"
                  >
                    Dashboard
                  </Button>
                </Link>
                <Link href="/super-admin/hotels">
                  <Button
                    variant={isActive('/super-admin/hotels') ? 'default' : 'ghost'}
                    className="font-medium text-black dark:text-gray-100 hover:text-black dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-100/10 relative after:content-[''] after:absolute after:w-full after:scale-x-0 after:h-0.5 after:bottom-0 after:left-0 after:bg-black dark:after:bg-gray-100 after:origin-bottom-right after:transition-transform after:duration-300 hover:after:scale-x-100 hover:after:origin-bottom-left"
                  >
                    Hotels
                  </Button>
                </Link>
                <Link href="/super-admin/templates">
                  <Button
                    variant={isActive('/super-admin/templates') ? 'default' : 'ghost'}
                    className="font-medium text-black dark:text-gray-100 hover:text-black dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-100/10 relative after:content-[''] after:absolute after:w-full after:scale-x-0 after:h-0.5 after:bottom-0 after:left-0 after:bg-black dark:after:bg-gray-100 after:origin-bottom-right after:transition-transform after:duration-300 hover:after:scale-x-100 hover:after:origin-bottom-left"
                  >
                    Templates
                  </Button>
                </Link>
                <Link href="/super-admin/users">
                  <Button
                    variant={isActive('/super-admin/users') ? 'default' : 'ghost'}
                    className="font-medium text-black dark:text-gray-100 hover:text-black dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-100/10 relative after:content-[''] after:absolute after:w-full after:scale-x-0 after:h-0.5 after:bottom-0 after:left-0 after:bg-black dark:after:bg-gray-100 after:origin-bottom-right after:transition-transform after:duration-300 hover:after:scale-x-100 hover:after:origin-bottom-left"
                  >
                    Users
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/hotel/dashboard">
                  <Button
                    variant={isActive('/hotel/dashboard') ? 'default' : 'ghost'}
                    className="font-medium text-black dark:text-gray-100 hover:text-black dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-100/10 relative after:content-[''] after:absolute after:w-full after:scale-x-0 after:h-0.5 after:bottom-0 after:left-0 after:bg-black dark:after:bg-gray-100 after:origin-bottom-right after:transition-transform after:duration-300 hover:after:scale-x-100 hover:after:origin-bottom-left"
                  >
                    Dashboard
                  </Button>
                </Link>
                <Link href="/hotel/certificates">
                  <Button
                    variant={isActive('/hotel/certificates') ? 'default' : 'ghost'}
                    className="font-medium text-black dark:text-gray-100 hover:text-black dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-100/10 relative after:content-[''] after:absolute after:w-full after:scale-x-0 after:h-0.5 after:bottom-0 after:left-0 after:bg-black dark:after:bg-gray-100 after:origin-bottom-right after:transition-transform after:duration-300 hover:after:scale-x-100 hover:after:origin-bottom-left"
                  >
                    Certificates
                  </Button>
                </Link>
                <Link href="/hotel/reports">
                  <Button
                    variant={isActive('/hotel/reports') ? 'default' : 'ghost'}
                    className="font-medium text-black dark:text-gray-100 hover:text-black dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-100/10 relative after:content-[''] after:absolute after:w-full after:scale-x-0 after:h-0.5 after:bottom-0 after:left-0 after:bg-black dark:after:bg-gray-100 after:origin-bottom-right after:transition-transform after:duration-300 hover:after:scale-x-100 hover:after:origin-bottom-left"
                  >
                    Reports
                  </Button>
                </Link>
              </>
            )}
          </nav>

          {/* Right Side - Notifications, Dark Mode, Auth */}
          <div className="hidden md:flex items-center space-x-3">
            {/* Notifications */}
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 relative"
                onClick={() => {
                  setIsNotifOpen(!isNotifOpen);
                  if (!isNotifOpen) markAsRead();
                }}
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center rounded-full bg-red-500 text-xs font-medium text-white animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </Button>

              {/* Notification Dropdown */}
              {isNotifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-md shadow-lg overflow-hidden z-50 border border-gray-200 dark:border-gray-700">
                  <div className="p-3 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                    <h3 className="font-medium text-gray-900 dark:text-white">Notifications</h3>
                    {unreadCount > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => markAsRead()}
                        className="text-xs text-primary hover:bg-transparent"
                      >
                        Mark all as read
                      </Button>
                    )}
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length > 0 ? (
                      notifications.map((notification) => {
                        const isApprovalNotification = notification.type === 'account_approved';
                        return (
                          <div
                            key={notification.id}
                            className={`p-3 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors ${
                              !notification.read ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                            } ${isApprovalNotification ? 'border-l-4 border-l-green-500' : ''}`}
                            onClick={() => {
                              markAsRead(notification.id);
                              if (notification.metadata?.url) {
                                router.push(notification.metadata.url);
                              }
                            }}
                          >
                            <div className="flex items-start">
                              <div className="flex-shrink-0 pt-0.5">
                                {isApprovalNotification ? (
                                  <div className="h-2 w-2 rounded-full bg-green-500"></div>
                                ) : (
                                  <div className={`h-2 w-2 rounded-full ${
                                    notification.type === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
                                  }`}></div>
                                )}
                              </div>
                              <div className="ml-3 flex-1">
                                <p className="text-sm font-medium text-gray-900 dark:text-white">
                                  {isApprovalNotification ? (
                                    <span className="flex items-center">
                                      <Check className="h-4 w-4 text-green-500 mr-1" />
                                      {notification.message}
                                    </span>
                                  ) : (
                                    notification.message
                                  )}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                  {new Date(notification.created_at).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    hour12: true
                                  })}
                                  {' • '}
                                  {new Date(notification.created_at).toLocaleDateString()}
                                </p>
                                {isApprovalNotification && (
                                  <div className="mt-2">
                                    <Button
                                      size="sm"
                                      className="w-full bg-green-600 hover:bg-green-700 text-white"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        router.push('/hotel/dashboard');
                                        setIsNotifOpen(false);
                                      }}
                                    >
                                      Go to Dashboard
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="p-6 text-center">
                        <Bell className="h-10 w-10 mx-auto text-gray-300 dark:text-gray-600 mb-2" />
                        <p className="text-sm text-gray-500 dark:text-gray-400">No notifications yet</p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">We'll notify you when there's something new</p>
                      </div>
                    )}
                  </div>
                  {notifications.length > 0 && (
                    <div className="p-2 border-t border-gray-200 dark:border-gray-700 text-center">
                      <Link
                        href="/notifications"
                        className="text-sm font-medium text-primary hover:text-primary/80 flex items-center justify-center"
                        onClick={() => setIsNotifOpen(false)}
                      >
                        View all notifications
                        <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDarkMode ? (
                <Sun className="h-5 w-5 text-gray-600 dark:text-gray-400" />
              ) : (
                <Moon className="h-5 w-5 text-gray-600 dark:text-gray-400" />
              )}
            </button>

            {!user ? (
              <>
                <Link href="/login">
                  <Button variant="ghost" className="font-medium text-black dark:text-gray-100 hover:text-black dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-100/10 relative after:content-[''] after:absolute after:w-full after:scale-x-0 after:h-0.5 after:bottom-0 after:left-0 after:bg-black dark:after:bg-gray-100 after:origin-bottom-right after:transition-transform after:duration-300 hover:after:scale-x-100 hover:after:origin-bottom-left">
                    Login
                  </Button>
                </Link>
                <Link href="/register">
                  <Button className="font-medium text-black dark:text-gray-100 hover:text-black dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-100/10 relative after:content-[''] after:absolute after:w-full after:scale-x-0 after:h-0.5 after:bottom-0 after:left-0 after:bg-white after:origin-bottom-right after:transition-transform after:duration-300 hover:after:scale-x-100 hover:after:origin-bottom-left">
                    Register Hotel
                  </Button>
                </Link>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 px-3 py-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <User className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {user.email?.split('@')[0]}
                  </span>
                </div>
                <Button
                  variant="outline"
                  onClick={handleLogout}
                  className="font-medium"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center space-x-2">
            {/* Dark Mode Toggle for Mobile */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDarkMode ? (
                <Sun className="h-5 w-5 text-gray-600 dark:text-gray-400" />
              ) : (
                <Moon className="h-5 w-5 text-gray-600 dark:text-gray-400" />
              )}
            </button>

            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              {isMenuOpen ? (
                <X className="h-6 w-6 text-gray-600 dark:text-gray-400" />
              ) : (
                <Menu className="h-6 w-6 text-gray-600 dark:text-gray-400" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200 dark:border-gray-800">
            <nav className="flex flex-col space-y-2">
              {!user ? (
                <>
                  <Link href="/" onClick={() => setIsMenuOpen(false)}>
                    <Button variant="ghost" className="w-full justify-start">
                      Home
                    </Button>
                  </Link>
                  <Link href="/login" onClick={() => setIsMenuOpen(false)}>
                    <Button variant="ghost" className="w-full justify-start">
                      Login
                    </Button>
                  </Link>
                  <Link href="/register" onClick={() => setIsMenuOpen(false)}>
                    <Button className="w-full justify-start">
                      Register Hotel
                    </Button>
                  </Link>
                </>
              ) : userRole === 'super_admin' ? (
                <>
                  <Link href="/super-admin/dashboard" onClick={() => setIsMenuOpen(false)}>
                    <Button variant="ghost" className="w-full justify-start">
                      Dashboard
                    </Button>
                  </Link>
                  <Link href="/super-admin/hotels" onClick={() => setIsMenuOpen(false)}>
                    <Button variant="ghost" className="w-full justify-start">
                      Hotels
                    </Button>
                  </Link>
                  <Link href="/super-admin/templates" onClick={() => setIsMenuOpen(false)}>
                    <Button variant="ghost" className="w-full justify-start">
                      Templates
                    </Button>
                  </Link>
                  <Link href="/super-admin/users" onClick={() => setIsMenuOpen(false)}>
                    <Button variant="ghost" className="w-full justify-start">
                      Users
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    onClick={handleLogout}
                    className="w-full justify-start"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Link href="/hotel/dashboard" onClick={() => setIsMenuOpen(false)}>
                    <Button variant="ghost" className="w-full justify-start">
                      Dashboard
                    </Button>
                  </Link>
                  <Link href="/hotel/certificates" onClick={() => setIsMenuOpen(false)}>
                    <Button variant="ghost" className="w-full justify-start">
                      Certificates
                    </Button>
                  </Link>
                  <Link href="/hotel/reports" onClick={() => setIsMenuOpen(false)}>
                    <Button variant="ghost" className="w-full justify-start">
                      Reports
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    onClick={handleLogout}
                    className="w-full justify-start"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </Button>
                </>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
