// Email Service for sending certificates and notifications
// Note: This requires nodemailer to be installed
// npm install nodemailer @types/nodemailer

interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  password: string;
}

interface CertificateEmailData {
  guestName: string;
  guestEmail: string;
  hotelName: string;
  certificateNumber: string;
  checkInDate: string;
  checkOutDate: string;
  nightsStayed: number;
  waterSaved: number;
  energySaved: number;
  carbonOffset: number;
  treesEquivalent: number;
  personalizedMessage?: string;
}

// Email configuration from environment variables
export function getEmailConfig(): EmailConfig {
  return {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    password: process.env.SMTP_PASSWORD || '',
  };
}

// Generate certificate email HTML
export function generateCertificateEmailHTML(data: CertificateEmailData): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your Sustainability Certificate</title>
  <style>
    body {
      font-family: 'Poppins', sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
      color: white;
      padding: 30px;
      text-align: center;
      border-radius: 10px 10px 0 0;
    }
    .header h1 {
      margin: 0;
      font-size: 28px;
    }
    .content {
      background: white;
      padding: 30px;
      border: 1px solid #e5e7eb;
      border-top: none;
    }
    .certificate-box {
      background: #f0fdf4;
      border: 2px solid #22c55e;
      border-radius: 8px;
      padding: 20px;
      margin: 20px 0;
      text-align: center;
    }
    .certificate-number {
      font-size: 24px;
      font-weight: bold;
      color: #16a34a;
      margin: 10px 0;
    }
    .metrics {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
      margin: 20px 0;
    }
    .metric {
      background: #f9fafb;
      padding: 15px;
      border-radius: 8px;
      text-align: center;
    }
    .metric-value {
      font-size: 24px;
      font-weight: bold;
      color: #22c55e;
    }
    .metric-label {
      font-size: 12px;
      color: #6b7280;
      margin-top: 5px;
    }
    .message {
      background: #fffbeb;
      border-left: 4px solid #f59e0b;
      padding: 15px;
      margin: 20px 0;
      font-style: italic;
    }
    .footer {
      background: #f9fafb;
      padding: 20px;
      text-align: center;
      border-radius: 0 0 10px 10px;
      border: 1px solid #e5e7eb;
      border-top: none;
    }
    .footer p {
      margin: 5px 0;
      font-size: 14px;
      color: #6b7280;
    }
    .button {
      display: inline-block;
      background: #22c55e;
      color: white;
      padding: 12px 30px;
      text-decoration: none;
      border-radius: 6px;
      margin: 20px 0;
      font-weight: bold;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>🌿 Sustainability Certificate</h1>
    <p>Thank you for your commitment to sustainability!</p>
  </div>
  
  <div class="content">
    <p>Dear ${data.guestName},</p>
    
    <p>Thank you for staying with us at <strong>${data.hotelName}</strong>! We're delighted to present you with your personalized Sustainability Certificate, recognizing your contribution to our environmental efforts.</p>
    
    <div class="certificate-box">
      <div>📜 Certificate Number</div>
      <div class="certificate-number">${data.certificateNumber}</div>
      <p style="margin: 10px 0; color: #6b7280;">
        Stay Period: ${new Date(data.checkInDate).toLocaleDateString()} - ${new Date(data.checkOutDate).toLocaleDateString()}<br>
        ${data.nightsStayed} Night${data.nightsStayed > 1 ? 's' : ''}
      </p>
    </div>
    
    <h2 style="color: #16a34a; text-align: center;">Your Environmental Impact</h2>
    
    <div class="metrics">
      <div class="metric">
        <div class="metric-value">💧 ${data.waterSaved}</div>
        <div class="metric-label">Liters Water Saved</div>
      </div>
      <div class="metric">
        <div class="metric-value">⚡ ${data.energySaved}</div>
        <div class="metric-label">kWh Energy Saved</div>
      </div>
      <div class="metric">
        <div class="metric-value">🌍 ${data.carbonOffset}</div>
        <div class="metric-label">kg CO₂ Offset</div>
      </div>
      <div class="metric">
        <div class="metric-value">🌳 ${data.treesEquivalent.toFixed(1)}</div>
        <div class="metric-label">Trees Equivalent</div>
      </div>
    </div>
    
    ${data.personalizedMessage ? `
    <div class="message">
      <strong>Personal Message from ${data.hotelName}:</strong><br>
      ${data.personalizedMessage}
    </div>
    ` : ''}
    
    <p style="text-align: center;">
      <a href="#" class="button">View Full Certificate</a>
    </p>
    
    <p>Your sustainable choices during your stay have made a real difference. Together, we're creating a greener future!</p>
    
    <p>We hope to welcome you back soon.</p>
    
    <p>Warm regards,<br>
    <strong>${data.hotelName}</strong></p>
  </div>
  
  <div class="footer">
    <p><strong>Powered by Jecoluxe Impact Suite</strong></p>
    <p>Empowering hotels to showcase their sustainability impact</p>
    <p style="font-size: 12px; color: #9ca3af;">
      This email was sent to ${data.guestEmail}
    </p>
  </div>
</body>
</html>
  `;
}

// Generate plain text version
export function generateCertificateEmailText(data: CertificateEmailData): string {
  return `
Sustainability Certificate

Dear ${data.guestName},

Thank you for staying with us at ${data.hotelName}!

Certificate Number: ${data.certificateNumber}
Stay Period: ${new Date(data.checkInDate).toLocaleDateString()} - ${new Date(data.checkOutDate).toLocaleDateString()}
Nights Stayed: ${data.nightsStayed}

YOUR ENVIRONMENTAL IMPACT:
- Water Saved: ${data.waterSaved} liters
- Energy Saved: ${data.energySaved} kWh
- Carbon Offset: ${data.carbonOffset} kg CO₂
- Trees Equivalent: ${data.treesEquivalent.toFixed(1)}

${data.personalizedMessage ? `\nPersonal Message:\n${data.personalizedMessage}\n` : ''}

Your sustainable choices during your stay have made a real difference. Together, we're creating a greener future!

We hope to welcome you back soon.

Warm regards,
${data.hotelName}

---
Powered by Jecoluxe Impact Suite
This email was sent to ${data.guestEmail}
  `;
}

// Send certificate email (client-side API call)
export async function sendCertificateEmail(certificateId: string): Promise<boolean> {
  try {
    const response = await fetch('/api/send-certificate-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ certificateId }),
    });

    if (!response.ok) {
      throw new Error('Failed to send email');
    }

    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}

// Send bulk certificate emails
export async function sendBulkCertificateEmails(certificateIds: string[]): Promise<{
  sent: number;
  failed: number;
  errors: string[];
}> {
  const result = {
    sent: 0,
    failed: 0,
    errors: [] as string[],
  };

  for (const id of certificateIds) {
    try {
      const success = await sendCertificateEmail(id);
      if (success) {
        result.sent++;
      } else {
        result.failed++;
        result.errors.push(`Failed to send email for certificate ${id}`);
      }
    } catch (error: any) {
      result.failed++;
      result.errors.push(`Error sending email for certificate ${id}: ${error.message}`);
    }
  }

  return result;
}

// Welcome email template for new hotels
export function generateWelcomeEmailHTML(hotelName: string, adminName: string): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: 'Poppins', sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
    .content { background: white; padding: 30px; border: 1px solid #e5e7eb; }
    .button { display: inline-block; background: #22c55e; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="header">
    <h1>🎉 Welcome to Jecoluxe Impact Suite!</h1>
  </div>
  <div class="content">
    <p>Dear ${adminName},</p>
    <p>Welcome to <strong>Jecoluxe Impact Suite</strong>! We're thrilled to have <strong>${hotelName}</strong> join our community of sustainable hotels.</p>
    <p>Your account has been successfully created and is ready to use. You can now:</p>
    <ul>
      <li>✅ Generate sustainability certificates for your guests</li>
      <li>📊 Track your environmental impact</li>
      <li>📈 View detailed analytics and reports</li>
      <li>🎨 Customize certificate templates</li>
    </ul>
    <p style="text-align: center;">
      <a href="https://jecoluxe.com/login" class="button">Get Started</a>
    </p>
    <p>If you have any questions, our support team is here to help!</p>
    <p>Best regards,<br><strong>The Jecoluxe Team</strong></p>
  </div>
</body>
</html>
  `;
}

// Approval notification email
export function generateApprovalEmailHTML(hotelName: string, adminName: string): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: 'Poppins', sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
    .content { background: white; padding: 30px; border: 1px solid #e5e7eb; }
    .button { display: inline-block; background: #22c55e; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="header">
    <h1>✅ Your Account is Approved!</h1>
  </div>
  <div class="content">
    <p>Dear ${adminName},</p>
    <p>Great news! Your hotel <strong>${hotelName}</strong> has been approved and is now active on Jecoluxe Impact Suite.</p>
    <p>You can now start creating certificates and tracking your sustainability impact.</p>
    <p style="text-align: center;">
      <a href="https://jecoluxe.com/login" class="button">Access Dashboard</a>
    </p>
    <p>Thank you for joining us in making hospitality more sustainable!</p>
    <p>Best regards,<br><strong>The Jecoluxe Team</strong></p>
  </div>
</body>
</html>
  `;
}
