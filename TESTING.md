# End-to-End Testing Guide

This document provides step-by-step tests to verify all Milestone 1 deliverables work correctly.

---

## Prerequisites

1. Supabase running: `supabase start`
2. Migrations applied: `supabase db push`
3. Edge Functions deployed:
   ```bash
   supabase functions deploy jobs-create
   supabase functions deploy offers-accept
   supabase functions deploy jobs-transition
   ```
4. Web app running: `npm run dev`
5. Test users created (see MILESTONE1_SETUP.md)

---

## Test Suite 1: Database Schema & RLS

### Test 1.1: Verify Tables Exist

```bash
# Connect to local Postgres
psql postgresql://postgres:postgres@localhost:54322/postgres

# List all tables
\dt

# Expected output includes:
# - cities
# - services
# - profiles
# - provider_profiles
# - provider_services
# - addresses
# - jobs
# - job_offers
# - job_events
# - outbox_events
# - payments
# - reviews
```

### Test 1.2: Verify Enums

```sql
-- List custom types
\dT

-- Expected:
-- job_status, offer_status, user_role, payment_status, outbox_status
```

### Test 1.3: Test RLS - Customer Can't See Provider Earnings

```sql
-- Simulate customer session
SELECT set_config('request.jwt.claims', 
  json_build_object('sub', (SELECT id FROM auth.users WHERE email = 'customer@test.com'))::text, 
  false);

-- Try to read provider earnings (should return 0 rows or error)
SELECT * FROM provider_profiles;

-- Expected: Empty result or RLS error
```

### Test 1.4: Test RLS - Provider Can't See Other Jobs

```sql
-- Simulate provider session
SELECT set_config('request.jwt.claims', 
  json_build_object('sub', (SELECT id FROM auth.users WHERE email = 'provider@test.com'))::text, 
  false);

-- Try to see all jobs (should only see jobs assigned to this provider)
SELECT * FROM jobs;

-- Expected: Only jobs where assigned_provider_id = provider ID
```

---

## Test Suite 2: SQL Functions

### Test 2.1: dispatch_job Creates Offers

```sql
-- Create a test job
INSERT INTO jobs (customer_id, service_id, address_id, status)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'customer@test.com'),
  (SELECT id FROM services WHERE slug = 'plumbing'),
  (SELECT id FROM addresses WHERE user_id = (SELECT id FROM auth.users WHERE email = 'customer@test.com') LIMIT 1),
  'REQUESTED'
)
RETURNING id;

-- Save the job ID from above, then dispatch
SELECT dispatch_job('<job-uuid>', 5, 300);

-- Verify offers were created
SELECT * FROM job_offers WHERE job_id = '<job-uuid>';

-- Verify job status changed to OFFERED
SELECT status FROM jobs WHERE id = '<job-uuid>';
```

**Expected**:
- `dispatch_job` returns `{"success": true, "offers_created": N}`
- `job_offers` table has N new rows with status='PENDING'
- Job status is now 'OFFERED'

### Test 2.2: accept_offer_atomic Declines Others

```sql
-- Get an offer ID
SELECT id FROM job_offers WHERE job_id = '<job-uuid>' LIMIT 1;

-- Accept one offer
SELECT accept_offer_atomic('<offer-uuid>', '<provider-uuid>');

-- Check all offers for this job
SELECT status, COUNT(*) 
FROM job_offers 
WHERE job_id = '<job-uuid>' 
GROUP BY status;
```

**Expected**:
- Function returns `{"success": true, "job_id": "..."}`
- 1 offer has status='ACCEPTED'
- Other offers have status='DECLINED'
- Job status is 'ACCEPTED'

### Test 2.3: transition_job Validates State Machine

```sql
-- Try invalid transition (should fail)
SELECT transition_job(
  '<job-uuid>',
  'COMPLETED'::job_status,  -- Invalid: can't jump from ACCEPTED to COMPLETED
  '<provider-uuid>',
  'Test invalid transition'
);
```

**Expected**: ERROR with message "Invalid status transition"

```sql
-- Try valid transition
SELECT transition_job(
  '<job-uuid>',
  'EN_ROUTE'::job_status,
  '<provider-uuid>',
  'On my way'
);

-- Verify job status
SELECT status FROM jobs WHERE id = '<job-uuid>';
```

**Expected**: Job status is now 'EN_ROUTE'

---

