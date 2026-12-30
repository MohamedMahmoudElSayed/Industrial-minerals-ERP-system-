-- SEC1-C: membership lookup policies for the authenticated user's own rows.
-- Apply only after reviewing the role grants and API session boundary.
-- The API sets app.user_id only from a validated session, never from request JSON.
BEGIN;

-- Replace the original company-only membership policies. The predicates are
-- additive with tenant scoping: a selected tenant cannot reveal another user's
-- membership, and a user cannot use this policy to see another tenant.
DROP POLICY IF EXISTS company_membership_scope ON app.company_memberships;
CREATE POLICY company_membership_scope ON app.company_memberships
  USING (
    company_id = NULLIF(current_setting('app.company_id', true), '')::uuid
    AND user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
  )
  WITH CHECK (
    company_id = NULLIF(current_setting('app.company_id', true), '')::uuid
    AND user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
  );

DROP POLICY IF EXISTS plant_membership_scope ON app.plant_memberships;
CREATE POLICY plant_membership_scope ON app.plant_memberships
  USING (
    company_id = NULLIF(current_setting('app.company_id', true), '')::uuid
    AND plant_id = NULLIF(current_setting('app.plant_id', true), '')::uuid
    AND user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
  )
  WITH CHECK (
    company_id = NULLIF(current_setting('app.company_id', true), '')::uuid
    AND plant_id = NULLIF(current_setting('app.plant_id', true), '')::uuid
    AND user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
  );

COMMIT;
