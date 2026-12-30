# SEC1-C — Authorization and tenant membership enforcement

## Scope

This increment adds a deny-by-default authorization service, a finite permission catalogue, PostgreSQL membership lookup adapters, and a follow-on RLS policy migration. It is a foundation slice, not a complete API security boundary.

## Trust model

- `authenticatedUserId` is accepted only from a validated server-side session. Route handlers must not copy it from request bodies, query strings, or headers controlled by the browser.
- Company and plant IDs from a request are untrusted scope selectors. They grant no access unless the repository confirms active membership.
- The database adapter sets transaction-local `app.user_id`, `app.company_id`, and `app.plant_id` values and executes membership reads in a short read-only transaction.
- No `BYPASSRLS`, superuser, table-owner or `SECURITY DEFINER` lookup path is introduced.
- Unknown roles and permissions are denied.

## Permission catalogue

The initial catalogue is intentionally explicit: company/plant read, user administration, master data, production, QC, warehouse, maintenance, and audit read. Role mappings are provisional and require owner/security review before production. In particular, segregation of duties, approval limits, and dual-control rules are not yet implemented.

## Database requirements

Apply migration `0002_membership_authorization_rls.sql` after migration 0001. The runtime database role requires narrowly scoped SELECT grants on `app.company_memberships`, `app.plant_memberships`, `app.companies`, and `app.plants`. Keep it non-owner, non-superuser, NOBYPASSRLS. Do not grant DDL, TRUNCATE, role membership, or table ownership. Existing tenant RLS policies remain enabled and forced.

The API must begin a transaction, set context using parameters and `set_config(..., true)`, perform all tenant-scoped business queries on the same checked-out connection, then commit/rollback and release. Never set context with session-level `SET`; never return a pooled connection with an open transaction. This adapter currently performs membership lookup only; it is not yet the shared business-transaction middleware.

## Required follow-up

1. Add runtime grants and a disposable PostgreSQL integration test for 0002.
2. Add negative tests for no membership, suspended membership, wrong company, wrong plant, unknown role and missing permission.
3. Implement HTTP middleware that validates the session first and invokes authorization for every route and object.
4. Bind the returned scope to a transaction context and enforce it in every domain repository.
5. Define reviewed role-permission mappings and segregation-of-duties policy with process owners.
6. Add security audit events for authorization denials without leaking resource existence.
7. Add API integration tests for IDOR, cross-company, cross-plant, stale membership, pool reuse and transaction rollback.
8. Independent review before enabling any live tenant.

## Verification boundary

Unit tests can establish service behavior only. Until a real PostgreSQL 16 CI test applies migration 0002 using the intended runtime role, these files do not prove RLS enforcement. No production migration, live authentication endpoint, frontend cutover, or deployment is included.
