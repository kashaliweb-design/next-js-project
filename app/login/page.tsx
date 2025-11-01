'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Leaf } from 'lucide-react';
import { toast } from 'react-toastify';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      // Get user role
      let { data: userData, error: userError } = await supabase
        .from('users')
        .select('role, full_name, hotel_id')
        .eq('id', data.user.id)
        .single();

      if (userError) {
        console.error('Error loading user:', userError);
        
        // Check if it's a "not found" error vs other errors
        if (userError.code === 'PGRST116' || userError.message?.includes('No rows')) {
          // User not found in users table - might be a new registration
          console.log('User not found in public.users, checking if registration needed...');
          
          // Don't auto-create users - they should register properly
          toast.error('User account not found. Please register first or contact support.');
          await supabase.auth.signOut();
          setLoading(false);
          return;
        } else {
          // Other database errors
          console.error('Database error:', userError);
          toast.error(`Failed to load user data: ${userError.message || 'Database error'}`);
          await supabase.auth.signOut();
          setLoading(false);
          return;
        }
      }

      if (!userData) {
        toast.error('User data not found. Please contact support.');
        await supabase.auth.signOut();
        setLoading(false);
        return;
      }

      // Check hotel status for hotel admins
      if (userData.role !== 'super_admin' && userData.hotel_id) {
        const { data: hotelData, error: hotelError } = await supabase
          .from('hotels')
          .select('status, name')
          .eq('id', userData.hotel_id)
          .single();

        if (hotelError) {
          console.error('Error loading hotel:', hotelError);
          toast.error(`Failed to load hotel data: ${hotelError.message || 'Database error'}`);
          await supabase.auth.signOut();
          setLoading(false);
          return;
        }

        if (!hotelData) {
          console.log('Hotel not found:', { hotelId: userData.hotel_id, userRole: userData.role });
          toast.error('Hotel not found in database. Please contact support.');
          await supabase.auth.signOut();
          setLoading(false);
          return;
        }

        console.log('Hotel status check:', {
          hotelId: userData.hotel_id,
          hotelName: hotelData.name,
          hotelStatus: hotelData.status,
          userRole: userData.role
        });

        // Redirect non-active hotels to approval waiting page
        if (hotelData.status !== 'active') {
          if (hotelData.status === 'pending') {
            toast.info('Your hotel account is pending approval. Redirecting to approval page...');
          } else if (hotelData.status === 'suspended') {
            toast.error('Your hotel account has been suspended. Please contact support.');
          } else if (hotelData.status === 'rejected') {
            toast.error('Your hotel registration was rejected. Please contact support.');
          } else {
            toast.error('Your hotel account status is unclear. Please contact support.');
          }
          // Redirect to approval waiting page instead of logging out
          setTimeout(() => {
            router.push('/hotel/approval-waiting');
          }, 1500);
          setLoading(false);
          return;
        }

        // Hotel is active, proceed with login
        toast.success(`Welcome back, ${userData.full_name}!`);
      } else {
        // For users without hotel_id or super_admin, just show welcome message
        toast.success(`Welcome back, ${userData.full_name}!`);
      }

      // Redirect based on role
      if (userData.role === 'super_admin') {
        router.push('/super-admin/dashboard');
      } else {
        router.push('/hotel/dashboard');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      toast.error(error.message || 'Failed to login');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex flex-col">
      {/* Header */}
      <Header />

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-6xl grid md:grid-cols-2 gap-8 items-center">
          {/* Left Side - Image */}
          <div className="hidden md:block">
            <div className="relative h-[600px] rounded-2xl overflow-hidden shadow-2xl">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-800 to-orange-900 flex items-center justify-center">
                <div className="text-center text-white p-8">
                  <img
                    src="https://jecoluxe.com/wp-content/uploads/2025/07/j-01-scaled.png"
                    alt="Jecoluxe Logo"
                    className="h-20 w-auto mx-auto mb-6"
                    onError={(e) => {
                      // Fallback to Leaf icon if image fails to load
                      e.currentTarget.style.display = 'none';
                      e.currentTarget.nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                  <div className="bg-white/20 p-3 rounded-full hidden">
                    <Leaf className="h-24 w-24 mx-auto mb-6 animate-pulse" />
                  </div>
                  <p className="text-xl mb-6">Sustainability meets luxury</p>
                  <div className="space-y-4 text-left max-w-md mx-auto">
                    <div className="flex items-center space-x-3">
                      <div className="bg-white/20 p-2 rounded-lg">
                        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <span>Track sustainability impact</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="bg-white/20 p-2 rounded-lg">
                        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <span>Generate guest certificates</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="bg-white/20 p-2 rounded-lg">
                        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <span>Showcase eco-friendly practices</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Login Form */}
          <Card className="w-full bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardHeader className="space-y-1 text-center">
            <div className="flex justify-center mb-4">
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
              <div className="bg-primary/10 p-3 rounded-full hidden">
                <Leaf className="h-8 w-8 text-primary" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">Welcome Back</CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-300">
              Sign in to your Jecoluxe Impact Suite account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-700 dark:text-gray-300">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-700 dark:text-gray-300">Password</Label>
                <PasswordInput
                  id="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>
            <div className="mt-4 text-center text-sm">
              <span className="text-gray-600 dark:text-gray-300">Don't have an account? </span>
              <button
                onClick={() => router.push('/register')}
                className="text-primary hover:underline font-medium"
              >
                Register here
              </button>
            </div>
            <div className="mt-2 text-center text-sm">
              <button
                onClick={() => router.push('/')}
                className="text-gray-600 dark:text-gray-300 hover:underline"
              >
                ← Back to home
              </button>
            </div>
          </CardContent>
        </Card>
        </div>
      </div>
      <Footer />
    </div>
  );
}
