'use client';

import SuperAdminSidebar from '@/components/SuperAdminSidebar';
import Footer from '@/components/Footer';
import Header from '@/components/Header';

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Modern Background with Animated Gradients */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900"></div>
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-400/5 via-transparent to-indigo-500/5 animate-pulse dark:from-gray-900/50 dark:via-gray-800/30 dark:to-gray-900/50"></div>
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-gradient-to-br from-blue-400/20 to-indigo-500/20 blur-3xl animate-pulse delay-1000 dark:from-blue-900/30 dark:to-indigo-900/30"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-gradient-to-br from-indigo-400/20 to-blue-500/20 blur-3xl animate-pulse delay-2000 dark:from-indigo-900/30 dark:to-blue-900/30"></div>
      </div>

      <div className="flex flex-col min-h-screen">
        {/* Header */}
        <Header />

        <div className="flex flex-1">
          <SuperAdminSidebar />
          <div className="flex-1 overflow-auto">
            {children}
          </div>
        </div>
        <Footer />
      </div>
    </div>
  );
}
