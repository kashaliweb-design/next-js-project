import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database Types
export type UserRole = 'super_admin' | 'hotel_admin' | 'hotel_staff';
export type PackageType = 'basic' | 'premium';
export type HotelStatus = 'pending' | 'active' | 'suspended' | 'rejected';
export type CertificateStatus = 'draft' | 'issued' | 'sent';

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  hotel_id?: string;
  created_at: string;
  updated_at: string;
}

export interface Hotel {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  package_type: PackageType;
  status: HotelStatus;
  logo_url?: string;
  white_label_enabled: boolean;
  co_branding_enabled: boolean;
  registration_date: string;
  approved_date?: string;
  approved_by?: string;
  created_at: string;
  updated_at: string;
}

export interface CertificateTemplate {
  id: string;
  name: string;
  description?: string;
  template_url: string;
  thumbnail_url?: string;
  package_type: PackageType;
  is_default: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Certificate {
  id: string;
  certificate_number: string;
  hotel_id: string;
  template_id?: string;
  guest_name: string;
  guest_email?: string;
  check_in_date?: string;
  check_out_date?: string;
  room_number?: string;
  nights_stayed?: number;
  water_saved: number;
  energy_saved: number;
  carbon_offset: number;
  trees_equivalent: number;
  personalized_message?: string;
  status: CertificateStatus;
  issued_by?: string;
  issued_at?: string;
  sent_at?: string;
  certificate_url?: string;
  created_at: string;
  updated_at: string;
}

export interface SustainabilityMetrics {
  id: string;
  hotel_id: string;
  metric_date: string;
  total_certificates: number;
  total_water_saved: number;
  total_energy_saved: number;
  total_carbon_offset: number;
  total_trees_equivalent: number;
  created_at: string;
  updated_at: string;
}
