-- Apply only after creating the dedicated role. Never run as application startup.
-- Run as a database administrator after migrations 0001 and 0002.
-- Role must remain non-owner, NOSUPERUSER, NOBYPASSRLS and have no privileged
-- role memberships. Provision credentials outside source control.

GRANT USAGE ON SCHEMA app TO erp_api_runtime;

-- Narrow identity bootstrap lookup.
GRANT SELECT (user_id, email, password_hash, status)
  ON app.users TO erp_api_runtime;

-- Opaque sessions: raw bearer tokens never enter PostgreSQL.
GRANT SELECT ON app.auth_sessions TO erp_api_runtime;
GRANT INSERT (user_id, token_hash, csrf_secret_hash, expires_at)
  ON app.auth_sessions TO erp_api_runtime;
GRANT UPDATE (revoked_at) ON app.auth_sessions TO erp_api_runtime;

-- Membership authorization reads. RLS policies in migration 0002 restrict
-- visibility to the app.user_id + selected company/plant transaction context.
GRANT SELECT ON app.companies, app.plants,
  app.company_memberships, app.plant_memberships TO erp_api_runtime;

-- Append-only audit: no UPDATE, DELETE, TRUNCATE, or DDL grants.
GRANT INSERT (
  actor_user_id, company_id, plant_id, action, resource_type, resource_id,
  outcome, correlation_id, source, change_summary
) ON app.audit_events TO erp_api_runtime;

-- These grants are insufficient to run a complete ERP. Each future domain
-- repository requires separately reviewed least-privilege grants and RLS.
