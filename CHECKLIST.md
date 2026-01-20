# Milestone 1: Acceptance Checklist

Use this checklist to verify all deliverables before marking Milestone 1 as complete.

---

## ✅ Pre-Flight Checks

- [ ] Node.js 18+ installed (`node --version`)
- [ ] Docker Desktop running (`docker ps`)
- [ ] Supabase CLI installed (`supabase --version`)
- [ ] npm/pnpm available (`npm --version`)

---

## 🗄️ Database Schema

### Tables Created (13)
Run: `supabase db push` then check Supabase Studio > Database > Tables

- [ ] cities
- [ ] services
- [ ] profiles
- [ ] provider_profiles
- [ ] provider_services
- [ ] addresses
- [ ] jobs
- [ ] job_offers
- [ ] job_events
- [ ] outbox_events
- [ ] payments
- [ ] reviews
- [ ] auth.users (Supabase built-in)

### Enums Created (5)
Run: `\dT` in psql

- [ ] user_role (customer, provider, admin)
- [ ] job_status (9 values)
- [ ] offer_status (4 values)
- [ ] payment_status (4 values)
- [ ] outbox_status (4 values)

### Seed Data
Check: `SELECT * FROM cities; SELECT * FROM services;`

- [ ] 4+ cities seeded
- [ ] 4+ services seeded

---

## 🔐 RLS Policies

### RLS Enabled
Check: Supabase Studio > Database > Tables > Click table > "RLS enabled" toggle is ON

- [ ] profiles
- [ ] provider_profiles
- [ ] provider_services
- [ ] addresses
- [ ] jobs
- [ ] job_offers
- [ ] job_events
- [ ] outbox_events
- [ ] payments
- [ ] reviews
- [ ] cities
- [ ] services

### Policy Count
Run: `SELECT schemaname, tablename, policyname FROM pg_policies WHERE schemaname = 'public';`

- [ ] At least 40 policies created
- [ ] Each table has SELECT policy
- [ ] Jobs table has customer, provider, admin policies
- [ ] Offers table has provider policy with countdown

### Policy Testing
Run queries in TESTING.md "Test Suite 1"

- [ ] Customer can't see provider earnings
- [ ] Provider can't see other jobs
- [ ] Public can read cities/services

---

## ⚙️ SQL Functions

Check: Supabase Studio > Database > Functions

- [ ] accept_offer_atomic exists
- [ ] transition_job exists
- [ ] dispatch_job exists

### Function Testing
Run queries in TESTING.md "Test Suite 2"

- [ ] dispatch_job creates offers
- [ ] accept_offer_atomic declines others
- [ ] transition_job validates state machine

---

## 🚀 Edge Functions

### Deployed
Run: `supabase functions list`

- [ ] jobs-create
- [ ] offers-accept
- [ ] jobs-transition

### Endpoints Responding
Run curl tests in TESTING.md "Test Suite 3"

- [ ] POST /functions/v1/jobs-create returns 201
- [ ] POST /functions/v1/offers-accept returns 200
- [ ] POST /functions/v1/jobs-transition returns 200
- [ ] All endpoints handle auth errors (401)
- [ ] All endpoints validate input (400)

---

## 📦 SDK Implementation

### Files Exist
Check: `ls packages/sdk/`

- [ ] client.ts (initializeSdk, getSupabase, invokeEdgeFunction)
- [ ] sdk.ts (jobs.*, offers.* methods)
- [ ] types.ts (Zod schemas)
- [ ] index.ts (exports all)

### No Stubs Remaining
Check: `grep -r "NotImplemented" packages/sdk/sdk.ts`

- [ ] Output is empty (all stubs replaced)

### Methods Implemented
Check code in `packages/sdk/sdk.ts`

**Jobs API:**
- [ ] jobs.create
- [ ] jobs.listMine
- [ ] jobs.getById
- [ ] jobs.getEvents
- [ ] jobs.transition
- [ ] jobs.cancel

**Offers API:**
- [ ] offers.listMine
- [ ] offers.accept
- [ ] offers.decline
- [ ] offers.listForJob

### SDK Testing
Run JavaScript in TESTING.md "Test Suite 4"

- [ ] jobs.listMine() returns array
- [ ] jobs.getById() returns single job
- [ ] offers.listMine() returns array with joined jobs
- [ ] offers.accept() updates status

---

## 🎨 UI Components

### Components Created
Check: `ls apps/web/components/ui/`

- [ ] badge.tsx (6 variants)
- [ ] button.tsx (6 variants, 4 sizes)
- [ ] card.tsx (Card, CardHeader, CardContent, CardFooter)

### Utilities
Check: `ls apps/web/lib/`

- [ ] utils.ts (cn, formatRelativeTime, formatCountdown)
- [ ] sdk.ts (SDK initialization)

---

## 📱 Customer Jobs Page

**Location**: `apps/web/app/app/jobs/page.tsx`

### Features
- [ ] Real data from `jobs.listMine()`
- [ ] Loading skeleton appears briefly
- [ ] Error state with retry button
- [ ] Empty state with "Create first request" CTA
- [ ] Filter tabs: All, Active, Completed
- [ ] Status badges color-coded
- [ ] Job cards show all fields
- [ ] "View details" button on each card
- [ ] "Cancel" button only on REQUESTED jobs

