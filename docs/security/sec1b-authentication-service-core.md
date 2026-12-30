# SEC1-B — Authentication service core

## Status

**Implemented as a dependency-injected authentication orchestration core; not a deployable authentication system.** This package does not connect the browser to authentication and does not create a production API or database adapter.

## Implemented behavior

- Normalizes email identifiers before lookup.
- Requires a server-side rate-limit adapter before password verification.
- Uses a dummy Argon2id hash for unknown-user verification to reduce account-enumeration timing differences.
- Denies non-ACTIVE accounts.
- Creates 256-bit opaque session and CSRF tokens.
- Persists only SHA-256 token digests through a repository contract.
- Uses bounded session lifetimes (5 minutes to 24 hours; default 8 hours).
- Rejects malformed, expired, revoked and inactive-user sessions.
- Exposes no company, plant, role or permission values from login input.
- Requires repository methods to persist session/audit and revocation/audit atomically.

## Required production adapters and controls (not implemented)

1. Argon2id adapter: use a maintained implementation; document memory/time/parallelism parameters and rehash policy. The service constructor fails unless the configured dummy hash is Argon2id encoded.
2. PostgreSQL repository: parameterized queries, transaction boundaries, session table integration, atomic audit events, no runtime schema ownership, and transaction-local tenant context only after separate authorization.
3. Distributed rate limiter: account + source-address limits, shared across API instances, safe proxy/IP configuration, and operational monitoring.
4. HTTP integration: TLS termination, Secure/HttpOnly/SameSite session cookie, CSRF validation for state-changing requests, strict origin policy, JSON/body limits, security headers, generic login errors, and no token in URLs or logs.
5. MFA: privileged roles must not be activated for production until MFA enrollment/challenge/recovery and enforcement are implemented.
6. Session operations: idle timeout, absolute lifetime, revocation on password reset/account disable, rotation after privilege changes, concurrent-session policy, and key/secret rotation.
7. Operational controls: secret management, alerting, backup/recovery, incident response, independent security review and privacy/legal review.

## Test boundary

The authentication tests verify orchestration with in-memory test doubles. They do not prove Argon2id cryptographic behavior, database isolation, transaction atomicity, HTTP cookie/CSRF behavior, distributed rate limiting, MFA or resistance to penetration testing.

## Release gate

Do not connect this service to real users or production records until all adapters above are implemented and independently reviewed. Do not remove the existing browser-side identity switch or describe the ERP as authenticated until a server-backed frontend cutover has been completed and negative authorization tests pass.
