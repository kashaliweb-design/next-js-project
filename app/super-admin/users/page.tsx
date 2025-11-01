'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, User } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Users, Search, Leaf, LogOut, Shield, Building2, UserCheck, Edit, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';

export default function UsersManagement() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<any[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'super_admin' | 'hotel_admin' | 'hotel_staff'>('all');
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);

  const filterUsers = useCallback(() => {
    let filtered = users;

    if (searchTerm) {
      filtered = filtered.filter((user: any) =>
        (user.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.email || '').toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (roleFilter !== 'all') {
      filtered = filtered.filter((u: any) => u.role === roleFilter);
    }

    setFilteredUsers(filtered);
  }, [searchTerm, users]);

  useEffect(() => {
    checkAuth();
    loadUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [searchTerm, filterUsers]);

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

  async function loadUsers() {
    try {
      const { data, error } = await supabase
        .from('users')
        .select(`
          id,
          email,
          full_name,
          role,
          hotel_id,
          created_at,
          updated_at,
          hotels!hotel_id (
            name,
            status
          )
        `)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error loading users:', error);
        throw error;
      }
      
      console.log('Users loaded:', data);
      const usersData = data || [];
      setUsers(usersData);

      // Filter users immediately after loading
      filterUsers();
    } catch (error: any) {
      console.error('Failed to load users:', error);
      toast.error(`Failed to load users: ${error.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    toast.success('Logged out successfully');
    router.push('/login');
  }

  async function deleteUser(userId: string, userName: string) {
    if (!confirm(`Are you sure you want to delete "${userName || 'this user'}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('users')
        .delete()
        .eq('id', userId);

      if (error) throw error;

      toast.success(`User deleted successfully!`);
      loadUsers();
    } catch (error: any) {
      toast.error(`Failed to delete user: ${error.message}`);
    }
  }

  function exportUsersCsv() {
    try {
      const headers = ['Name','Email','Role','Hotel','Hotel Status','Created'];
      const rows = filteredUsers.map((u: any) => [
        u.full_name || '',
        u.email || '',
        u.role,
        u.hotels?.name || '',
        u.hotels?.status || '',
        u.created_at ? new Date(u.created_at).toISOString().split('T')[0] : ''
      ]);
      const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `users-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      toast.success('Exported users CSV');
    } catch (e) {
      toast.error('Failed to export');
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="w-12 h-12 bg-pink-100 dark:bg-pink-900/20 rounded-lg mx-auto flex items-center justify-center mb-4 animate-pulse">
            <Users className="h-6 w-6 text-pink-600 dark:text-pink-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Loading Users</h3>
          <p className="text-gray-600 dark:text-gray-400">Fetching user data...</p>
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
              <Users className="h-6 w-6 text-pink-600" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">Users Management</h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">Manage system users and roles</p>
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
                  <Users className="h-5 w-5 mr-2 text-pink-600" />
                  Users Management ({users.length})
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Manage system users and their roles
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Search */}
        <div className="flex flex-col lg:flex-row gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search users by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600"
                />
              </div>
          <div className="flex gap-2">
            <Button variant={roleFilter === 'all' ? 'default' : 'outline'} onClick={() => setRoleFilter('all')}>All</Button>
            <Button variant={roleFilter === 'super_admin' ? 'default' : 'outline'} onClick={() => setRoleFilter('super_admin')}>Super Admin</Button>
            <Button variant={roleFilter === 'hotel_admin' ? 'default' : 'outline'} onClick={() => setRoleFilter('hotel_admin')}>Hotel Admin</Button>
            <Button variant={roleFilter === 'hotel_staff' ? 'default' : 'outline'} onClick={() => setRoleFilter('hotel_staff')}>Hotel Staff</Button>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => exportUsersCsv()}>Export CSV</Button>
            <Button variant="outline" onClick={() => loadUsers()}>Refresh</Button>
          </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="bg-gray-50 dark:bg-gray-700/50 border-gray-200 dark:border-gray-600">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-purple-600 dark:text-purple-400 mb-1">
                    {users.filter(u => u.role === 'super_admin').length}
                  </div>
                  <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Super Admins</div>
                </CardContent>
              </Card>

              <Card className="bg-gray-50 dark:bg-gray-700/50 border-gray-200 dark:border-gray-600">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-1">
                    {users.filter(u => u.role === 'hotel_admin').length}
                  </div>
                  <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Hotel Admins</div>
                </CardContent>
              </Card>

              <Card className="bg-gray-50 dark:bg-gray-700/50 border-gray-200 dark:border-gray-600">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400 mb-1">
                    {users.filter(u => u.role === 'hotel_staff').length}
                  </div>
                  <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Hotel Staff</div>
                </CardContent>
              </Card>
            </div>

            {/* Users Count and List */}
            <div className="space-y-4">
              {/* User Count Display */}
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Showing {filteredUsers.length} of {users.length} users
                </div>
              </div>

              {/* Users Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredUsers.map((user) => (
                  <Card key={user.id} className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        {/* User Header */}
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-pink-100 dark:bg-pink-900/50 rounded-lg flex items-center justify-center">
                              <Users className="h-5 w-5 text-pink-600 dark:text-pink-400" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <h3 className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                                {user.full_name || 'No Name'}
                              </h3>
                              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                {user.email}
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
                              onClick={() => { setSelectedUser(user); setIsDetailsOpen(true); }}
                            >
                              View Details
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-8 w-8 p-0 text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                              onClick={() => deleteUser(user.id, user.full_name)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        {/* User Info */}
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full flex items-center gap-1 ${
                              user.role === 'super_admin'
                                ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300'
                                : user.role === 'hotel_admin'
                                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300'
                                : 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300'
                            }`}>
                              {user.role === 'super_admin' && <Shield className="h-3 w-3" />}
                              {user.role === 'hotel_admin' && <Building2 className="h-3 w-3" />}
                              {user.role === 'hotel_staff' && <UserCheck className="h-3 w-3" />}
                              {user.role.replace('_', ' ')}
                            </span>
                          </div>

                          {user.hotels && (
                            <div className="flex items-center text-xs text-gray-600 dark:text-gray-400">
                              <span className="mr-1">🏨</span>
                              <span className="truncate">{user.hotels.name}</span>
                              <span className={`ml-2 px-2 py-1 text-xs font-medium rounded-full ${
                                user.hotels.status === 'active'
                                  ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300'
                                  : user.hotels.status === 'pending'
                                  ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300'
                                  : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                              }`}>
                                {user.hotels.status}
                              </span>
                            </div>
                          )}

                          <div className="text-xs text-gray-500 dark:text-gray-500">
                            Created: {new Date(user.created_at).toLocaleDateString()}
                          </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="flex gap-2 pt-2 border-t border-gray-100 dark:border-gray-700">
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1 h-8 text-xs"
                            onClick={() => toast.info('Role management coming soon')}
                          >
                            Change Role
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1 h-8 text-xs"
                            onClick={() => toast.info('Reset password coming soon')}
                          >
                            Reset Password
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {filteredUsers.length === 0 && (
                <div className="col-span-full text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-lg mx-auto flex items-center justify-center mb-4">
                    <Users className="h-8 w-8 text-gray-400 dark:text-gray-500" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No users found</h3>
                  <p className="text-gray-600 dark:text-gray-400">Try adjusting your search</p>
                </div>
              )}
            </div>

            {/* Details Modal */}
            {isDetailsOpen && selectedUser && (
              <div className="fixed inset-0 z-50 flex items-center justify-center">
                <div className="absolute inset-0 bg-black/50" onClick={() => setIsDetailsOpen(false)}></div>
                <div className="relative z-10 w-full max-w-xl mx-6 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">User Details</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{selectedUser.full_name || 'No Name'}</p>
                    </div>
                    <Button variant="ghost" onClick={() => setIsDetailsOpen(false)}>Close</Button>
                  </div>
                  <div className="p-6 space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <p className="text-xs text-gray-500">Email</p>
                        <p className="text-sm font-semibold">{selectedUser.email}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Role</p>
                        <p className="text-sm font-semibold capitalize">{selectedUser.role.replace('_',' ')}</p>
                      </div>
                      {selectedUser.hotels && (
                        <div className="md:col-span-2">
                          <p className="text-xs text-gray-500">Hotel</p>
                          <p className="text-sm font-semibold">{selectedUser.hotels.name} ({selectedUser.hotels.status})</p>
                        </div>
                      )}
                      <div>
                        <p className="text-xs text-gray-500">Created</p>
                        <p className="text-sm font-semibold">{new Date(selectedUser.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>
                  <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-800 flex items-center justify-end gap-2">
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
