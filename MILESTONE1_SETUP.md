# Milestone 1: Setup & Testing Guide

## Prerequisites

- Node.js 18+
- Docker Desktop (for Supabase local dev)
- Supabase CLI (`npm install -g supabase`)

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Supabase Local Development

```bash
# Start Supabase (Postgres + Auth + Edge Functions)
supabase start

# This will output:
# - API URL: http://localhost:54321
# - DB URL: postgresql://postgres:postgres@localhost:54322/postgres
# - Studio URL: http://localhost:54323
# - Anon key: eyJh...
# - Service role key: eyJh...
```

### 3. Configure Environment Variables

Create `.env.local` in `apps/web/`:

```bash
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key-from-supabase-start>
```

### 4. Run Migrations

```bash
# Apply all migrations
supabase db push

# Verify tables were created
supabase db dump --schema public
```

### 5. Seed Development Data

The migration already includes seed data for:
- 4 cities (Casablanca, Rabat, Marrakech, Fès)
- 4 services (Plomberie, Électricité, Ménage, Jardinage)

To create test users:

```bash
# Open Supabase Studio
open http://localhost:54323

# Go to Authentication > Users > Create User
# Create:
# 1. customer@test.com / password123 (customer role)
# 2. provider@test.com / password123 (provider role)
```

Then insert profiles via SQL Editor in Studio:

```sql
-- Create customer profile
INSERT INTO profiles (id, role, name, phone, verified)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'customer@test.com'),
  'customer',
  'Test Customer',
  '+212600000001',
  true
);

-- Create provider profile
INSERT INTO profiles (id, role, name, phone, verified)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'provider@test.com'),
  'provider',
  'Test Provider',
  '+212600000002',
  true
);

-- Create provider_profile for provider
INSERT INTO provider_profiles (provider_id, online_status, rating, jobs_completed)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'provider@test.com'),
  true,
  4.5,
  10
);

-- Link provider to plumbing service
INSERT INTO provider_services (provider_id, service_id, base_price_cents, active)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'provider@test.com'),
  (SELECT id FROM services WHERE slug = 'plumbing'),
  15000, -- 150 MAD
  true
);

-- Create a test address for customer
INSERT INTO addresses (user_id, label, street, city_id, latitude, longitude, is_default)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'customer@test.com'),
  'Home',
  '123 Avenue Hassan II',
  (SELECT id FROM cities WHERE slug = 'casablanca'),
  33.5731,
  -7.5898,
  true
);
```

### 6. Deploy Edge Functions

```bash
# Deploy all edge functions to local Supabase
supabase functions deploy jobs-create
supabase functions deploy offers-accept
supabase functions deploy jobs-transition
```

### 7. Start Web App

```bash
npm run dev
```

Visit:
- Customer app: http://localhost:3000/app/jobs
- Provider app: http://localhost:3000/pro/offers

---

## 🧪 Testing Guide

### Test 1: RLS Policies

```bash
# Open Supabase Studio
open http://localhost:54323

# Go to SQL Editor and run:

-- Test as customer (should only see own jobs)
SELECT set_config('request.jwt.claims', 
  json_build_object('sub', (SELECT id FROM auth.users WHERE email = 'customer@test.com'))::text, 
  false);

SELECT * FROM jobs;  -- Should only see jobs where customer_id = current user

-- Test as provider (should only see assigned jobs)
SELECT set_config('request.jwt.claims', 
  json_build_object('sub', (SELECT id FROM auth.users WHERE email = 'provider@test.com'))::text, 
  false);

SELECT * FROM jobs;  -- Should only see jobs where assigned_provider_id = current user
```

### Test 2: Edge Functions

```bash
# 1. Create a job (as customer)
curl -X POST http://localhost:54321/functions/v1/jobs-create \
  -H "Authorization: Bearer <customer-session-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "serviceId": "<service-uuid>",
    "cityId": "<city-uuid>",
    "addressId": "<address-uuid>",
    "notes": "Test job creation"
  }'

# 2. Dispatch job to create offers (run as SQL function)
SELECT dispatch_job('<job-uuid>', 5, 300);

# 3. Accept an offer (as provider)
curl -X POST http://localhost:54321/functions/v1/offers-accept \
  -H "Authorization: Bearer <provider-session-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "offerId": "<offer-uuid>"
  }'

# 4. Transition job status (as provider)
curl -X POST http://localhost:54321/functions/v1/jobs-transition \
  -H "Authorization: Bearer <provider-session-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "jobId": "<job-uuid>",
    "toStatus": "EN_ROUTE",
    "notes": "On my way!"
  }'
```

### Test 3: SDK Methods

Open browser console on http://localhost:3000 and run:

