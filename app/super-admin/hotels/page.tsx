'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, Hotel } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Building2, Search, Check, X, Pause, Leaf, LogOut, Trash2, Edit, MoreHorizontal } from 'lucide-react';
import { toast } from 'react-toastify';

export default function HotelsManagement() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [filteredHotels, setFilteredHotels] = useState<Hotel[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);

  useEffect(() => {
    checkAuth();
    loadHotels();
  }, []);

  useEffect(() => {
    filterHotels();
  }, [searchTerm, filterStatus, hotels]);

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
    }
  }

  async function loadHotels() {
    try {
      const { data, error } = await supabase
        .from('hotels')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setHotels(data || []);
    } catch (error: any) {
      toast.error('Failed to load hotels');
    } finally {
      setLoading(false);
    }
  }

  function filterHotels() {
    let filtered = hotels;

    if (searchTerm) {
      filtered = filtered.filter(hotel =>
        hotel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hotel.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hotel.city?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(hotel => hotel.status === filterStatus);
    }

    setFilteredHotels(filtered);
  }

  function exportHotelsCsv() {
    try {
      const headers = ['Name','Email','City','Country','Status','Package','Registered'];
      const rows = filteredHotels.map(h => [
        h.name,
        h.email,
        h.city || '',
        h.country || '',
        h.status,
        h.package_type,
        h.registration_date ? new Date(h.registration_date).toISOString().split('T')[0] : ''
      ]);
      const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hotels-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      toast.success('Exported hotels CSV');
    } catch (e) {
      toast.error('Failed to export');
    }
  }

  async function updateHotelStatus(hotelId: string, status: 'active' | 'suspended' | 'rejected') {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      const { error } = await supabase
        .from('hotels')
        .update({
          status,
          approved_date: status === 'active' ? new Date().toISOString() : null,
          approved_by: status === 'active' ? session?.user.id : null,
        })
        .eq('id', hotelId);

      if (error) throw error;

      toast.success(`Hotel ${status === 'active' ? 'approved' : status}!`);
      loadHotels();
    } catch (error: any) {
      toast.error('Failed to update hotel status');
    }
  }

  async function updatePackageType(hotelId: string, packageType: 'basic' | 'premium') {
    try {
      const { error } = await supabase
        .from('hotels')
        .update({ package_type: packageType })
        .eq('id', hotelId);

      if (error) throw error;

      toast.success(`Package updated to ${packageType}!`);
      loadHotels();
    } catch (error: any) {
      toast.error('Failed to update package');
    }
  }

  async function deleteHotel(hotelId: string, hotelName: string) {
    if (!confirm(`Are you sure you want to delete "${hotelName}"? This action cannot be undone and will delete all associated data.`)) {
      return;
    }

    try {
      // Delete related data first (certificates, users, etc.)
      const { error: certError } = await supabase
        .from('certificates')
        .delete()
        .eq('hotel_id', hotelId);

      if (certError) throw certError;

      // Delete users associated with this hotel
      const { error: userError } = await supabase
        .from('users')
        .delete()
        .eq('hotel_id', hotelId);

      if (userError) throw userError;

      // Delete the hotel
      const { error: hotelError } = await supabase
        .from('hotels')
        .delete()
        .eq('id', hotelId);

      if (hotelError) throw hotelError;

      toast.success(`Hotel "${hotelName}" deleted successfully!`);
      loadHotels();
    } catch (error: any) {
      toast.error(`Failed to delete hotel: ${error.message}`);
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
          <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg mx-auto flex items-center justify-center mb-4 animate-pulse">
            <Building2 className="h-6 w-6 text-purple-600 dark:text-purple-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Loading Hotels</h3>
          <p className="text-gray-600 dark:text-gray-400">Fetching hotel data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <img
              src="https://jecoluxe.com/wp-content/uploads/2025/07/j-01-scaled.png"
              alt="Jecoluxe Logo"
              className="h-8 w-auto"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                e.currentTarget.nextElementSibling?.classList.remove('hidden');
              }}
            />
            <div className="hidden">
              <Building2 className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">Hotels Management</h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">Manage registrations and approvals</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push('/super-admin/dashboard')}
              className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            >
              ← Back to Dashboard
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="p-6 space-y-6">
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                  <Building2 className="h-5 w-5 mr-2 text-purple-600" />
                  Hotels Management ({hotels.length})
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Manage hotel registrations, approvals, and packages
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Search and Filters */}
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search hotels by name, email, or city..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant={filterStatus === 'all' ? 'default' : 'outline'}
                  onClick={() => setFilterStatus('all')}
                  className="border-gray-200 dark:border-gray-700"
                >
                  All ({hotels.length})
                </Button>
                <Button
                  variant={filterStatus === 'pending' ? 'default' : 'outline'}
                  onClick={() => setFilterStatus('pending')}
                  className="border-gray-200 dark:border-gray-700"
                >
                  Pending ({hotels.filter(h => h.status === 'pending').length})
                </Button>
                <Button
                  variant={filterStatus === 'active' ? 'default' : 'outline'}
                  onClick={() => setFilterStatus('active')}
                  className="border-gray-200 dark:border-gray-700"
                >
                  Active ({hotels.filter(h => h.status === 'active').length})
                </Button>
              </div>
            </div>

            {/* Bulk / Quick Actions */}
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={exportHotelsCsv}>Export CSV</Button>
              <Button variant="outline" onClick={() => loadHotels()}>Refresh</Button>
            </div>

            {/* Hotels Count and List */}
            <div className="space-y-4">
              {/* Hotel Count Display */}
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Showing {filteredHotels.length} of {hotels.length} hotels
                </div>
              </div>

              {/* Hotels Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredHotels.map((hotel) => (
                  <Card key={hotel.id} className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        {/* Hotel Header */}
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/50 rounded-lg flex items-center justify-center">
                              <Building2 className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <h3 className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                                {hotel.name}
                              </h3>
                              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                {hotel.email}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-8 w-8 p-0 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
                              onClick={() => toast.info('Edit functionality coming soon')}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-8 w-auto px-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                              onClick={() => { setSelectedHotel(hotel); setIsDetailsOpen(true); }}
                            >
                              View Details
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-8 w-8 p-0 text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                              onClick={() => deleteHotel(hotel.id, hotel.name)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        {/* Hotel Info */}
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              hotel.status === 'active'
                                ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300'
                                : hotel.status === 'pending'
                                ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300'
                                : hotel.status === 'suspended'
                                ? 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300'
                                : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                            }`}>
                              {hotel.status}
                            </span>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              hotel.package_type === 'premium'
                                ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300'
                                : 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300'
                            }`}>
                              {hotel.package_type}
                            </span>
                          </div>

                          {hotel.city && (
                            <div className="flex items-center text-xs text-gray-600 dark:text-gray-400">
                              <span className="mr-1">📍</span>
                              <span className="truncate">{hotel.city}, {hotel.country}</span>
                            </div>
                          )}

                          <div className="text-xs text-gray-500 dark:text-gray-500">
                            Registered: {new Date(hotel.registration_date).toLocaleDateString()}
                          </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="flex gap-2 pt-2 border-t border-gray-100 dark:border-gray-700">
                          {hotel.status === 'pending' && (
                            <>
                              <Button
                                size="sm"
                                className="flex-1 h-8 text-xs bg-green-600 hover:bg-green-700"
                                onClick={() => updateHotelStatus(hotel.id, 'active')}
                              >
                                <Check className="h-3 w-3 mr-1" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                className="flex-1 h-8 text-xs"
                                onClick={() => updateHotelStatus(hotel.id, 'rejected')}
                              >
                                <X className="h-3 w-3 mr-1" />
                                Reject
                              </Button>
                            </>
                          )}
                          {hotel.status === 'active' && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                className="flex-1 h-8 text-xs border-orange-200 text-orange-600 hover:bg-orange-50 dark:border-orange-800 dark:text-orange-400"
                                onClick={() => updateHotelStatus(hotel.id, 'suspended')}
                              >
                                <Pause className="h-3 w-3 mr-1" />
                                Suspend
                              </Button>
                              <select
                                value={hotel.package_type}
                                onChange={(e) => updatePackageType(hotel.id, e.target.value as 'basic' | 'premium')}
                                className="px-2 py-1 text-xs bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded focus:bg-white dark:focus:bg-gray-700"
                              >
                                <option value="basic">Basic</option>
                                <option value="premium">Premium</option>
                              </select>
                            </>
                          )}
                          {hotel.status === 'suspended' && (
                            <Button
                              size="sm"
                              className="flex-1 h-8 text-xs bg-green-600 hover:bg-green-700"
                              onClick={() => updateHotelStatus(hotel.id, 'active')}
                            >
                              <Check className="h-3 w-3 mr-1" />
                              Reactivate
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {filteredHotels.length === 0 && (
                <div className="col-span-full text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-lg mx-auto flex items-center justify-center mb-4">
                    <Building2 className="h-8 w-8 text-gray-400 dark:text-gray-500" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No hotels found</h3>
                  <p className="text-gray-600 dark:text-gray-400">Try adjusting your search or filters</p>
                </div>
              )}
            </div>
            {/* Details Modal */}
            {isDetailsOpen && selectedHotel && (
              <div className="fixed inset-0 z-50 flex items-center justify-center">
                <div className="absolute inset-0 bg-black/50" onClick={() => setIsDetailsOpen(false)}></div>
                <div className="relative z-10 w-full max-w-xl mx-6 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">Hotel Details</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{selectedHotel.name}</p>
                    </div>
                    <Button variant="ghost" onClick={() => setIsDetailsOpen(false)}>Close</Button>
                  </div>
                  <div className="p-6 space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <p className="text-xs text-gray-500">Email</p>
                        <p className="text-sm font-semibold">{selectedHotel.email}</p>
                      </div>
                      {selectedHotel.city && (
                        <div>
                          <p className="text-xs text-gray-500">Location</p>
                          <p className="text-sm font-semibold">{selectedHotel.city}{selectedHotel.country ? `, ${selectedHotel.country}` : ''}</p>
                        </div>
                      )}
                      <div>
                        <p className="text-xs text-gray-500">Status</p>
                        <p className="text-sm font-semibold capitalize">{selectedHotel.status}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Package</p>
                        <p className="text-sm font-semibold capitalize">{selectedHotel.package_type}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Registered</p>
                        <p className="text-sm font-semibold">{selectedHotel.registration_date ? new Date(selectedHotel.registration_date).toLocaleDateString() : '-'}</p>
                      </div>
                    </div>
                  </div>
                  <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-800 flex items-center justify-end gap-2">
                    {selectedHotel.status === 'pending' && (
                      <Button size="sm" onClick={() => { updateHotelStatus(selectedHotel.id, 'active'); setIsDetailsOpen(false); }}>Approve</Button>
                    )}
                    {selectedHotel.status === 'active' && (
                      <Button size="sm" variant="outline" onClick={() => { updateHotelStatus(selectedHotel.id, 'suspended'); setIsDetailsOpen(false); }}>Suspend</Button>
                    )}
                    <Button size="sm" variant="outline" onClick={() => setIsDetailsOpen(false)}>Close</Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
