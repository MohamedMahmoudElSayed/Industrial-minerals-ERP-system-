# Industrial Minerals Enterprise Resource Planning (ERP) System

[![CI Build & Test](https://github.com/MohamedMahmoudElSayed/Industrial-minerals-ERP-system-/actions/workflows/ci.yml/badge.svg)](https://github.com/MohamedMahmoudElSayed/Industrial-minerals-ERP-system-/actions)
[![Security & Dependency Audit](https://github.com/MohamedMahmoudElSayed/Industrial-minerals-ERP-system-/actions/workflows/security.yml/badge.svg)](https://github.com/MohamedMahmoudElSayed/Industrial-minerals-ERP-system-/actions)
[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![Audit Status](https://img.shields.io/badge/Audit%20Readiness-Remediation%20In%20Progress-yellow.svg)](docs/audit/external-audit-evidence-index.md)

An enterprise-grade, multi-tenant industrial resource planning and production execution platform engineered specifically for **Industrial Mineral Processing Operations** (Ground Calcium Carbonate — GCC, Coated GCC, Talc, Silica, Kaolin, Dolomite, Feldspar, Barite, and Gypsum).

Designed with reference to engineering, cybersecurity, and privacy practices including **ISO/IEC 27001**, **OWASP ASVS**, and applicable Egyptian data-protection requirements. Referenced standards are design targets, not evidence of certification, legal compliance, or a completed independent audit. Verify each control against implementation and operating evidence.

---

## 🏭 Core Industrial Capabilities

The system operationalizes an enterprise multi-tier hierarchy: **Enterprise Group → Operating Companies → Industrial Plants → Production Lines & Kilns → Process/Storage Silos**.

### 1. Weighbridge & Mass Conservation (Law of Mass Balance)
- **Certified Gross-Tare-Net Workflow**: Electronic truck scales integration with automated zero-drift detection and ticket tamper seals (`REQ-RM-001..010`).
- **Bucket-to-Tonne Calibration**: Separation of loader wheel bucket estimates (calibrated $2.0 \dots 2.5\text{ t/bucket}$) from certified legal weighbridge records (`REQ-RM-010`).
- **Discrepancy Invariant Enforcement**: Supplier invoice weight vs. weighbridge gate receipt weight discrepancy thresholding ($>0.5\%$ flag, $>1.0\%$ mandatory management hold).

### 2. Multi-Line Continuous Production Milling
- **5 Independent Processing Lines**:
  - Primary Jaw & Impact Crushing Plant (Crushed rock $0–40\text{ mm}$)
  - Raymond Roller Mill Line (Medium fineness $40–150\ \mu\text{m}$)
  - Ultra-Fine Vertical Roller Mill Line ($5–25\ \mu\text{m}$)
  - Continuous Ball Mill & Air Classifier System ($2–45\ \mu\text{m}$)
  - Continuous Stearic Acid Hot-Coating Line ($38\dots 45^\circ\text{C}$ batch coating, $0.8\dots 1.2\%\ \text{w/w}$)
- **Process vs. Finished Silo Partitioning**: 8 in-process buffer silos and 8 finished product storage silos ($50\text{ t}$ nominal capacity each, total $400\text{ t}$) (`REQ-PRD-021`).
- **Packing Counter vs. Mill Mass Reconciliation**: Strict separation of mechanical sack counter output ($25\text{ kg}, 50\text{ kg}$, Big Bags $1000\text{ kg}$) from upstream grinding calculations (`REQ-PRD-008`).

### 3. Continuous 24/7/365 Shift & Downtime Logging
- **Standardized Shift Structure**:
  - **S1 (Morning)**: `06:00 – 14:00`
  - **S2 (Afternoon)**: `14:00 – 22:00`
  - **S3 (Night/Overnight)**: `22:00 – 06:00` (Enforcing midnight wrap-around mathematical duration invariants)
- **Categorized Downtime Coding**: 15 standard downtime failure codes across 6 root-cause categories (`A` Mechanical, `B` Electrical, `C` Process/Operational, `D` Quality/Lab, `E` Utility/Power/Water, `F` Planned Maintenance) with Pareto frequency analysis (`REQ-SHF-008`).

### 4. Quality Control Release Gating & Laser PSD Monotonicity
- **Particle Size Distribution Invariant**: Enforces physical monotonicity $D_{10} < D_{50} < D_{97}$ (`REQ-QC-003`).
- **Optical Spectrophotometry**: ISO Brightness ($R_{457} \ge 96.0\%$), Whiteness Index ($WI \ge 94.0\%$), and CIE $L^*a^*b^*$ coordinates (`REQ-QC-006`).
- **Chemical Purity**: $\text{CaCO}_3 \ge 98.5\%$, $\text{Fe}_2\text{O}_3 \le 0.02\%$, $\text{SiO}_2 \le 0.20\%$, and Loss on Ignition ($\text{LOI} \le 0.50\%$).
- **Strict Dispatch Blockade**: Automated rule `DB-004` preventing any warehouse reservation or shipment of batches marked `QC_HOLD` or `REJECTED`. Unentered tests are never evaluated as pass (`DB-007`).

### 5. Equipment Condition Monitoring & Protective Tripping
- Real-time drive-end (DE) and non-drive-end (NDE) bearing temperatures on main mill bearings, fan bearings, and classifier motors.
- Automated warning threshold ($\ge 60^\circ\text{C}$) and emergency alarm threshold ($\ge 65^\circ\text{C}$) with vibration RMS monitoring (`REQ-MON-002..003`).

### 6. Edge Node Hybrid Synchronization (Offline Resilience)
- Autonomous store-and-forward edge cache for plant weighbridge and packing line nodes.
- Local SQLite / IndexedDB transaction buffering with UUIDv4 deduplication, monotonic transaction sequencing, and conflict resolution favoring higher security clearance approvals (`TFA-03`, `DB-AT-09`).

---

## 🛡️ Security, Privacy & Clearance Architecture

### Five-Tier Security Clearance Hierarchy (`TFA-04`)
- **L1 (Operator / Data Entry)**: Plant floor data entry, weighbridge ticket capture, shift log creation.
- **L2 (Supervisor / QC Chemist)**: Shift sign-off, downtime authorization, laboratory test recording.
- **L3 (Plant Manager / QA Lead)**: Batch release gating, Certificate of Analysis (CoA) dual-signing, maintenance deferrals.
- **L4 (Executive / Internal Auditor)**: Cross-plant analytics, financial reconciliation, immutable audit log inspection.
- **L5 (System Administrator)**: Identity management, system configuration, disaster recovery, cryptographic key rotation.
- **Segregation of Duties (SoD)**: System administrators (L5) are cryptographically and logically prohibited from approving business operational batches or releasing QC certificates.

### Privacy by Design & Egyptian Law 151/2020 Compliance
- **Zero Raw Biometric Storage**: Turnstile and gate attendance devices store biometrics locally on embedded hardware; ERP receives tokenized, one-way hashed punch events only (`INT-03`).
- **Isolated PII Tables**: Employee personal identifiers and salary structures are strictly isolated and masked from operational production logs.

---

## 🚀 Quick Start & Development

### System Requirements
- Node.js >= 20.18.0 LTS
- npm >= 10.8.0

### Installation & Execution
```bash
# Clone repository
git clone https://github.com/MohamedMahmoudElSayed/Industrial-minerals-ERP-system-.git
cd Industrial-minerals-ERP-system-

# Install dependencies
npm install

# Run automated audit and domain test suite
npm test

# Launch development environment (Vite + React)
npm run dev
```

### Build & Production Verification
```bash
# Run TypeScript compilation check
npm run build

# Run ESLint validation
npm run lint
```

---

## 📂 Repository Hierarchy

```
├── .github/
│   ├── workflows/             # CI/CD and Security scanning automation
│   ├── ISSUE_TEMPLATE/        # Standardized defect and audit finding templates
│   └── PULL_REQUEST_TEMPLATE.md
├── docs/                      # Comprehensive External Audit Documentation
│   ├── architecture/          # System design, component map, data flows
│   ├── engineering/           # Coding conventions and architectural standards
│   ├── security/              # Threat model, vulnerability register, incident response
│   ├── privacy/               # Data protection compliance and PII registers
│   ├── database/              # Schema integrity, foreign keys, multi-tenant isolation
│   ├── testing/               # QA test strategy and automated test evidence
│   ├── deployment/            # Staging, production and edge deployment guides
│   ├── operations/            # Logging, monitoring, diagnostic procedures
│   ├── disaster-recovery/     # RPO/RTO specifications, backup and restore runbooks
│   └── audit/                 # External audit evidence cross-reference index
├── src/
│   ├── components/            # UI modules (Production, Weighbridge, QC, ERP Core)
│   ├── context/               # Domain state management and transactional logic
│   ├── data/                  # Initial baseline datasets and calibrations
│   ├── types/                 # Formal TypeScript domain interfaces and invariants
│   └── utils/                 # Logging, telemetry, cryptography, and formatting utilities
├── tests/                     # Automated tests (specification count must be reconciled with test files)
├── ARCHITECTURE.md            # Domain architecture specification
├── CONTRIBUTING.md            # Engineering contribution guidelines
├── DEVELOPMENT.md             # Local environment setup and testing practices
├── CHANGELOG.md               # Versioning history and audit readiness milestones
├── SECURITY.md                # Vulnerability disclosure and security commitments
└── package.json               # Package manifest and verification scripts
```

---

## 📜 Referenced Standards and Audit Readiness

The following are design references only. Listing a standard does not establish conformity, certification, legal compliance, or successful external audit. Maintain a control-to-code-to-test-to-operational-evidence traceability record for each applicable requirement.

| Standard | Coverage Area | Implementation Reference |
| :--- | :--- | :--- |
| **ISO/IEC 27001:2022** | A.8.2 Access Control, A.8.12 Data Leakage Prevention, A.8.15 Logging | `docs/security/security-controls-register.md` |
| **OWASP ASVS 4.0** | V2 Authentication, V4 Access Control, V5 Validation, V8 Data Protection | `docs/security/security-controls-register.md` |
| **Egyptian Law 151/2020** | Personal Data Protection, Biometric Tokenization (INT-03) | `docs/privacy/privacy-controls-register.md` |
| **ISA-95 / IEC 62264** | Enterprise-Control System Integration (Level 3 MES / Level 4 ERP) | `docs/architecture/system-architecture.md` |

---

## 📄 License

Licensed under the Apache License, Version 2.0. See [LICENSE](LICENSE) for details.