## Test Suite 3: Edge Functions

### Test 3.1: jobs-create

```bash
# 1. Sign in as customer to get token
curl -X POST http://localhost:54321/auth/v1/token?grant_type=password \
  -H "apikey: <SUPABASE_ANON_KEY>" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "customer@test.com",
    "password": "password123"
  }'

# Save access_token from response

# 2. Create a job
curl -X POST http://localhost:54321/functions/v1/jobs-create \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "serviceId": "<service-uuid>",
    "cityId": "<city-uuid>",
    "addressId": "<address-uuid>",
    "notes": "Test job from API"
  }'
```

**Expected**: 
```json
{
  "data": {
    "id": "...",
    "customer_id": "...",
    "status": "REQUESTED",
    ...
  }
}
```

### Test 3.2: offers-accept

```bash
# 1. Sign in as provider
curl -X POST http://localhost:54321/auth/v1/token?grant_type=password \
  -H "apikey: <SUPABASE_ANON_KEY>" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "provider@test.com",
    "password": "password123"
  }'

# 2. Get an offer ID (from DB or previous test)

# 3. Accept offer
curl -X POST http://localhost:54321/functions/v1/offers-accept \
  -H "Authorization: Bearer <provider_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "offerId": "<offer-uuid>"
  }'
```

**Expected**: 
```json
{
  "data": {
    "id": "...",
    "status": "ACCEPTED",
    "jobs": { ... }
  }
}
```

### Test 3.3: jobs-transition

```bash
# As provider, transition job to EN_ROUTE
curl -X POST http://localhost:54321/functions/v1/jobs-transition \
  -H "Authorization: Bearer <provider_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "jobId": "<job-uuid>",
    "toStatus": "EN_ROUTE",
    "notes": "On my way!"
  }'
```

**Expected**: 
```json
{
  "data": {
    "id": "...",
    "status": "EN_ROUTE",
    ...
  }
}
```

---

## Test Suite 4: SDK Methods

Open browser console at http://localhost:3000/app/jobs (logged in as customer):

```javascript
// Import SDK
import { jobs, offers } from '@jibli/sdk'

// Test 4.1: List my jobs
const myJobs = await jobs.listMine()
console.log('My jobs:', myJobs)
// Expected: Array of Job objects

// Test 4.2: Get job by ID
const job = await jobs.getById(myJobs[0].id)
console.log('Job detail:', job)
// Expected: Single Job object

// Test 4.3: Get job events
const events = await jobs.getEvents(myJobs[0].id)
console.log('Job events:', events)
// Expected: Array of JobEvent objects (audit trail)

// Test 4.4: Filter jobs by status
const activeJobs = await jobs.listMine({ status: 'ACCEPTED' })
console.log('Active jobs:', activeJobs)
// Expected: Only jobs with status='ACCEPTED'
```

Now log in as provider at http://localhost:3000/pro/offers:

```javascript
import { offers } from '@jibli/sdk'

// Test 4.5: List my offers
const myOffers = await offers.listMine({ status: 'PENDING' })
console.log('My offers:', myOffers)
// Expected: Array of Offer objects with joined job data

// Test 4.6: Accept an offer (if any pending)
if (myOffers.length > 0) {
  const accepted = await offers.accept(myOffers[0].id)
  console.log('Accepted offer:', accepted)
  // Expected: Offer with status='ACCEPTED'
}
```

---

## Test Suite 5: UI Pages

### Test 5.1: Customer Jobs Page

1. Navigate to http://localhost:3000/app/jobs (logged in as customer)
2. Verify:
   - [ ] Loading skeleton appears briefly
   - [ ] Jobs list loads (or empty state if no jobs)
   - [ ] Status badges show correct colors
   - [ ] Filter buttons work (All, Active, Completed)
   - [ ] Job cards show:
     - Service ID
     - Status badge
     - Address info
     - Created timestamp
     - Notes (if present)
     - "View details" button
     - "Cancel" button (only for REQUESTED jobs)

**Error State Test**:
1. Stop Supabase: `supabase stop`
2. Reload page
3. Verify:
   - [ ] Error message appears
   - [ ] Retry button is visible
4. Start Supabase: `supabase start`
5. Click "Retry"
6. Verify: Jobs load successfully

**Empty State Test**:
1. Create a new customer (no jobs)
2. Visit /app/jobs
3. Verify:
   - [ ] Empty state illustration/message
   - [ ] "Create first request" button

