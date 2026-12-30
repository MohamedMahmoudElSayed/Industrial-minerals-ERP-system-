# Security Policy

## 1. Security Overview & Commitments

The Industrial Minerals ERP System is designed with security-by-default and privacy-by-design principles, conforming to **ISO/IEC 27001:2022** and **OWASP Application Security Verification Standard (ASVS) 4.0**.

Key security guarantees:
1. **Multi-Tenant Logical Isolation**: Strict separation across enterprise companies and industrial plants. Cross-company reads or mutations are prevented at the domain and database layers.
2. **Segregation of Duties (SoD)**: System administrators (`L5`) are cryptographically and logically isolated from approving business transactions, signing Certificates of Analysis (CoA), or releasing production batches (`L3`).
3. **Zero Raw Biometric Storage (`INT-03`)**: Embedded edge attendance devices retain raw biometrics locally; the ERP receives and stores only salted, one-way tokenized punch hashes.
4. **No Plaintext Secrets**: Zero secrets in source code, client bundles, or version control. All secrets are injected through secure environment variables or vault mechanisms.
5. **Immutable Audit Trails**: State-altering operations emit cryptographically correlated audit records capturing actor ID, plant ID, timestamp, prior value, and new value.

---

## 2. Supported Versions

| Version | Supported | Security Patch Support |
| :--- | :--- | :--- |
| `1.0.x` | Yes | Active support & continuous CVE scanning |
| `< 1.0.0` | No | Pre-release / unsupported |

---

## 3. Reporting a Vulnerability

We take security vulnerabilities seriously. If you discover a vulnerability, please do NOT disclose it publicly or in GitHub public issues.

### Reporting Procedure
1. Submit a confidential security report via GitHub Private Vulnerability Reporting on the repository:
   `https://github.com/MohamedMahmoudElSayed/Industrial-minerals-ERP-system-/security/advisories/new`
2. Alternatively, contact the internal security team at:
   `security@industrialminerals-erp.internal` (Encrypted with GPG where available).

### Report Contents
Please include:
- A clear description of the vulnerability and its potential impact.
- Affected component, route, or module.
- Step-by-step reproduction instructions or Proof-of-Concept (PoC).
- Proposed mitigation if known.

---

## 4. Vulnerability Response Timeline

- **Initial Acknowledgment**: Within 24 hours of receipt.
- **Triage & Severity Assessment**: Within 72 hours (CVSS v3.1 scoring).
- **Remediation & Patch Deployment**:
  - *Critical (CVSS 9.0–10.0)*: Patched within 48 hours.
  - *High (CVSS 7.0–8.9)*: Patched within 7 days.
  - *Medium/Low (CVSS 0.1–6.9)*: Patched in the next scheduled release cycle.
- **Coordinated Disclosure**: Public advisory published after affected systems are patched.

---

## 5. Security Controls Checklist

- [x] Input sanitization and parameterization against SQL/NoSQL injection.
- [x] Context-aware output encoding to prevent Cross-Site Scripting (XSS).
- [x] Role-Based Access Control (RBAC) and Clearance Level validation (`L1..L5`).
- [x] CSRF protection and SameSite cookie policies on backend endpoints.
- [x] Strict Content Security Policy (CSP) and HTTP security headers.
- [x] SHA-256 backup verification with isolated sandbox restoration testing.
