# Changelog

All notable changes to the Industrial Minerals ERP platform will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 2026-12-30

### Initial External Audit Readiness Baseline Release

#### Added
- **Multi-Tenant Enterprise Hierarchy**: Full multi-company and multi-plant logical partitioning (`Group -> Company -> Plant -> Production Line -> Silo`) conforming to `REQ-ORG-001..005`.
- **Weighbridge & Mass Conservation Suite**:
  - Legal electronic gross-tare-net weight workflow with automated zero-drift detection (`REQ-RM-001..005`).
  - Strict mathematical separation between loader bucket estimates ($2.0 \dots 2.5\text{ t/bucket}$) and certified weighbridge readings (`REQ-RM-010`).
  - Invoice vs. weighbridge discrepancy thresholding and variance tracking (`POC-INT-02`).
- **Multi-Line Continuous Milling Engine**:
  - Processing logic for 5 independent milling and crushing lines: Primary Jaw/Impact Crusher, Raymond Roller Mill, Ultra-Fine Vertical Roller Mill, Continuous Ball Mill & Classifier, and Continuous Hot Coating Line (`REQ-PRD-001..010`).
  - Strict partitioning of 8 in-process buffer silos and 8 finished product storage silos ($50\text{ t}$ each, total $400\text{ t}$) (`REQ-PRD-021`).
  - Physical sack counter reconciliation against upstream grinding mass calculations (`REQ-PRD-008`).
- **Standardized Shift & Downtime Engine**:
  - Three continuous 8-hour operational shifts (`S1: 06:00–14:00`, `S2: 14:00–22:00`, `S3: 22:00–06:00 next day`) with overnight duration wrap-around calculations (`REQ-SHF-001..003`).
  - 15 standard downtime failure codes across 6 root-cause categories (`A` through `F`) with Pareto root-cause analytics (`REQ-SHF-008`).
- **Quality Control Release Gating**:
  - Laser diffraction Particle Size Distribution (PSD) monotonicity validator: $D_{10} < D_{50} < D_{97}$ (`REQ-QC-003`).
  - Optical spectrophotometry parameters: ISO Brightness ($R_{457} \ge 96.0\%$), Whiteness Index ($WI \ge 94.0\%$), and CIE $L^*a^*b^*$ coordinates (`REQ-QC-006`).
  - Automated rule `DB-004` preventing warehouse dispatch for unapproved or hold batches.
  - Strict rule `DB-007`: missing laboratory test results are never evaluated as pass.
- **Predictive Condition Monitoring**:
  - Dual bearing temperature tracking (Drive-End and Non-Drive-End) with automated warning ($\ge 60^\circ\text{C}$) and alarm trip ($\ge 65^\circ\text{C}$) thresholds (`REQ-MON-002..003`).
- **Five-Tier Security Clearance (`TFA-04`)**:
  - Role-based clearance levels `L1` through `L5` with Segregation of Duties prohibiting System Administrators from operational batch sign-offs (`SEC-AT-15`).
- **Privacy by Design (`INT-03`)**:
  - Zero raw biometric template storage; time and attendance integration relies exclusively on tokenized punch events conforming to Egyptian Law 151/2020.
- **Disaster Recovery & Backup Integrity**:
  - Cryptographic SHA-256 verification and record count validation for backup snapshots (`TFA-05`, `POC-DR-01`).
- **Automated Audit Test Automation Suite**:
  - 23 formal audit specification tests across 9 test suites in `tests/`, executable via `npm test`.
- **Comprehensive Audit Documentation Package**:
  - Full documentation tree established under `docs/` covering architecture, security, privacy, database integrity, testing, operations, disaster recovery, and audit registers.
