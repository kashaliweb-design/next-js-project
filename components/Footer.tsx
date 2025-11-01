'use client';

import { Leaf, Mail, Phone, MapPin, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';
import Link from 'next/link';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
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
              <div className="bg-green-100 p-2 rounded-lg hidden">
                <Leaf className="h-6 w-6 text-[#16A249]" />
              </div>
            </div>
            <p className="text-sm text-gray-400">
              Empowering luxury hotels to showcase their sustainability impact and enhance guest experiences.
            </p>
            <div className="flex space-x-3">
              <a href="#" className="hover:text-[#16A249] transition">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="hover:text-[#16A249] transition">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="hover:text-[#16A249] transition">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="hover:text-[#16A249] transition">
                <Linkedin className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/" className="hover:text-[#16A249] transition text-sm">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/#features" className="hover:text-[#16A249] transition text-sm">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/#pricing" className="hover:text-[#16A249] transition text-sm">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-[#16A249] transition text-sm">
                  Register Hotel
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-white font-semibold mb-4">Resources</h3>
            <ul className="space-y-2">
              <li>
                <a href="#" className="hover:text-[#16A249] transition text-sm">
                  Documentation
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-[#16A249] transition text-sm">
                  API Reference
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-[#16A249] transition text-sm">
                  Support Center
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-[#16A249] transition text-sm">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-[#16A249] transition text-sm">
                  Terms of Service
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-white font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-start space-x-3">
                <Mail className="h-5 w-5 text-[#16A249] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm">Email</p>
                  <a href="mailto:info@jecoluxe.com" className="text-sm hover:text-[#16A249] transition">
                    info@jecoluxe.com
                  </a>
                </div>
              </li>
              <li className="flex items-start space-x-3">
                <Phone className="h-5 w-5 text-[#16A249] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm">Phone</p>
                  <a href="tel:+971123456789" className="text-sm hover:text-[#16A249] transition">
                    +971 12 345 6789
                  </a>
                </div>
              </li>
              <li className="flex items-start space-x-3">
                <MapPin className="h-5 w-5 text-[#16A249] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm">Location</p>
                  <p className="text-sm text-gray-400">
                    Dubai, UAE
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-gray-800">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-sm text-gray-400">
              © {currentYear} Jecoluxe Impact Suite. All rights reserved.
            </p>
            <div className="flex space-x-6">
              <a href="#" className="text-sm text-gray-400 hover:text-[#16A249] transition">
                Privacy Policy
              </a>
              <a href="#" className="text-sm text-gray-400 hover:text-[#16A249] transition">
                Terms of Service
              </a>
              <a href="#" className="text-sm text-gray-400 hover:text-[#16A249] transition">
                Cookie Policy
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
