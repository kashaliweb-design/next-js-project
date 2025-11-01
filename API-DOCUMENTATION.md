# 🔌 Jecoluxe Impact Suite - API Documentation

## Overview

This document provides comprehensive API documentation for the Jecoluxe Impact Suite platform. All API interactions are handled through Supabase client-side SDK.

---

## 📋 Table of Contents

1. [Authentication](#authentication)
2. [Users](#users)
3. [Hotels](#hotels)
4. [Certificates](#certificates)
5. [Templates](#templates)
6. [Reports](#reports)
7. [Error Handling](#error-handling)
8. [Rate Limiting](#rate-limiting)

---

## 🔐 Authentication

### Login

**Endpoint:** `supabase.auth.signInWithPassword()`

**Method:** POST

**Request:**
```typescript
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password123'
});
```

**Response:**
```typescript
{
  data: {
    user: {
      id: 'uuid',
      email: 'user@example.com',
      created_at: '2024-01-01T00:00:00Z'
    },
    session: {
      access_token: 'jwt_token',
      refresh_token: 'refresh_token'
    }
  },
  error: null
}
```

**Error Codes:**
- `400` - Invalid credentials
- `422` - Validation error
- `500` - Server error

---

### Register

**Endpoint:** `supabase.auth.signUp()`

**Method:** POST

**Request:**
```typescript
const { data, error } = await supabase.auth.signUp({
  email: 'newuser@example.com',
  password: 'securepassword',
  options: {
    data: {
      full_name: 'John Doe',
      hotel_name: 'Luxury Resort'
    }
  }
});
```

**Response:**
```typescript
{
  data: {
    user: {
      id: 'uuid',
      email: 'newuser@example.com'
    }
  },
  error: null
}
```

---

### Logout

**Endpoint:** `supabase.auth.signOut()`

**Method:** POST

**Request:**
```typescript
const { error } = await supabase.auth.signOut();
```

---

### Get Session

**Endpoint:** `supabase.auth.getSession()`

**Method:** GET

**Request:**
```typescript
const { data: { session }, error } = await supabase.auth.getSession();
```

**Response:**
```typescript
{
  data: {
    session: {
      user: { ... },
      access_token: 'jwt_token'
    }
  }
}
```

---

## 👥 Users

### Get Current User

**Table:** `users`

**Request:**
```typescript
const { data: user, error } = await supabase
  .from('users')
  .select('*')
  .eq('id', userId)
  .single();
```

**Response:**
```typescript
{
  id: 'uuid',
  email: 'user@example.com',
  full_name: 'John Doe',
  role: 'hotel_admin',
  hotel_id: 'hotel_uuid',
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z'
}
```

---

### Get All Users (Super Admin)

**Request:**
```typescript
const { data: users, error } = await supabase
  .from('users')
  .select(`
    *,
    hotels (
      name,
      email
    )
  `)
  .order('created_at', { ascending: false });
```

**Response:**
```typescript
[
  {
    id: 'uuid',
    email: 'user@example.com',
    full_name: 'John Doe',
    role: 'hotel_admin',
    hotel_id: 'hotel_uuid',
    hotels: {
      name: 'Luxury Resort',
      email: 'hotel@example.com'
    }
  }
]
```

---

### Update User

**Request:**
```typescript
const { data, error } = await supabase
  .from('users')
  .update({
    full_name: 'John Updated',
    updated_at: new Date().toISOString()
  })
  .eq('id', userId);
```

---

## 🏨 Hotels

### Get All Hotels

**Request:**
```typescript
const { data: hotels, error } = await supabase
  .from('hotels')
  .select('*')
  .order('created_at', { ascending: false });
```

**Response:**
```typescript
[
  {
    id: 'uuid',
    name: 'Luxury Resort Dubai',
    email: 'hotel@example.com',
    phone: '+971 12 345 6789',
    address: '123 Beach Road',
    city: 'Dubai',
    country: 'UAE',
    package_type: 'premium',
    status: 'active',
    logo_url: null,
    white_label_enabled: false,
    co_branding_enabled: true,
    registration_date: '2024-01-01T00:00:00Z',
    approved_date: '2024-01-02T00:00:00Z',
    approved_by: 'admin_uuid',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  }
]
```

---

### Get Single Hotel

**Request:**
```typescript
const { data: hotel, error } = await supabase
  .from('hotels')
  .select('*')
  .eq('id', hotelId)
  .single();
```

---

### Create Hotel

**Request:**
```typescript
const { data, error } = await supabase
  .from('hotels')
  .insert({
    name: 'New Hotel',
    email: 'newhotel@example.com',
    phone: '+971 12 345 6789',
    address: '123 Street',
    city: 'Dubai',
    country: 'UAE',
    package_type: 'basic',
    status: 'pending'
  });
```

---

### Update Hotel

**Request:**
```typescript
const { data, error } = await supabase
  .from('hotels')
  .update({
    status: 'active',
    approved_date: new Date().toISOString(),
    approved_by: adminUserId
  })
  .eq('id', hotelId);
```

---

### Approve Hotel

**Request:**
```typescript
const { data, error } = await supabase
  .from('hotels')
  .update({
    status: 'active',
    approved_date: new Date().toISOString(),
    approved_by: adminUserId
  })
  .eq('id', hotelId);
```

---

### Suspend Hotel

**Request:**
```typescript
const { data, error } = await supabase
  .from('hotels')
  .update({
    status: 'suspended'
  })
  .eq('id', hotelId);
```

---

### Change Package

**Request:**
```typescript
const { data, error } = await supabase
  .from('hotels')
  .update({
    package_type: 'premium'
  })
  .eq('id', hotelId);
```

---

## 🎖️ Certificates

### Get All Certificates (Hotel-specific)

**Request:**
```typescript
const { data: certificates, error } = await supabase
  .from('certificates')
  .select('*')
  .eq('hotel_id', hotelId)
  .order('created_at', { ascending: false });
```

**Response:**
```typescript
[
  {
    id: 'uuid',
    hotel_id: 'hotel_uuid',
    certificate_number: 'JEC-2024-001',
    guest_name: 'Jane Smith',
    guest_email: 'jane@example.com',
    check_in_date: '2024-01-01',
    check_out_date: '2024-01-05',
    nights_stayed: 4,
    water_saved: 600,
    energy_saved: 100,
    carbon_offset: 60,
    trees_equivalent: 2,
    personalized_message: 'Thank you for staying with us!',
    status: 'issued',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  }
]
```

---

### Get Single Certificate

**Request:**
```typescript
const { data: certificate, error } = await supabase
  .from('certificates')
  .select('*')
  .eq('id', certificateId)
  .single();
```

---

### Create Certificate

**Request:**
```typescript
const { data, error } = await supabase
  .from('certificates')
  .insert({
    hotel_id: hotelId,
    certificate_number: generateCertificateNumber(),
    guest_name: 'Jane Smith',
    guest_email: 'jane@example.com',
    check_in_date: '2024-01-01',
    check_out_date: '2024-01-05',
    nights_stayed: 4,
    water_saved: 600,
    energy_saved: 100,
    carbon_offset: 60,
    trees_equivalent: 2,
    personalized_message: 'Thank you!',
    status: 'issued'
  });
```

---

### Update Certificate

**Request:**
```typescript
const { data, error } = await supabase
  .from('certificates')
  .update({
    status: 'sent',
    updated_at: new Date().toISOString()
  })
  .eq('id', certificateId);
```

---

### Delete Certificate

**Request:**
```typescript
const { data, error } = await supabase
  .from('certificates')
  .delete()
  .eq('id', certificateId);
```

---

### Search Certificates

**Request:**
```typescript
const { data: certificates, error } = await supabase
  .from('certificates')
  .select('*')
  .eq('hotel_id', hotelId)
  .or(`guest_name.ilike.%${searchTerm}%,guest_email.ilike.%${searchTerm}%,certificate_number.ilike.%${searchTerm}%`);
```

---

### Filter by Status

**Request:**
```typescript
const { data: certificates, error } = await supabase
  .from('certificates')
  .select('*')
  .eq('hotel_id', hotelId)
  .eq('status', 'issued');
```

---

## 📜 Templates

### Get All Templates

**Request:**
```typescript
const { data: templates, error } = await supabase
  .from('certificate_templates')
  .select('*')
  .eq('is_active', true)
  .order('created_at', { ascending: false });
```

**Response:**
```typescript
[
  {
    id: 'uuid',
    name: 'Jecoluxe Classic',
    description: 'Default Jecoluxe branded certificate',
    template_url: '/templates/classic.html',
    thumbnail_url: '/templates/classic-thumb.jpg',
    package_type: 'basic',
    is_default: true,
    is_active: true,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  }
]
```

---

### Get Templates by Package

**Request:**
```typescript
const { data: templates, error } = await supabase
  .from('certificate_templates')
  .select('*')
  .eq('package_type', 'premium')
  .eq('is_active', true);
```

---

### Toggle Template Status

**Request:**
```typescript
const { data, error } = await supabase
  .from('certificate_templates')
  .update({
    is_active: !currentStatus
  })
  .eq('id', templateId);
```

---

## 📊 Reports

### Get Sustainability Metrics

**Request:**
```typescript
const { data: metrics, error } = await supabase
  .from('sustainability_metrics')
  .select('*')
  .eq('hotel_id', hotelId)
  .order('year', { ascending: false })
  .order('month', { ascending: false });
```

**Response:**
```typescript
[
  {
    id: 'uuid',
    hotel_id: 'hotel_uuid',
    month: 10,
    year: 2024,
    total_certificates: 50,
    total_water_saved: 7500,
    total_energy_saved: 1250,
    total_carbon_offset: 750,
    created_at: '2024-10-01T00:00:00Z',
    updated_at: '2024-10-31T00:00:00Z'
  }
]
```

---

### Get Monthly Report

**Request:**
```typescript
const { data: certificates, error } = await supabase
  .from('certificates')
  .select('*')
  .eq('hotel_id', hotelId)
  .gte('created_at', startDate)
  .lte('created_at', endDate);

// Calculate totals
const totalWater = certificates.reduce((sum, cert) => sum + cert.water_saved, 0);
const totalEnergy = certificates.reduce((sum, cert) => sum + cert.energy_saved, 0);
const totalCarbon = certificates.reduce((sum, cert) => sum + cert.carbon_offset, 0);
```

---

## ❌ Error Handling

### Error Response Format

```typescript
{
  error: {
    message: 'Error description',
    code: 'ERROR_CODE',
    details: 'Additional details'
  }
}
```

### Common Error Codes

| Code | Description | Solution |
|------|-------------|----------|
| `PGRST116` | Row not found | Check if record exists |
| `23505` | Unique constraint violation | Use different value |
| `23503` | Foreign key violation | Ensure referenced record exists |
| `42501` | Insufficient privileges | Check RLS policies |
| `42P01` | Table does not exist | Run schema migration |

### Error Handling Example

```typescript
try {
  const { data, error } = await supabase
    .from('certificates')
    .select('*');
  
  if (error) {
    console.error('Supabase error:', error);
    throw new Error(error.message);
  }
  
  return data;
} catch (error) {
  console.error('Caught error:', error);
  // Handle error appropriately
}
```

---

## ⏱️ Rate Limiting

### Supabase Limits

**Free Tier:**
- 500 MB database
- 1 GB bandwidth
- 50,000 monthly active users
- 2 GB file storage

**Pro Tier:**
- 8 GB database
- 50 GB bandwidth
- 100,000 monthly active users
- 100 GB file storage

### Best Practices

1. **Implement Caching**
```typescript
// Cache frequently accessed data
const cachedData = localStorage.getItem('hotels');
if (cachedData) {
  return JSON.parse(cachedData);
}
```

2. **Use Pagination**
```typescript
const { data, error } = await supabase
  .from('certificates')
  .select('*')
  .range(0, 49); // First 50 records
```

3. **Batch Operations**
```typescript
// Instead of multiple inserts
const { data, error } = await supabase
  .from('certificates')
  .insert([cert1, cert2, cert3]); // Batch insert
```

---

## 🔒 Security

### Row Level Security (RLS)

**Enable RLS:**
```sql
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;
```

**Create Policy:**
```sql
CREATE POLICY "Users can view own hotel certificates"
ON certificates
FOR SELECT
USING (
  hotel_id IN (
    SELECT hotel_id FROM users WHERE id = auth.uid()
  )
);
```

### Authentication Headers

All requests automatically include:
```
Authorization: Bearer <jwt_token>
apikey: <supabase_anon_key>
```

---

## 📚 Additional Resources

- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Next.js API Routes](https://nextjs.org/docs/api-routes/introduction)

---

## 🆘 Support

For API support:
- Email: api-support@jecoluxe.com
- Documentation: Check project README files
- Supabase Dashboard: Monitor queries and errors

---

**Last Updated:** October 2025
**Version:** 1.0.0
