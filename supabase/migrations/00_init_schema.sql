-- =============================================================================
-- JIBLI-SERVICE: INITIAL DATABASE SCHEMA
-- =============================================================================
-- This file will be populated in Milestone 1 with the complete schema
-- For now, this serves as a placeholder for the migration structure
-- =============================================================================

-- TODO: Add tables in Milestone 1:
-- - profiles (extends Supabase auth.users)
-- - provider_profiles
-- - cities
-- - services
-- - provider_services
-- - addresses
-- - jobs
-- - job_offers
-- - job_events
-- - payments
-- - reviews
-- - outbox_events

-- TODO: Add RLS policies in Milestone 1
-- Policy naming convention: {table}_{action}_{role}
-- Examples:
-- - profiles_select_customer (customers can select their own profile)
-- - jobs_update_provider (providers can update jobs assigned to them)
-- - jobs_select_admin (admins can select all jobs)

-- See: supabase/RLS_POLICY_NAMING_CONVENTION.md for detailed guidelines
