# RLS Policy Naming Convention

This document defines the naming convention and structure for Row Level Security (RLS) policies in the JibLi-Service database.

## Policy Naming Format

```
{table_name}_{action}_{role}
```

### Components

1. **table_name**: The lowercase name of the table the policy applies to
2. **action**: The action the policy controls (`select`, `insert`, `update`, `delete`)
3. **role**: The user role affected by the policy (`customer`, `provider`, `admin`, `auth`)

## Examples

| Policy Name | Table | Action | Role | Description |
|-------------|-------|--------|------|-------------|
| `profiles_select_customer` | profiles | SELECT | customer | Customers can select their own profile |
| `profiles_select_provider` | profiles | SELECT | provider | Providers can select their own profile |
| `jobs_select_customer` | jobs | SELECT | customer | Customers can select their own jobs |
| `jobs_insert_customer` | jobs | INSERT | customer | Customers can create new jobs |
| `jobs_update_provider` | jobs | UPDATE | provider | Providers can update assigned jobs |
| `jobs_select_admin` | jobs | SELECT | admin | Admins can select all jobs |
| `offers_select_provider` | offers | SELECT | provider | Providers can select offers sent to them |
| `offers_accept_provider` | offers | UPDATE | provider | Providers can accept offers |
| `job_events_insert_auth` | job_events | INSERT | auth | Authenticated users can create job events |

## Policy Structure Template

```sql
-- Enable RLS on the table
ALTER TABLE {table_name} ENABLE ROW LEVEL SECURITY;

-- Policy: {table_name}_{action}_{role}
CREATE POLICY "{table_name}_{action}_{role}"
ON {table_name}
FOR {ACTION}
USING (
  -- Policy conditions here
)
WITH CHECK (
  -- For INSERT/UPDATE: validation conditions
);

-- Example: jobs_select_customer
CREATE POLICY "jobs_select_customer"
ON jobs
FOR SELECT
USING (
  auth.uid() = customer_id
);

-- Example: jobs_update_provider
CREATE POLICY "jobs_update_provider"
ON jobs
FOR UPDATE
USING (
  auth.uid() = provider_id
)
WITH CHECK (
  auth.uid() = provider_id AND
  status IN ('EN_ROUTE', 'IN_PROGRESS') -- Only allow certain status updates
);
```

## Common Policy Patterns

### 1. Owner-Only Access (Customers/Providers)

```sql
CREATE POLICY "{table}_select_{role}"
ON {table}
FOR SELECT
USING (
  auth.uid() = {user_id_column}
);
```

### 2. Admin Full Access

```sql
CREATE POLICY "{table}_select_admin"
ON {table}
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  )
);
```

### 3. Public Read Access

```sql
CREATE POLICY "{table}_select_public"
ON {table}
FOR SELECT
USING (true);
```

### 4. Related Object Access (e.g., Customer accessing their job's offers)

```sql
CREATE POLICY "job_offers_select_customer"
ON job_offers
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM jobs
    WHERE jobs.id = job_offers.job_id
    AND jobs.customer_id = auth.uid()
  )
);
```

## Implementation Checklist

For each table in the database:

- [ ] Enable RLS on the table
- [ ] Create SELECT policies for each role that needs read access
- [ ] Create INSERT policies for roles that can create records
- [ ] Create UPDATE policies for roles that can modify records
- [ ] Create DELETE policies for roles that can delete records
- [ ] Test policies with different user roles
- [ ] Document any special conditions or business logic

## Best Practices

1. **Be Specific**: Policies should be as restrictive as possible by default
2. **Use EXISTS**: For checking related objects, use EXISTS subqueries rather than JOINs
3. **Document Complexity**: If a policy has complex logic, add comments explaining the business rule
4. **Test Thoroughly**: Test each policy with actual user sessions to verify access controls
5. **Index Appropriately**: Ensure columns used in policy conditions are indexed for performance

## References

- [Supabase RLS Documentation](https://supabase.com/docs/guides/auth/row-level-security)
- [PostgreSQL RLS Documentation](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)

## Migration Process

When adding new policies:

1. Create a new migration file: `supabase/migrations/{number}_{description}.sql`
2. Add the policy SQL to the migration
3. Test the policy locally: `supabase db reset`
4. Commit and push the migration
5. Deploy to production: `supabase db push`

## Policy Review Process

Before merging any policy changes:

1. Code review by another developer
2. Manual testing with all affected user roles
3. Automated testing (if available)
4. Documentation update if policy logic changes
