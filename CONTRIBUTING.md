# Contributing to Industrial Minerals ERP

Thank you for your interest in contributing to the Industrial Minerals ERP System. This document defines the engineering standards, quality gates, and code review procedures required to maintain external audit readiness under **ISO 27001**, **OWASP ASVS 4.0**, and **Egyptian Law No. 151 of 2020**.

---

## 🏛️ Code of Conduct

All contributors and maintainers are expected to adhere to our [Code of Conduct](CODE_OF_CONDUCT.md). We maintain a zero-tolerance policy for harassment, discrimination, or non-constructive behavior.

---

## 🔒 Security & Privacy Non-Negotiables

Before submitting code, ensure your changes strictly comply with the following foundational rules:

1. **Zero Secret Commits**:
   - Never commit API keys, database connection strings, passwords, or private certificates.
   - Use environment variables (`.env.example` template) for all runtime configurations.

2. **Segregation of Duties (SoD)**:
   - System administrative roles (`L5`) must never be granted operational transaction approval permissions (e.g., releasing batches or signing Certificates of Analysis).

3. **Multi-Tenant Data Isolation**:
   - Every read and write transaction against domain entities must enforce `companyId` and `plantId` filtering.
   - Cross-company data leaks represent critical security defects.

4. **Biometric Privacy (`INT-03`)**:
   - Under no circumstances may raw biometric images or templates be transmitted to or stored within the ERP application database.
   - Time & attendance integrations must use one-way tokenized punch events.

5. **Physical Mass Conservation**:
   - Weighbridge net weight must always evaluate to `Gross - Tare` within $\pm 0.01\text{ t}$.
   - Particle Size Distribution tests must enforce $D_{10} < D_{50} < D_{97}$.

---

## 🛠️ Development Workflow

### 1. Branch Naming Conventions
Follow the standard Git branching taxonomy:
- `feature/<ticket-id>-<short-description>` (e.g., `feature/PRD-012-continuous-ball-mill-telemetry`)
- `fix/<ticket-id>-<short-description>` (e.g., `fix/QC-004-psd-monotonicity-validation`)
- `sec/<cve-or-finding>-<description>` (e.g., `sec/AUD-02-sanitize-audit-diagnostics`)
- `chore/<description>` (e.g., `chore/bump-vite-dependency`)

### 2. Commit Message Standards
Commits must conform to [Conventional Commits 1.0.0](https://www.conventionalcommits.org/):
```
<type>(<scope>): <short imperative summary>

[optional body explaining intent, architectural impact, and audit trace]

[optional footer(s) referencing SRS requirement, e.g., Refs: REQ-PRD-008]
```

**Permitted Types**:
- `feat`: A new user-facing or domain feature
- `fix`: A bug fix or invariant patch
- `sec`: A security or privacy hardening enhancement
- `refactor`: Code change that neither fixes a bug nor adds a feature
- `perf`: A code change that improves performance
- `test`: Adding missing tests or correcting existing tests
- `docs`: Documentation changes only
- `chore`: Build tasks, package upgrades, or tool configurations

### 3. Local Verification Gates
Every change must pass all three local verification gates before opening a Pull Request:
```bash
# 1. Run full test suite
npm test

# 2. Verify TypeScript types and compilation
npm run build

# 3. Verify linting and formatting
npm run lint
```

---

## 🧪 Testing Requirements

1. **Automated Test Coverage**:
   - Every new domain feature or business invariant must be accompanied by an automated test in `tests/`.
   - Use Node.js native test runner (`node:test` and `node:assert/strict`).
2. **Deterministic Assertions**:
   - Floating point calculations (e.g., mass balance or bucket calculations) must use explicit delta tolerances (`Math.abs(actual - expected) < 0.01`).
3. **No Test Disabling**:
   - Never use `test.skip` or comment out assertions to force CI to pass.

---

## 📋 Pull Request Review Checklist

When opening a Pull Request, use the standard [PULL_REQUEST_TEMPLATE.md](.github/PULL_REQUEST_TEMPLATE.md). Reviewers verify:
- [ ] Conformance to SRS requirements and engineering standards.
- [ ] No regression in tenant or plant isolation boundaries.
- [ ] All 23 automated audit tests pass with 0 failures.
- [ ] Audit trail logging is invoked for state-altering operations.
- [ ] PII and biometric privacy rules are respected.
- [ ] Documentation updated in `docs/` where applicable.
