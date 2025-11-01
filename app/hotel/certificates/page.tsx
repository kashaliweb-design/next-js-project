'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, Certificate } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Award, Search, Plus, Download, Mail, Leaf, ArrowLeft, Upload } from 'lucide-react';
import { toast } from 'react-toastify';
import jsPDF from 'jspdf';
import { sendCertificateEmail } from '@/lib/email-service';
import Header from '@/components/Header';

export default function CertificatesList() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [filteredCertificates, setFilteredCertificates] = useState<Certificate[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    filterCertificates();
  }, [searchTerm, filterStatus, certificates]);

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

    loadCertificates(user.hotel_id);
  }

  async function loadCertificates(hotelId: string) {
    try {
      const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .eq('hotel_id', hotelId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCertificates(data || []);
    } catch (error: any) {
      toast.error('Failed to load certificates');
    } finally {
      setLoading(false);
    }
  }

  async function downloadCertificate(cert: Certificate) {
    try {
      const element = document.getElementById(`pdf-cert-${cert.id}`);
      if (!element) {
        toast.error('Certificate template not found');
        return;
      }

      const html2canvas = (await import('html2canvas')).default;

      // Ensure element is visible for accurate rendering
      element.style.display = 'block';

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        windowWidth: element.scrollWidth,
        windowHeight: element.scrollHeight,
      });

      // Hide again after render
      element.style.display = 'none';

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      const yOffset = (pageHeight - imgHeight) / 2; // center vertically if shorter

      pdf.addImage(imgData, 'PNG', 0, Math.max(0, yOffset), imgWidth, imgHeight, undefined, 'FAST');
      const fileName = `${cert.certificate_number || 'certificate'}-${cert.guest_name.replace(/\s+/g, '-')}.pdf`;
      pdf.save(fileName);
      toast.success('PDF downloaded');
    } catch (e) {
      toast.error('Failed to generate PDF');
    }
  }

  function filterCertificates() {
    let filtered = certificates;

    if (searchTerm) {
      filtered = filtered.filter(cert =>
        cert.guest_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cert.certificate_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cert.guest_email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(cert => cert.status === filterStatus);
    }

    setFilteredCertificates(filtered);
  }

  async function exportCertificates() {
    try {
      // Create CSV content
      const headers = ['Certificate Number', 'Guest Name', 'Email', 'Check-in', 'Check-out', 'Nights', 'Water Saved (L)', 'Energy Saved (kWh)', 'Carbon Offset (kg)', 'Status'];
      const rows = filteredCertificates.map(cert => [
        cert.certificate_number,
        cert.guest_name,
        cert.guest_email || '',
        cert.check_in_date || '',
        cert.check_out_date || '',
        cert.nights_stayed || 0,
        cert.water_saved,
        cert.energy_saved,
        cert.carbon_offset,
        cert.status
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
      ].join('\n');

      // Download CSV
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `certificates-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      
      toast.success('Certificates exported successfully!');
    } catch (error) {
      toast.error('Failed to export certificates');
    }
  }

  async function handleSendEmail(cert: Certificate) {
    if (!cert.guest_email) {
      toast.error('Guest email not available');
      return;
    }

    try {
      setSendingId(cert.id);
      const ok = await sendCertificateEmail(cert.id);
      if (ok) {
        toast.success('Email sent');
        // Optimistically set status to sent
        setCertificates(prev => prev.map(c => c.id === cert.id ? { ...c, status: 'sent' } : c));
      } else {
        toast.error('Failed to send email');
      }
    } catch (e: any) {
      toast.error(e?.message || 'Failed to send email');
    } finally {
      setSendingId(null);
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
    <div className="min-h-screen relative overflow-hidden">
      <Header />
      {/* Modern Background with Animated Gradients */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-green-50 via-white to-emerald-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900"></div>
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-green-400/5 via-transparent to-emerald-500/5 animate-pulse"></div>
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-gradient-to-br from-green-400/20 to-emerald-500/20 blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-gradient-to-br from-emerald-400/20 to-green-500/20 blur-3xl animate-pulse delay-2000"></div>
      </div>

      {/* Actions under global header */}
      <div className="container mx-auto px-6 pt-6 relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/50 dark:to-emerald-900/50 rounded-xl shadow-sm">
              <Leaf className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                Certificates Management
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">View and manage all sustainability certificates</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Button
              onClick={() => router.push('/hotel/certificates/bulk-upload')}
              variant="outline"
              className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border-white/20 dark:border-gray-700/20 hover:bg-green-50 dark:hover:bg-green-900/30 hover:border-green-300 dark:hover:border-green-600 transition-all duration-300"
            >
              <Upload className="h-4 w-4 mr-2" />
              Bulk Upload
            </Button>
            <Button
              onClick={() => router.push('/hotel/certificates/new')}
              className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5"
            >
              <Plus className="h-4 w-4 mr-2" />
              New Certificate
            </Button>
            <Button
              variant="ghost"
              onClick={() => router.push('/hotel/dashboard')}
              className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-300"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Dashboard
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8 relative z-10">
        <Card className="group relative overflow-hidden border-0 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm shadow-xl rounded-2xl">
          <div className="absolute inset-0 bg-gradient-to-br from-gray-50/50 via-transparent to-gray-100/50 dark:from-gray-700/50 dark:via-transparent dark:to-gray-600/50"></div>
          <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-green-400/5 to-transparent rounded-full -translate-y-20 translate-x-20"></div>
          <CardHeader className="relative z-10 pb-6">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent flex items-center">
                  <Award className="h-7 w-7 mr-3 text-green-600 dark:text-green-400" />
                  All Certificates
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400 mt-1 text-lg">
                  Manage and track all sustainability certificates
                </CardDescription>
              </div>
              <div className="p-3 bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/50 dark:to-emerald-900/50 rounded-xl shadow-sm">
                <Award className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            {/* Modern Filters */}
            <div className="flex flex-col lg:flex-row gap-6 mb-8">
              <div className="flex-1 relative">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    placeholder="Search by guest name, email, or certificate number..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-12 pr-4 py-4 bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-600/50 rounded-2xl focus:bg-white dark:focus:bg-gray-700 focus:border-green-300 dark:focus:border-green-600 transition-all duration-300 text-lg"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button
                  variant={filterStatus === 'all' ? 'default' : 'outline'}
                  onClick={() => setFilterStatus('all')}
                  className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                    filterStatus === 'all'
                      ? 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
                      : 'bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border-white/20 dark:border-gray-700/20 hover:bg-green-50 dark:hover:bg-green-900/30 hover:border-green-300 dark:hover:border-green-600'
                  }`}
                >
                  All ({certificates.length})
                </Button>
                <Button
                  variant={filterStatus === 'issued' ? 'default' : 'outline'}
                  onClick={() => setFilterStatus('issued')}
                  className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                    filterStatus === 'issued'
                      ? 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
                      : 'bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border-white/20 dark:border-gray-700/20 hover:bg-green-50 dark:hover:bg-green-900/30 hover:border-green-300 dark:hover:border-green-600'
                  }`}
                >
                  Issued ({certificates.filter(c => c.status === 'issued').length})
                </Button>
                <Button
                  variant={filterStatus === 'draft' ? 'default' : 'outline'}
                  onClick={() => setFilterStatus('draft')}
                  className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                    filterStatus === 'draft'
                      ? 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
                      : 'bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border-white/20 dark:border-gray-700/20 hover:bg-green-50 dark:hover:bg-green-900/30 hover:border-green-300 dark:hover:border-green-600'
                  }`}
                >
                  Drafts ({certificates.filter(c => c.status === 'draft').length})
                </Button>
                <Button
                  variant="outline"
                  onClick={exportCertificates}
                  className="px-6 py-3 rounded-xl font-semibold bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border-white/20 dark:border-gray-700/20 hover:bg-green-50 dark:hover:bg-green-900/30 hover:border-green-300 dark:hover:border-green-600 transition-all duration-300 transform hover:-translate-y-0.5"
                >
                  <Download className="h-5 w-5 mr-2" />
                  Export
                </Button>
              </div>
            </div>

            {/* Modern Certificate List */}
            <div className="space-y-4">
              {filteredCertificates.map((cert) => (
                <div key={cert.id} className="group relative overflow-hidden border-0 bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm rounded-xl p-5">
                  <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 via-transparent to-emerald-500/5"></div>
                  <div className="relative z-10">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/50 dark:to-emerald-900/50 rounded-xl flex items-center justify-center">
                            <Award className="h-5 w-5 text-green-600 dark:text-green-400" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                              {cert.guest_name}
                            </h3>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                {cert.certificate_number}
                              </span>
                              <span className={`px-2.5 py-1.5 rounded-full text-xs font-semibold ${
                                cert.status === 'issued' ? 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 dark:from-green-900/50 dark:to-emerald-900/50 dark:text-green-300' :
                                cert.status === 'sent' ? 'bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-800 dark:from-blue-900/50 dark:to-cyan-900/50 dark:text-blue-300' :
                                'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 dark:from-gray-700/50 dark:to-gray-600/50 dark:text-gray-300'
                              }`}>
                                {cert.status}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="grid md:grid-cols-2 gap-3 mb-3">
                          <div className="space-y-2">
                            {cert.guest_email && (
                              <p className="flex items-center text-gray-600 dark:text-gray-400 text-sm">
                                <span className="text-base mr-2">📧</span>
                                <span className="font-medium">{cert.guest_email}</span>
                              </p>
                            )}
                            {cert.check_in_date && cert.check_out_date && (
                              <p className="flex items-center text-gray-600 dark:text-gray-400 text-sm">
                                <span className="text-base mr-2">📅</span>
                                <span className="font-medium">
                                  {new Date(cert.check_in_date).toLocaleDateString()} - {new Date(cert.check_out_date).toLocaleDateString()}
                                </span>
                              </p>
                            )}
                            {cert.nights_stayed && (
                              <p className="flex items-center text-gray-600 dark:text-gray-400 text-sm">
                                <span className="text-base mr-2">🌙</span>
                                <span className="font-medium">{cert.nights_stayed} nights</span>
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-3 text-sm">
                          <div className="flex items-center text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-md">
                            <span className="text-base mr-2">💧</span>
                            <span className="font-semibold">{cert.water_saved}L water</span>
                          </div>
                          <div className="flex items-center text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-md">
                            <span className="text-base mr-2">⚡</span>
                            <span className="font-semibold">{cert.energy_saved}kWh energy</span>
                          </div>
                          <div className="flex items-center text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-md">
                            <span className="text-base mr-2">🌱</span>
                            <span className="font-semibold">{cert.carbon_offset}kg CO₂</span>
                          </div>
                          <div className="flex items-center text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-md">
                            <span className="text-base mr-2">🌳</span>
                            <span className="font-semibold">{cert.trees_equivalent} trees</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 sm:flex-row lg:gap-2 w-full sm:w-auto">
                        <Button
                          size="sm"
                          onClick={() => { setSelectedCertificate(cert); setIsDetailsOpen(true); }}
                          className="w-full sm:w-auto bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-md hover:shadow-lg transition-all duration-300"
                        >
                          View Details
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => downloadCertificate(cert)}
                          className="w-full sm:w-auto bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border-white/20 dark:border-gray-700/20 hover:bg-green-50 dark:hover:bg-green-900/30 hover:border-green-300 dark:hover:border-green-600"
                        >
                          <Download className="h-5 w-5 mr-2" />
                          Download
                        </Button>
                        {cert.guest_email && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleSendEmail(cert)}
                            disabled={sendingId === cert.id}
                            className={`w-full sm:w-auto bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border-white/20 dark:border-gray-700/20 ${sendingId === cert.id ? 'opacity-60 cursor-not-allowed' : 'hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:border-blue-300 dark:hover:border-blue-600'}`}
                          >
                            <Mail className="h-5 w-5 mr-2" />
                            {sendingId === cert.id ? 'Sending...' : 'Send Email'}
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                  {/* Hidden PDF Template for this certificate */}
                  <div
                    id={`pdf-cert-${cert.id}`}
                    style={{ display: 'none' }}
                    className="w-[794px] h-[1123px] bg-white text-gray-900 mx-auto shadow-2xl overflow-hidden"
                  >
                    <div className="h-40 bg-gradient-to-r from-green-500 to-emerald-600 flex items-center px-10">
                      <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center">
                        {/* Using same header logo (Leaf icon) */}
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-10 h-10 text-white fill-white">
                          <path d="M12 2C7 7 3 9 3 14a7 7 0 1 0 14 0c0-5 5-7 5-12-5 0-7 5-10 5S7 2 12 2z" />
                        </svg>
                      </div>
                      <div className="ml-4">
                        <p className="text-white/90 text-sm tracking-wide">Jecoluxe Impact Suite</p>
                        <h2 className="text-white text-2xl font-semibold">Sustainability Certificate</h2>
                      </div>
                    </div>
                    <div className="px-10 py-8">
                      <div className="border-2 border-emerald-500/30 rounded-2xl p-8">
                        <h3 className="text-3xl font-bold text-gray-900 mb-2">Certificate of Sustainable Stay</h3>
                        <p className="text-gray-600 mb-8">This certifies that the guest meaningfully contributed to environmental conservation during their stay.</p>

                        <div className="grid grid-cols-2 gap-6 mb-8">
                          <div>
                            <p className="text-sm text-gray-500">Guest Name</p>
                            <p className="text-xl font-semibold">{cert.guest_name}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">Certificate No.</p>
                            <p className="text-xl font-semibold">{cert.certificate_number}</p>
                          </div>
                          {cert.check_in_date && (
                            <div>
                              <p className="text-sm text-gray-500">Check-in</p>
                              <p className="text-xl font-semibold">{new Date(cert.check_in_date).toLocaleDateString()}</p>
                            </div>
                          )}
                          {cert.check_out_date && (
                            <div>
                              <p className="text-sm text-gray-500">Check-out</p>
                              <p className="text-xl font-semibold">{new Date(cert.check_out_date).toLocaleDateString()}</p>
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                          <div className="rounded-xl bg-emerald-50 p-4 border border-emerald-100">
                            <p className="text-emerald-700 text-sm">Water Saved</p>
                            <p className="text-2xl font-bold text-emerald-900">{cert.water_saved} L</p>
                          </div>
                          <div className="rounded-xl bg-teal-50 p-4 border border-teal-100">
                            <p className="text-teal-700 text-sm">Energy Saved</p>
                            <p className="text-2xl font-bold text-teal-900">{cert.energy_saved} kWh</p>
                          </div>
                          <div className="rounded-xl bg-green-50 p-4 border border-green-100">
                            <p className="text-green-700 text-sm">Carbon Offset</p>
                            <p className="text-2xl font-bold text-green-900">{cert.carbon_offset} kg CO₂</p>
                          </div>
                          <div className="rounded-xl bg-lime-50 p-4 border border-lime-100">
                            <p className="text-lime-700 text-sm">Trees Equivalent</p>
                            <p className="text-2xl font-bold text-lime-900">{cert.trees_equivalent}</p>
                          </div>
                        </div>

                        <div className="mt-10 flex items-center justify-between">
                          <div>
                            <p className="text-sm text-gray-500">Status</p>
                            <p className="text-lg font-semibold capitalize">{cert.status}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-gray-500">Issued on</p>
                            <p className="text-lg font-semibold">{new Date(cert.created_at as any).toLocaleDateString()}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="h-20 bg-gradient-to-r from-emerald-600 to-green-500 flex items-center justify-between px-10 text-white">
                      <p className="text-sm">Thank you for contributing to a greener planet.</p>
                      <p className="text-sm opacity-80">jecoluxe.com</p>
                    </div>
                  </div>
                </div>
              ))}
              {filteredCertificates.length === 0 && (
                <div className="text-center py-16 px-8">
                  <div className="relative mb-8">
                    <div className="w-32 h-32 bg-gradient-to-br from-green-100 via-emerald-50 to-green-100 dark:from-green-900/20 dark:via-emerald-900/10 dark:to-green-900/20 rounded-3xl mx-auto flex items-center justify-center shadow-lg">
                      <div className="absolute inset-0 bg-gradient-to-br from-green-400/20 to-emerald-500/20 rounded-3xl animate-pulse"></div>
                      <Award className="h-16 w-16 text-green-600 dark:text-green-400 relative z-10 opacity-70" />
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">No certificates found</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-8 text-lg">Try adjusting your search or filters</p>
                  <Button
                    className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 px-8 py-3 text-lg font-semibold"
                    onClick={() => router.push('/hotel/certificates/new')}
                  >
                    <Plus className="h-5 w-5 mr-2" />
                    Create Your First Certificate
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
        {/* Details Modal */}
        {isDetailsOpen && selectedCertificate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/50" onClick={() => setIsDetailsOpen(false)}></div>
            <div className="relative z-10 w-full max-w-2xl mx-6 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">Certificate Details</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{selectedCertificate.certificate_number}</p>
                </div>
                <Button variant="ghost" onClick={() => setIsDetailsOpen(false)}>Close</Button>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Guest Name</p>
                    <p className="text-base font-semibold text-gray-900 dark:text-white">{selectedCertificate.guest_name}</p>
                  </div>
                  {selectedCertificate.guest_email && (
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Guest Email</p>
                      <p className="text-base font-semibold text-gray-900 dark:text-white">{selectedCertificate.guest_email}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Status</p>
                    <p className="text-base font-semibold capitalize">{selectedCertificate.status}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Issued On</p>
                    <p className="text-base font-semibold">{selectedCertificate.created_at ? new Date(selectedCertificate.created_at as any).toLocaleDateString() : '-'}</p>
                  </div>
                  {selectedCertificate.check_in_date && (
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Check-in</p>
                      <p className="text-base font-semibold">{new Date(selectedCertificate.check_in_date).toLocaleDateString()}</p>
                    </div>
                  )}
                  {selectedCertificate.check_out_date && (
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Check-out</p>
                      <p className="text-base font-semibold">{new Date(selectedCertificate.check_out_date).toLocaleDateString()}</p>
                    </div>
                  )}
                  {selectedCertificate.nights_stayed && (
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Nights Stayed</p>
                      <p className="text-base font-semibold">{selectedCertificate.nights_stayed}</p>
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="rounded-lg bg-emerald-50 dark:bg-emerald-900/20 p-3">
                    <p className="text-xs text-emerald-700 dark:text-emerald-300">Water Saved</p>
                    <p className="text-lg font-bold text-emerald-900 dark:text-emerald-200">{selectedCertificate.water_saved} L</p>
                  </div>
                  <div className="rounded-lg bg-teal-50 dark:bg-teal-900/20 p-3">
                    <p className="text-xs text-teal-700 dark:text-teal-300">Energy Saved</p>
                    <p className="text-lg font-bold text-teal-900 dark:text-teal-200">{selectedCertificate.energy_saved} kWh</p>
                  </div>
                  <div className="rounded-lg bg-green-50 dark:bg-green-900/20 p-3">
                    <p className="text-xs text-green-700 dark:text-green-300">Carbon Offset</p>
                    <p className="text-lg font-bold text-green-900 dark:text-green-200">{selectedCertificate.carbon_offset} kg</p>
                  </div>
                  <div className="rounded-lg bg-lime-50 dark:bg-lime-900/20 p-3">
                    <p className="text-xs text-lime-700 dark:text-lime-300">Trees Equivalent</p>
                    <p className="text-lg font-bold text-lime-900 dark:text-lime-200">{selectedCertificate.trees_equivalent}</p>
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-800 flex items-center justify-end gap-3">
                <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>Close</Button>
                <Button onClick={() => { downloadCertificate(selectedCertificate); }}>Download PDF</Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
