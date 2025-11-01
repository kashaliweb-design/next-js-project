# 🚀 Jecoluxe Impact Suite - Deployment Guide

Complete guide for deploying your application to production.

---

## 📋 Table of Contents

1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Environment Setup](#environment-setup)
3. [Vercel Deployment](#vercel-deployment)
4. [Netlify Deployment](#netlify-deployment)
5. [Railway Deployment](#railway-deployment)
6. [Custom Server Deployment](#custom-server-deployment)
7. [Database Migration](#database-migration)
8. [Post-Deployment](#post-deployment)
9. [Monitoring](#monitoring)
10. [Troubleshooting](#troubleshooting)

---

## ✅ Pre-Deployment Checklist

### Code Review
- [ ] All features tested locally
- [ ] No console errors
- [ ] TypeScript compilation successful
- [ ] ESLint warnings resolved
- [ ] Build completes without errors

### Environment Variables
- [ ] `.env.local` configured
- [ ] Supabase credentials ready
- [ ] No sensitive data in code
- [ ] `.env.local` in `.gitignore`

### Database
- [ ] Schema deployed to Supabase
- [ ] Super admin user created
- [ ] Test data added (optional)
- [ ] RLS policies configured

### Testing
- [ ] Login/logout works
- [ ] Registration works
- [ ] Certificate creation works
- [ ] Reports generate correctly
- [ ] All dashboards accessible

---

## ⚙️ Environment Setup

### Required Environment Variables

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# Optional: Analytics
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX

# Optional: Email Service
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

### Get Supabase Credentials

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Go to **Settings** → **API**
4. Copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## 🔷 Vercel Deployment (Recommended)

### Why Vercel?
- ✅ Built by Next.js creators
- ✅ Zero configuration
- ✅ Automatic HTTPS
- ✅ Global CDN
- ✅ Free tier available

### Step 1: Prepare Repository

```bash
# Initialize Git (if not already)
git init

# Add all files
git add .

# Commit
git commit -m "Initial deployment"

# Create GitHub repository and push
git remote add origin https://github.com/yourusername/jecoluxe.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy to Vercel

**Option A: Via Vercel Dashboard**

1. Go to [vercel.com](https://vercel.com)
2. Click **"Add New Project"**
3. Import your GitHub repository
4. Configure project:
   - **Framework Preset:** Next.js
   - **Root Directory:** ./
   - **Build Command:** `npm run build`
   - **Output Directory:** .next

5. Add Environment Variables:
   ```
   NEXT_PUBLIC_SUPABASE_URL = https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY = your-anon-key
   ```

6. Click **"Deploy"**

**Option B: Via Vercel CLI**

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel

# Follow prompts
# Set up and deploy: Yes
# Which scope: Your account
# Link to existing project: No
# Project name: jecoluxe-impact-suite
# Directory: ./
# Override settings: No

# Add environment variables
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY

# Deploy to production
vercel --prod
```

### Step 3: Configure Domain (Optional)

1. Go to project settings
2. Click **"Domains"**
3. Add your custom domain
4. Update DNS records as instructed

### Vercel Environment Variables

```bash
# Production
vercel env add NEXT_PUBLIC_SUPABASE_URL production

# Preview
vercel env add NEXT_PUBLIC_SUPABASE_URL preview

# Development
vercel env add NEXT_PUBLIC_SUPABASE_URL development
```

---

## 🟦 Netlify Deployment

### Step 1: Prepare for Netlify

Create `netlify.toml`:

```toml
[build]
  command = "npm run build"
  publish = ".next"

[[plugins]]
  package = "@netlify/plugin-nextjs"

[build.environment]
  NODE_VERSION = "18"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### Step 2: Deploy

**Option A: Via Netlify Dashboard**

1. Go to [netlify.com](https://netlify.com)
2. Click **"Add new site"** → **"Import an existing project"**
3. Connect to GitHub
4. Select repository
5. Configure build settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `.next`
6. Add environment variables
7. Click **"Deploy site"**

**Option B: Via Netlify CLI**

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Initialize
netlify init

# Deploy
netlify deploy --prod
```

---

## 🚂 Railway Deployment

### Step 1: Create Railway Project

1. Go to [railway.app](https://railway.app)
2. Click **"New Project"**
3. Select **"Deploy from GitHub repo"**
4. Choose your repository

### Step 2: Configure

1. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

2. Railway will auto-detect Next.js and deploy

### Step 3: Custom Domain

1. Go to **Settings** → **Domains**
2. Add custom domain
3. Update DNS records

---

## 🖥️ Custom Server Deployment

### Using PM2 (Production)

```bash
# Install PM2
npm install -g pm2

# Build application
npm run build

# Start with PM2
pm2 start npm --name "jecoluxe" -- start

# Save PM2 configuration
pm2 save

# Setup PM2 startup
pm2 startup
```

### Using Docker

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
      - NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY}
    restart: unless-stopped
```

Deploy:

```bash
# Build image
docker-compose build

# Start container
docker-compose up -d

# View logs
docker-compose logs -f
```

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## 🗄️ Database Migration

### Production Database Setup

1. **Create Production Supabase Project**
   - Go to Supabase Dashboard
   - Create new project for production
   - Note credentials

2. **Run Schema Migration**
   ```sql
   -- In Supabase SQL Editor
   -- Copy and run supabase-schema.sql
   ```

3. **Create Super Admin**
   ```sql
   -- Run create-admin-user.sql
   ```

4. **Verify Tables**
   ```sql
   SELECT table_name 
   FROM information_schema.tables 
   WHERE table_schema = 'public';
   ```

### Data Migration (Optional)

```bash
# Export from development
pg_dump -h dev-host -U postgres -d dev_db > backup.sql

# Import to production
psql -h prod-host -U postgres -d prod_db < backup.sql
```

---

## 📊 Post-Deployment

### 1. Verify Deployment

- [ ] Visit production URL
- [ ] Test login
- [ ] Test registration
- [ ] Create test certificate
- [ ] Check all dashboards
- [ ] Test on mobile devices

### 2. Configure DNS

```
Type    Name    Value                   TTL
A       @       76.76.21.21            Auto
CNAME   www     your-app.vercel.app    Auto
```

### 3. Enable HTTPS

- Vercel/Netlify: Automatic
- Custom server: Use Let's Encrypt

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

### 4. Setup Monitoring

**Vercel Analytics:**
```bash
npm install @vercel/analytics
```

Add to `app/layout.tsx`:
```typescript
import { Analytics } from '@vercel/analytics/react';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
```

---

## 📈 Monitoring

### Performance Monitoring

**Vercel Speed Insights:**
```bash
npm install @vercel/speed-insights
```

**Google Analytics:**
```typescript
// Add to layout.tsx
<Script
  src="https://www.googletagmanager.com/gtag/js?id=GA_ID"
  strategy="afterInteractive"
/>
```

### Error Tracking

**Sentry Setup:**
```bash
npm install @sentry/nextjs

npx @sentry/wizard -i nextjs
```

### Uptime Monitoring

Use services like:
- UptimeRobot
- Pingdom
- StatusCake

---

## 🐛 Troubleshooting

### Build Fails

```bash
# Clear cache
rm -rf .next node_modules
npm install
npm run build
```

### Environment Variables Not Working

```bash
# Vercel: Check environment variables
vercel env ls

# Netlify: Check build logs
netlify build --debug
```

### Database Connection Issues

1. Check Supabase project status
2. Verify environment variables
3. Check RLS policies
4. Review Supabase logs

### 404 Errors

- Check `next.config.js`
- Verify routes exist
- Check build output

### Slow Performance

1. Enable caching
2. Optimize images
3. Use CDN
4. Enable compression

---

## 🔐 Security Checklist

- [ ] HTTPS enabled
- [ ] Environment variables secured
- [ ] RLS policies active
- [ ] CORS configured
- [ ] Rate limiting enabled
- [ ] Security headers set
- [ ] Regular backups scheduled

---

## 📝 Deployment Checklist

### Before Deployment
- [ ] Code reviewed
- [ ] Tests passing
- [ ] Build successful
- [ ] Environment variables ready
- [ ] Database migrated

### During Deployment
- [ ] Deploy to staging first
- [ ] Test staging environment
- [ ] Deploy to production
- [ ] Verify production

### After Deployment
- [ ] Monitor logs
- [ ] Check analytics
- [ ] Test critical paths
- [ ] Update documentation
- [ ] Notify team

---

## 🎯 Best Practices

1. **Use Staging Environment**
   - Test before production
   - Mirror production setup

2. **Automate Deployments**
   - Use CI/CD pipelines
   - Automatic testing

3. **Monitor Everything**
   - Errors
   - Performance
   - User behavior

4. **Regular Backups**
   - Database backups
   - Code backups
   - Configuration backups

5. **Security Updates**
   - Keep dependencies updated
   - Regular security audits
   - Monitor vulnerabilities

---

## 📞 Support

Need help with deployment?
- Email: devops@jecoluxe.com
- Documentation: Check README files
- Community: GitHub Discussions

---

**Last Updated:** October 2025
**Version:** 1.0.0
