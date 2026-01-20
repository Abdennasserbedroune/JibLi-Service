# JibLi Service - Quickstart Guide

> **Milestone 1**: Core DB schema, RLS, typed SDK, and customer/provider pages

---

## 🚀 5-Minute Setup

```bash
# 1. Install dependencies
npm install

# 2. Start Supabase (first time will pull Docker images)
supabase start

# 3. Apply migrations
supabase db push

# 4. Deploy Edge Functions
supabase functions deploy jobs-create
supabase functions deploy offers-accept  
supabase functions deploy jobs-transition

# 5. Copy env vars
cp apps/web/.env.example apps/web/.env.local
# Edit .env.local with output from `supabase start`

# 6. Start dev server
npm run dev
```

Open http://localhost:3000

---

## 📂 Project Structure

```
jibli-service/
├── apps/
│   └── web/                    # Next.js customer + provider app
│       ├── app/
│       │   ├── app/jobs/       # Customer jobs page ✅
│       │   └── pro/offers/     # Provider offers page ✅
│       ├── components/ui/       # shadcn components
│       └── lib/                # Supabase client + SDK init
├── packages/
│   ├── sdk/                    # Typed API client ✅
│   │   ├── client.ts           # Supabase wrapper
│   │   ├── sdk.ts              # Jobs/Offers API
│   │   └── types.ts            # Zod schemas
│   └── ui/                     # Shared components
├── supabase/
│   ├── migrations/             # DB schema + RLS ✅
│   └── functions/              # Edge Functions ✅
│       ├── jobs-create/
│       ├── offers-accept/
│       └── jobs-transition/
└── docs/
    ├── MILESTONE1_SETUP.md     # Detailed setup
    ├── MILESTONE1_SUMMARY.md   # Implementation summary
    └── TESTING.md              # Test suites
```

---

## 🗄️ Database Schema

**Core Tables**:
- `profiles` - User profiles (customer/provider/admin)
- `provider_profiles` - Provider-specific data (rating, earnings)
- `jobs` - Service requests (state machine)
- `job_offers` - Provider offers (broadcast model)
- `job_events` - Audit trail (immutable log)
- `outbox_events` - Async event queue

**Reference Tables**:
- `cities` - Service areas (4 seeded)
- `services` - Service types (4 seeded)
- `addresses` - Customer saved addresses

**Support Tables**:
- `provider_services` - Provider <> Service link
- `payments` - Payment tracking
- `reviews` - Customer reviews

---

## 🔐 RLS Policies

| Table | Customer | Provider | Admin |
|-------|----------|----------|-------|
| jobs | Read/Create own | Read assigned | Full access |
| job_offers | Read for own jobs | Read/Update own | Full access |
| addresses | Full own | - | Read all |
| provider_profiles | Read all | Full own | Full access |

> ⚠️ **All queries automatically enforced by RLS** - no manual auth checks needed!

---

## 🎯 SDK Usage

```typescript
import { jobs, offers } from '@jibli/sdk'

// Customer: Create a job
const job = await jobs.create({
  serviceId: '...',
  cityId: '...',
  addressId: '...',
  notes: 'Urgent plumbing issue'
})

// Customer: List my jobs
const myJobs = await jobs.listMine({ status: 'ACCEPTED' })

// Provider: List pending offers
const pendingOffers = await offers.listMine({ status: 'PENDING' })

// Provider: Accept an offer (atomic)
const accepted = await offers.accept(offerId)

// Provider: Transition job status
const updated = await jobs.transition({
  jobId,
  toStatus: 'IN_PROGRESS',
  notes: 'Started work'
})
```

---

## 🔄 Job State Machine

```
REQUESTED → OFFERED → ACCEPTED → EN_ROUTE → IN_PROGRESS → COMPLETED
    ↓         ↓          ↓           ↓            ↓           ↓
CANCELLED CANCELLED  CANCELLED   CANCELLED    CANCELLED   DISPUTED
    ↓         ↓
EXPIRED   EXPIRED
```

**Enforced by**: `transition_job()` SQL function

---

## 🛠️ Common Commands

```bash
# Database
supabase start              # Start local Supabase
supabase stop               # Stop Supabase
supabase db reset           # Reset DB (re-runs migrations)
supabase db push            # Apply migrations
supabase migration new foo  # Create new migration

# Edge Functions
supabase functions serve    # Serve functions locally
supabase functions deploy <name>  # Deploy function

# Development
npm run dev                 # Start Next.js dev server
npm run build               # Build all packages
npm run typecheck           # Check TypeScript
npm run lint                # Lint all packages
npm run format              # Format with Prettier

# Supabase Studio
open http://localhost:54323  # DB admin UI
```

---

## 🧪 Quick Tests

### Test RLS (SQL Editor in Studio)

```sql
-- Simulate customer session
SELECT set_config('request.jwt.claims', 
  json_build_object('sub', '<customer-uuid>')::text, 
  false);

-- Should only see own jobs
SELECT * FROM jobs;
```

### Test Edge Function (curl)

```bash
# Get auth token
curl -X POST http://localhost:54321/auth/v1/token?grant_type=password \
  -H "apikey: <ANON_KEY>" \
  -d '{"email":"customer@test.com","password":"password123"}'

# Create job
curl -X POST http://localhost:54321/functions/v1/jobs-create \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"serviceId":"...","cityId":"...","addressId":"..."}'
```

### Test SDK (Browser Console)

```javascript
import { jobs } from '@jibli/sdk'
const myJobs = await jobs.listMine()
console.log(myJobs)
```

---

## 🐛 Troubleshooting

**"SDK not initialized"**
→ Import `@/lib/sdk` at top of your page

**"RLS policy violation"**
→ Check you're logged in (Supabase Studio > Auth)

**Edge Function 401**
→ Get fresh token from Supabase auth

**Migration fails**
→ Run `supabase db reset` to start fresh

**Port conflicts**
→ Stop other Postgres/Docker containers

---

## 📊 Database Access

- **Studio**: http://localhost:54323 (GUI)
- **Direct psql**: `psql postgresql://postgres:postgres@localhost:54322/postgres`
- **API**: http://localhost:54321

---

## 🎨 UI Components

```tsx
import { Button, Card, Badge } from '@jibli/ui'
import { Badge as CustomBadge } from '@/components/ui/badge'

<Badge variant="success">Active</Badge>
<Button variant="outline">Cancel</Button>
<Card>...</Card>
```

**Variants**:
- Badge: `default`, `secondary`, `success`, `warning`, `info`, `destructive`
- Button: `default`, `outline`, `ghost`, `destructive`, `link`

---

## 📈 What's Next (Milestone 2)

- Real-time subscriptions (job updates, new offers)
- Payment integration (Stripe)
- Push notifications (FCM)
- SMS notifications (Twilio)
- Outbox worker (process async events)
- Admin dashboard
- Reviews system

---

## 📖 Further Reading

- **Detailed Setup**: `MILESTONE1_SETUP.md`
- **Implementation Summary**: `MILESTONE1_SUMMARY.md`
- **Testing Guide**: `TESTING.md`
- **Supabase Docs**: https://supabase.com/docs
- **Next.js Docs**: https://nextjs.org/docs
