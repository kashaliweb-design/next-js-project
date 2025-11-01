'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Leaf, Save, Send, ArrowLeft } from 'lucide-react';
import { toast } from 'react-toastify';

export default function NewCertificate() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [hotelId, setHotelId] = useState<string>('');
  const [formData, setFormData] = useState({
    guestName: '',
    guestEmail: '',
    checkInDate: '',
    checkOutDate: '',
    roomNumber: '',
    nightsStayed: 0,
    waterSaved: 0,
    energySaved: 0,
    carbonOffset: 0,
    treesEquivalent: 0,
    personalizedMessage: '',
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
      .select('hotel_id')
      .eq('id', session.user.id)
      .single();

    if (!user?.hotel_id) {
      toast.error('No hotel associated with this account');
      router.push('/login');
      return;
    }

    setHotelId(user.hotel_id);
  }

  // Auto-calculate nights stayed
  useEffect(() => {
    if (formData.checkInDate && formData.checkOutDate) {
      const checkIn = new Date(formData.checkInDate);
      const checkOut = new Date(formData.checkOutDate);
      const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
      setFormData(prev => ({ ...prev, nightsStayed: nights > 0 ? nights : 0 }));
    }
  }, [formData.checkInDate, formData.checkOutDate]);

  // Auto-calculate sustainability metrics based on nights
  useEffect(() => {
    if (formData.nightsStayed > 0) {
      // Average metrics per night (these are example values)
      const waterPerNight = 150; // liters
      const energyPerNight = 25; // kWh
      const carbonPerNight = 15; // kg CO2
      const treesPerNight = 0.5; // tree equivalent

      setFormData(prev => ({
        ...prev,
        waterSaved: prev.nightsStayed * waterPerNight,
        energySaved: prev.nightsStayed * energyPerNight,
        carbonOffset: prev.nightsStayed * carbonPerNight,
        treesEquivalent: prev.nightsStayed * treesPerNight,
      }));
    }
  }, [formData.nightsStayed]);

  async function generateCertificateNumber() {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 1000000);
    return `JEC-${year}-${random.toString().padStart(6, '0')}`;
  }

  async function saveCertificate(status: 'draft' | 'issued') {
    if (!formData.guestName) {
      toast.error('Guest name is required');
      return;
    }

    setLoading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const certificateNumber = await generateCertificateNumber();

      const certificateData = {
        certificate_number: certificateNumber,
        hotel_id: hotelId,
        guest_name: formData.guestName,
        guest_email: formData.guestEmail || null,
        check_in_date: formData.checkInDate || null,
        check_out_date: formData.checkOutDate || null,
        room_number: formData.roomNumber || null,
        nights_stayed: formData.nightsStayed || 0,
        water_saved: formData.waterSaved || 0,
        energy_saved: formData.energySaved || 0,
        carbon_offset: formData.carbonOffset || 0,
        trees_equivalent: formData.treesEquivalent || 0,
        personalized_message: formData.personalizedMessage || null,
        status: status,
        issued_by: session?.user.id,
        issued_at: status === 'issued' ? new Date().toISOString() : null,
      };

      const { error } = await supabase
        .from('certificates')
        .insert(certificateData);

      if (error) throw error;

      toast.success(status === 'issued' ? 'Certificate issued successfully!' : 'Certificate saved as draft!');
      router.push('/hotel/certificates');
    } catch (error: any) {
      toast.error('Failed to save certificate: ' + error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Modern Background with Animated Gradients */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-green-50 via-white to-emerald-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900"></div>
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-green-400/5 via-transparent to-emerald-500/5 animate-pulse"></div>
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-gradient-to-br from-green-400/20 to-emerald-500/20 blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-gradient-to-br from-emerald-400/20 to-green-500/20 blur-3xl animate-pulse delay-2000"></div>
      </div>

      {/* Modern Header with Glassmorphism */}
      <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-white/20 dark:border-gray-800/20 sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/50 dark:to-emerald-900/50 rounded-xl shadow-sm">
                <Leaf className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                  Create New Certificate
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Issue sustainability certificate to guest</p>
              </div>
            </div>
            <Button
              variant="ghost"
              onClick={() => router.push('/hotel/dashboard')}
              className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-300"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8 relative z-10 max-w-5xl">
        <Card className="group relative overflow-hidden border-0 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm shadow-xl rounded-2xl">
          <div className="absolute inset-0 bg-gradient-to-br from-gray-50/50 via-transparent to-gray-100/50 dark:from-gray-700/50 dark:via-transparent dark:to-gray-600/50"></div>
          <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-green-400/5 to-transparent rounded-full -translate-y-20 translate-x-20"></div>
          <CardHeader className="relative z-10 pb-8">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                  Guest & Stay Information
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400 mt-2 text-lg">
                  Enter guest details and sustainability metrics
                </CardDescription>
              </div>
              <div className="p-4 bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/50 dark:to-emerald-900/50 rounded-2xl shadow-lg">
                <Leaf className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <form className="space-y-8">
              {/* Guest Information */}
              <div className="space-y-6">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/50 dark:to-emerald-900/50 rounded-lg flex items-center justify-center">
                    <span className="text-green-600 dark:text-green-400 font-bold text-sm">👤</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">Guest Details</h3>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <Label htmlFor="guestName" className="text-sm font-semibold text-gray-700 dark:text-gray-300">Guest Name *</Label>
                    <Input
                      id="guestName"
                      placeholder="John Doe"
                      value={formData.guestName}
                      onChange={(e) => setFormData({ ...formData, guestName: e.target.value })}
                      className="bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-600/50 rounded-xl focus:bg-white dark:focus:bg-gray-700 focus:border-green-300 dark:focus:border-green-600 transition-all duration-300 py-3 text-lg"
                      required
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="guestEmail" className="text-sm font-semibold text-gray-700 dark:text-gray-300">Guest Email</Label>
                    <Input
                      id="guestEmail"
                      type="email"
                      placeholder="guest@example.com"
                      value={formData.guestEmail}
                      onChange={(e) => setFormData({ ...formData, guestEmail: e.target.value })}
                      className="bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-600/50 rounded-xl focus:bg-white dark:focus:bg-gray-700 focus:border-green-300 dark:focus:border-green-600 transition-all duration-300 py-3 text-lg"
                    />
                  </div>
                </div>
              </div>

              {/* Stay Information */}
              <div className="space-y-6">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-100 to-cyan-100 dark:from-blue-900/50 dark:to-cyan-900/50 rounded-lg flex items-center justify-center">
                    <span className="text-blue-600 dark:text-blue-400 font-bold text-sm">🏨</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">Stay Information</h3>
                </div>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="space-y-3">
                    <Label htmlFor="checkInDate" className="text-sm font-semibold text-gray-700 dark:text-gray-300">Check-in Date</Label>
                    <Input
                      id="checkInDate"
                      type="date"
                      value={formData.checkInDate}
                      onChange={(e) => setFormData({ ...formData, checkInDate: e.target.value })}
                      className="bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-600/50 rounded-xl focus:bg-white dark:focus:bg-gray-700 focus:border-green-300 dark:focus:border-green-600 transition-all duration-300 py-3"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="checkOutDate" className="text-sm font-semibold text-gray-700 dark:text-gray-300">Check-out Date</Label>
                    <Input
                      id="checkOutDate"
                      type="date"
                      value={formData.checkOutDate}
                      onChange={(e) => setFormData({ ...formData, checkOutDate: e.target.value })}
                      className="bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-600/50 rounded-xl focus:bg-white dark:focus:bg-gray-700 focus:border-green-300 dark:focus:border-green-600 transition-all duration-300 py-3"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="roomNumber" className="text-sm font-semibold text-gray-700 dark:text-gray-300">Room Number</Label>
                    <Input
                      id="roomNumber"
                      placeholder="101"
                      value={formData.roomNumber}
                      onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
                      className="bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-600/50 rounded-xl focus:bg-white dark:focus:bg-gray-700 focus:border-green-300 dark:focus:border-green-600 transition-all duration-300 py-3"
                    />
                  </div>
                </div>
                <div className="bg-gradient-to-r from-blue-50/80 to-cyan-50/80 dark:from-blue-900/20 dark:to-cyan-900/20 backdrop-blur-sm border border-blue-200/50 dark:border-blue-800/50 rounded-2xl p-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-100 to-cyan-100 dark:from-blue-900/50 dark:to-cyan-900/50 rounded-lg flex items-center justify-center">
                      <span className="text-blue-600 dark:text-blue-400">🌙</span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-blue-800 dark:text-blue-300">
                        Nights Stayed: <span className="text-lg">{formData.nightsStayed}</span> nights
                      </p>
                      <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">Auto-calculated from check-in and check-out dates</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sustainability Metrics */}
              <div className="space-y-6">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-emerald-100 to-green-100 dark:from-emerald-900/50 dark:to-green-900/50 rounded-lg flex items-center justify-center">
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold text-sm">🌱</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">Sustainability Impact</h3>
                </div>
                <div className="bg-gradient-to-r from-emerald-50/80 to-green-50/80 dark:from-emerald-900/20 dark:to-green-900/20 backdrop-blur-sm border border-emerald-200/50 dark:border-emerald-800/50 rounded-2xl p-6">
                  <p className="text-sm text-emerald-700 dark:text-emerald-300 font-medium">
                    💡 Metrics are auto-calculated based on nights stayed. You can adjust them manually if needed.
                  </p>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <Label htmlFor="waterSaved" className="text-sm font-semibold text-gray-700 dark:text-gray-300">Water Saved (Liters)</Label>
                    <Input
                      id="waterSaved"
                      type="number"
                      step="0.01"
                      value={formData.waterSaved}
                      onChange={(e) => setFormData({ ...formData, waterSaved: parseFloat(e.target.value) || 0 })}
                      className="bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-600/50 rounded-xl focus:bg-white dark:focus:bg-gray-700 focus:border-emerald-300 dark:focus:border-emerald-600 transition-all duration-300 py-3"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="energySaved" className="text-sm font-semibold text-gray-700 dark:text-gray-300">Energy Saved (kWh)</Label>
                    <Input
                      id="energySaved"
                      type="number"
                      step="0.01"
                      value={formData.energySaved}
                      onChange={(e) => setFormData({ ...formData, energySaved: parseFloat(e.target.value) || 0 })}
                      className="bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-600/50 rounded-xl focus:bg-white dark:focus:bg-gray-700 focus:border-emerald-300 dark:focus:border-emerald-600 transition-all duration-300 py-3"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="carbonOffset" className="text-sm font-semibold text-gray-700 dark:text-gray-300">Carbon Offset (kg CO₂)</Label>
                    <Input
                      id="carbonOffset"
                      type="number"
                      step="0.01"
                      value={formData.carbonOffset}
                      onChange={(e) => setFormData({ ...formData, carbonOffset: parseFloat(e.target.value) || 0 })}
                      className="bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-600/50 rounded-xl focus:bg-white dark:focus:bg-gray-700 focus:border-emerald-300 dark:focus:border-emerald-600 transition-all duration-300 py-3"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="treesEquivalent" className="text-sm font-semibold text-gray-700 dark:text-gray-300">Trees Equivalent</Label>
                    <Input
                      id="treesEquivalent"
                      type="number"
                      step="0.01"
                      value={formData.treesEquivalent}
                      onChange={(e) => setFormData({ ...formData, treesEquivalent: parseFloat(e.target.value) || 0 })}
                      className="bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-600/50 rounded-xl focus:bg-white dark:focus:bg-gray-700 focus:border-emerald-300 dark:focus:border-emerald-600 transition-all duration-300 py-3"
                    />
                  </div>
                </div>
              </div>

              {/* Personalized Message */}
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-purple-100 to-indigo-100 dark:from-purple-900/50 dark:to-indigo-900/50 rounded-lg flex items-center justify-center">
                    <span className="text-purple-600 dark:text-purple-400 font-bold text-sm">💌</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">Personalized Thank You Message</h3>
                </div>
                <textarea
                  id="personalizedMessage"
                  className="w-full min-h-[120px] px-6 py-4 bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border border-gray-200/50 dark:border-gray-600/50 rounded-2xl focus:bg-white dark:focus:bg-gray-700 focus:border-purple-300 dark:focus:border-purple-600 transition-all duration-300 text-lg resize-none"
                  placeholder="Thank you for choosing our hotel and contributing to our sustainability efforts..."
                  value={formData.personalizedMessage}
                  onChange={(e) => setFormData({ ...formData, personalizedMessage: e.target.value })}
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-8 border-t border-gray-200/50 dark:border-gray-700/50">
                <div className="flex gap-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => saveCertificate('draft')}
                    disabled={loading}
                    className="flex-1 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-300 py-4 rounded-xl font-semibold text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                  >
                    <Save className="h-5 w-5 mr-3" />
                    Save as Draft
                  </Button>
                  <Button
                    type="button"
                    onClick={() => saveCertificate('issued')}
                    disabled={loading}
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 py-4 rounded-xl font-semibold text-white"
                  >
                    <Send className="h-5 w-5 mr-3" />
                    Issue Certificate
                  </Button>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
