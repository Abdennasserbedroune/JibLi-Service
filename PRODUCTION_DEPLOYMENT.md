# Production Deployment Checklist

This guide covers deploying JibLi Service to production Supabase + Vercel.

---

## Prerequisites

- Supabase Production Project: https://app.supabase.com
- Vercel Account: https://vercel.com
- Domain name (optional)

---

## Step 1: Create Supabase Production Project

1. Go to https://app.supabase.com
2. Create new project:
   - Name: `jibli-service-prod`
   - Database Password: Save securely!
   - Region: Choose closest to users (e.g., `eu-west-1` for Morocco)
3. Wait ~2 minutes for provisioning

---

## Step 2: Link Local Project to Production

```bash
# Login to Supabase CLI
supabase login

# Link to production project
supabase link --project-ref <project-ref>
# Get project-ref from Supabase dashboard URL:
# https://app.supabase.com/project/<project-ref>

# Verify link
supabase projects list
```

---

## Step 3: Deploy Database Schema

```bash
# Push all migrations to production
supabase db push --linked

# Verify in Supabase Dashboard > Database > Tables
```

---

## Step 4: Deploy Edge Functions

```bash
# Deploy all functions to production
supabase functions deploy jobs-create --no-verify-jwt
supabase functions deploy offers-accept --no-verify-jwt
supabase functions deploy jobs-transition --no-verify-jwt

# Verify in Supabase Dashboard > Edge Functions
```

---

## Step 5: Configure Authentication

1. Go to Supabase Dashboard > Authentication > Providers
2. Enable Email provider
3. Configure:
   - **Site URL**: `https://yourdomain.com`
   - **Redirect URLs**: 
     - `https://yourdomain.com/**`
     - `https://yourdomain.com/auth/callback`
4. Email Templates > Customize confirmation/reset emails
5. Email Auth:
   - ✅ Enable email confirmations
   - ✅ Enable double confirmation for email changes
   - Set token expiry (default: 1 hour)

---

## Step 6: Seed Production Data

```bash
# Open SQL Editor in Supabase Dashboard
# Run seed queries:

-- Insert production cities
INSERT INTO cities (name, slug, latitude, longitude) VALUES
  ('Casablanca', 'casablanca', 33.5731104, -7.5898434),
  ('Rabat', 'rabat', 34.0181246, -6.8350535),
  ('Marrakech', 'marrakech', 31.6294723, -7.9810845),
  ('Fès', 'fes', 34.0181246, -5.0078451),
  ('Tanger', 'tanger', 35.7595, -5.8340),
  ('Agadir', 'agadir', 30.4278, -9.5981);

-- Insert production services
INSERT INTO services (name, slug, description, icon) VALUES
  ('Plomberie', 'plumbing', 'Services de plomberie professionnels', 'wrench'),
  ('Électricité', 'electrical', 'Services électriques certifiés', 'zap'),
  ('Ménage', 'cleaning', 'Services de nettoyage à domicile', 'sparkles'),
  ('Jardinage', 'gardening', 'Entretien de jardin et espaces verts', 'flower'),
  ('Peinture', 'painting', 'Services de peinture intérieure et extérieure', 'paint-brush'),
  ('Climatisation', 'hvac', 'Installation et maintenance de climatisation', 'wind');

-- Create admin user (manual in Dashboard > Auth > Users)
-- Then run:
INSERT INTO profiles (id, role, name, phone, verified)
VALUES (
  '<admin-user-uuid>',
  'admin',
  'Admin User',
  '+212600000000',
  true
);
```

---

## Step 7: Configure Environment Variables

**Vercel Environment Variables**:

1. Go to Vercel Project Settings > Environment Variables
2. Add for **Production**:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key-from-supabase-dashboard>
NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

Get `NEXT_PUBLIC_SUPABASE_ANON_KEY` from:
Supabase Dashboard > Settings > API > `anon` `public`

---

## Step 8: Deploy Web App to Vercel

### Option A: GitHub Integration (Recommended)

1. Push code to GitHub
2. Go to Vercel > New Project
3. Import repository
4. Configure:
   - Framework Preset: `Next.js`
   - Root Directory: `apps/web`
   - Build Command: `npm run build`
   - Output Directory: `.next`
5. Add environment variables (from Step 7)
6. Deploy!

### Option B: Manual Deploy

```bash
cd apps/web
vercel --prod
```

---

## Step 9: Configure Custom Domain (Optional)

1. Vercel > Project Settings > Domains
2. Add your domain: `www.jibli.ma`
3. Update DNS records (Vercel provides instructions)
4. Update Supabase Auth redirect URLs (Step 5)

---

## Step 10: Security Hardening

### Enable RLS Policies

Verify all policies are active:
```sql
-- Check RLS is enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';

-- All should show rowsecurity = true
```

