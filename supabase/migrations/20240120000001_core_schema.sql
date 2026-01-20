-- =============================================================================
-- JIBLI-SERVICE: CORE DATABASE SCHEMA
-- =============================================================================
-- Milestone 1: Complete schema with RLS, enums, and privileged functions
-- =============================================================================

-- =============================================================================
-- ENUMS
-- =============================================================================

CREATE TYPE user_role AS ENUM ('customer', 'provider', 'admin');
CREATE TYPE job_status AS ENUM (
  'REQUESTED',
  'OFFERED',
  'ACCEPTED',
  'EN_ROUTE',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
  'EXPIRED',
  'DISPUTED'
);
CREATE TYPE offer_status AS ENUM ('PENDING', 'ACCEPTED', 'DECLINED', 'EXPIRED');
CREATE TYPE payment_status AS ENUM ('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED');
CREATE TYPE outbox_status AS ENUM ('PENDING', 'PROCESSING', 'DONE', 'FAILED');

-- =============================================================================
-- CITIES
-- =============================================================================

CREATE TABLE cities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  latitude DECIMAL(10, 7),
  longitude DECIMAL(10, 7),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- =============================================================================
-- SERVICES
-- =============================================================================

CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  icon TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- =============================================================================
-- PROFILES (extends auth.users)
-- =============================================================================

CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role user_role NOT NULL DEFAULT 'customer',
  name TEXT,
  phone TEXT,
  city_id UUID REFERENCES cities(id),
  verified BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- =============================================================================
-- PROVIDER PROFILES
-- =============================================================================

CREATE TABLE provider_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
  online_status BOOLEAN DEFAULT false,
  rating DECIMAL(3, 2) CHECK (rating >= 0 AND rating <= 5),
  jobs_completed INTEGER DEFAULT 0 CHECK (jobs_completed >= 0),
  total_earnings_cents BIGINT DEFAULT 0 CHECK (total_earnings_cents >= 0),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- =============================================================================
-- PROVIDER SERVICES (many-to-many)
-- =============================================================================

CREATE TABLE provider_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  base_price_cents INTEGER NOT NULL CHECK (base_price_cents > 0),
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(provider_id, service_id)
);

-- =============================================================================
-- ADDRESSES
-- =============================================================================

CREATE TABLE addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  label TEXT,
  street TEXT NOT NULL,
  city_id UUID NOT NULL REFERENCES cities(id),
  latitude DECIMAL(10, 7),
  longitude DECIMAL(10, 7),
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- =============================================================================
-- JOBS
-- =============================================================================

CREATE TABLE jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES services(id),
  address_id UUID NOT NULL REFERENCES addresses(id),
  assigned_provider_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  status job_status NOT NULL DEFAULT 'REQUESTED',
  scheduled_at TIMESTAMPTZ,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- =============================================================================
-- JOB OFFERS
-- =============================================================================

CREATE TABLE job_offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  provider_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status offer_status NOT NULL DEFAULT 'PENDING',
  expires_at TIMESTAMPTZ NOT NULL,
  responded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(job_id, provider_id)
);

CREATE INDEX idx_job_offers_provider_status ON job_offers(provider_id, status);
CREATE INDEX idx_job_offers_job_status ON job_offers(job_id, status);
CREATE INDEX idx_job_offers_expires_at ON job_offers(expires_at);

-- =============================================================================
-- JOB EVENTS (audit trail)
-- =============================================================================

CREATE TABLE job_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  actor_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  actor_role user_role,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_job_events_job_id ON job_events(job_id);
CREATE INDEX idx_job_events_created_at ON job_events(created_at DESC);

-- =============================================================================
-- OUTBOX EVENTS (async side effects)
-- =============================================================================

CREATE TABLE outbox_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}',
  status outbox_status NOT NULL DEFAULT 'PENDING',
  error TEXT,
  retries INTEGER DEFAULT 0 CHECK (retries >= 0),
  next_attempt_at TIMESTAMPTZ DEFAULT now(),
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_outbox_status_next_attempt ON outbox_events(status, next_attempt_at);

-- =============================================================================
-- PAYMENTS
-- =============================================================================

CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE UNIQUE,
  amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
  status payment_status NOT NULL DEFAULT 'PENDING',
  stripe_payment_intent_id TEXT,
  stripe_customer_id TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- =============================================================================
-- REVIEWS
-- =============================================================================

CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE UNIQUE,
  reviewer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  provider_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_reviews_provider_id ON reviews(provider_id);

-- =============================================================================
-- UPDATED_AT TRIGGERS
-- =============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_cities_updated_at BEFORE UPDATE ON cities FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_services_updated_at BEFORE UPDATE ON services FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_provider_profiles_updated_at BEFORE UPDATE ON provider_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_provider_services_updated_at BEFORE UPDATE ON provider_services FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_addresses_updated_at BEFORE UPDATE ON addresses FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_jobs_updated_at BEFORE UPDATE ON jobs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_job_offers_updated_at BEFORE UPDATE ON job_offers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON payments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON reviews FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_outbox_events_updated_at BEFORE UPDATE ON outbox_events FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================================================
-- ENABLE ROW LEVEL SECURITY
-- =============================================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE provider_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE provider_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE outbox_events ENABLE ROW LEVEL SECURITY;

-- Cities and Services are public read-only
ALTER TABLE cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- RLS POLICIES: PROFILES
-- =============================================================================

CREATE POLICY profiles_select_own
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY profiles_update_own
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY profiles_select_admin
  ON profiles FOR SELECT
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

CREATE POLICY profiles_insert_own
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- =============================================================================
-- RLS POLICIES: PROVIDER_PROFILES
-- =============================================================================

CREATE POLICY provider_profiles_select_all
  ON provider_profiles FOR SELECT
  USING (true);

CREATE POLICY provider_profiles_update_own
  ON provider_profiles FOR UPDATE
  USING (provider_id = auth.uid());

CREATE POLICY provider_profiles_insert_own
  ON provider_profiles FOR INSERT
  WITH CHECK (provider_id = auth.uid());

-- =============================================================================
-- RLS POLICIES: PROVIDER_SERVICES
-- =============================================================================

CREATE POLICY provider_services_select_all
  ON provider_services FOR SELECT
  USING (true);

CREATE POLICY provider_services_insert_own
  ON provider_services FOR INSERT
  WITH CHECK (provider_id = auth.uid());

CREATE POLICY provider_services_update_own
  ON provider_services FOR UPDATE
  USING (provider_id = auth.uid());

CREATE POLICY provider_services_delete_own
  ON provider_services FOR DELETE
  USING (provider_id = auth.uid());

-- =============================================================================
-- RLS POLICIES: ADDRESSES
-- =============================================================================

CREATE POLICY addresses_select_own
  ON addresses FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY addresses_insert_own
  ON addresses FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY addresses_update_own
  ON addresses FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY addresses_delete_own
  ON addresses FOR DELETE
  USING (user_id = auth.uid());

CREATE POLICY addresses_select_admin
  ON addresses FOR SELECT
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- =============================================================================
-- RLS POLICIES: JOBS
-- =============================================================================

-- Customer can select own jobs
CREATE POLICY jobs_select_customer
  ON jobs FOR SELECT
  USING (customer_id = auth.uid());

-- Provider can select assigned jobs
CREATE POLICY jobs_select_provider
  ON jobs FOR SELECT
  USING (assigned_provider_id = auth.uid());

-- Admin can select all jobs
CREATE POLICY jobs_select_admin
  ON jobs FOR SELECT
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- Customer can create jobs
CREATE POLICY jobs_insert_customer
  ON jobs FOR INSERT
  WITH CHECK (customer_id = auth.uid());

-- Provider can update assigned jobs (status transitions via Edge Function)
CREATE POLICY jobs_update_provider
  ON jobs FOR UPDATE
  USING (assigned_provider_id = auth.uid());

-- Customer can update own jobs (for cancellation)
CREATE POLICY jobs_update_customer
  ON jobs FOR UPDATE
  USING (customer_id = auth.uid());

-- Admin can update all jobs
CREATE POLICY jobs_update_admin
  ON jobs FOR UPDATE
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- =============================================================================
-- RLS POLICIES: JOB_OFFERS
-- =============================================================================

