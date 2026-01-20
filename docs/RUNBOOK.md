# JibLi-Service Runbook

This document provides operational guidance for running, deploying, and maintaining the JibLi-Service platform.

## Table of Contents

- [Local Development](#local-development)
- [Database Management](#database-management)
- [Deployment](#deployment)
- [Monitoring & Debugging](#monitoring--debugging)
- [Troubleshooting](#troubleshooting)
- [Maintenance Tasks](#maintenance-tasks)

## Local Development

### Prerequisites

```bash
# Check versions
node --version    # Should be >= 18.0.0
npm --version     # Should be >= 9.0.0
```

### Initial Setup

```bash
# 1. Clone and install
git clone <repository-url>
cd jibli-service
npm install

# 2. Setup environment files
cp apps/web/.env.example apps/web/.env.local
cp apps/admin/.env.example apps/admin/.env.local

# 3. Edit .env.local files with your Supabase credentials
# NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
# NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# 4. Start Supabase local (optional)
supabase start

# 5. Run database migrations
supabase db reset

# 6. Start development servers
npm run dev:all
```

### Daily Development Workflow

```bash
# 1. Pull latest changes
git pull origin main

# 2. Install any new dependencies
npm install

# 3. Start services
npm run dev:all

# 4. Run type checking in another terminal
npm run typecheck

# 5. Run linting
npm run lint
```

### Testing Local Changes

```bash
# Test customer flow
# 1. Open http://localhost:3000/auth/sign-up
# 2. Register as customer
# 3. Create a job request
# 4. Check job status

# Test provider flow
# 1. Open http://localhost:3000/auth/sign-up
# 2. Register as provider
# 3. Go to /pro/offers
# 4. Accept/decline offers

# Test admin flow
# 1. Open http://localhost:3001
# 2. (Mock admin access - will be implemented)
# 3. View dashboard
# 4. Check jobs, providers
```

## Database Management

### Running Migrations

```bash
# Create a new migration
supabase migration new describe_your_change

# The migration file will be created in supabase/migrations/

# Apply migration to local database
supabase db reset

# Push migrations to remote
supabase db push
```

### Seeding Data

```bash
# Seed sample data for development
supabase db seed

# Check seed file location
# supabase/seed.sql
```

### Generating TypeScript Types

```bash
# Generate types from database schema
supabase gen types typescript --local > apps/web/lib/supabase/types.ts
```

### Common DB Operations

```bash
# Connect to local database
supabase db reset  # Resets and applies all migrations

# Open database UI
supabase db studio

# View logs
supabase logs

# Check database status
supabase status
```

### Backup & Restore

```bash
# Backup local database
pg_dump -h localhost -U postgres -d postgres > backup.sql

# Restore from backup
psql -h localhost -U postgres -d postgres < backup.sql
```

## Deployment

### Frontend Deployment (Vercel)

#### First-Time Setup

```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Login to Vercel
vercel login

# 3. Deploy web app
cd apps/web
vercel

# 4. Deploy admin app
cd apps/admin
vercel
```

#### Environment Variables

Configure these in Vercel project settings:

**Web App:**
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_APP_URL=https://jibli.vercel.app
NEXT_PUBLIC_ADMIN_URL=https://jibli-admin.vercel.app
```

**Admin App:**
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_APP_URL=https://jibli.vercel.app
NEXT_PUBLIC_ADMIN_URL=https://jibli-admin.vercel.app
```

#### Deploying Changes

```bash
# Automatic deployment on push to main
git push origin main

# Manual deployment
cd apps/web
vercel --prod

# Preview deployment for PR
git checkout -b feature/new-feature
git push origin feature/new-feature
# Vercel automatically creates preview URL
```

### Backend Deployment (Supabase)

#### Database Migrations

```bash
# Generate and test migration locally
supabase migration new my_changes
# ... edit migration file ...
supabase db reset  # Test locally

# Push to production
supabase db push
```

#### Edge Functions

```bash
# Deploy all functions
supabase functions deploy

# Deploy specific function
supabase functions deploy jobs-create

# Function will be deployed to Supabase edge network
```

### Monitoring Deployments

**Vercel:**
- Check dashboard: https://vercel.com/your-team/jibli-service
- Monitor build logs
- Check function execution times

**Supabase:**
- Check dashboard: https://supabase.com/dashboard/project/your-project
- Monitor Edge Function logs
- Check database performance

## Monitoring & Debugging

### Frontend Monitoring

#### Browser Console

```javascript
// Check for React errors
// Check network requests in DevTools
// Check Supabase auth state

// Example: Check auth state
import { getBrowserClient } from '@/lib/supabase/client'
const supabase = getBrowserClient()
const { data: { session } } = await supabase.auth.getSession()
console.log('Auth session:', session)
```

#### Network Requests

- Check API calls in Network tab
- Verify request/response payloads
- Check for 401/403 errors (auth issues)
- Monitor API response times

### Backend Monitoring

#### Supabase Logs

```bash
# View all logs
supabase logs

# View specific function logs
supabase logs functions jobs-create

# View database logs
supabase logs database
```

#### Database Performance

```sql
-- Check slow queries
SELECT query, mean_exec_time, calls
FROM pg_stat_statements
ORDER BY mean_exec_time DESC
LIMIT 10;

-- Check table sizes
SELECT
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

#### Edge Function Logs

Check Supabase Dashboard:
- Edge Functions → Select function → View logs
- Filter by time range
- Filter by log level (info, error, warning)

### Common Metrics to Monitor

**Business Metrics:**
- Daily active users
- Jobs created per day
- Offer acceptance rate
- Job completion rate
- Average response time

**Technical Metrics:**
- API response times (p50, p95, p99)
- Error rates (4xx, 5xx)
- Database query performance
- Edge Function execution time
- Auth success/failure rate

## Troubleshooting

### Common Issues

#### Auth Issues

**Problem:** User can't sign in
```bash
# Check Supabase auth logs
supabase logs

# Check user exists in database
# In Supabase Dashboard: Authentication → Users

# Verify anon key is correct
# Check .env.local files
```

**Problem:** User redirected to wrong role
```bash
# Check profile.role in database
# Should be 'customer', 'provider', or 'admin'

# Check middleware.ts routing logic
# Check packages/config/routes.ts redirect rules
```

#### Database Issues

**Problem:** RLS policy blocks legitimate access
```sql
-- Check policy is enabled
SELECT tablename, policyname
FROM pg_policies
WHERE schemaname = 'public';

-- Test policy with current user
SET request.jwt.claim.sub = 'user-id-here';
SELECT * FROM jobs;  -- Check if rows are returned
```

**Problem:** Migration failed
```bash
# Rollback and retry
supabase db reset

# Check migration file syntax
supabase migration list

# Manually fix and re-push
supabase db push
```

#### Build Issues

**Problem:** TypeScript errors
```bash
# Run type checking
npm run typecheck

# Check for any types
grep -r "any" packages/ apps/

# Clear Next.js cache
rm -rf .next node_modules/.cache
npm install
```

**Problem:** Module not found
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Check workspace paths
cat package.json | grep workspaces
```

#### Edge Function Issues

**Problem:** Function timeout
```bash
# Check function logs in Supabase Dashboard
# Optimize queries
# Increase timeout if needed (up to 15s for free tier)
```

**Problem:** Function returns 500
```bash
# Check logs for error details
supabase logs functions function-name

# Test locally
supabase functions serve function-name
# Then: curl -i --local \
#   -H "Authorization: Bearer $(supabase status | grep anon | cut -d ' ' -f2)" \
#   http://localhost:54321/functions/v1/function-name
```

### Debug Mode

Enable verbose logging:

```bash
# Enable debug logs
DEBUG=* npm run dev:all

# Supabase debug
supabase start --debug
```

## Maintenance Tasks

### Daily

- [ ] Check error rates (Vercel + Supabase)
- [ ] Monitor active jobs
- [ ] Check for stuck jobs (jobs in same status for > 24h)
- [ ] Review new provider registrations

### Weekly

- [ ] Review and apply database backups
- [ ] Check database query performance
- [ ] Review user feedback
- [ ] Update dependencies (security patches)
- [ ] Review and clean up outbox_events

### Monthly

- [ ] Comprehensive security audit
- [ ] Review and optimize RLS policies
- [ ] Check database storage usage
- [ ] Review Edge Function usage and costs
- [ ] Update documentation

### Post-Deployment Checklist

- [ ] Verify all apps are running
- [ ] Check auth flow works
- [ ] Test critical user journeys
- [ ] Monitor error rates for 1 hour
- [ ] Verify database migrations applied
- [ ] Check Edge Functions are deployed
- [ ] Update runbook if needed

### Dependency Updates

```bash
# Check for outdated packages
npm outdated

# Update all packages
npm update

# Update specific package
npm install package-name@latest

# Update Supabase CLI
npm install -g supabase@latest
```

### Security Best Practices

1. **Regular Dependency Updates**
   ```bash
   npm audit
   npm audit fix
   ```

2. **Environment Variables**
   - Never commit .env files
   - Rotate anon/service keys periodically
   - Use different keys for dev/staging/prod

3. **Database Access**
   - Enable RLS on all tables
   - Use service role only in Edge Functions
   - Regularly review policy permissions

4. **API Security**
   - Rate limit API calls (future)
   - Validate all inputs with Zod
   - Sanitize user inputs before DB operations

## Emergency Procedures

### Database Corruption

```bash
# Restore from most recent backup
supabase db restore backup.sql

# Or use Supabase dashboard point-in-time recovery
# Dashboard → Project → Settings → Database → Backups
```

### Outage Response

1. **Identify the issue**
   - Check status page
   - Review error logs
   - Check database health

2. **Communicate**
   - Update status page if available
   - Notify team via Slack
   - Post update on social media if widespread

3. **Mitigate**
   - Switch to maintenance mode if needed
   - Revert last deployment if recent
   - Scale up resources if needed

4. **Recover**
   - Fix the root cause
   - Test thoroughly
   - Deploy fix
   - Monitor closely

5. **Post-Mortem**
   - Document what happened
   - Identify root cause
   - Create action items
   - Update runbook

## Contact Information

**Team:**
- DevOps: [Contact]
- Backend Lead: [Contact]
- Frontend Lead: [Contact]

**External Services:**
- Vercel Support: https://vercel.com/support
- Supabase Support: https://supabase.com/support

## Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [Vercel Documentation](https://vercel.com/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs)
