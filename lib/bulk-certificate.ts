// Bulk certificate creation logic

import { supabase } from './supabase';
import { calculateNights, calculateMetrics } from './csv-parser';

interface CertificateData {
  guest_name: string;
  guest_email: string;
  check_in_date: string;
  check_out_date: string;
  room_number?: string;
  personalized_message?: string;
}

interface BulkCreateResult {
  success: boolean;
  created: number;
  failed: number;
  errors: string[];
  certificates: any[];
}

export async function generateCertificateNumber(hotelId: string): Promise<string> {
  // Get the count of certificates for this hotel
  const { count } = await supabase
    .from('certificates')
    .select('*', { count: 'exact', head: true })
    .eq('hotel_id', hotelId);

  const certificateCount = (count || 0) + 1;
  const year = new Date().getFullYear();
  const paddedNumber = certificateCount.toString().padStart(4, '0');
  
  return `JEC-${year}-${paddedNumber}`;
}

export async function createBulkCertificates(
  certificates: CertificateData[],
  hotelId: string,
  templateId: string
): Promise<BulkCreateResult> {
  const result: BulkCreateResult = {
    success: true,
    created: 0,
    failed: 0,
    errors: [],
    certificates: []
  };

  for (let i = 0; i < certificates.length; i++) {
    try {
      const cert = certificates[i];
      
      // Calculate nights and metrics
      const nights = calculateNights(cert.check_in_date, cert.check_out_date);
      const metrics = calculateMetrics(nights);
      
      // Generate certificate number
      const certificateNumber = await generateCertificateNumber(hotelId);
      
      // Create certificate
      const { data, error } = await supabase
        .from('certificates')
        .insert({
          hotel_id: hotelId,
          template_id: templateId,
          certificate_number: certificateNumber,
          guest_name: cert.guest_name,
          guest_email: cert.guest_email,
          check_in_date: cert.check_in_date,
          check_out_date: cert.check_out_date,
          nights_stayed: nights,
          water_saved: metrics.water_saved,
          energy_saved: metrics.energy_saved,
          carbon_offset: metrics.carbon_offset,
          trees_equivalent: metrics.trees_equivalent,
          personalized_message: cert.personalized_message || '',
          status: 'issued',
          issued_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) {
        result.failed++;
        result.errors.push(`Row ${i + 1} (${cert.guest_name}): ${error.message}`);
      } else {
        result.created++;
        result.certificates.push(data);
      }
    } catch (error: any) {
      result.failed++;
      result.errors.push(`Row ${i + 1}: ${error.message}`);
    }
  }

  result.success = result.failed === 0;
  
  return result;
}

export async function updateHotelMetrics(hotelId: string) {
  // Get all certificates for this hotel
  const { data: certificates } = await supabase
    .from('certificates')
    .select('water_saved, energy_saved, carbon_offset, trees_equivalent')
    .eq('hotel_id', hotelId);

  if (!certificates) return;

  // Calculate totals
  const totals = certificates.reduce(
    (acc, cert) => ({
      total_water_saved: acc.total_water_saved + (cert.water_saved || 0),
      total_energy_saved: acc.total_energy_saved + (cert.energy_saved || 0),
      total_carbon_offset: acc.total_carbon_offset + (cert.carbon_offset || 0),
      total_trees_equivalent: acc.total_trees_equivalent + (cert.trees_equivalent || 0)
    }),
    {
      total_water_saved: 0,
      total_energy_saved: 0,
      total_carbon_offset: 0,
      total_trees_equivalent: 0
    }
  );

  // Update or insert sustainability metrics
  const { data: existing } = await supabase
    .from('sustainability_metrics')
    .select('id')
    .eq('hotel_id', hotelId)
    .single();

  if (existing) {
    await supabase
      .from('sustainability_metrics')
      .update(totals)
      .eq('hotel_id', hotelId);
  } else {
    await supabase
      .from('sustainability_metrics')
      .insert({
        hotel_id: hotelId,
        ...totals
      });
  }
}
