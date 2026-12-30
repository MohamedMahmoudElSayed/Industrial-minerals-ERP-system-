# Enterprise Security Foundation — Phase 1

**Status:** Proposed implementation baseline; not deployed or independently verified.  
**Scope:** Authentication, authorization, company/plant isolation, persistent audit foundation.  
**Target database:** PostgreSQL 16+.

## 1. Current-state boundary

The current React application is a client-side proof of concept. Local user selection, role/clearance values, localStorage records, and UI visibility are not authentication or authorization controls. The new API must be the sole authority for identity, permissions, tenant scope, and business writes. Do not enter production data until the UI uses the authenticated API exclusively.

## 2. Target request path

1. Browser sends HTTPS request to the API.
2. API authenticates an opaque session cookie; only a hash of the token is stored server-side.
3. API loads user status, company membership, plant membership, and permissions from PostgreSQL.
4. API rejects missing, expired, revoked, inactive, or out-of-scope sessions.
5. API opens a database transaction and sets transaction-local actor/company/plant context only after authorization.
6. PostgreSQL row-level security (RLS), composite foreign keys, and constraints provide a second isolation layer.
7. Domain service validates the operation and writes business rows plus audit event in the same transaction.
8. API returns only authorized fields. Password hashes, session hashes, tokens, and internal authorization context are never returned.

## 3. Identity and session requirements

- Passwords must use Argon2id from a reviewed, maintained implementation with parameters benchmarked on deployment hardware. Never encrypt or store plaintext passwords.
- Initial administrator enrollment and password reset use one-time, expiring, single-use invitation/reset tokens. No default credentials or preselected real-person identity.
- Session tokens are cryptographically random, high entropy, stored as hashes, rotated after authentication/privilege changes, and revocable server-side.
- Cookies use Secure, HttpOnly, SameSite=Lax or Strict as workflow permits, narrow Path, and no Domain unless explicitly required. Enforce CSRF protection for cookie-authenticated state-changing requests.
- Enforce login throttling, generic authentication failure messages, account status controls, session idle/absolute expiry, and security event logging.
- Require MFA for privileged roles before production approval. Recovery must not bypass MFA without a controlled verified process.
- Do not bind sessions rigidly to IP addresses; plant WAN and mobile network changes make this unreliable.

## 4. Authorization model

Use deny-by-default RBAC plus scoped attributes:
- Permission is an explicit action on a resource, such as qc.sample.release, not merely a display role or numeric clearance.
- Membership is company-scoped; plant membership is explicit where the operation is plant-scoped.
- Company and plant scope are derived from authenticated session and database membership, never trusted from request body, query string, localStorage, or UI state.
- Every API handler invokes a shared authorization guard and every domain service rechecks scope before mutation.
- Segregation of duties is enforced in domain services and transaction logic. System administrators do not automatically gain QC release, financial approval, or operational override authority.
- Emergency override requires a reason, distinct permission, elevated re-authentication where appropriate, and a tamper-evident audit event. It must never disable machine safety interlocks.

## 5. Multi-tenant database controls

- Every tenant-owned row carries a non-null company identifier; plant-owned rows also carry a plant identifier.
- Composite foreign keys prevent company A records from linking to company B plants or parent rows.
- RLS is enabled and forced on tenant-owned tables. The API uses a non-owner, non-superuser database role without BYPASSRLS.
- Every protected transaction sets actor, company, and optional plant context with transaction-local settings, then performs work in the same transaction. Never use session-persistent connection settings with a pool.
- Missing context must deny access. Context is cleared automatically at transaction end/rollback.
- Migrations use a separate privileged identity; runtime API identity cannot alter schema, disable triggers, or bypass RLS.
- Add negative tests for cross-company/plant reads and writes, forged tenant IDs, missing context, pooled-connection context leakage, and composite-FK violations.

RLS protects against accidental query omissions; it does not make a compromised application process trustworthy. The application must authorize membership before setting context.

## 6. Audit event requirements

- Append events for authentication outcomes, authorization denials, membership/role changes, sensitive reads where required, and every material business transaction.
- Capture UTC timestamp, actor, company, plant, action, resource type/id, outcome, correlation ID, source, and minimized change summary.
- Never log passwords, raw session tokens, API keys, or unnecessary personal data.
- Audit rows are inserted in the same transaction as the business change.
- Runtime DB role has INSERT/SELECT only on audit events; UPDATE/DELETE is denied and a trigger rejects mutation. Export to separately controlled immutable/WORM storage is a later production gate.
- Hash chaining alone is not proof of immutability if the same privileged administrator can rewrite the chain.

## 7. Migration status

The accompanying migration creates company, plant, user, membership, session, and audit tables; composite ownership constraints; RLS policies; and append-only audit protection. It is an artifact only. It has not been applied to a database, tested against PostgreSQL, or proven safe for production. A DBA and security reviewer must approve it before applying to an isolated disposable database.

## 8. API and operational requirements

- Express API uses strict request schemas, bounded body sizes, safe error handling, security headers, CORS allowlist, TLS, rate limits, request IDs, redacted structured logs, and health/readiness endpoints.
- No unrestricted generic CRUD endpoints. Implement domain commands with validation and transactional persistence.
- Use a secrets manager or protected deployment secret store. Never commit environment files or production credentials.
- Use separate migration and runtime DB identities, least privilege, private networking, encrypted backups, tested restore, and documented key rotation.
- Frontend must not retain authoritative company, plant, role, permission, or transaction state in localStorage.

## 9. Phase 1 acceptance gates

| ID | Acceptance criterion | Evidence required |
|---|---|---|
| SEC1-01 | Argon2id password enrollment/login; no default credentials | Code review and tests |
| SEC1-02 | Opaque hashed sessions, expiry, revocation, CSRF | Session lifecycle tests |
| SEC1-03 | API denies unauthenticated requests by default | Route inventory and negative tests |
| SEC1-04 | Company/plant scope resolved server-side | Forged tenant/plant tests |
| SEC1-05 | PostgreSQL RLS denies missing/cross-tenant context | PostgreSQL integration tests |
| SEC1-06 | Connection pool does not leak context | Parallel pooled-connection test |
| SEC1-07 | Composite FKs reject cross-company references | Database constraint tests |
| SEC1-08 | Business write and audit event commit/rollback atomically | Transaction failure tests |
| SEC1-09 | Runtime role cannot update/delete audit rows | Privilege and trigger tests |
| SEC1-10 | Privileged actions enforce SoD and MFA | Authorization matrix and MFA tests |
| SEC1-11 | No default identities or secrets in frontend | Secret scan and source review |
| SEC1-12 | Migrations, tests, backup and restore evidenced | CI artifacts and signed test record |

## 10. Explicit exclusions and release decision

This phase does not implement or certify production authentication, finance controls, industrial control/safety functions, SCADA/PLC integration, full privacy compliance, penetration testing, disaster recovery, or regulatory compliance. No ISO/IEC 27001, OWASP ASVS, or external-audit conformity claim may be made from this document.

**Phase 1 status: IN PROGRESS — DESIGN AND MIGRATION ARTIFACTS ONLY.** Do not connect production users or live operational records until all acceptance gates pass and the system owner approves release.
