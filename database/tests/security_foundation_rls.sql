-- Run only against a disposable PostgreSQL 16 database after migrations 0001 and 0002.
\set ON_ERROR_STOP on

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_runtime_test') THEN
    CREATE ROLE app_runtime_test NOLOGIN NOSUPERUSER NOBYPASSRLS;
  END IF;
END
$$;

GRANT USAGE ON SCHEMA app TO app_runtime_test;
GRANT SELECT ON app.companies, app.plants, app.company_memberships, app.plant_memberships TO app_runtime_test;
GRANT INSERT ON app.plants TO app_runtime_test;
GRANT SELECT, INSERT ON app.audit_events TO app_runtime_test;

INSERT INTO app.companies (company_id, company_code, legal_name)
VALUES
 ('10000000-0000-4000-8000-000000000001', 'TEST_A', 'Test Company A'),
 ('20000000-0000-4000-8000-000000000002', 'TEST_B', 'Test Company B');

INSERT INTO app.plants (plant_id, company_id, plant_code, name)
VALUES
 ('10000000-0000-4000-8000-000000000011', '10000000-0000-4000-8000-000000000001', 'A1', 'Plant A1'),
 ('20000000-0000-4000-8000-000000000022', '20000000-0000-4000-8000-000000000002', 'B1', 'Plant B1');

INSERT INTO app.users (user_id, email, display_name, password_hash)
VALUES
 ('10000000-0000-4000-8000-000000000099', 'test-a@example.invalid', 'Test User A', 'not-a-real-password-hash'),
 ('20000000-0000-4000-8000-000000000099', 'test-b@example.invalid', 'Test User B', 'not-a-real-password-hash');

INSERT INTO app.company_memberships (membership_id, company_id, user_id, role_code)
VALUES
 ('10000000-0000-4000-8000-000000000088',
  '10000000-0000-4000-8000-000000000001',
  '10000000-0000-4000-8000-000000000099', 'TEST_OPERATOR'),
 ('20000000-0000-4000-8000-000000000088',
  '20000000-0000-4000-8000-000000000002',
  '20000000-0000-4000-8000-000000000099', 'TEST_OPERATOR');

INSERT INTO app.plant_memberships (company_id, plant_id, user_id, membership_id)
VALUES (
 '10000000-0000-4000-8000-000000000001',
 '10000000-0000-4000-8000-000000000011',
 '10000000-0000-4000-8000-000000000099',
 '10000000-0000-4000-8000-000000000088'
);

SET ROLE app_runtime_test;

DO $$
BEGIN
  IF (SELECT count(*) FROM app.companies) <> 0 THEN
    RAISE EXCEPTION 'RLS failure: company rows visible without tenant context';
  END IF;
  IF (SELECT count(*) FROM app.company_memberships) <> 0 THEN
    RAISE EXCEPTION 'RLS failure: membership rows visible without identity context';
  END IF;
END
$$;

BEGIN;
SELECT set_config('app.user_id', '10000000-0000-4000-8000-000000000099', true);
SELECT set_config('app.company_id', '10000000-0000-4000-8000-000000000001', true);
SELECT set_config('app.plant_id', '10000000-0000-4000-8000-000000000011', true);

DO $$
BEGIN
  IF (SELECT count(*) FROM app.companies) <> 1 THEN
    RAISE EXCEPTION 'RLS failure: company scope did not isolate tenant A';
  END IF;
  IF (SELECT count(*) FROM app.plants) <> 1 THEN
    RAISE EXCEPTION 'RLS failure: plant scope did not isolate plant A1';
  END IF;
  IF (SELECT count(*) FROM app.company_memberships) <> 1 THEN
    RAISE EXCEPTION 'RLS failure: user membership scope incorrect';
  END IF;
  IF (SELECT count(*) FROM app.plant_memberships) <> 1 THEN
    RAISE EXCEPTION 'RLS failure: user plant membership scope incorrect';
  END IF;
  IF EXISTS (
    SELECT 1 FROM app.company_memberships
     WHERE user_id = '20000000-0000-4000-8000-000000000099'
  ) THEN
    RAISE EXCEPTION 'RLS failure: another user's membership is visible';
  END IF;
END
$$;

DO $$
BEGIN
  BEGIN
    INSERT INTO app.plants (company_id, plant_code, name)
    VALUES ('20000000-0000-4000-8000-000000000002', 'FORGED', 'Forged Cross-Tenant Plant');
    RAISE EXCEPTION 'RLS failure: cross-tenant plant insert unexpectedly succeeded';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END
$$;

INSERT INTO app.audit_events (
  actor_user_id, company_id, plant_id, action, resource_type,
  outcome, correlation_id, change_summary
) VALUES (
  '10000000-0000-4000-8000-000000000099',
  '10000000-0000-4000-8000-000000000001',
  '10000000-0000-4000-8000-000000000011',
  'test.audit.append', 'test', 'SUCCESS',
  '10000000-0000-4000-8000-000000000077', '{"test": true}'::jsonb
);
COMMIT;
RESET ROLE;

DO $$
BEGIN
  BEGIN
    UPDATE app.audit_events
       SET action = 'tampered'
     WHERE correlation_id = '10000000-0000-4000-8000-000000000077';
    RAISE EXCEPTION 'Audit protection failure: UPDATE unexpectedly succeeded';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'audit_events is append-only' THEN RAISE; END IF;
  END;
END
$$;

DO $$
BEGIN
  IF has_table_privilege('app_runtime_test', 'app.audit_events', 'UPDATE')
     OR has_table_privilege('app_runtime_test', 'app.audit_events', 'DELETE')
     OR has_table_privilege('app_runtime_test', 'app.audit_events', 'TRUNCATE') THEN
    RAISE EXCEPTION 'Runtime role has forbidden audit mutation privileges';
  END IF;
END
$$;
