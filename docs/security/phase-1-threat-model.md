# Phase 1 Threat Model — Identity, Authorization and Tenant Isolation

**Status:** Initial design threat model. Validate with application, infrastructure, and plant stakeholders.

## Assets

- User credentials, MFA secrets, sessions, invitation/reset tokens.
- Company, plant, supplier, customer, employee and operational records.
- QC results, release decisions, weighbridge tickets, inventory and production ledgers.
- Audit events, authorization configuration, database credentials, keys and backups.

## Trust boundaries

1. Browser ↔ HTTPS/API.
2. API authentication middleware ↔ authorization/domain services.
3. API connection pool ↔ PostgreSQL RLS.
4. Runtime database role ↔ migration/administration role.
5. Central application ↔ plant edge systems (OT integration is out of scope for Phase 1).

## Principal threats and required controls

| Threat | Example | Required control | Verification |
|---|---|---|---|
| Spoofing | Attacker impersonates an operator | Argon2id, MFA, secure sessions, rate limits | Credential/session tests |
| Session theft | Stolen cookie reused | Secure/HttpOnly/SameSite, CSRF, rotation, revocation | Session lifecycle tests |
| Broken object authorization | User changes ticket/sample ID | Permission and tenant scope on every request | IDOR negative tests |
| Tenant escape | User forges companyId | Server-derived scope, RLS, composite FKs | Cross-company API/DB tests |
| Plant escape | User accesses another plant | Explicit plant membership and RLS | Cross-plant negative tests |
| Privilege escalation | UI edits role/clearance | No client authority; approved permission grants | Role-change tests |
| Audit tampering | User edits/deletes event | Append-only runtime privileges and DB trigger | DB privilege tests |
| Credential leakage | Secret committed or logged | Secret manager, redaction, rotation, scanning | Secret scan/log tests |
| Pool context leakage | Prior tenant context reused | Transaction-local settings and rollback | Concurrent pooled-connection test |
| Resource exhaustion | Login/API flood | Rate limits, body limits, query timeouts | Abuse/load tests |
| CSRF | Cross-site state-changing request | CSRF token and Origin checks | Browser/API CSRF tests |
| Supply-chain compromise | Dependency/action compromised | Lockfile, audit, pinned actions, review | CI evidence |

## Assumptions requiring validation

- API is the only network path to protected business data.
- Database is private-network-only; no public PostgreSQL listener.
- TLS is enforced at a trusted reverse proxy with protected internal transport.
- Runtime DB role cannot own tables, bypass RLS, or run migrations.
- Company/plant membership lifecycle has a named owner and approval process.
- Privileged users enroll in MFA before access is enabled.

## Residual risks

- A compromised API process can set arbitrary tenant context if it holds the runtime DB credential. RLS is defense in depth, not a substitute for securing the API.
- Database superusers/table owners can bypass or disable controls; administrative access must be restricted, logged, and independently reviewed.
- The initial schema does not yet implement a complete permission catalogue, MFA credential storage, invitation workflow, password reset, audit export, or API routes.
- Edge/SCADA/PLC connectivity introduces separate OT risks and must remain isolated from this user-facing API.