### Rotate Database Password

```bash
supabase db settings update --db-password <new-password>
```

### Configure CORS

Supabase Dashboard > Settings > API:
- Allowed origins: `https://yourdomain.com`

### Enable Rate Limiting

Edge Functions automatically rate-limited by Supabase.

Optional: Add rate limiting at app level using middleware.

---

## Step 11: Monitoring & Logging

### Supabase Dashboard

- **Logs**: Dashboard > Logs (DB, Auth, Edge Functions)
- **Usage**: Dashboard > Reports (API requests, DB size)

### Vercel Dashboard

- **Analytics**: Project > Analytics
- **Logs**: Project > Deployments > View Logs

### External (Optional)

- Sentry for error tracking
- LogRocket for session replay
- Datadog for infrastructure monitoring

---

## Step 12: Performance Optimization

### Database Indexes

Already created in migrations:
- `idx_job_offers_provider_status`
- `idx_job_offers_job_status`
- `idx_job_offers_expires_at`
- `idx_job_events_job_id`
- `idx_job_events_created_at`
- `idx_reviews_provider_id`

### Connection Pooling

Supabase automatically provides connection pooling.

For serverless (Vercel):
- Use `transaction` mode for short queries
- Use `session` mode for transactions

### CDN (Vercel)

Vercel automatically caches static assets.

For API responses, add:
```typescript
export const runtime = 'edge' // Use Edge Runtime
```

---

## Step 13: Backup Strategy

### Automated Backups (Supabase Pro+)

Supabase automatically backs up daily.

### Manual Backup

```bash
# Dump production DB
supabase db dump --linked > backup-$(date +%Y%m%d).sql
```

---

## Step 14: CI/CD Pipeline (GitHub Actions)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy-db:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: supabase/setup-cli@v1
      - run: supabase db push --linked
        env:
          SUPABASE_ACCESS_TOKEN: ${{ secrets.SUPABASE_ACCESS_TOKEN }}
          SUPABASE_PROJECT_ID: ${{ secrets.SUPABASE_PROJECT_ID }}
  
  deploy-functions:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: supabase/setup-cli@v1
      - run: |
          supabase functions deploy jobs-create
          supabase functions deploy offers-accept
          supabase functions deploy jobs-transition
        env:
          SUPABASE_ACCESS_TOKEN: ${{ secrets.SUPABASE_ACCESS_TOKEN }}
          SUPABASE_PROJECT_ID: ${{ secrets.SUPABASE_PROJECT_ID }}
  
  deploy-web:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm install
      - run: npm run build
      - uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

---

## Step 15: Post-Deployment Testing

### Health Check

```bash
# Test Edge Functions
curl https://<project-ref>.supabase.co/functions/v1/jobs-create

# Test Web App
curl https://yourdomain.com
```

### Smoke Tests

1. Visit https://yourdomain.com
2. Create test user
3. Create test job
4. Verify in Supabase Dashboard > Table Editor

---

## Production Checklist

Before going live:

- [ ] All migrations deployed
- [ ] All Edge Functions deployed
- [ ] RLS policies active on all tables
- [ ] Auth providers configured
- [ ] Email templates customized
- [ ] Seed data loaded (cities, services)
- [ ] Environment variables set in Vercel
- [ ] Custom domain configured (optional)
- [ ] CORS configured
- [ ] Monitoring enabled
- [ ] Backups configured
- [ ] CI/CD pipeline setup (optional)
- [ ] SSL certificate active (auto by Vercel)
- [ ] Test accounts created
- [ ] Smoke tests pass

---

## Rollback Plan

If something goes wrong:

### Rollback Database Migration

```bash
# Restore from backup
supabase db reset --linked
cat backup-YYYYMMDD.sql | psql $DATABASE_URL
```

### Rollback Edge Functions

```bash
# Deploy previous version
git checkout <previous-commit>
supabase functions deploy <function-name>
```

### Rollback Web App

Vercel > Deployments > Previous Deployment > Promote to Production

---

## Cost Estimates (Monthly)

**Supabase**:
- Free: 2 projects, 500MB DB, 2GB bandwidth
- Pro ($25): Unlimited projects, 8GB DB, 50GB bandwidth, daily backups
- Team ($599): Point-in-time recovery, SOC2, 99.9% SLA

**Vercel**:
- Hobby (Free): 1 team, 100GB bandwidth
- Pro ($20): Unlimited team, 1TB bandwidth, analytics

**Total**: $0 (Free tier) or ~$45/month (Pro)

---

## Support & Troubleshooting

- **Supabase**: https://supabase.com/docs
- **Vercel**: https://vercel.com/docs
- **GitHub Issues**: Create issue in repo
- **Community**: Supabase Discord, Vercel Discord
