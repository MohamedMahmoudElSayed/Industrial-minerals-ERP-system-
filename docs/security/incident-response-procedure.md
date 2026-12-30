# Cybersecurity & Operational Incident Response Procedure

**Document Ref**: `DOC-SEC-003`  
**Classification**: Cybersecurity Operations / Emergency Protocol  
**Compliance Standard**: NIST SP 800-61 Rev. 2 / ISO/IEC 27035

---

## 1. Incident Severity Classification Matrix

| Level | Classification | Trigger Criteria | Target Triage | Escalation Path |
| :--- | :--- | :--- | :--- | :--- |
| **P1 - Critical** | Catastrophic Security Event | Active data exfiltration, ransomware on plant edge nodes, multi-tenant boundary compromise | $\le 15\text{ minutes}$ | CISO, Plant Director, Lead Architect, Legal Counsel |
| **P2 - High** | Operational Disruptor | SCADA/PLC telemetry outage, weighbridge scale communication failure, QC gating bypass | $\le 1\text{ hour}$ | Plant Automation Lead, Senior Backend Engineer, Plant Manager |
| **P3 - Medium** | Degraded Performance | Edge-node sync backlog ($>500$ transactions), batch discrepancy $>1.0\%$, non-critical bearing alarm | $\le 4\text{ hours}$ | System Administrator, Maintenance Supervisor |
| **P4 - Low** | Minor Non-Conformance | Isolated client UI glitch, missing non-critical audit diagnostic tag | $\le 24\text{ hours}$ | Application Support Engineer |

---

## 2. Six-Phase Incident Response Lifecycle

```
+---------------+     +---------------+     +---------------+
| 1. Preparation| --> | 2. Detection  | --> | 3. Containment|
+---------------+     +---------------+     +---------------+
                                                    |
                                                    v
+---------------+     +---------------+     +---------------+
| 6. Post-Mortem| <-- | 5. Recovery   | <-- | 4. Eradication|
+---------------+     +---------------+     +---------------+
```

### Phase 1: Preparation
- Automated continuous monitoring of audit logs (`AUDIT_TRAIL`).
- Immutable pre-configured backup snapshots with daily cryptographic verification.
- Maintained contact rosters for automation engineers, IT security, and plant directors.

### Phase 2: Detection & Identification
- Ingestion of audit severity alerts (`SECURITY` or `FATAL`).
- Anomaly triggers: Repeated failed login attempts ($>5$ in 5 minutes), unauthorized attempt to alter batch status without `L3` clearance, or cross-tenant query attempts.

### Phase 3: Containment
- **Short-Term Containment**:
  - Immediate revocation of compromised session token or user credential.
  - Temporary isolation of affected plant Edge Node from the Central Sync Gateway.
  - Locking of physical dispatch gates via automated rule `DB-004`.
- **Long-Term Containment**:
  - Forensic disk and memory capture of the affected instance.
  - Network firewall rule adjustment.

### Phase 4: Eradication
- Removal of malicious artifacts or rogue credentials.
- Patching of vulnerable endpoints or dependencies.
- Cryptographic key rotation for sync authentication tokens.

### Phase 5: Recovery
- Verification of database integrity using SHA-256 backup checksums.
- Clean restore into isolated sandbox environment (`POC-DR-03`).
- Gradual re-enabling of production lines and edge synchronization queues.
- Operational verification with plant manager sign-off.

### Phase 6: Post-Incident Review & Lessons Learned
- Comprehensive Root Cause Analysis (RCA) within 72 hours.
- Formal documentation in the Vulnerability Register (`DOC-SEC-002`).
- Update automated test suite (`tests/`) to permanently prevent regression.
