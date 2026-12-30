-- Industrial Minerals ERP — Security Foundation 0001
-- PostgreSQL 16+. REVIEW BEFORE APPLYING.
-- This is a migration artifact, not evidence of execution.
-- Apply with a dedicated migration owner, never the runtime API role.

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE SCHEMA IF NOT EXISTS app;

CREATE TABLE app.companies (
  company_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_code varchar(32) NOT NULL UNIQUE,
  legal_name varchar(200) NOT NULL,
  status varchar(16) NOT NULL DEFAULT 'ACTIVE'
    CHECK (status IN ('ACTIVE', 'SUSPENDED', 'CLOSED')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.plants (
  plant_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES app.companies(company_id),
  plant_code varchar(32) NOT NULL,
  name varchar(200) NOT NULL,
  status varchar(16) NOT NULL DEFAULT 'ACTIVE'
    CHECK (status IN ('ACTIVE', 'SUSPENDED', 'CLOSED')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (company_id, plant_id),
  UNIQUE (company_id, plant_code)
);

CREATE TABLE app.users (
  user_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email varchar(320) NOT NULL,
  display_name varchar(200) NOT NULL,
  password_hash text NOT NULL,
  status varchar(16) NOT NULL DEFAULT 'INVITED'
    CHECK (status IN ('INVITED', 'ACTIVE', 'LOCKED', 'DISABLED')),
  mfa_enrolled_at timestamptz,
  password_changed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX users_email_ci_uq ON app.users (lower(email));

CREATE TABLE app.company_memberships (
  membership_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES app.companies(company_id),
  user_id uuid NOT NULL REFERENCES app.users(user_id),
  role_code varchar(64) NOT NULL,
  status varchar(16) NOT NULL DEFAULT 'ACTIVE'
    CHECK (status IN ('ACTIVE', 'SUSPENDED', 'REVOKED')),
  granted_at timestamptz NOT NULL DEFAULT now(),
  granted_by uuid REFERENCES app.users(user_id),
  UNIQUE (company_id, user_id),
  UNIQUE (company_id, membership_id),
  UNIQUE (company_id, membership_id, user_id)
);

CREATE TABLE app.plant_memberships (
  company_id uuid NOT NULL,
  plant_id uuid NOT NULL,
  user_id uuid NOT NULL,
  membership_id uuid NOT NULL,
  granted_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (company_id, plant_id, user_id),
  FOREIGN KEY (company_id, plant_id)
    REFERENCES app.plants(company_id, plant_id),
  FOREIGN KEY (company_id, membership_id, user_id)
    REFERENCES app.company_memberships(company_id, membership_id, user_id)
);

CREATE TABLE app.auth_sessions (
  session_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES app.users(user_id),
  token_hash bytea NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  csrf_secret_hash bytea NOT NULL,
  user_agent_digest bytea,
  CHECK (expires_at > created_at)
);
CREATE INDEX auth_sessions_user_active_idx
  ON app.auth_sessions(user_id, expires_at)
  WHERE revoked_at IS NULL;

CREATE TABLE app.audit_events (
  audit_event_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  occurred_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  actor_user_id uuid REFERENCES app.users(user_id),
  company_id uuid REFERENCES app.companies(company_id),
  plant_id uuid,
  action varchar(120) NOT NULL,
  resource_type varchar(120) NOT NULL,
  resource_id varchar(128),
  outcome varchar(24) NOT NULL CHECK (outcome IN ('SUCCESS', 'DENIED', 'FAILURE')),
  correlation_id uuid NOT NULL,
  source varchar(64) NOT NULL DEFAULT 'API',
  change_summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  FOREIGN KEY (company_id, plant_id)
    REFERENCES app.plants(company_id, plant_id),
  CHECK (plant_id IS NULL OR company_id IS NOT NULL),
  CHECK (jsonb_typeof(change_summary) = 'object')
);
CREATE INDEX audit_events_company_time_idx
  ON app.audit_events(company_id, occurred_at DESC);
CREATE INDEX audit_events_actor_time_idx
  ON app.audit_events(actor_user_id, occurred_at DESC);
CREATE INDEX audit_events_correlation_idx
  ON app.audit_events(correlation_id);

-- Transaction-local context is set by the trusted API only after membership
-- authorization. Missing context denies access to tenant-scoped records.
ALTER TABLE app.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.companies FORCE ROW LEVEL SECURITY;
CREATE POLICY companies_tenant_scope ON app.companies
  USING (company_id = NULLIF(current_setting('app.company_id', true), '')::uuid)
  WITH CHECK (company_id = NULLIF(current_setting('app.company_id', true), '')::uuid);

ALTER TABLE app.plants ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.plants FORCE ROW LEVEL SECURITY;
CREATE POLICY plants_tenant_scope ON app.plants
  USING (
    company_id = NULLIF(current_setting('app.company_id', true), '')::uuid
    AND (
      NULLIF(current_setting('app.plant_id', true), '') IS NULL
      OR plant_id = NULLIF(current_setting('app.plant_id', true), '')::uuid
    )
  )
  WITH CHECK (
    company_id = NULLIF(current_setting('app.company_id', true), '')::uuid
    AND (
      NULLIF(current_setting('app.plant_id', true), '') IS NULL
      OR plant_id = NULLIF(current_setting('app.plant_id', true), '')::uuid
    )
  );

ALTER TABLE app.company_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.company_memberships FORCE ROW LEVEL SECURITY;
CREATE POLICY company_membership_scope ON app.company_memberships
  USING (company_id = NULLIF(current_setting('app.company_id', true), '')::uuid)
  WITH CHECK (company_id = NULLIF(current_setting('app.company_id', true), '')::uuid);

ALTER TABLE app.plant_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.plant_memberships FORCE ROW LEVEL SECURITY;
CREATE POLICY plant_membership_scope ON app.plant_memberships
  USING (
    company_id = NULLIF(current_setting('app.company_id', true), '')::uuid
    AND (
      NULLIF(current_setting('app.plant_id', true), '') IS NULL
      OR plant_id = NULLIF(current_setting('app.plant_id', true), '')::uuid
    )
  )
  WITH CHECK (
    company_id = NULLIF(current_setting('app.company_id', true), '')::uuid
    AND (
      NULLIF(current_setting('app.plant_id', true), '') IS NULL
      OR plant_id = NULLIF(current_setting('app.plant_id', true), '')::uuid
    )
  );

ALTER TABLE app.audit_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.audit_events FORCE ROW LEVEL SECURITY;
CREATE POLICY audit_event_read_scope ON app.audit_events
  FOR SELECT
  USING (
    company_id = NULLIF(current_setting('app.company_id', true), '')::uuid
  );
CREATE POLICY audit_event_insert_scope ON app.audit_events
  FOR INSERT
  WITH CHECK (
    company_id IS NULL
    OR company_id = NULLIF(current_setting('app.company_id', true), '')::uuid
  );

-- Append-only protection for application-level runtime access.
CREATE OR REPLACE FUNCTION app.reject_audit_mutation()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'audit_events is append-only';
END;
$$;

CREATE TRIGGER audit_events_no_update_delete
  BEFORE UPDATE OR DELETE ON app.audit_events
  FOR EACH ROW EXECUTE FUNCTION app.reject_audit_mutation();

CREATE TRIGGER audit_events_no_truncate
  BEFORE TRUNCATE ON app.audit_events
  FOR EACH STATEMENT EXECUTE FUNCTION app.reject_audit_mutation();

-- Runtime role provisioning and grants are environment-specific and must be
-- performed separately. Runtime role must be non-owner, NOSUPERUSER,
-- NOBYPASSRLS, with no schema ownership, DDL, TRUNCATE, or migration rights.
-- Identity bootstrap/membership lookup must use a separately reviewed,
-- narrowly scoped authentication query boundary; do not grant broad BYPASSRLS.

COMMIT;