```javascript
// Import SDK
import { jobs, offers } from '@jibli/sdk'

// Test jobs.listMine()
const myJobs = await jobs.listMine()
console.log(myJobs)

// Test offers.listMine() (as provider)
const myOffers = await offers.listMine({ status: 'PENDING' })
console.log(myOffers)

// Test job transition
const updatedJob = await jobs.transition({
  jobId: '<job-uuid>',
  toStatus: 'IN_PROGRESS',
  notes: 'Starting work'
})
console.log(updatedJob)
```

### Test 4: State Machine

Verify invalid transitions are blocked:

```sql
-- This should RAISE EXCEPTION
SELECT transition_job(
  '<job-uuid>',
  'COMPLETED'::job_status,  -- Invalid: can't go from REQUESTED to COMPLETED
  '<user-uuid>',
  'Invalid transition'
);
```

### Test 5: Atomic Offer Acceptance

Create multiple offers for one job, then accept one:

```sql
-- Create 3 offers for same job
INSERT INTO job_offers (job_id, provider_id, expires_at)
VALUES
  ('<job-uuid>', '<provider1-uuid>', now() + interval '5 minutes'),
  ('<job-uuid>', '<provider2-uuid>', now() + interval '5 minutes'),
  ('<job-uuid>', '<provider3-uuid>', now() + interval '5 minutes');

-- Accept one (should atomically decline the others)
SELECT accept_offer_atomic('<offer1-uuid>', '<provider1-uuid>');

-- Verify: should see 1 ACCEPTED, 2 DECLINED
SELECT status, COUNT(*) FROM job_offers WHERE job_id = '<job-uuid>' GROUP BY status;
```

---

## 🎯 QA Checklist

### Database Schema

- [✓] All tables created (run `\dt` in psql)
- [✓] All enums created (run `\dT` in psql)
- [✓] Indexes created (check `idx_job_offers_*`)
- [✓] Triggers created (`update_*_updated_at`)
- [✓] Seed data inserted (4 cities, 4 services)

### RLS Policies

- [✓] `profiles`: customer can CRUD own, admin can read all
- [✓] `jobs`: customer sees own, provider sees assigned, admin sees all
- [✓] `job_offers`: provider sees own, customer sees offers for own jobs
- [✓] `addresses`: customer CRUD own, admin read all
- [✓] `outbox_events`: service role only (no user access)

### SQL Functions

- [✓] `accept_offer_atomic`: accepts one, declines others, updates job
- [✓] `transition_job`: validates state machine, inserts event, queues outbox
- [✓] `dispatch_job`: finds eligible providers, creates offers

### Edge Functions

- [✓] `jobs-create`: validates input, creates job + event + outbox
- [✓] `offers-accept`: calls atomic function, returns updated offer
- [✓] `jobs-transition`: validates auth, calls transition function

### SDK

- [✓] `jobs.create()`: calls edge function
- [✓] `jobs.listMine()`: queries with RLS
- [✓] `jobs.getById()`: single job query
- [✓] `jobs.transition()`: calls edge function
- [✓] `offers.listMine()`: queries with RLS
- [✓] `offers.accept()`: calls edge function
- [✓] `offers.decline()`: direct update with RLS

### UI Pages

- [✓] `/app/jobs`: loads real jobs, shows loading/error/empty states
- [✓] `/pro/offers`: loads real offers, countdown timer, accept/decline buttons
- [✓] Status badges with correct colors
- [✓] Responsive layout
- [✓] Error handling with retry button

### TypeScript

- [✓] All packages typecheck (`npm run typecheck`)
- [✓] No `any` types in new code
- [✓] Strict mode enabled

---

## 🐛 Common Issues

### Issue: "SDK not initialized"

**Solution**: Make sure `@/lib/sdk` is imported in your page:

```tsx
import '@/lib/sdk'
```

### Issue: "RLS policy violation"

**Solution**: Ensure you're logged in with the correct role. Check Supabase Studio > Authentication to verify user session.

### Issue: Edge Function 401 Unauthorized

**Solution**: 
1. Get fresh session token from Supabase client
2. Pass as `Authorization: Bearer <token>` header

### Issue: Migration fails

**Solution**:
```bash
# Reset local DB
supabase db reset

# Re-run migrations
supabase db push
```

---

## 📊 Database Diagram

```
auth.users (Supabase Auth)
    ↓
profiles (role: customer/provider/admin)
    ↓
    ├── provider_profiles (rating, online_status, earnings)
    │       ↓
    │   provider_services (links providers to services)
    │
    ├── addresses (customer addresses)
    │
    └── jobs (service requests)
            ↓
        job_offers (provider offers)
            ↓
        job_events (audit trail)
```

---

## Next Steps (Milestone 2)

- [ ] Real-time subscriptions (job status updates, new offers)
- [ ] Payment integration (Stripe)
- [ ] Push notifications (FCM)
- [ ] SMS notifications (Twilio)
- [ ] Outbox worker/cron
- [ ] Admin dashboard
- [ ] Reviews system