### Testing
Navigate to http://localhost:3000/app/jobs (after `npm run dev`)

- [ ] Page loads without console errors
- [ ] Loading skeleton appears first
- [ ] Jobs list appears (or empty state)
- [ ] Filter buttons work
- [ ] Status badges show correct colors
- [ ] Dates formatted in French locale

---

## 📱 Provider Offers Page

**Location**: `apps/web/app/pro/offers/page.tsx`

### Features
- [ ] Real data from `offers.listMine()`
- [ ] Loading skeleton
- [ ] Error state with retry
- [ ] Empty state
- [ ] Countdown timer updates every second
- [ ] Orange warning for offers <60s
- [ ] Accept button calls atomic function
- [ ] Decline button removes from list
- [ ] Optimistic UI (disables during accept)
- [ ] Expired offers section

### Testing
Navigate to http://localhost:3000/pro/offers

- [ ] Page loads without errors
- [ ] Countdown timer updates (watch for 5 seconds)
- [ ] Accept button works (creates test offer first)
- [ ] Decline button works
- [ ] Expired offers appear in separate section

---

## 🧪 TypeScript

### Compilation
Run: `npm run typecheck`

- [ ] packages/sdk compiles (0 errors)
- [ ] apps/web compiles (0 errors)
- [ ] No `any` types in new code
- [ ] Strict mode enabled in all tsconfig.json

---

## 📚 Documentation

### Files Exist
Check: `ls *.md`

- [ ] QUICKSTART.md (5-minute setup)
- [ ] MILESTONE1_SETUP.md (detailed setup)
- [ ] MILESTONE1_SUMMARY.md (implementation summary)
- [ ] TESTING.md (test suites)
- [ ] PRODUCTION_DEPLOYMENT.md (deployment guide)
- [ ] DELIVERY.md (delivery report)
- [ ] CHECKLIST.md (this file)

### Content Complete
Open each file and verify:

- [ ] QUICKSTART has all commands
- [ ] TESTING has all test suites
- [ ] PRODUCTION_DEPLOYMENT has env vars
- [ ] All code samples are correct

---

## 🎯 End-to-End Test

### Full Workflow
Create a job from customer → dispatch → provider accepts → transitions

1. **Customer creates job**
   ```bash
   # Via Edge Function or SDK
   curl -X POST http://localhost:54321/functions/v1/jobs-create \
     -H "Authorization: Bearer <token>" \
     -d '{"serviceId":"...","cityId":"...","addressId":"..."}'
   ```
   - [ ] Job created with status=REQUESTED
   - [ ] job_events has JOB_CREATED event
   - [ ] outbox_events has JOB_CREATED event

2. **Dispatch to providers**
   ```sql
   SELECT dispatch_job('<job-id>', 5, 300);
   ```
   - [ ] Job status → OFFERED
   - [ ] job_offers created for providers
   - [ ] Providers can see offers in /pro/offers

3. **Provider accepts offer**
   ```bash
   curl -X POST http://localhost:54321/functions/v1/offers-accept \
     -H "Authorization: Bearer <provider-token>" \
     -d '{"offerId":"..."}'
   ```
   - [ ] Offer status → ACCEPTED
   - [ ] Other offers → DECLINED
   - [ ] Job status → ACCEPTED
   - [ ] job_events has OFFER_ACCEPTED event

4. **Provider transitions job**
   ```bash
   # EN_ROUTE
   curl -X POST http://localhost:54321/functions/v1/jobs-transition \
     -d '{"jobId":"...","toStatus":"EN_ROUTE"}'
   
   # IN_PROGRESS
   curl -X POST http://localhost:54321/functions/v1/jobs-transition \
     -d '{"jobId":"...","toStatus":"IN_PROGRESS"}'
   
   # COMPLETED
   curl -X POST http://localhost:54321/functions/v1/jobs-transition \
     -d '{"jobId":"...","toStatus":"COMPLETED"}'
   ```
   - [ ] Job transitions through states
   - [ ] Invalid transitions blocked
   - [ ] Timestamps updated (started_at, completed_at)
   - [ ] job_events has full audit trail

---

## 🚦 Final Verification

Before marking Milestone 1 complete:

- [ ] All migrations applied without errors
- [ ] All Edge Functions deployed
- [ ] All RLS policies active
- [ ] All SDK methods implemented
- [ ] All UI pages load without errors
- [ ] All tests in TESTING.md pass
- [ ] No TypeScript errors
- [ ] No console errors in browser
- [ ] State machine enforced
- [ ] Atomic operations work
- [ ] Documentation complete

---

## ⚠️ Known Issues (Not Blockers)

These are expected and will be addressed in later milestones:

- [ ] outbox_events stay in PENDING (no worker yet)
- [ ] No real-time subscriptions (Milestone 2)
- [ ] No payment processing (Milestone 2)
- [ ] No push/SMS notifications (Milestone 2)
- [ ] Admin app needs dependencies (separate milestone)

---

## 🎉 Sign-off

When all checkboxes above are checked:

**Milestone 1 Status**: ✅ COMPLETE

**Signed off by**: _________________

**Date**: _________________

**Notes**:
