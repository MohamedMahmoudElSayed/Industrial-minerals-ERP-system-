# Data Privacy & Governance Controls Register

**Document Ref**: `DOC-PRIV-001`  
**Classification**: Regulatory Compliance / External Audit Ready  
**Primary Jurisdiction**: Egyptian Personal Data Protection Law (Law No. 151 of 2020) & Regional Standards

---

## 1. Personal Identifiable Information (PII) Data Inventory

| Data Category | Data Elements Collected | Business Purpose | Storage Location | Retention Period | Access Clearance |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Employee Identity** | Full Name, National ID / Iqama, Employee Code | HR, Payroll, Shift Roster Allocation | Dedicated HR Schema (`hr_employees`) | Duration of employment + 5 years | `L4` HR Director / `L5` Admin |
| **Operational Actors** | User ID, Role Title, Electronic Signature Hash | Audit Trail, Shift Handover Sign-off | `audit_log_entries`, `production_batches` | 7 years (Statutory Audit) | `L3` Manager / `L4` Auditor |
| **Biometric Punch Events** | Tokenized Device Hash (`SHA-256(token + salt)`), Timestamp | Time & Attendance Tracking | `attendance_punch_records` | 12 months | `L2` Supervisor / `L4` HR |
| **Visitor / Driver Records**| Driver Name, National ID, Truck License Plate | Gate Security, Weighbridge Receipt | `weighbridge_tickets` | 3 years (Commercial Code) | `L1` Gate / `L3` Plant Mgr |

---

## 2. Egyptian Law No. 151 of 2020 Compliance Mandates

### Article 1 & 2: Scope & Legal Grounds for Processing
- All processing of personal data within the Arab Republic of Egypt is conducted strictly upon lawful employment contracts or direct statutory requirements under industrial labor and tax laws.
- Data collection is minimized strictly to operational necessity (Principle of Data Minimization).

### Article 3 & 4: Data Subject Rights
1. **Right of Access & Correction**: Employees can inspect their recorded shift hours and personal records through the HR portal.
2. **Right to Erasure**: Non-statutory personal data is purged upon legitimate request following the conclusion of retention requirements.
3. **Data Portability**: Employee records can be exported in structured machine-readable format (`JSON` / `CSV`).

### Article 12: Biometric Data Protection Mandate (`INT-03`)
- **Strict Prohibition**: Law No. 151 restricts the unauthorized centralized storage of biometric identification data.
- **Architectural Implementation**:
  - The ERP system **DOES NOT STORE RAW BIOMETRICS** (fingerprints, facial vectors, iris scans).
  - Physical turnstile clocks at plant security gates perform matching on embedded edge flash.
  - The ERP receives only an encrypted, tokenized punch identifier (`PUNCH_EVENT_TOKEN`) and timestamp.
  - Verified by automated test: `tests/privacy-isolation.test.ts`.

---

## 3. Privacy Incident Response & Data Breach Protocol

Under Article 7 of Egyptian Law No. 151 of 2020:
1. In the event of an unauthorized disclosure or security breach impacting personal data, the Data Protection Officer (DPO) must be notified immediately.
2. The Egyptian Data Protection Centre (DPC) must be formally notified within **72 hours** of becoming aware of the breach.
3. Affected data subjects must be notified within **3 business days** if the breach poses a high risk to their rights and freedoms.
