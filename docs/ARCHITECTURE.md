# JibLi-Service Architecture

## Overview

JibLi-Service is built as a monorepo using npm workspaces, following a modular architecture that separates concerns between shared packages and application-specific code.

## Architecture Diagram

```
┌───────────────────────────────────────────────────────────────────────┐
│                          Frontend Layer                              │
├───────────────────────────┬─────────────────────────┬─────────────────┤
│   apps/web (Next.js)     │  apps/admin (Next.js)   │  apps/mobile    │
│   - Customer UI           │  - Admin Dashboard      │  - (Future)     │
│   - Provider UI           │  - Analytics            │                 │
│   - Public Pages          │  - Management           │                 │
└───────────────────────────┴─────────────────────────┴─────────────────┘
                                    │
                                    ▼
┌───────────────────────────────────────────────────────────────────────┐
│                         Shared Packages                               │
├───────────────────┬───────────────────────┬─────────────────────────┤
│  @jibli/ui        │  @jibli/sdk           │  @jibli/config          │
│  - Components     │  - API client         │  - TypeScript config    │
│  - Layouts        │  - Types (Zod)        │  - Tailwind config      │
│  - Styles         │  - Realtime helpers   │  - ESLint config        │
│  - Icons          │  - Validation         │  - Routes definition    │
└───────────────────┴───────────────────────┴─────────────────────────┘
                                    │
                                    ▼
┌───────────────────────────────────────────────────────────────────────┐
│                         Backend Services                              │
├───────────────────┬───────────────────────┬─────────────────────────┤
│  Supabase DB      │  Edge Functions       │  Webhooks               │
│  - PostgreSQL     │  - Business logic     │  - Stripe               │
│  - RLS Policies   │  - Privileged ops     │  - External APIs         │
│  - Realtime       │  - Job dispatch       │                         │
│  - Storage        │  - Webhook handlers   │                         │
└───────────────────┴───────────────────────┴─────────────────────────┘
```

## Frontend Architecture

### Application Structure

#### Customer + Provider App (`apps/web`)
Single Next.js application serving both customer and provider interfaces with role-based routing.

```
apps/web/
├── app/
│   ├── (public)/           # Public pages
│   │   ├── page.tsx       # Landing page
│   │   └── layout.tsx     # Public layout
│   ├── auth/              # Authentication
│   │   ├── sign-in/       # Login page
│   │   ├── sign-up/       # Registration page
│   │   └── [...reset]/    # Password reset
│   ├── app/               # Customer routes (/app/*)
│   │   ├── layout.tsx     # Customer layout (AppShell)
│   │   ├── page.tsx       # Customer dashboard
│   │   ├── request/       # Create job request
│   │   ├── jobs/          # Jobs list & detail
│   │   ├── profile/       # Customer profile
│   │   └── settings/      # Customer settings
│   ├── pro/               # Provider routes (/pro/*)
│   │   ├── layout.tsx     # Provider layout (AppShell)
│   │   ├── page.tsx       # Provider dashboard
│   │   ├── offers/        # Offers inbox
│   │   ├── jobs/          # Provider's active jobs
│   │   ├── earnings/      # Earnings dashboard
│   │   └── profile/       # Provider profile
│   ├── layout.tsx         # Root layout
│   └── globals.css        # Global styles
├── components/
│   ├── auth/              # Auth components
│   │   ├── protected-route.tsx
│   │   └── role-guard.tsx
│   ├── features/          # Feature-specific components
│   │   ├── jobs/          # Job-related components
│   │   ├── offers/        # Offer-related components
│   │   └── map/           # Map components
│   └── ui/                # App-specific overrides
├── lib/
│   └── supabase/
│       ├── client.ts       # Browser client
│       ├── server.ts       # Server client
│       └── types.ts        # Supabase generated types
├── middleware.ts          # Auth & role-based routing
└── public/                # Static assets
```

#### Admin App (`apps/admin`)
Dedicated Next.js application for administrative functions.

