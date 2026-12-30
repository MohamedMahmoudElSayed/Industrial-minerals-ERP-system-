-- Apply only after creating the dedicated role. Never run as application startup.
-- Example role creation (choose a managed secret and provision outside source control):
-- CREATE ROLE erp_api_runtime LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
--
-- Run as a database administrator after migration 0001.
-- The runtime role must not own app schema/tables and must not be a member of
-- the migration owner or any privileged role.

GRANT USAGE ON SCHEMA app TO erp_api_runtime;

-- Narrow identity bootstrap lookup. The API must never accept user/company/plant
-- identity from the browser as proof of authentication or authorization.
GRANT SELECT (user_id, email, password_hash, status)
  ON app.users TO erp_api_runtime;

-- Sessions are opaque bearer-token digests; raw tokens never enter PostgreSQL.
GRANT SELECT ON app.auth_sessions TO erp_api_runtime;
GRANT INSERT (user_id, token_hash, csrf_secret_hash, expires_at)
  ON app.auth_sessions TO erp_api_runtime;
GRANT UPDATE (revoked_at) ON app.auth_sessions TO erp_api_runtime;

-- Audit events are append-only; no UPDATE, DELETE, TRUNCATE, or DDL grants.
GRANT INSERT (
  actor_user_id, company_id, plant_id, action, resource_type, resource_id,
  outcome, correlation_id, source, change_summary
) ON app.audit_events TO erp_api_runtime;

-- Explicitly do not grant SELECT on membership tables here. Membership
-- authorization requires a separately reviewed trusted lookup boundary.
