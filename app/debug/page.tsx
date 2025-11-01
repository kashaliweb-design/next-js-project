'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function DebugPage() {
  const [session, setSession] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [hotel, setHotel] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDebugInfo();
  }, []);

  async function loadDebugInfo() {
    setLoading(true);

    // Get session
    const { data: { session: sessionData } } = await supabase.auth.getSession();
    setSession(sessionData);

    if (sessionData) {
      // Get user
      const { data: userData } = await supabase
        .from('users')
        .select('*')
        .eq('id', sessionData.user.id)
        .single();
      setUser(userData);

      // Get hotel if user has hotel_id
      if (userData?.hotel_id) {
        const { data: hotelData } = await supabase
          .from('hotels')
          .select('*')
          .eq('id', userData.hotel_id)
          .single();
        setHotel(hotelData);
      }
    }

    setLoading(false);
  }

  async function fixHotelStatus() {
    if (user?.hotel_id && hotel?.status !== 'active') {
      const { error } = await supabase
        .from('hotels')
        .update({
          status: 'active',
          approved_date: new Date().toISOString()
        })
        .eq('id', user.hotel_id);

      if (error) {
        alert('Error updating hotel status: ' + error.message);
      } else {
        alert('Hotel status updated to active! Refresh the page.');
        loadDebugInfo();
      }
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">🔧 Debug Information</h1>
        <p className="text-gray-600">Check your account status and fix access issues</p>
      </div>

      <div className="space-y-4">
        {/* Session Info */}
        <Card>
          <CardHeader>
            <CardTitle>🔐 Session Status</CardTitle>
          </CardHeader>
          <CardContent>
            {session ? (
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="font-medium">Email:</span>
                  <span className="text-blue-600">{session.user.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">User ID:</span>
                  <span className="text-xs font-mono">{session.user.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Status:</span>
                  <span className="text-green-600 font-bold">✅ Logged In</span>
                </div>
              </div>
            ) : (
              <div className="text-red-600 font-bold">❌ Not logged in</div>
            )}
          </CardContent>
        </Card>

        {/* User Info */}
        <Card>
          <CardHeader>
            <CardTitle>👤 User Data</CardTitle>
          </CardHeader>
          <CardContent>
            {user ? (
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="font-medium">Full Name:</span>
                  <span>{user.full_name || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Email:</span>
                  <span className="text-blue-600">{user.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Role:</span>
                  <span className="font-bold text-blue-600">{user.role}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Hotel ID:</span>
                  <span className="text-xs font-mono">{user.hotel_id || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Created:</span>
                  <span>{new Date(user.created_at).toLocaleString()}</span>
                </div>
              </div>
            ) : (
              <div className="text-gray-600">No user data</div>
            )}
          </CardContent>
        </Card>

        {/* Hotel Info */}
        <Card>
          <CardHeader>
            <CardTitle>🏨 Hotel Data</CardTitle>
          </CardHeader>
          <CardContent>
            {hotel ? (
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="font-medium">Name:</span>
                  <span>{hotel.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Email:</span>
                  <span className="text-blue-600">{hotel.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Status:</span>
                  <span className={`px-3 py-1 rounded font-bold ${
                    hotel.status === 'active' ? 'bg-green-100 text-green-800' :
                    hotel.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    hotel.status === 'suspended' ? 'bg-red-100 text-red-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {hotel.status}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Package:</span>
                  <span>{hotel.package_type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Created:</span>
                  <span>{new Date(hotel.created_at).toLocaleString()}</span>
                </div>
                {hotel.approved_date && (
                  <div className="flex justify-between">
                    <span className="font-medium">Approved:</span>
                    <span>{new Date(hotel.approved_date).toLocaleString()}</span>
                  </div>
                )}

                {hotel.status !== 'active' && (
                  <div className="mt-4">
                    <Button onClick={fixHotelStatus} className="w-full">
                      ✅ Fix Hotel Status to Active
                    </Button>
                  </div>
                )}
              </div>
            ) : user?.hotel_id ? (
              <div className="text-red-600 font-bold">
                ❌ Hotel not found (ID: {user.hotel_id})
                <div className="mt-2">
                  <Button onClick={fixHotelStatus} className="w-full">
                    🔧 Create Hotel Record
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-gray-600">No hotel associated</div>
            )}
          </CardContent>
        </Card>

        {/* Access Check */}
        <Card>
          <CardHeader>
            <CardTitle>🔍 Access Check</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="font-medium">Can Access Hotel Dashboard:</span>
                {user?.role !== 'super_admin' && hotel?.status === 'active' ? (
                  <span className="text-green-600 font-bold">✅ YES</span>
                ) : (
                  <span className="text-red-600 font-bold">❌ NO</span>
                )}
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Can Access Super Admin Dashboard:</span>
                {user?.role === 'super_admin' ? (
                  <span className="text-green-600 font-bold">✅ YES</span>
                ) : (
                  <span className="text-red-600 font-bold">❌ NO</span>
                )}
              </div>

              {user?.role !== 'super_admin' && hotel?.status !== 'active' && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded">
                  <p className="text-red-800 font-bold">⚠️ Access Blocked</p>
                  <p className="text-red-700 text-sm mt-1">
                    Reason: Hotel status is "{hotel?.status}" (must be "active")
                  </p>
                  <p className="text-red-700 text-sm mt-1">
                    Click "Fix Hotel Status to Active" button above to fix this.
                  </p>
                </div>
              )}

              {user?.role !== 'super_admin' && !hotel && user?.hotel_id && (
                <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded">
                  <p className="text-yellow-800 font-bold">⚠️ Hotel Record Missing</p>
                  <p className="text-yellow-700 text-sm mt-1">
                    Your user account references a hotel that doesn't exist in the database.
                  </p>
                  <p className="text-yellow-700 text-sm mt-1">
                    Click "Create Hotel Record" button above to fix this.
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>🚀 Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Button
                onClick={() => window.location.href = '/hotel/dashboard'}
                className="w-full"
                variant="outline"
              >
                🏨 Test Hotel Dashboard Access
              </Button>
              <Button
                onClick={() => window.location.href = '/super-admin/dashboard'}
                className="w-full"
                variant="outline"
              >
                👑 Test Super Admin Dashboard Access
              </Button>
              <Button
                onClick={() => {
                  localStorage.clear();
                  sessionStorage.clear();
                  window.location.href = '/login';
                }}
                className="w-full"
                variant="destructive"
              >
                🚪 Logout & Clear Cache
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
