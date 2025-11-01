'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Leaf, Award, BarChart3, Users, CheckCircle, TrendingUp, Globe, Star } from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [countersVisible, setCountersVisible] = useState(false);

  useEffect(() => {
    checkUser();
  }, []);

  useEffect(() => {
    // Trigger counter animation after a short delay when page loads
    const timer = setTimeout(() => {
      setCountersVisible(true);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  // Animated counters using individual useState hooks
  const [hotelsCount, setHotelsCount] = useState(0);
  const [certificatesCount, setCertificatesCount] = useState(0);
  const [waterCount, setWaterCount] = useState(0);
  const [co2Count, setCo2Count] = useState(0);

  // Counter animation effects
  useEffect(() => {
    if (!countersVisible) return;

    // Hotels counter (500)
    let hotelsStartTime: number;
    const animateHotels = (currentTime: number) => {
      if (!hotelsStartTime) hotelsStartTime = currentTime;
      const progress = Math.min((currentTime - hotelsStartTime) / 2000, 1);
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const currentCount = Math.floor(500 * easeOutQuart);
      setHotelsCount(currentCount);
      if (progress < 1) {
        requestAnimationFrame(animateHotels);
      } else {
        setHotelsCount(500);
      }
    };

    // Certificates counter (50,000)
    let certificatesStartTime: number;
    const animateCertificates = (currentTime: number) => {
      if (!certificatesStartTime) certificatesStartTime = currentTime;
      const progress = Math.min((currentTime - certificatesStartTime) / 2500, 1);
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const currentCount = Math.floor(50000 * easeOutQuart);
      setCertificatesCount(currentCount);
      if (progress < 1) {
        requestAnimationFrame(animateCertificates);
      } else {
        setCertificatesCount(50000);
      }
    };

    // Water counter (2,000,000)
    let waterStartTime: number;
    const animateWater = (currentTime: number) => {
      if (!waterStartTime) waterStartTime = currentTime;
      const progress = Math.min((currentTime - waterStartTime) / 3000, 1);
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const currentCount = Math.floor(2000000 * easeOutQuart);
      setWaterCount(currentCount);
      if (progress < 1) {
        requestAnimationFrame(animateWater);
      } else {
        setWaterCount(2000000);
      }
    };

    // CO2 counter (100,000)
    let co2StartTime: number;
    const animateCo2 = (currentTime: number) => {
      if (!co2StartTime) co2StartTime = currentTime;
      const progress = Math.min((currentTime - co2StartTime) / 2000, 1);
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const currentCount = Math.floor(100000 * easeOutQuart);
      setCo2Count(currentCount);
      if (progress < 1) {
        requestAnimationFrame(animateCo2);
      } else {
        setCo2Count(100000);
      }
    };

    requestAnimationFrame(animateHotels);
    requestAnimationFrame(animateCertificates);
    requestAnimationFrame(animateWater);
    requestAnimationFrame(animateCo2);
  }, [countersVisible]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-white to-emerald-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/20 dark:to-emerald-900/20 rounded-3xl mx-auto flex items-center justify-center mb-8 shadow-lg">
            <div className="absolute inset-0 bg-gradient-to-br from-green-400/30 to-emerald-500/30 rounded-3xl animate-ping"></div>
            <Leaf className="h-10 w-10 text-green-600 dark:text-green-400 relative z-10 animate-bounce" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Loading...</h3>
          <p className="text-gray-600 dark:text-gray-400">Preparing your experience...</p>
        </div>
      </div>
    );
  }

  async function checkUser() {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      // Redirect to dashboard based on user role
      const { data: user } = await supabase
        .from('users')
        .select('role')
        .eq('id', session.user.id)
        .single();

      if (user?.role === 'super_admin') {
        router.push('/super-admin/dashboard');
      } else {
        router.push('/hotel/dashboard');
      }
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <Header />

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
            Showcase Your Hotel's
            <span className="text-primary"> Sustainability Impact</span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
            Digital sustainability and guest engagement platform designed for luxury and boutique hotels.
            Empower your guests with personalized sustainability certificates and transparent reporting.
          </p>
          <div className="flex justify-center space-x-4">
            <Button size="lg" onClick={() => router.push('/register')}>
              Start Free Trial
            </Button>
            <Button size="lg" variant="outline">
              Watch Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center mb-12 text-gray-900 dark:text-white">
          Everything You Need to Showcase Sustainability
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
            <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <Award className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">Digital Certificates</h3>
            <p className="text-gray-600 dark:text-gray-300">
              Issue beautiful, personalized sustainability certificates to your guests automatically.
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
            <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <BarChart3 className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">Impact Analytics</h3>
            <p className="text-gray-600 dark:text-gray-300">
              Track and visualize your hotel's sustainability metrics in real-time.
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
            <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <Leaf className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">White Label</h3>
            <p className="text-gray-600 dark:text-gray-300">
              Customize certificates with your hotel's branding for a premium experience.
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
            <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">Guest Engagement</h3>
            <p className="text-gray-600 dark:text-gray-300">
              Enhance guest experience with transparent sustainability reporting.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="bg-white dark:bg-gray-800 py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4 text-gray-900 dark:text-white">
            How It Works
          </h2>
          <p className="text-gray-600 dark:text-gray-300 text-center mb-12 max-w-2xl mx-auto">
            Get started in minutes and start showcasing your sustainability impact
          </p>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="text-center">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">1</span>
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900 dark:text-white">Register Your Hotel</h3>
              <p className="text-gray-600 dark:text-gray-300">
                Sign up in minutes and get instant access to your dashboard. No credit card required for trial.
              </p>
            </div>
            <div className="text-center">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">2</span>
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900 dark:text-white">Create Certificates</h3>
              <p className="text-gray-600 dark:text-gray-300">
                Generate beautiful sustainability certificates for your guests with just a few clicks.
              </p>
            </div>
            <div className="text-center">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">3</span>
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900 dark:text-white">Track Impact</h3>
              <p className="text-gray-600 dark:text-gray-300">
                Monitor your sustainability metrics and share your impact with guests and stakeholders.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="bg-gradient-to-r from-primary to-emerald-600 py-20 text-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Making Real Impact Together
          </h2>
          <div className="grid md:grid-cols-4 gap-8 max-w-5xl mx-auto">
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Globe className="h-8 w-8 mr-2" />
                <div className="text-4xl font-bold">{hotelsCount.toLocaleString()}+</div>
              </div>
              <p className="text-green-100">Hotels Worldwide</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Award className="h-8 w-8 mr-2" />
                <div className="text-4xl font-bold">{certificatesCount.toLocaleString()}+</div>
              </div>
              <p className="text-green-100">Certificates Issued</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <TrendingUp className="h-8 w-8 mr-2" />
                <div className="text-4xl font-bold">{waterCount.toLocaleString()}+</div>
              </div>
              <p className="text-green-100">Liters Water Saved</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Leaf className="h-8 w-8 mr-2" />
                <div className="text-4xl font-bold">{co2Count.toLocaleString()}+</div>
              </div>
              <p className="text-green-100">kg CO₂ Offset</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center mb-4 text-gray-900 dark:text-white">
          Loved by Hotels Worldwide
        </h2>
        <p className="text-gray-600 dark:text-gray-300 text-center mb-12 max-w-2xl mx-auto">
          See what hotel managers are saying about Jecoluxe Impact Suite
        </p>
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
            <div className="flex items-center mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className="h-5 w-5 text-yellow-400 fill-current" />
              ))}
            </div>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              "Jecoluxe has transformed how we communicate our sustainability efforts to guests. The certificates are beautiful and our guests love them!"
            </p>
            <div className="flex items-center">
              <div className="bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mr-3">
                <span className="text-primary font-bold">SM</span>
              </div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">Sarah Mitchell</p>
                <p className="text-sm text-gray-600 dark:text-gray-300">General Manager, Eco Resort Dubai</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
            <div className="flex items-center mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className="h-5 w-5 text-yellow-400 fill-current" />
              ))}
            </div>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              "The analytics dashboard helps us track our impact in real-time. It's incredibly valuable for our sustainability reporting."
            </p>
            <div className="flex items-center">
              <div className="bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mr-3">
                <span className="text-primary font-bold">JK</span>
              </div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">James Kumar</p>
                <p className="text-sm text-gray-600 dark:text-gray-300">Sustainability Director, Luxury Hotels Group</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
            <div className="flex items-center mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className="h-5 w-5 text-yellow-400 fill-current" />
              ))}
            </div>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              "Easy to use, beautiful design, and excellent customer support. Highly recommended for any hotel serious about sustainability."
            </p>
            <div className="flex items-center">
              <div className="bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mr-3">
                <span className="text-primary font-bold">LR</span>
              </div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">Lisa Rodriguez</p>
                <p className="text-sm text-gray-600 dark:text-gray-300">Owner, Boutique Beach Resort</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center mb-12 text-gray-900 dark:text-white">
          Simple, Transparent Pricing
        </h2>
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg border-2 border-gray-200 dark:border-gray-700">
            <h3 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">Basic</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">Perfect for getting started</p>
            <div className="text-4xl font-bold mb-6 text-gray-900 dark:text-white">$99<span className="text-lg text-gray-600 dark:text-gray-300">/month</span></div>
            <ul className="space-y-3 mb-8">
              <li className="flex items-center">
                <Leaf className="h-5 w-5 text-primary mr-2" />
                <span className="text-gray-600 dark:text-gray-300">1 Standard Certificate Template</span>
              </li>
              <li className="flex items-center">
                <Leaf className="h-5 w-5 text-primary mr-2" />
                <span className="text-gray-600 dark:text-gray-300">Limited Certificate Issuance</span>
              </li>
              <li className="flex items-center">
                <Leaf className="h-5 w-5 text-primary mr-2" />
                <span className="text-gray-600 dark:text-gray-300">Basic Dashboard & Analytics</span>
              </li>
              <li className="flex items-center">
                <Leaf className="h-5 w-5 text-primary mr-2" />
                <span className="text-gray-600 dark:text-gray-300">Jecoluxe Branding</span>
              </li>
            </ul>
            <Button className="w-full" variant="outline">Choose Basic</Button>
          </div>

          <div className="bg-primary text-white p-8 rounded-lg shadow-lg border-2 border-primary relative">
            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-yellow-400 text-gray-900 px-4 py-1 rounded-full text-sm font-semibold">
              POPULAR
            </div>
            <h3 className="text-2xl font-bold mb-2">Premium</h3>
            <p className="text-green-100 mb-4">For serious sustainability leaders</p>
            <div className="text-4xl font-bold mb-6">$299<span className="text-lg text-green-100">/month</span></div>
            <ul className="space-y-3 mb-8">
              <li className="flex items-center">
                <Award className="h-5 w-5 text-white mr-2" />
                <span>20+ Certificate Templates</span>
              </li>
              <li className="flex items-center">
                <Award className="h-5 w-5 text-white mr-2" />
                <span>Unlimited Certificate Issuance</span>
              </li>
              <li className="flex items-center">
                <Award className="h-5 w-5 text-white mr-2" />
                <span>White Label & Co-Branding</span>
              </li>
              <li className="flex items-center">
                <Award className="h-5 w-5 text-white mr-2" />
                <span>Advanced Analytics & Reports</span>
              </li>
              <li className="flex items-center">
                <Award className="h-5 w-5 text-white mr-2" />
                <span>Priority Support</span>
              </li>
            </ul>
            <Button className="w-full bg-white text-primary hover:bg-gray-100">Choose Premium</Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
