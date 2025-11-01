# 🗺️ Jecoluxe Impact Suite - Implementation Roadmap

## Phase 1 Completion Plan

---

## 📊 Current Status

**Overall Completion:** 75%
- ✅ Core Features: 90%
- ⚠️ Must-Have Features: 85%
- ❌ Nice-to-Have Features: 15%

---

## 🎯 WEEK 1-2: Critical Features

### 1. Bulk CSV/Excel Upload System ⭐⭐⭐

**Priority:** CRITICAL
**Estimated Time:** 2-3 days
**Complexity:** Medium

#### Implementation Steps:

**A. Install Dependencies**
```bash
npm install papaparse
npm install @types/papaparse --save-dev
npm install xlsx
```

**B. Create Upload Component**
- File: `/app/hotel/certificates/bulk-upload/page.tsx`
- Features:
  - Drag & drop interface
  - File validation (CSV/Excel only)
  - Preview before import
  - Progress indicator
  - Error handling

**C. CSV Parser**
- File: `/lib/csv-parser.ts`
- Functions:
  - `parseCSV(file)` - Parse CSV file
  - `validateData(rows)` - Validate each row
  - `transformData(rows)` - Transform to certificate format

**D. Bulk Creation Logic**
- File: `/lib/bulk-certificate.ts`
- Functions:
  - `createBulkCertificates(data, hotelId)`
  - `generateCertificateNumbers(count)`
  - `calculateMetrics(nights)`

**E. CSV Template**
- Create downloadable template
- Columns: Guest Name, Email, Check-in, Check-out, Room Number, Message
- Example data included

**Sample Code:**
```typescript
// /lib/csv-parser.ts
import Papa from 'papaparse';

export async function parseCSV(file: File) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      complete: (results) => resolve(results.data),
      error: (error) => reject(error)
    });
  });
}

export function validateRow(row: any) {
  const errors = [];
  if (!row.guest_name) errors.push('Guest name required');
  if (!row.guest_email) errors.push('Email required');
  if (!row.check_in) errors.push('Check-in date required');
  if (!row.check_out) errors.push('Check-out date required');
  return { valid: errors.length === 0, errors };
}
```

---

### 2. Email Delivery System ⭐⭐⭐

**Priority:** CRITICAL
**Estimated Time:** 3-4 days
**Complexity:** Medium-High

#### Implementation Steps:

**A. Install Dependencies**
```bash
npm install nodemailer
npm install @types/nodemailer --save-dev
npm install handlebars
```

**B. Email Configuration**
- File: `/lib/email-config.ts`
- SMTP settings in environment variables
- Email templates with Handlebars

**C. Email Templates**
- File: `/email-templates/certificate-email.html`
- Beautiful HTML email design
- Certificate details
- Download link
- Hotel branding

**D. Email Service**
- File: `/lib/email-service.ts`
- Functions:
  - `sendCertificateEmail(guest, certificate, hotel)`
  - `sendBulkEmails(certificates)`
  - `sendWelcomeEmail(hotel)`
  - `sendApprovalEmail(hotel)`

**E. Email Queue (Optional)**
- Background job processing
- Retry logic
- Delivery tracking

**Sample Code:**
```typescript
// /lib/email-service.ts
import nodemailer from 'nodemailer';
import Handlebars from 'handlebars';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

export async function sendCertificateEmail(
  guestEmail: string,
  guestName: string,
  certificateData: any,
  hotelName: string
) {
  const template = Handlebars.compile(emailTemplate);
  const html = template({ guestName, certificateData, hotelName });

  await transporter.sendMail({
    from: `"${hotelName}" <noreply@jecoluxe.com>`,
    to: guestEmail,
    subject: `Your Sustainability Certificate from ${hotelName}`,
    html,
  });
}
```

**Environment Variables:**
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

---

### 3. PDF Report Generation ⭐⭐⭐

**Priority:** HIGH
**Estimated Time:** 2-3 days
**Complexity:** Medium

#### Implementation Steps:

**A. Install Dependencies**
```bash
npm install jspdf
npm install jspdf-autotable
npm install html2canvas
```

**B. PDF Generator**
- File: `/lib/pdf-generator.ts`
- Functions:
  - `generateCertificatePDF(certificate)`
  - `generateMonthlyReportPDF(hotel, data)`
  - `generateImpactReportPDF(metrics)`

**C. PDF Templates**
- Certificate PDF design
- Report PDF design
- Charts and graphs
- Hotel branding

**D. Download Functionality**
- Download button on certificates
- Bulk download option
- Email attachment option

