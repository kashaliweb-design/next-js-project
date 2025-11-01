'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, Download, CheckCircle, XCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import { toast } from 'react-toastify';
import { parseCSVText, validateAllRows, downloadCSVTemplate } from '@/lib/csv-parser';
import { createBulkCertificates, updateHotelMetrics } from '@/lib/bulk-certificate';

export default function BulkUploadPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [hotelId, setHotelId] = useState<string>('');
  const [templateId, setTemplateId] = useState<string>('');
  const [templates, setTemplates] = useState<any[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [csvData, setCsvData] = useState<any[]>([]);
  const [validationResult, setValidationResult] = useState<any>(null);
  const [uploadResult, setUploadResult] = useState<any>(null);
  const [step, setStep] = useState<'upload' | 'validate' | 'confirm' | 'result'>('upload');

  useEffect(() => {
    checkAuth();
    loadTemplates();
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

    if (user?.hotel_id) {
      setHotelId(user.hotel_id);
    }
  }

  async function loadTemplates() {
    const { data } = await supabase
      .from('certificate_templates')
      .select('*')
      .eq('is_active', true)
      .order('name');

    setTemplates(data || []);
    if (data && data.length > 0) {
      setTemplateId(data[0].id);
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type !== 'text/csv' && !selectedFile.name.endsWith('.csv')) {
        toast.error('Please upload a CSV file');
        return;
      }
      setFile(selectedFile);
      setStep('upload');
      setValidationResult(null);
      setUploadResult(null);
    }
  }

  async function handleParseCSV() {
    if (!file) {
      toast.error('Please select a file');
      return;
    }

    setLoading(true);
    try {
      const text = await file.text();
      const rows = parseCSVText(text);
      
      if (rows.length === 0) {
        toast.error('CSV file is empty');
        setLoading(false);
        return;
      }

      setCsvData(rows);
      
      // Validate rows
      const result = validateAllRows(rows);
      setValidationResult(result);
      setStep('validate');
      
      if (result.validRows.length === 0) {
        toast.error('No valid rows found in CSV');
      } else {
        toast.success(`Found ${result.validRows.length} valid certificates`);
      }
    } catch (error: any) {
      toast.error(`Error parsing CSV: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }

  async function handleBulkCreate() {
    if (!validationResult || validationResult.validRows.length === 0) {
      toast.error('No valid rows to process');
      return;
    }

    if (!templateId) {
      toast.error('Please select a certificate template');
      return;
    }

    setLoading(true);
    setStep('confirm');

    try {
      const result = await createBulkCertificates(
        validationResult.validRows,
        hotelId,
        templateId
      );

      setUploadResult(result);
      setStep('result');

      // Update hotel metrics
      await updateHotelMetrics(hotelId);

      if (result.success) {
        toast.success(`Successfully created ${result.created} certificates!`);
      } else {
        toast.warning(`Created ${result.created} certificates, ${result.failed} failed`);
      }
    } catch (error: any) {
      toast.error(`Error creating certificates: ${error.message}`);
      setStep('validate');
    } finally {
      setLoading(false);
    }
  }

  function resetUpload() {
    setFile(null);
    setCsvData([]);
    setValidationResult(null);
    setUploadResult(null);
    setStep('upload');
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Modern Background with Animated Gradients */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900"></div>
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-orange-400/5 via-transparent to-yellow-500/5 animate-pulse"></div>
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-gradient-to-br from-orange-400/20 to-yellow-500/20 blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-gradient-to-br from-yellow-400/20 to-orange-500/20 blur-3xl animate-pulse delay-2000"></div>
      </div>

      {/* Modern Header with Glassmorphism */}
      <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-white/20 dark:border-gray-800/20 sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-br from-orange-100 to-yellow-100 dark:from-orange-900/50 dark:to-yellow-900/50 rounded-xl shadow-sm">
                <Upload className="h-8 w-8 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                  Bulk Certificate Upload
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Upload multiple certificates at once via CSV</p>
              </div>
            </div>
            <Button
              variant="ghost"
              onClick={() => router.push('/hotel/certificates')}
              className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-300"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Certificates
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8 relative z-10 max-w-5xl">
        {/* Step 1: Upload */}
        {step === 'upload' && (
          <Card className="group relative overflow-hidden border-0 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm shadow-xl rounded-2xl">
            <div className="absolute inset-0 bg-gradient-to-br from-orange-50/50 via-transparent to-yellow-50/50 dark:from-orange-900/20 dark:via-transparent dark:to-yellow-900/20"></div>
            <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-orange-400/5 to-transparent rounded-full -translate-y-20 translate-x-20"></div>
            <CardHeader className="relative z-10 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                    Step 1: Upload CSV File
                  </CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-400 mt-1 text-lg">
                    Download the template, fill it with your data, and upload it here
                  </CardDescription>
                </div>
                <div className="p-3 bg-gradient-to-br from-orange-100 to-yellow-100 dark:from-orange-900/50 dark:to-yellow-900/50 rounded-xl shadow-sm">
                  <Upload className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="relative z-10 space-y-8">
              {/* Download Template */}
              <div className="bg-gradient-to-r from-blue-50/80 to-cyan-50/80 dark:from-blue-900/20 dark:to-cyan-900/20 backdrop-blur-sm border border-blue-200/50 dark:border-blue-800/50 rounded-2xl p-8">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-cyan-100 dark:from-blue-900/50 dark:to-cyan-900/50 rounded-xl flex items-center justify-center">
                    <Download className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-blue-900 dark:text-blue-300 text-lg">📥 Download CSV Template</h3>
                    <p className="text-sm text-blue-700 dark:text-blue-400 mt-1">
                      Use our template to ensure your data is formatted correctly
                    </p>
                  </div>
                </div>
                <div className="mt-6 flex justify-end">
                  <Button
                    onClick={downloadCSVTemplate}
                    variant="outline"
                    className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border-blue-200/50 dark:border-blue-800/50 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:border-blue-300 dark:hover:border-blue-600 transition-all duration-300"
                  >
                    <Download className="h-5 w-5 mr-2" />
                    Download Template
                  </Button>
                </div>
              </div>

              {/* Template Selection */}
              <div className="space-y-4">
                <label className="block text-lg font-semibold text-gray-900 dark:text-white">Certificate Template</label>
                <select
                  value={templateId}
                  onChange={(e) => setTemplateId(e.target.value)}
                  className="w-full px-6 py-4 bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border border-gray-200/50 dark:border-gray-600/50 rounded-2xl focus:bg-white dark:focus:bg-gray-700 focus:border-orange-300 dark:focus:border-orange-600 transition-all duration-300 text-lg"
                >
                  {templates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name} {template.package_type === 'premium' && '⭐'}
                    </option>
                  ))}
                </select>
              </div>

              {/* File Upload */}
              <div className="border-2 border-dashed border-gray-300/50 dark:border-gray-600/50 rounded-2xl p-12 text-center hover:border-orange-300 dark:hover:border-orange-600 transition-all duration-300">
                <div className="w-20 h-20 bg-gradient-to-br from-orange-100 to-yellow-100 dark:from-orange-900/20 dark:to-yellow-900/20 rounded-3xl mx-auto flex items-center justify-center mb-6">
                  <Upload className="h-10 w-10 text-orange-600 dark:text-orange-400" />
                </div>
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  className="hidden"
                  id="csv-upload"
                />
                <label htmlFor="csv-upload" className="cursor-pointer">
                  <Button
                    className="bg-gradient-to-r from-orange-500 to-yellow-600 hover:from-orange-600 hover:to-yellow-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 px-8 py-3 text-lg font-semibold"
                  >
                    Choose CSV File
                  </Button>
                </label>
                {file && (
                  <p className="mt-6 text-lg font-semibold text-orange-700 dark:text-orange-300">
                    ✅ Selected: <span className="font-bold">{file.name}</span>
                  </p>
                )}
              </div>

              {file && (
                <div className="flex justify-center">
                  <Button
                    onClick={handleParseCSV}
                    disabled={loading}
                    className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 px-8 py-4 text-lg font-semibold"
                  >
                    {loading ? 'Processing...' : 'Parse & Validate CSV'}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Step 2: Validation Results */}
        {step === 'validate' && validationResult && (
          <Card className="group relative overflow-hidden border-0 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm shadow-xl rounded-2xl">
            <div className="absolute inset-0 bg-gradient-to-br from-red-50/50 via-transparent to-green-50/50 dark:from-red-900/20 dark:via-transparent dark:to-green-900/20"></div>
            <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-red-400/5 to-transparent rounded-full -translate-y-20 translate-x-20"></div>
            <CardHeader className="relative z-10 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                    Step 2: Validation Results
                  </CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-400 mt-1 text-lg">
                    Review the validation results before creating certificates
                  </CardDescription>
                </div>
                <div className="p-3 bg-gradient-to-br from-red-100 to-green-100 dark:from-red-900/50 dark:to-green-900/50 rounded-xl shadow-sm">
                  <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="relative z-10 space-y-8">
              {/* Summary */}
              <div className="grid grid-cols-3 gap-6">
                <div className="text-center p-8 bg-gradient-to-br from-green-50/80 to-emerald-50/80 dark:from-green-900/20 dark:to-emerald-900/20 backdrop-blur-sm border border-green-200/50 dark:border-green-800/50 rounded-2xl hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                  <CheckCircle className="h-12 w-12 text-green-600 dark:text-green-400 mx-auto mb-4" />
                  <div className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-2">
                    {validationResult.validRows.length}
                  </div>
                  <div className="text-lg font-semibold text-green-700 dark:text-green-300">Valid</div>
                </div>
                <div className="text-center p-8 bg-gradient-to-br from-red-50/80 to-rose-50/80 dark:from-red-900/20 dark:to-rose-900/20 backdrop-blur-sm border border-red-200/50 dark:border-red-800/50 rounded-2xl hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                  <XCircle className="h-12 w-12 text-red-600 dark:text-red-400 mx-auto mb-4" />
                  <div className="text-4xl font-bold bg-gradient-to-r from-red-600 to-rose-600 bg-clip-text text-transparent mb-2">
                    {validationResult.invalidRows.length}
                  </div>
                  <div className="text-lg font-semibold text-red-700 dark:text-red-300">Invalid</div>
                </div>
                <div className="text-center p-8 bg-gradient-to-br from-gray-50/80 to-slate-50/80 dark:from-gray-700/20 dark:to-slate-700/20 backdrop-blur-sm border border-gray-200/50 dark:border-gray-600/50 rounded-2xl hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                  <AlertCircle className="h-12 w-12 text-gray-600 dark:text-gray-400 mx-auto mb-4" />
                  <div className="text-4xl font-bold bg-gradient-to-r from-gray-600 to-slate-600 bg-clip-text text-transparent mb-2">
                    {csvData.length}
                  </div>
                  <div className="text-lg font-semibold text-gray-700 dark:text-gray-300">Total</div>
                </div>
              </div>

              {/* Errors */}
              {validationResult.invalidRows.length > 0 && (
                <div className="bg-gradient-to-r from-red-50/80 to-rose-50/80 dark:from-red-900/20 dark:to-rose-900/20 backdrop-blur-sm border border-red-200/50 dark:border-red-800/50 rounded-2xl p-8">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-10 h-10 bg-gradient-to-br from-red-100 to-rose-100 dark:from-red-900/50 dark:to-rose-900/50 rounded-xl flex items-center justify-center">
                      <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                    </div>
                    <h3 className="font-bold text-red-900 dark:text-red-300 text-xl">❌ Validation Errors</h3>
                  </div>
                  <div className="space-y-2 max-h-60 overflow-y-auto bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-xl p-4">
                    {validationResult.invalidRows.map((invalid: any, index: number) => (
                      <div key={index} className="p-3 bg-red-100/50 dark:bg-red-900/20 rounded-lg">
                        {invalid.errors.map((error: string, i: number) => (
                          <p key={i} className="text-sm text-red-700 dark:text-red-300 font-medium">• {error}</p>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-6 pt-6 border-t border-gray-200/50 dark:border-gray-700/50">
                <Button
                  onClick={resetUpload}
                  variant="outline"
                  className="flex-1 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-300 py-4 rounded-xl font-semibold text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                >
                  Upload New File
                </Button>
                {validationResult.validRows.length > 0 && (
                  <Button
                    onClick={handleBulkCreate}
                    disabled={loading}
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 py-4 rounded-xl font-semibold text-white"
                  >
                    {loading ? 'Creating...' : `Create ${validationResult.validRows.length} Certificates`}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Processing */}
        {step === 'confirm' && (
          <Card className="group relative overflow-hidden border-0 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm shadow-xl rounded-2xl">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-transparent to-indigo-50/50 dark:from-blue-900/20 dark:via-transparent dark:to-indigo-900/20"></div>
            <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-blue-400/5 to-transparent rounded-full -translate-y-20 translate-x-20"></div>
            <CardContent className="relative z-10 py-16 text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-3xl mx-auto flex items-center justify-center mb-8 shadow-lg animate-pulse">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-400/30 to-indigo-500/30 rounded-3xl animate-ping"></div>
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600/30 border-t-blue-600 dark:border-blue-400/30 dark:border-t-blue-400 relative z-10"></div>
              </div>
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">Creating Certificates...</h3>
              <p className="text-xl text-gray-600 dark:text-gray-400">Please wait while we process your certificates</p>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Results */}
        {step === 'result' && uploadResult && (
          <Card className="group relative overflow-hidden border-0 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm shadow-xl rounded-2xl">
            <div className="absolute inset-0 bg-gradient-to-br from-green-50/50 via-transparent to-emerald-50/50 dark:from-green-900/20 dark:via-transparent dark:to-emerald-900/20"></div>
            <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-green-400/5 to-transparent rounded-full -translate-y-20 translate-x-20"></div>
            <CardHeader className="relative z-10 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                    Upload Complete!
                  </CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-400 mt-1 text-lg">
                    Here's a summary of the bulk upload
                  </CardDescription>
                </div>
                <div className="p-3 bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/50 dark:to-emerald-900/50 rounded-xl shadow-sm">
                  <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="relative z-10 space-y-8">
              {/* Summary */}
              <div className="grid grid-cols-2 gap-8">
                <div className="text-center p-8 bg-gradient-to-br from-green-50/80 to-emerald-50/80 dark:from-green-900/20 dark:to-emerald-900/20 backdrop-blur-sm border border-green-200/50 dark:border-green-800/50 rounded-2xl hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                  <CheckCircle className="h-16 w-16 text-green-600 dark:text-green-400 mx-auto mb-4" />
                  <div className="text-5xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-3">
                    {uploadResult.created}
                  </div>
                  <div className="text-xl font-semibold text-green-700 dark:text-green-300">Successfully Created</div>
                </div>
                {uploadResult.failed > 0 && (
                  <div className="text-center p-8 bg-gradient-to-br from-red-50/80 to-rose-50/80 dark:from-red-900/20 dark:to-rose-900/20 backdrop-blur-sm border border-red-200/50 dark:border-red-800/50 rounded-2xl hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                    <XCircle className="h-16 w-16 text-red-600 dark:text-red-400 mx-auto mb-4" />
                    <div className="text-5xl font-bold bg-gradient-to-r from-red-600 to-rose-600 bg-clip-text text-transparent mb-3">
                      {uploadResult.failed}
                    </div>
                    <div className="text-xl font-semibold text-red-700 dark:text-red-300">Failed</div>
                  </div>
                )}
              </div>

              {/* Errors */}
              {uploadResult.errors.length > 0 && (
                <div className="bg-gradient-to-r from-red-50/80 to-rose-50/80 dark:from-red-900/20 dark:to-rose-900/20 backdrop-blur-sm border border-red-200/50 dark:border-red-800/50 rounded-2xl p-8">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-10 h-10 bg-gradient-to-br from-red-100 to-rose-100 dark:from-red-900/50 dark:to-rose-900/50 rounded-xl flex items-center justify-center">
                      <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                    </div>
                    <h3 className="font-bold text-red-900 dark:text-red-300 text-xl">Errors</h3>
                  </div>
                  <div className="space-y-2 max-h-40 overflow-y-auto bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-xl p-4">
                    {uploadResult.errors.map((error: string, index: number) => (
                      <div key={index} className="p-3 bg-red-100/50 dark:bg-red-900/20 rounded-lg">
                        <p className="text-sm text-red-700 dark:text-red-300 font-medium">• {error}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-6 pt-6 border-t border-gray-200/50 dark:border-gray-700/50">
                <Button
                  onClick={resetUpload}
                  variant="outline"
                  className="flex-1 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border-gray-200/50 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-300 py-4 rounded-xl font-semibold text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                >
                  Upload More
                </Button>
                <Button
                  onClick={() => router.push('/hotel/certificates')}
                  className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 py-4 rounded-xl font-semibold text-white"
                >
                  View All Certificates
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
