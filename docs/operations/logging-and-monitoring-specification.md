# Structured Logging & Telemetry Specification

**Document Ref**: `DOC-OPS-001`  
**Classification**: Operational Governance / External Audit Ready  
**Standard Compliance**: ISO/IEC 27001:2022 A.8.15 / OWASP ASVS V8

---

## 1. Structured JSON Log Schema

All system log events, operational transactions, and security alerts must conform to the following JSON specification:

```typescript
export interface StructuredLogRecord {
  /** ISO 8601 UTC timestamp with millisecond precision */
  timestampUtc: string;
  /** Severity level conforming to syslog standard */
  severity: 'DEBUG' | 'INFO' | 'WARN' | 'ERROR' | 'SECURITY' | 'FATAL';
  /** Unique correlation / request identifier across microservices */
  correlationId: string;
  /** ERP Subsystem generating the log */
  moduleName: 'Weighbridge' | 'Production' | 'QualityControl' | 'Warehouse' | 'ConditionMonitoring' | 'Auth' | 'SyncGateway';
  /** Standardized event classification code */
  eventId: string;
  /** Authenticated user identity */
  userId: string;
  /** Active user operational role */
  userRole: string;
  /** Multi-tenant company context */
  companyId: string;
  /** Operating plant identifier */
  plantId: string;
  /** Primary record reference impacted */
  recordRef?: string;
  /** Human-readable event description */
  message: string;
  /** Sanitized operational diagnostics or state snapshot */
  diagnostics?: Record<string, unknown>;
}
```

---

## 2. Event Classification & Severity Rules

| Severity | Definition & Use Case | Notification Channel | Retention Period |
| :--- | :--- | :--- | :--- |
| **DEBUG** | Detailed diagnostic data during development and edge debugging | Local ephemeral buffer | 24 hours |
| **INFO** | Normal business operations (e.g., truck scale gross weighed, batch initiated) | Standard operational log | 90 days |
| **WARN** | Operational variance (e.g., weighbridge discrepancy $>0.5\%$, bearing temp $\ge 60^\circ\text{C}$) | Plant Control Room dashboard | 1 year |
| **ERROR** | Operation failed (e.g., edge sync connection dropped, database query timeout) | Alert monitoring system | 3 years |
| **SECURITY** | Security event (e.g., Segregation of Duties bypass attempt, failed login) | SOC & Compliance Lead alert | 7 years |
| **FATAL** | System-stopping error (e.g., bearing alarm $\ge 65^\circ\text{C}$, catastrophic data corruption)| Immediate SMS/Pager to Plant Director | 10 years |

---

## 3. Log Sanitization & Sensitive Data Redaction

Under zero-leakage security rules, the logging engine automatically scrubs the following patterns:
1. **Passwords & PINs**: Keys matching `/pass(word)?|secret|token|auth/i` replaced with `[REDACTED]`.
2. **Raw Biometrics (`INT-03`)**: Any payload matching binary template fingerprints dropped immediately.
3. **National IDs & Bank Accounts**: Truncated to the last 4 characters (e.g., `******1234`).
4. **Log Injection Defense**: All newline (`\r`, `\n`) and control characters within input fields are escaped to prevent log forging.