-- Provider can select own offers
CREATE POLICY job_offers_select_provider
  ON job_offers FOR SELECT
  USING (provider_id = auth.uid());

-- Customer can select offers for own jobs
CREATE POLICY job_offers_select_customer
  ON job_offers FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM jobs WHERE jobs.id = job_offers.job_id AND jobs.customer_id = auth.uid()
    )
  );

-- Admin can select all offers
CREATE POLICY job_offers_select_admin
  ON job_offers FOR SELECT
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- Provider can update own offers (accept/decline via Edge Function)
CREATE POLICY job_offers_update_provider
  ON job_offers FOR UPDATE
  USING (provider_id = auth.uid());

-- =============================================================================
-- RLS POLICIES: JOB_EVENTS
-- =============================================================================

-- Customer can view events for own jobs
CREATE POLICY job_events_select_customer
  ON job_events FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM jobs WHERE jobs.id = job_events.job_id AND jobs.customer_id = auth.uid()
    )
  );

-- Provider can view events for assigned jobs
CREATE POLICY job_events_select_provider
  ON job_events FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM jobs WHERE jobs.id = job_events.job_id AND jobs.assigned_provider_id = auth.uid()
    )
  );

-- Admin can select all events
CREATE POLICY job_events_select_admin
  ON job_events FOR SELECT
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- =============================================================================
-- RLS POLICIES: OUTBOX_EVENTS (service role only)
-- =============================================================================

-- No policies: service role bypasses RLS

-- =============================================================================
-- RLS POLICIES: PAYMENTS
-- =============================================================================

-- Customer can view payments for own jobs
CREATE POLICY payments_select_customer
  ON payments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM jobs WHERE jobs.id = payments.job_id AND jobs.customer_id = auth.uid()
    )
  );

-- Provider can view payments for assigned jobs
CREATE POLICY payments_select_provider
  ON payments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM jobs WHERE jobs.id = payments.job_id AND jobs.assigned_provider_id = auth.uid()
    )
  );

-- Admin can select all payments
CREATE POLICY payments_select_admin
  ON payments FOR SELECT
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- =============================================================================
-- RLS POLICIES: REVIEWS
-- =============================================================================

-- Anyone can view reviews
CREATE POLICY reviews_select_all
  ON reviews FOR SELECT
  USING (true);

-- Customer can create reviews for own jobs
CREATE POLICY reviews_insert_customer
  ON reviews FOR INSERT
  WITH CHECK (
    reviewer_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM jobs WHERE jobs.id = reviews.job_id AND jobs.customer_id = auth.uid()
    )
  );

-- Customer can update own reviews
CREATE POLICY reviews_update_customer
  ON reviews FOR UPDATE
  USING (reviewer_id = auth.uid());

-- Customer can delete own reviews
CREATE POLICY reviews_delete_customer
  ON reviews FOR DELETE
  USING (reviewer_id = auth.uid());

-- =============================================================================
-- RLS POLICIES: CITIES & SERVICES (public read)
-- =============================================================================

CREATE POLICY cities_select_all
  ON cities FOR SELECT
  USING (is_active = true);

CREATE POLICY services_select_all
  ON services FOR SELECT
  USING (is_active = true);

-- =============================================================================
-- PRIVILEGED FUNCTIONS
-- =============================================================================