**Sample Code:**
```typescript
// /lib/pdf-generator.ts
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export function generateCertificatePDF(certificate: any, hotel: any) {
  const doc = new jsPDF('landscape');
  
  // Add hotel logo
  if (hotel.logo_url) {
    doc.addImage(hotel.logo_url, 'PNG', 20, 20, 40, 40);
  }
  
  // Title
  doc.setFontSize(32);
  doc.text('Sustainability Certificate', 150, 60, { align: 'center' });
  
  // Guest name
  doc.setFontSize(24);
  doc.text(certificate.guest_name, 150, 90, { align: 'center' });
  
  // Details
  doc.setFontSize(14);
  doc.text(`Certificate Number: ${certificate.certificate_number}`, 150, 110, { align: 'center' });
  doc.text(`Stay: ${certificate.check_in_date} to ${certificate.check_out_date}`, 150, 125, { align: 'center' });
  
  // Impact metrics
  doc.text(`Water Saved: ${certificate.water_saved} liters`, 50, 150);
  doc.text(`Energy Saved: ${certificate.energy_saved} kWh`, 50, 165);
  doc.text(`Carbon Offset: ${certificate.carbon_offset} kg CO₂`, 50, 180);
  
  return doc;
}

export function downloadPDF(doc: jsPDF, filename: string) {
  doc.save(filename);
}
```

---

## 🎯 WEEK 3-4: Important Enhancements

### 4. White-label & Co-branding UI ⭐⭐

**Priority:** HIGH
**Estimated Time:** 2-3 days
**Complexity:** Medium

#### Implementation Steps:

**A. Logo Upload**
- File: `/app/hotel/settings/branding/page.tsx`
- Supabase Storage integration
- Image upload component
- Preview functionality

**B. Branding Settings**
- Primary color picker
- Secondary color picker
- Font selection
- Logo position

**C. Certificate Preview**
- Live preview with branding
- Template selection
- Customization options

**Sample Code:**
```typescript
// Logo upload component
async function handleLogoUpload(file: File) {
  const { data, error } = await supabase.storage
    .from('hotel-logos')
    .upload(`${hotelId}/${file.name}`, file);
  
  if (error) throw error;
  
  const { data: { publicUrl } } = supabase.storage
    .from('hotel-logos')
    .getPublicUrl(data.path);
  
  await supabase
    .from('hotels')
    .update({ logo_url: publicUrl })
    .eq('id', hotelId);
}
```

---

### 5. Automated Certificate Generation ⭐⭐

**Priority:** HIGH
**Estimated Time:** 2-3 days
**Complexity:** Medium

#### Implementation Steps:

**A. Check-out Trigger**
- API endpoint: `/api/checkout`
- Webhook from PMS (future)
- Manual trigger option

**B. Auto-generation Logic**
- Detect check-out
- Fetch guest data
- Calculate metrics
- Generate certificate
- Send email

**C. Settings**
- Enable/disable automation
- Email template selection
- Notification preferences

**Sample Code:**
```typescript
// /api/checkout/route.ts
export async function POST(request: Request) {
  const { guestEmail, checkInDate, checkOutDate, hotelId } = await request.json();
  
  // Calculate nights
  const nights = calculateNights(checkInDate, checkOutDate);
  
  // Calculate metrics
  const metrics = {
    water_saved: nights * 150,
    energy_saved: nights * 25,
    carbon_offset: nights * 15,
    trees_equivalent: nights * 0.5,
  };
  
  // Generate certificate
  const certificate = await createCertificate({
    hotel_id: hotelId,
    guest_email: guestEmail,
    check_in_date: checkInDate,
    check_out_date: checkOutDate,
    ...metrics,
    status: 'issued',
  });
  
  // Send email
  await sendCertificateEmail(guestEmail, certificate);
  
  return Response.json({ success: true, certificate });
}
```

---

### 6. Multi-language Support ⭐⭐

**Priority:** MEDIUM-HIGH
**Estimated Time:** 4-5 days
**Complexity:** High

#### Implementation Steps:

**A. Install Dependencies**
```bash
npm install next-intl
```

**B. Translation Files**
- `/messages/en.json` - English
- `/messages/ar.json` - Arabic
- All UI text translated

**C. Language Switcher**
- Dropdown in header
- Save preference
- RTL support for Arabic

**D. RTL CSS**
- Mirror layout for Arabic
- Text alignment
- Icon positions

