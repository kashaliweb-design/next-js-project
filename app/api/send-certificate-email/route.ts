// API Route to send certificate email
// This is a server-side route that uses nodemailer

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { generateCertificateEmailHTML, generateCertificateEmailText, getEmailConfig } from '@/lib/email-service';

// Initialize Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: NextRequest) {
  try {
    const { certificateId } = await request.json();

    if (!certificateId) {
      return NextResponse.json(
        { error: 'Certificate ID is required' },
        { status: 400 }
      );
    }

    // Fetch certificate with hotel details
    const { data: certificate, error: certError } = await supabase
      .from('certificates')
      .select(`
        *,
        hotels (
          name,
          email
        )
      `)
      .eq('id', certificateId)
      .single();

    if (certError || !certificate) {
      return NextResponse.json(
        { error: 'Certificate not found' },
        { status: 404 }
      );
    }

    // Prepare email data
    const emailData = {
      guestName: certificate.guest_name,
      guestEmail: certificate.guest_email,
      hotelName: certificate.hotels.name,
      certificateNumber: certificate.certificate_number,
      checkInDate: certificate.check_in_date,
      checkOutDate: certificate.check_out_date,
      nightsStayed: certificate.nights_stayed,
      waterSaved: certificate.water_saved,
      energySaved: certificate.energy_saved,
      carbonOffset: certificate.carbon_offset,
      treesEquivalent: certificate.trees_equivalent,
      personalizedMessage: certificate.personalized_message,
    };

    // Generate email HTML and text
    const htmlContent = generateCertificateEmailHTML(emailData);
    const textContent = generateCertificateEmailText(emailData);

    // Check if nodemailer is available
    try {
      const nodemailer = require('nodemailer');
      const config = getEmailConfig();

      // Create transporter
      const transporter = nodemailer.createTransport({
        host: config.host,
        port: config.port,
        secure: config.secure,
        auth: {
          user: config.user,
          pass: config.password,
        },
      });

      // Send email
      await transporter.sendMail({
        from: `"${certificate.hotels.name}" <${config.user}>`,
        to: certificate.guest_email,
        subject: `Your Sustainability Certificate from ${certificate.hotels.name}`,
        text: textContent,
        html: htmlContent,
      });

      // Update certificate status
      await supabase
        .from('certificates')
        .update({ 
          status: 'sent',
          sent_at: new Date().toISOString()
        })
        .eq('id', certificateId);

      return NextResponse.json({
        success: true,
        message: 'Email sent successfully',
      });
    } catch (emailError: any) {
      // If nodemailer is not installed or email fails
      console.error('Email sending error:', emailError);
      
      // Return success but with a note that email couldn't be sent
      return NextResponse.json({
        success: false,
        error: 'Email service not configured. Please install nodemailer and configure SMTP settings.',
        details: emailError.message,
      }, { status: 500 });
    }
  } catch (error: any) {
    console.error('Error in send-certificate-email API:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}
