# Diagnostic Procedures & Error Management

**Document Ref**: `DOC-OPS-002`  
**Classification**: Operational Support / External Audit Ready  
**Scope**: Plant floor diagnostics, PLC communication failures, error response standards

---

## 1. Centralized Error Response Specification

When an internal error or validation exception occurs during an API transaction, the server returns an RFC 7807 compliant Problem Details JSON payload:

```json
{
  "type": "https://industrialminerals-erp.internal/errors/RULE_VIOLATION",
  "title": "Quality Release Gating Violation",
  "status": 422,
  "detail": "Batch BAT-2026-0893 is on QC Hold due to high Loss on Ignition (LOI 0.72% > 0.50% max). Dispatch reservation is prohibited under rule DB-004.",
  "instance": "/api/warehouse/dispatch/BAT-2026-0893",
  "correlationId": "corr-err-2026-10482",
  "timestamp": "2026-12-30T11:55:00Z"
}
```

> **Security Rule**: The `detail` field must explain the operational constraint in plain business terms. Raw SQL exception traces, filesystem paths, or internal hostnames must NEVER appear in the response body.

---

## 2. Standard Diagnostic Runbooks for Plant Engineers

### Runbook DIAG-01: Weighbridge Indicator Communication Loss
1. **Symptom**: Weighbridge client displays `"SCALE_OFFLINE: COM Port Timeout"`.
2. **Diagnostic Actions**:
   - Inspect RS-232/RS-485 serial cable from Avery Weigh-Tronix / Mettler Toledo indicator to Edge Gateway.
   - Verify indicator power and load cell junction box excitation voltage ($10\text{V DC}$).
   - Switch Edge Gateway to `"MANUAL_OVERRIDE"` mode: Requires supervisor (`L2`) physical badge swipe and photo capture of physical digital indicator screen.

### Runbook DIAG-02: Bearing Temperature Overheat ($\ge 65^\circ\text{C}$)
1. **Symptom**: Emergency siren and red flasher on SCADA screen; production line auto-trips.
2. **Diagnostic Actions**:
   - Verify thermocouple PT100 wiring continuity (measure resistance: $\sim 125\ \Omega$ at $65^\circ\text{C}$).
   - Check grease lubrication level and automatic lubricator pressure.
   - Perform handheld infrared thermal camera sweep across DE/NDE housings.
   - Check mill main motor alignment and vibration spectrum for bearing raceway spalling.
   - Clearance `L3` (Plant Manager) required to reset lock-out tag-out (LOTO) in software.

### Runbook DIAG-03: Edge Synchronization Queue Stagnation
1. **Symptom**: SyncManagerView indicates $>50$ transactions with state `"Pending synchronization"` for $>30$ minutes.
2. **Diagnostic Actions**:
   - Run connectivity check from Edge terminal: `curl -I https://erp-central.internal/health`.
   - Inspect local SQLite buffer table `pending_transactions` for malformed records.
   - Execute manual batch sync trigger from SyncManagerView UI.