```
apps/admin/
├── app/
│   ├── admin/             # Admin routes (/admin/*)
│   │   ├── layout.tsx     # Admin layout
│   │   ├── page.tsx       # Admin dashboard
│   │   ├── providers/     # Provider management
│   │   ├── jobs/          # Job oversight
│   │   ├── services/      # Service catalog
│   │   ├── cities/        # City management
│   │   └── config/        # Platform configuration
│   ├── layout.tsx         # Root layout
│   └── globals.css
└── components/
    └── admin/              # Admin-specific components
```

### State Management

- **Client State:** React hooks (useState, useEffect, useReducer)
- **Server State:** TanStack Query (React Query) for data fetching (future)
- **Global State:** Zustand only when justified (e.g., shopping cart, form multi-step)
- **Real-time State:** Supabase Realtime subscriptions (Milestone 2+)

### Data Fetching Pattern

```typescript
// Using the SDK for type-safe API calls
import { jobs } from '@jibli/sdk'

// In a component
async function handleCreateJob() {
  try {
    const job = await jobs.create({
      serviceId: 'uuid',
      cityId: 'uuid',
      addressId: 'uuid',
      notes: 'Optional notes',
    })
    // Success handling
  } catch (error) {
    // Error handling
  }
}
```

## Backend Architecture

### Database Schema

Core tables:

- **profiles** - Extended user profiles (role, avatar, etc.)
- **provider_profiles** - Provider-specific data (rating, verification status)
- **cities** - Geographic coverage
- **services** - Service catalog
- **provider_services** - Services offered by each provider
- **addresses** - User addresses
- **jobs** - Job requests with state machine
- **job_offers** - Provider offers for jobs
- **job_events** - Audit trail of job state changes
- **payments** - Payment records (Stripe integration)
- **reviews** - Customer reviews
- **outbox_events** - Async event processing

### Row Level Security (RLS)

All database access is protected by RLS policies:

- **Customers** can only access their own data (jobs, addresses, payments)
- **Providers** can access their jobs, offers sent to them, their profile
- **Admins** have read-only access to all data (privileged writes via Edge Functions)
- **Public** access for services and cities catalogs

### Edge Functions

Server-side business logic implemented in Supabase Edge Functions (Deno):

```
supabase/functions/
├── _shared/
│   └── index.ts           # Shared utilities & types
├── jobs-create/           # Create job with dispatch
├── jobs-transition/       # Job state transitions
├── offers-accept/         # Atomic offer acceptance
├── payments-capture/      # Payment capture
├── webhooks-stripe/       # Stripe webhook handler
└── admin-override/        # Admin privileged actions
```

### Job State Machine

```
                    ┌─────────────┐
                    │  REQUESTED  │
                    └──────┬──────┘
                           │
                    (dispatch offers)
                           ▼
                    ┌─────────────┐
                    │   OFFERED   │
                    └──────┬──────┘
                           │
              (provider accepts)
                           ▼
                    ┌─────────────┐
                    │   ACCEPTED  │
                    └──────┬──────┘
                           │
                (provider en route)
                           ▼
                    ┌─────────────┐
                    │   EN_ROUTE  │
                    └──────┬──────┘
                           │
                (provider starts)
                           ▼
                    ┌─────────────┐
                    │ IN_PROGRESS │
                    └──────┬──────┘
                           │
                  (provider completes)
                           ▼
                    ┌─────────────┐
                    │  COMPLETED  │
                    └─────────────┘

   Customer can cancel: REQUESTED ──> CANCELLED
   Offer can expire:   OFFERED  ──> EXPIRED
   Dispute:            Any ──> DISPUTED
```

### Async Event Processing

Using the Outbox Pattern for reliable async side effects:

1. **Trigger:** Job created/updated → Insert `outbox_events` row
2. **Worker:** Processes pending events sequentially
3. **Side Effects:**
   - Send push notification
   - Send SMS
   - Trigger payment capture
   - Update external systems
4. **Retry:** Failed events are retried with exponential backoff

## Shared Packages

### `@jibli/ui`