-- -----------------------------------------------------------------------------
-- accept_offer_atomic: Atomically accept an offer and update job
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION accept_offer_atomic(
  p_offer_id UUID,
  p_provider_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_job_id UUID;
  v_offer job_offers;
  v_job jobs;
BEGIN
  -- Lock the offer row
  SELECT * INTO v_offer FROM job_offers WHERE id = p_offer_id FOR UPDATE;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Offer not found';
  END IF;
  
  IF v_offer.provider_id != p_provider_id THEN
    RAISE EXCEPTION 'Unauthorized: offer does not belong to provider';
  END IF;
  
  IF v_offer.status != 'PENDING' THEN
    RAISE EXCEPTION 'Offer already responded to';
  END IF;
  
  IF v_offer.expires_at < now() THEN
    RAISE EXCEPTION 'Offer has expired';
  END IF;
  
  v_job_id := v_offer.job_id;
  
  -- Lock the job row
  SELECT * INTO v_job FROM jobs WHERE id = v_job_id FOR UPDATE;
  
  IF v_job.status NOT IN ('REQUESTED', 'OFFERED') THEN
    RAISE EXCEPTION 'Job is no longer available';
  END IF;
  
  -- Accept the offer
  UPDATE job_offers
  SET status = 'ACCEPTED', responded_at = now()
  WHERE id = p_offer_id;
  
  -- Decline all other pending offers for this job
  UPDATE job_offers
  SET status = 'DECLINED', responded_at = now()
  WHERE job_id = v_job_id AND id != p_offer_id AND status = 'PENDING';
  
  -- Update job
  UPDATE jobs
  SET status = 'ACCEPTED', assigned_provider_id = p_provider_id
  WHERE id = v_job_id;
  
  -- Insert job event
  INSERT INTO job_events (job_id, event_type, actor_id, actor_role, metadata)
  VALUES (v_job_id, 'OFFER_ACCEPTED', p_provider_id, 'provider', jsonb_build_object('offer_id', p_offer_id));
  
  -- Queue outbox event
  INSERT INTO outbox_events (type, payload)
  VALUES ('OFFER_ACCEPTED', jsonb_build_object('job_id', v_job_id, 'provider_id', p_provider_id, 'offer_id', p_offer_id));
  
  RETURN jsonb_build_object('success', true, 'job_id', v_job_id);
END;
$$;

-- -----------------------------------------------------------------------------
-- transition_job: Validate and transition job status
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION transition_job(
  p_job_id UUID,
  p_next_status job_status,
  p_actor_id UUID,
  p_notes TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_job jobs;
  v_actor_role user_role;
  v_valid_transition BOOLEAN := false;
BEGIN
  -- Lock the job row
  SELECT * INTO v_job FROM jobs WHERE id = p_job_id FOR UPDATE;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Job not found';
  END IF;
  
  -- Get actor role
  SELECT role INTO v_actor_role FROM profiles WHERE id = p_actor_id;
  
  -- Validate transition based on current status
  CASE v_job.status
    WHEN 'REQUESTED' THEN
      v_valid_transition := p_next_status IN ('OFFERED', 'CANCELLED', 'EXPIRED');
    WHEN 'OFFERED' THEN
      v_valid_transition := p_next_status IN ('ACCEPTED', 'CANCELLED', 'EXPIRED');
    WHEN 'ACCEPTED' THEN
      v_valid_transition := p_next_status IN ('EN_ROUTE', 'CANCELLED');
    WHEN 'EN_ROUTE' THEN
      v_valid_transition := p_next_status IN ('IN_PROGRESS', 'CANCELLED');
    WHEN 'IN_PROGRESS' THEN
      v_valid_transition := p_next_status IN ('COMPLETED', 'CANCELLED');
    WHEN 'COMPLETED' THEN
      v_valid_transition := p_next_status = 'DISPUTED';
    ELSE
      v_valid_transition := false;
  END CASE;
  
  IF NOT v_valid_transition THEN
    RAISE EXCEPTION 'Invalid status transition from % to %', v_job.status, p_next_status;
  END IF;
  
  -- Update job status
  UPDATE jobs SET status = p_next_status WHERE id = p_job_id;
  
  -- Update timestamps based on new status
  IF p_next_status = 'IN_PROGRESS' THEN
    UPDATE jobs SET started_at = now() WHERE id = p_job_id;
  ELSIF p_next_status = 'COMPLETED' THEN
    UPDATE jobs SET completed_at = now() WHERE id = p_job_id;
  ELSIF p_next_status = 'CANCELLED' THEN
    UPDATE jobs SET cancelled_at = now() WHERE id = p_job_id;
  END IF;
  
  -- Insert job event
  INSERT INTO job_events (job_id, event_type, actor_id, actor_role, metadata)
  VALUES (
    p_job_id,
    'STATUS_CHANGED',
    p_actor_id,
    v_actor_role,
    jsonb_build_object(
      'from_status', v_job.status,
      'to_status', p_next_status,
      'notes', p_notes
    )
  );
  
  -- Queue outbox event
  INSERT INTO outbox_events (type, payload)
  VALUES (
    'JOB_STATUS_CHANGED',
    jsonb_build_object(
      'job_id', p_job_id,
      'from_status', v_job.status,
      'to_status', p_next_status,
      'actor_id', p_actor_id
    )
  );
  
  RETURN jsonb_build_object('success', true, 'status', p_next_status);
END;
$$;

-- -----------------------------------------------------------------------------
-- dispatch_job: Create job offers for eligible providers
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION dispatch_job(
  p_job_id UUID,
  p_max_offers INTEGER DEFAULT 5,
  p_offer_ttl_seconds INTEGER DEFAULT 300
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_job jobs;
  v_provider RECORD;
  v_offers_created INTEGER := 0;
  v_expires_at TIMESTAMPTZ;
BEGIN
  SELECT * INTO v_job FROM jobs WHERE id = p_job_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Job not found';
  END IF;
  
  IF v_job.status != 'REQUESTED' THEN
    RAISE EXCEPTION 'Job is not in REQUESTED status';
  END IF;
  
  v_expires_at := now() + (p_offer_ttl_seconds || ' seconds')::interval;
  
  -- Find eligible providers (online, verified, offering this service)
  FOR v_provider IN
    SELECT DISTINCT p.id AS provider_id
    FROM profiles p
    INNER JOIN provider_profiles pp ON pp.provider_id = p.id
    INNER JOIN provider_services ps ON ps.provider_id = p.id
    WHERE ps.service_id = v_job.service_id
      AND ps.active = true
      AND pp.online_status = true
      AND p.verified = true
    ORDER BY pp.rating DESC NULLS LAST, pp.jobs_completed DESC
    LIMIT p_max_offers
  LOOP
    INSERT INTO job_offers (job_id, provider_id, expires_at)
    VALUES (p_job_id, v_provider.provider_id, v_expires_at)
    ON CONFLICT (job_id, provider_id) DO NOTHING;
    
    v_offers_created := v_offers_created + 1;
  END LOOP;
  
  -- Update job status to OFFERED if offers were created
  IF v_offers_created > 0 THEN
    UPDATE jobs SET status = 'OFFERED' WHERE id = p_job_id;
    
    INSERT INTO job_events (job_id, event_type, metadata)
    VALUES (p_job_id, 'OFFERS_DISPATCHED', jsonb_build_object('offers_count', v_offers_created));
    
    -- Queue outbox events for push notifications
    INSERT INTO outbox_events (type, payload)
    VALUES ('JOB_OFFERS_DISPATCHED', jsonb_build_object('job_id', p_job_id, 'offers_count', v_offers_created));
  END IF;
  
  RETURN jsonb_build_object('success', true, 'offers_created', v_offers_created);
END;
$$;

-- =============================================================================
-- SEED DATA (dev/local only)
-- =============================================================================

-- Insert sample cities
INSERT INTO cities (name, slug, latitude, longitude) VALUES
  ('Casablanca', 'casablanca', 33.5731104, -7.5898434),
  ('Rabat', 'rabat', 34.0181246, -6.8350535),
  ('Marrakech', 'marrakech', 31.6294723, -7.9810845),
  ('Fès', 'fes', 34.0181246, -5.0078451);

-- Insert sample services
INSERT INTO services (name, slug, description, icon) VALUES
  ('Plomberie', 'plumbing', 'Services de plomberie professionnels', 'wrench'),
  ('Électricité', 'electrical', 'Services électriques certifiés', 'zap'),
  ('Ménage', 'cleaning', 'Services de nettoyage à domicile', 'sparkles'),
  ('Jardinage', 'gardening', 'Entretien de jardin et espaces verts', 'flower');

COMMENT ON TABLE jobs IS 'Core job requests and their lifecycle';
COMMENT ON TABLE job_offers IS 'Provider offers for jobs (broadcast model)';
COMMENT ON TABLE job_events IS 'Immutable audit trail for all job state changes';
COMMENT ON TABLE outbox_events IS 'Reliable async event queue for side effects';
