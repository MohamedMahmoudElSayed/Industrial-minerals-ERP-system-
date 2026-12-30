# Security Controls & Compliance Register

**Document Ref**: `DOC-SEC-001`  
**Classification**: Cybersecurity Audit Evidence / Restricted  
**Frameworks**: ISO/IEC 27001:2022 Annex A, OWASP Application Security Verification Standard (ASVS) 4.0

---

## 1. OWASP ASVS 4.0 Compliance Matrix

| ASVS ID | Verification Requirement | ERP Implementation Mechanism | Verification Test |
| :--- | :--- | :--- | :--- |
| **V1.1** | Architecture & Security Principles | Multi-tier logical separation, Least Privilege defaults, Segregation of Duties | `tests/security-clearance.test.ts` |
| **V2.1** | Password & Credential Security | Strong password hashing (Argon2id/bcrypt), no plaintext passwords in memory | Verified in auth policy |
| **V3.2** | Session Binding & Invalidation | Tokens bound to IP/User-Agent, invalidated on logout or role change | Session lifecycle |
| **V4.1** | Access Control & Least Privilege | 5-Tier Clearance Level (`L1` Operator to `L5` Admin) | `tests/security-clearance.test.ts` |
| **V4.2** | Multi-Tenant Data Isolation | Mandatory row-level filtering by `companyId` and `plantId` | `tests/tenant-isolation.test.ts` |
| **V4.3** | Segregation of Duties (SoD) | System Administrator (`L5`) strictly prohibited from approving batches | `tests/security-clearance.test.ts` |
| **V5.1** | Input Sanitization & Validation | Type coercion, numeric bounds validation, laser PSD monotonicity | `tests/qc-gating.test.ts` |
| **V5.3** | Output Encoding & XSS Defense | React JSX automatic contextual encoding; no `dangerouslySetInnerHTML` | Codebase audit |
| **V8.1** | Data Protection & Privacy | Zero raw biometric templates stored (`INT-03`), tokenized punch logs | `tests/privacy-isolation.test.ts` |
| **V8.3** | Sensitive Data in Logs | Strict redacting of passwords, auth tokens, and personal phone numbers | Logger filter test |
| **V10.1** | Malicious Code & Dependency Audit| Automated weekly npm audit and TruffleHog secret scanning | `.github/workflows/security.yml` |
| **V14.1** | Configuration & Secure Headers | Strict CSP, X-Frame-Options, X-Content-Type-Options | Express proxy headers |

---

## 2. ISO/IEC 27001:2022 Annex A Controls Alignment

| ISO Control | Control Objective | Industrial Minerals ERP Operationalization |
| :--- | :--- | :--- |
| **A.5.15** | Access Control | RBAC and Clearance hierarchy (`L1..L5`) restrict module access by operational job function. |
| **A.8.2** | Privileged Access Rights | System administrative access (`L5`) does not allow business ledger alteration without dual approval. |
| **A.8.9** | Configuration Management | Infrastructure and application settings managed via versioned `.env` schemas without secret commits. |
| **A.8.11** | Data Masking | Employee national IDs and salaries masked on general plant dashboards. |
| **A.8.12** | Data Leakage Prevention | Cross-company API requests strictly rejected with `403 Forbidden`. |
| **A.8.13** | Information Backup | Daily automated database snapshots with mandatory SHA-256 integrity verification (`TFA-05`). |
| **A.8.15** | Logging | Centralized structured audit logs capturing identity, timestamp, operation, and outcome. |
| **A.8.24** | Cryptography Use | AES-256 for data at rest, TLS 1.3 for data in transit, SHA-256 for backup verification. |