Shared UI components built on shadcn/ui:

**Layout Components:**
- `AppShell` - Main layout with navigation
- `PageHeader` - Page header with actions
- `Section` - Content section container

**Primitives:**
- `Card` - Card component
- `Button` - Button with variants
- `Input` - Text input
- `Dialog` - Modal dialog
- `DropdownMenu` - Dropdown menu
- `Avatar` - User avatar

**Specialized:**
- `EmptyState` - Styled empty state with CTA
- `SkeletonList` - Loading skeletons
- `StatCard` - Statistics card with trend

### `@jibli/sdk`

Typed API client with Zod validation:

**Modules:**
- `jobs` - Job operations
- `offers` - Offer operations
- `users` - User profiles
- `providers` - Provider profiles
- `payments` - Payments
- `reviews` - Reviews
- `services` - Services catalog
- `cities` - Cities catalog

**Types:**
- All TypeScript types generated from Zod schemas
- Request/Response validation
- Error types

**Realtime:**
- `subscribeToJobChanges`
- `subscribeToJobOffers`
- `subscribeToProviderOffers`

### `@jibli/config`

Shared configuration:

- `tsconfig.json` - TypeScript config
- `tailwind.config.js` - Tailwind config
- `eslint.config.js` - ESLint rules
- `routes.ts` - Route definitions (single source of truth)

## Security Model

### Authentication

- Supabase Auth handles user authentication
- JWT tokens stored in httpOnly cookies
- Server components use server client with automatic token handling

### Authorization

- **Database Level:** RLS policies restrict data access
- **API Level:** Edge Functions validate permissions before operations
- **Frontend Level:** Middleware prevents route access

### Role-Based Access Control

```
Customer:
  - Own jobs, addresses, reviews
  - Create jobs, accept offers
  - View provider profiles (read-only)

Provider:
  - Own profile, services, earnings
  - Accept/decline offers
  - Update assigned jobs
  - View customer data for assigned jobs

Admin:
  - Read-only access to all data
  - Privileged writes via Edge Functions
  - Approve providers, override statuses
```

## Deployment

### Frontend

- **Hosting:** Vercel
- **Build:** Next.js static + serverless
- **Preview:** Automatic on PRs
- **Environment:** Vercel environment variables

### Backend

- **Hosting:** Supabase (managed)
- **Database:** Postgres with automatic backups
- **Edge Functions:** Global edge network
- **Storage:** Supabase Storage CDN

## Performance Optimization

### Frontend

- **Code Splitting:** Next.js automatic route-based splitting
- **Image Optimization:** next/image with Supabase Storage
- **Font Optimization:** next/font
- **Caching:** React Query for API responses
- **Prefetching:** Link prefetching for navigation

### Backend

- **Database Indexing:** Appropriate indexes on foreign keys and query columns
- **Connection Pooling:** Supabase connection pooler
- **Edge Caching:** CDN for static assets
- **Realtime:** Efficient subscriptions with filters

## Monitoring & Observability

### Logging

- Structured logging with correlation IDs
- Frontend errors sent to error tracking (future)
- Edge Function logs in Supabase dashboard

### Metrics

- Key metrics tracked:
  - Job completion rate
  - Offer acceptance rate
  - Average response time
  - User engagement

## Testing Strategy

### Unit Tests

- Utility functions
- Custom hooks
- SDK methods

### Integration Tests

- API endpoints
- Database operations
- Edge Functions

### E2E Tests

- Critical user flows:
  - Customer: create job → receive offers → complete job
  - Provider: receive offers → accept → complete job
  - Admin: approve provider → view analytics

## Future Considerations

1. **Mobile App:** React Native app sharing the SDK
2. **Advanced Features:**
   - In-app chat
   - Video calls
   - Scheduling optimization
   - Dynamic pricing
3. **Analytics:**
   - User behavior tracking
   - A/B testing framework
   - Real-time dashboards
4. **Scalability:**
   - Geographic expansion
   - Service category expansion
   - Multi-language support
