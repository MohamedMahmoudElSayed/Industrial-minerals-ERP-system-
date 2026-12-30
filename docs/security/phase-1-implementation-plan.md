# Phase 1 Implementation Plan and Verification Gates

## Work packages

### SEC1-A — Database foundation
- Review migration with DBA and application security reviewer.
- Create disposable PostgreSQL 16 test database.
- Apply migration and inspect schema, constraints, RLS policies and triggers.
- Create a least-privilege runtime role; prove it cannot own tables, bypass RLS, alter schema, or mutate audit rows.
- Add automated PostgreSQL integration tests. Mocked tests do not prove RLS.

### SEC1-B — Authentication service
- Select and approve Argon2id library and parameters.
- Implement invitation-only first administrator bootstrap with a one-time secret generated out of band.
- Implement login, logout, session refresh/rotation, expiry, revocation, password reset and MFA enrollment/recovery.
- Use opaque random cookie token; store only its cryptographic hash server-side.
- Add CSRF, login throttling, account status checks and security audit events.

### SEC1-C — Authorization service
- Define permission catalogue and role-to-permission mapping with business owners.
- Resolve company and plant membership server-side.
- Deny by default and test every API route.
- Enforce SoD for QC release, inventory adjustment, finance approvals, privileged administration and emergency overrides.

### SEC1-D — API and frontend transition
- Add Express API with validated request/response schemas and centralized error handling.
- Replace client-selected identity and tenant values with authenticated /me context.
- Stop using localStorage as authoritative business persistence.
- Move each business transaction to a domain service and database transaction; no generic unrestricted CRUD.

### SEC1-E — Evidence and independent review
- Run unit, API integration, PostgreSQL RLS, concurrency, session, CSRF, abuse and cross-tenant negative tests.
- Review dependency advisories and secret scan.
- Record test environment, DB version, commit SHA, operator, timestamp, logs and results.
- Obtain independent security review before enabling live data.

## Gate order

| Gate | Entry condition | Exit condition |
|---|---|---|
| G1 Design review | Phase 1 docs and migration | DBA/security review signed; unresolved decisions logged |
| G2 DB test | Disposable PostgreSQL available | Migration applies cleanly; all RLS/FK/append-only tests pass |
| G3 Auth service | Approved password/MFA/session design | Login/session tests pass; no default credentials |
| G4 Authorization | Permission matrix approved | Every endpoint passes deny-by-default and tenant-negative tests |
| G5 UI cutover | API and data services verified | UI cannot select identity/scope or persist authoritative business data locally |
| G6 Security acceptance | G1–G5 complete | Independent review, evidence package, owner sign-off |

## Decisions intentionally not guessed

- Identity provider versus ERP-managed credentials.
- Mandatory MFA method and recovery policy.
- Permission catalogue and role mapping per company.
- Session idle/absolute lifetimes.
- Data retention and audit retention periods.
- Database hosting, network topology, backup encryption/key custody.
- Applicable privacy/legal obligations for each operating jurisdiction.

These decisions require owner, IT/security, legal/privacy, and plant operations input before production implementation.
