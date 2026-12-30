# Disaster Recovery & Business Continuity Plan

**Document Ref**: `DOC-DR-001`  
**Classification**: Emergency Preparedness / External Audit Ready  
**Standard Compliance**: ISO 22301:2019 / ISO/IEC 27031:2011

---

## 1. RPO & RTO Service Level Targets

| Metric | Target | Maximum Tolerable Downtime (MTD) | Architecture Strategy |
| :--- | :--- | :--- | :--- |
| **Recovery Point Objective (RPO)** | **$\le 15\text{ minutes}$** | $1\text{ hour}$ | Continuous WAL shipping + 15-min incremental edge snapshots |
| **Recovery Time Objective (RTO)** | **$\le 2\text{ hours}$** | $4\text{ hours}$ | Automated container spin-up with warm standby replica |

---

## 2. Backup Integrity & SHA-256 Checksums (`TFA-05`)

All backup snapshots (full and incremental) must adhere to cryptographic validation:
1. Every backup artifact generates an accompanying SHA-256 integrity hash file (`.sha256`).
2. Hash format: strictly 64 hexadecimal characters.
3. The backup metadata is recorded in `backup_records` including `recordCount`, `sizeKb`, and `verifiedBy`.
4. Verified by automated test: `tests/backup-checksum.test.ts`.

---

## 3. Isolated Sandbox Restoration Drills (`POC-DR-03..04`)

Auditors require proof that backups are actually restorable:
1. **Quarterly Restoration Protocol**:
   - The disaster recovery daemon pulls the latest encrypted snapshot.
   - Restores the archive into an ephemeral, isolated Docker container sandbox disconnected from production networks.
   - Executes an automated data consistency scan:
     - Record count parity check.
     - Foreign key referential integrity scan.
     - Mass balance audit on latest 100 weighbridge tickets.
2. **Sign-Off**:
   - Upon completion, the daemon logs an immutable audit event (`EVT_DR_DRILL_PASS`) containing duration, record count, and SHA-256 verification hash.
   - Sandboxes are automatically destroyed upon drill sign-off.
