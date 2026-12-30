# SEC1-B.2 — PostgreSQL and Argon2id adapters

## Implemented in this slice

- `Argon2idPasswordVerifier` wraps the maintained Node `argon2` package API through an injected engine. It uses Argon2id (type 2), with default parameters memoryCost=65536 KiB, timeCost=3, parallelism=1 and 32-byte output. It validates the PHC prefix and fails closed on malformed hashes.
- `PostgresAuthRepository` uses parameterized queries, a bounded database transaction helper, and atomic session/audit writes and revocation/audit writes.
- Failed-login audit events avoid storing raw email addresses and source addresses.
- A least-privilege SQL grant template is provided. The runtime role is not created automatically and must be provisioned with a managed secret.

## Important dependency and verification limitation

The repository package lock cannot be regenerated in this execution environment because npm registry DNS/network access is unavailable. Therefore this slice does **not** add native `argon2` or `pg` packages to package.json or package-lock.json. The Argon2id adapter requires the maintained `argon2` package to be installed and passed during server composition. The PostgreSQL adapter accepts the `pg` Pool through a narrow structural interface and does not import it directly.

Before deployment, an administrator/developer with registry access must add and lock exact reviewed versions of `argon2`, `pg`, and `@types/pg` (if type declarations are needed), regenerate package-lock.json, run `npm ci`, and record CI evidence. Do not use `npm install` in production as a substitute for a reviewed lockfile.

## Database grants

`docs/security/sec1b-runtime-grants.sql` is a template for role `erp_api_runtime`. Create the role separately using a secret manager, then apply grants as a database administrator after migration 0001. The runtime role must be non-owner, non-superuser and NOBYPASSRLS. Review grants against the actual hosting environment before use.

## Known remaining gates

- No HTTP endpoints, cookie/CSRF middleware, origin validation, or frontend cutover.
- No distributed rate-limiter implementation.
- No invitation, password-reset, password-change or MFA workflows.
- No full company/plant membership authorization adapter.
- No real PostgreSQL integration test run in this environment.
- The initial migration's RLS policy intentionally does not apply to users or auth_sessions. Those tables require narrowly controlled API access and further review.
- Login failure audit writes require the runtime role to have INSERT access to audit_events; audit RLS permits NULL company_id for system-level events.
