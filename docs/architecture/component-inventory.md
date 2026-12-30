# Component Inventory & Traceability Register

**Document Ref**: `DOC-ARCH-002`  
**Classification**: Audit Ready / Tier-1 Technical Documentation  
**Repository Baseline**: `v1.0.0` (commit `079401c` baseline)

---

## 1. Frontend UI View Components (`src/components/`)

| Component File | Lines of Code | Role & Scope | Audit Traceability |
| :--- | :--- | :--- | :--- |
| `ProductionView.tsx` | ~3,300 | Multi-line milling telemetry, sack counter reconciliation, silo allocations, shift downtime logs | `REQ-PRD-001..021`, `REQ-SHF-001..008` |
| `WeighbridgeView.tsx` | ~1,200 | Gross-tare-net certified scale tickets, supplier variance tracking, truck queue | `REQ-RM-001..010`, `POC-INT-02` |
| `QualityControlView.tsx` | ~1,400 | Laboratory test entry, laser PSD monotonicity ($D_{10} < D_{50} < D_{97}$), CoA sign-off | `REQ-QC-001..017`, `DB-004`, `DB-007` |
| `WarehouseView.tsx` | ~1,100 | Finished inventory tracking, pallet location, dispatch gating against QC Hold | `DB-004`, `REQ-PRD-008` |
| `MaintenanceView.tsx` | ~1,200 | Preventive/corrective work orders, spare parts consumption, bearing MTBF | `REQ-MNT-001..012` |
| `ConditionMonitoringView.tsx` | ~900 | Real-time DE/NDE bearing temperatures, warning ($60^\circ\text{C}$), alarm trip ($65^\circ\text{C}$) | `REQ-MON-001..005` |
| `SyncManagerView.tsx` | ~850 | Edge store-and-forward transaction queue, retry policies, sync conflict resolution | `TFA-03`, `DB-AT-09` |
| `AuditTrailView.tsx` | ~750 | Immutable security event viewer, severity filtering, correlation ID tracing | `ISO 27001 A.8.15`, `OWASP V8` |
| `BackupRecoveryView.tsx` | ~600 | Snapshot creation, SHA-256 checksum audit, isolated sandbox restore drill | `TFA-05`, `POC-DR-01..06` |
| `AnalyticsView.tsx` | ~1,100 | Multi-plant Pareto downtime analysis, yield loss calculation, energy kWh/t | `REQ-SHF-008`, `REQ-ENG-001` |
| `ClearanceHierarchyModal.tsx` | ~500 | L1–L5 security clearance inspector and Segregation of Duties matrix | `TFA-04`, `SEC-AT-15` |
| `Navbar.tsx` & `Sidebar.tsx` | ~650 | Application shell navigation, role-based module filtering, tenant switcher | `REQ-ORG-001..004` |

---

## 2. Domain State, Data & Types (`src/context/`, `src/data/`, `src/types/`)

| Subsystem File | Scope & Invariants Enforced | Audit Standard |
| :--- | :--- | :--- |
| `src/context/ERPContext.tsx` (~1,650 lines) | Central React domain context; manages all entity CRUD, state invariants, audit logging triggers, edge offline queues, and clearance authorization gates. | Strict Invariant Enforcement (`DB-004`, `DB-007`, `TFA-04`) |
| `src/types/erp.ts` (~410 lines) | Domain entity interfaces: `WeighbridgeTicket`, `ProductionBatch`, `DowntimeRecord`, `QcTestRecord`, `ConditionTelemetry`, `AuditLogEntry`, `BackupRecord`. | Type-Safe Architecture |
| `src/data/initialData.ts` (~1,520 lines) | Deterministic baseline datasets for dual-company hierarchy, 5 milling lines, 8 storage silos, calibrated bucket factors, and baseline audit events. | Reproducible Baseline Data |

---

## 3. Automated Audit Test Automation Suite (`tests/`)

| Test Suite File | Invariants Verified | Pass / Total | Status |
| :--- | :--- | :--- | :--- |
| `tenant-isolation.test.ts` | REQ-ORG-001..005, DB-AT-01, SEC-AT-01 (Multi-company partition) | 3 / 3 | **PASS (100%)** |
| `weighbridge-mass-balance.test.ts` | REQ-RM-003, INT-BR-02, REQ-RM-010 (Net=Gross-Tare, Bucket $\ne$ Scale) | 3 / 3 | **PASS (100%)** |
| `production-reconciliation.test.ts` | REQ-PRD-001..021 (5 lines, 8 process silos, 8 storage silos, sacks) | 3 / 3 | **PASS (100%)** |
| `downtime-logging.test.ts` | REQ-SHF-001..008 (15 standard codes, 3 continuous shifts, 24h wrap) | 3 / 3 | **PASS (100%)** |
| `qc-gating.test.ts` | REQ-QC-003..017, DB-004, DB-007 (PSD monotonicity, Hold blocks dispatch) | 3 / 3 | **PASS (100%)** |
| `equipment-monitoring.test.ts` | REQ-MON-002..003 (DE/NDE bearing temp: $60^\circ\text{C}$ warn, $65^\circ\text{C}$ trip) | 2 / 2 | **PASS (100%)** |
| `security-clearance.test.ts` | TFA-04, SEC-AT-03, SEC-AT-15 (L1–L5 clearance, SysAdmin SoD) | 2 / 2 | **PASS (100%)** |
| `privacy-isolation.test.ts` | INT-03, Egyptian Law 151/2020 (Zero raw biometrics in database) | 2 / 2 | **PASS (100%)** |
| `backup-checksum.test.ts` | TFA-05, POC-DR-01..04 (64-char SHA-256 checksums, restore drill) | 2 / 2 | **PASS (100%)** |
| **Total Test Execution** | **Full Audit Baseline** | **23 / 23** | **PASS (100%)** |