**Sample Structure:**
```json
// /messages/en.json
{
  "dashboard": {
    "title": "Dashboard",
    "welcome": "Welcome back",
    "stats": {
      "certificates": "Total Certificates",
      "water": "Water Saved",
      "energy": "Energy Saved"
    }
  }
}

// /messages/ar.json
{
  "dashboard": {
    "title": "لوحة التحكم",
    "welcome": "مرحبا بعودتك",
    "stats": {
      "certificates": "إجمالي الشهادات",
      "water": "المياه المحفوظة",
      "energy": "الطاقة المحفوظة"
    }
  }
}
```

---

## 🎯 WEEK 5-6: Additional Features

### 7. Billing & Subscription Management ⭐

**Priority:** MEDIUM
**Estimated Time:** 5-7 days
**Complexity:** High

#### Implementation Steps:

**A. Install Stripe**
```bash
npm install stripe @stripe/stripe-js
```

**B. Subscription Plans**
- Create Stripe products
- Basic plan: $99/month
- Premium plan: $299/month

**C. Payment Flow**
- Checkout page
- Payment processing
- Subscription activation
- Invoice generation

**D. Billing Dashboard**
- View current plan
- Payment history
- Invoices
- Upgrade/downgrade

---

### 8. Enhanced System Settings ⭐

**Priority:** LOW-MEDIUM
**Estimated Time:** 2-3 days
**Complexity:** Low

#### Implementation Steps:

**A. Language Configuration**
- Default language setting
- Available languages
- Date format preferences

**B. Integration Settings**
- API keys management
- Webhook URLs
- PMS connection settings

**C. Notification Rules**
- Email notifications
- SMS notifications (future)
- Notification frequency
- Alert thresholds

---

## 📅 DETAILED TIMELINE

### Week 1
- **Days 1-2:** Bulk CSV Upload
- **Days 3-5:** Email Delivery System

### Week 2
- **Days 1-2:** PDF Report Generation
- **Days 3-5:** Testing & Bug Fixes

### Week 3
- **Days 1-3:** White-label & Co-branding UI
- **Days 4-5:** Automated Certificate Generation

### Week 4
- **Days 1-5:** Multi-language Support
- Testing & Refinement

### Week 5-6
- **Days 1-4:** Billing & Subscription
- **Days 5-7:** Enhanced Settings
- **Days 8-10:** Final Testing & Documentation

---

## 🎯 SUCCESS CRITERIA

### Week 2 Milestone
- ✅ Bulk upload working
- ✅ Emails sending automatically
- ✅ PDF reports downloadable

### Week 4 Milestone
- ✅ White-label functional
- ✅ Auto-generation working
- ✅ Arabic language available

### Week 6 Milestone
- ✅ Payment processing live
- ✅ All settings functional
- ✅ 95% Phase 1 complete

---

## 📊 RESOURCE REQUIREMENTS

### Development
- 1 Full-stack Developer
- 6 weeks full-time
- Or 2 developers for 3 weeks

### Tools & Services
- Supabase (existing)
- SMTP service (Gmail/SendGrid)
- Stripe account
- Translation service (optional)

### Budget Estimate
- Development: $12,000 - $18,000
- Services: $100-200/month
- Total: ~$15,000 for Phase 1 completion

---

## 🚀 DEPLOYMENT STRATEGY

### Testing Environment
- Staging server
- Test data
- Beta users (2-3 hotels)

### Production Rollout
- Week 1-2: Deploy critical features
- Week 3-4: Deploy enhancements
- Week 5-6: Deploy additional features
- Gradual rollout to all hotels

---

## 📝 DOCUMENTATION UPDATES

### User Documentation
- Bulk upload guide
- Email settings guide
- Branding customization guide
- Multi-language guide

### Technical Documentation
- API documentation
- Integration guide
- Deployment guide
- Troubleshooting guide

---

## ✅ COMPLETION CHECKLIST

### Critical Features
- [ ] Bulk CSV/Excel upload
- [ ] Email delivery system
- [ ] PDF report generation

### Important Enhancements
- [ ] White-label UI
- [ ] Co-branding UI
- [ ] Automated certificate generation
- [ ] Multi-language support

### Additional Features
- [ ] Billing & subscription
- [ ] Enhanced system settings
- [ ] Payment gateway integration

### Testing & QA
- [ ] Unit tests
- [ ] Integration tests
- [ ] User acceptance testing
- [ ] Performance testing

### Documentation
- [ ] User guides updated
- [ ] API documentation complete
- [ ] Deployment guide ready
- [ ] Training materials prepared

---

**Last Updated:** October 2025
**Version:** 1.0.0
**Status:** Ready for Implementation
