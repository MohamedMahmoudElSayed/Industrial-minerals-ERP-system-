# Audit-readiness remediation record

**Status:** In progress — changes are isolated on `audit-readiness-remediation`.
**Baseline:** `main` at the reviewed baseline commit.
**Scope:** CI reliability, dependency scanning, public audit claims, and evidence gaps.
**Important:** This record is not an external-audit opinion, certification, legal-compliance determination, or production-readiness approval.

## Confirmed findings and actions

| ID | Severity | Finding / evidence | Action on remediation branch | Remaining verification |
|---|---|---|---|---|
| AR-001 | High | `.github/workflows/ci.yml` initially ran `npm ci` while no npm lockfile was present. The resolved Vite 8 dependency graph also conflicted with direct `esbuild ^0.25.0`. | Aligned direct esbuild to `^0.28.0`; generated and committed `package-lock.json` on the remediation branch. CI and security workflows now use `npm ci` against the committed lockfile. | Keep the lockfile updated only through reviewed dependency changes; verify clean-install CI on the final PR head. |
| AR-002 | High | `.github/workflows/security.yml` used `npm audit --audit-level=high || true`, suppressing a non-zero vulnerability result. | Removed failure suppression; high/critical findings fail the job. | Initial locked dependency audit passed in run 52740605182; continue scheduled and PR audits. |
| AR-003 | Medium | TruffleHog action was referenced through mutable `@main`. | Pinned to verified upstream commit `0c9fbff42893900f6cc15010c408d70d6013819c`. | Pin to a verified full commit SHA after confirming the release and action provenance; validate scan output and false-positive handling. |
| AR-004 | High | README badge stated “External Audit Ready” and prose implied standards/legal compliance without linked independent evidence. | Changed badge to “Remediation In Progress” and clarified that standards are references, not proof of conformity or certification. | Review all marketing and control claims against implemented code and operating evidence. |
| AR-005 | Medium | README describes 23 node:test specifications. | Counted 23 `test()` declarations across nine test files; the numerical claim is consistent. | Execute tests in CI and preserve dated run artifacts; assess test quality and negative cases. |
| AR-006 | High | `SECURITY.md` marks multiple controls as implemented and lists security guarantees that require source-level and operational proof. | Not changed in this initial remediation slice. | Validate authentication, authorization, tenant enforcement, CSRF/CSP, audit integrity, backup restore, and biometric data flows against actual implementation. |
| AR-007 | High | Branch protection / ruleset state could not be confirmed through the connected GitHub integration (protection endpoint returned access denied). | No repository setting was changed. | Repository administrator must configure and verify rules for `main`: PR-only changes, required CI and security checks, no force pushes, no deletion, and at least one independent approval where team size permits. |

## CI dependency reproducibility gate

A lockfile is required before the project can claim deterministic npm dependency installation. The current workflow explicitly uses a temporary non-lockfile install path. This is a short-term CI continuity measure, not the final control. Do not treat it as reproducible-build evidence.

## Required GitHub repository settings

Configure via repository Settings → Rules → Rulesets (or Branches → Branch protection rules):
- Target `main`.
- Require pull requests before merging.
- Require the CI build/test and security scan checks after their first successful run (select the exact check names displayed by GitHub).
- Require conversation resolution.
- Block force pushes and branch deletion.
- Restrict bypass to a documented, minimal administrator group.
- Require signed commits only if signing keys and contributor procedures are actually deployed.

## Evidence required before external audit

1. Successful, dated CI runs on the proposed branch and the eventual pull request.
2. Reviewed lockfile and clean `npm ci` evidence.
3. Dependency vulnerability report and documented risk acceptance/remediation.
4. Secret scan results and documented triage.
5. Source-to-control-to-test traceability for identity, authorization, multi-tenant boundaries, audit records, privacy, backup/restore, and industrial calculations.
6. Negative tests demonstrating unauthorized cross-company/plant access is denied.
7. Operational evidence: access reviews, incident exercises, restore drills, change approvals, and monitoring records.
8. Legal review of applicability and obligations under Egyptian Personal Data Protection Law No. 151/2020 before any compliance statement.

## Verification status

Application build, TypeScript check, and automated tests passed in the lockfile bootstrap workflow; 23/23 tests passed. The locked dependency audit and secret scan also passed in the referenced GitHub Actions run. These results verify the tested code path only; they do not constitute penetration testing, backup-restore evidence, production acceptance, external audit, or certification.