### Test 5.2: Provider Offers Page

1. Navigate to http://localhost:3000/pro/offers (logged in as provider)
2. Verify:
   - [ ] Loading skeleton appears
   - [ ] Offers list loads (or empty state)
   - [ ] Countdown timer updates every second
   - [ ] Offers expiring in <60s have orange warning
   - [ ] Offer cards show:
     - Service/Job ID
     - Status badge
     - Address info
     - Countdown timer
     - Job notes
     - "Accept" button (green)
     - "Decline" button
   - [ ] Accept button disables during API call
   - [ ] After accepting, offer disappears from list

**Countdown Test**:
1. Create an offer with 30s expiry:
   ```sql
   INSERT INTO job_offers (job_id, provider_id, expires_at)
   VALUES ('<job-uuid>', '<provider-uuid>', now() + interval '30 seconds');
   ```
2. Watch countdown:
   - [ ] Shows "30s", "29s", "28s", etc.
   - [ ] Card turns orange when <60s
   - [ ] Shows "Expired" when time runs out
   - [ ] Expired offer moves to "Expired offers" section

---

## Test Suite 6: TypeScript & Linting

```bash
# Test TypeScript compilation
npm run typecheck

# Expected: No errors across all packages

# Test linting
npm run lint

# Expected: No errors (or only warnings)

# Test formatting
npm run format

# Expected: Files formatted with Prettier
```

---

## Test Suite 7: State Machine Integrity

Create a job and test full lifecycle:

```sql
-- 1. Create job (REQUESTED)
INSERT INTO jobs (customer_id, service_id, address_id, status)
VALUES (...) RETURNING id;

-- 2. Dispatch to providers (REQUESTED → OFFERED)
SELECT dispatch_job('<job-uuid>', 5, 300);

-- 3. Provider accepts offer (OFFERED → ACCEPTED)
SELECT accept_offer_atomic('<offer-uuid>', '<provider-uuid>');

-- 4. Provider en route (ACCEPTED → EN_ROUTE)
SELECT transition_job('<job-uuid>', 'EN_ROUTE'::job_status, '<provider-uuid>', 'On my way');

-- 5. Provider starts job (EN_ROUTE → IN_PROGRESS)
SELECT transition_job('<job-uuid>', 'IN_PROGRESS'::job_status, '<provider-uuid>', 'Started work');

-- 6. Provider completes job (IN_PROGRESS → COMPLETED)
SELECT transition_job('<job-uuid>', 'COMPLETED'::job_status, '<provider-uuid>', 'Job done');

-- Verify job_events has full audit trail
SELECT event_type, actor_role, metadata, created_at 
FROM job_events 
WHERE job_id = '<job-uuid>' 
ORDER BY created_at;
```

**Expected**: 6+ events showing full lifecycle

---

## Test Suite 8: Outbox Events

Verify outbox events are created:

```sql
-- Check recent outbox events
SELECT type, status, payload, created_at 
FROM outbox_events 
ORDER BY created_at DESC 
LIMIT 10;
```

**Expected**: Events for:
- JOB_CREATED (when job created)
- JOB_OFFERS_DISPATCHED (when offers sent)
- OFFER_ACCEPTED (when provider accepts)
- JOB_STATUS_CHANGED (each transition)

---

## Regression Test Checklist

After any code changes, verify:

- [ ] All migrations apply cleanly (`supabase db reset`)
- [ ] RLS policies prevent unauthorized access
- [ ] Edge Functions deploy without errors
- [ ] SDK methods return expected data types
- [ ] Customer jobs page loads without errors
- [ ] Provider offers page loads without errors
- [ ] TypeScript compilation succeeds
- [ ] State machine blocks invalid transitions
- [ ] Outbox events are created for side effects

---

## Performance Benchmarks (Local Dev)

| Operation | Expected Time |
|-----------|---------------|
| Load 50 jobs (RLS query) | <100ms |
| Accept offer (atomic function) | <200ms |
| Transition job (function + events) | <150ms |
| Create job (Edge Function) | <300ms |
| Page load (jobs/offers) | <500ms |

---

## Known Limitations (Local Dev)

- No outbox worker (events stay in PENDING)
- No push notifications
- No SMS notifications
- No real payment processing
- No geo-location dispatch
- Mock auth tokens (long expiry)

These will be addressed in Milestone 2+.
