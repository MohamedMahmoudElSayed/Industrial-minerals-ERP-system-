## 📋 Pull Request Summary

### Description
Provide a concise overview of the changes made and the problem being resolved.

### Associated Requirements / Issues
- Closes # [issue number]
- Refs SRS: [e.g. REQ-PRD-008, REQ-QC-003, TFA-04]

---

## 🔍 Engineering & Audit Verification Checklist

### 1. Invariants & Mass Conservation
- [ ] Weighbridge net calculation adheres to `Gross - Tare` within $\pm 0.01\text{ t}$.
- [ ] Wheel loader bucket counts remain distinct from certified weighbridge tonnage (`REQ-RM-010`).
- [ ] Laser PSD tests validate strictly $D_{10} < D_{50} < D_{97}$ (`REQ-QC-003`).
- [ ] Shift downtime durations accurately handle 24-hour wrap-around (`REQ-SHF-001..003`).

### 2. Multi-Tenant & Security Clearance
- [ ] All database queries filter strictly by `companyId` and `plantId` (`REQ-ORG-004`).
- [ ] Segregation of Duties (SoD) preserved: System Administrators (`L5`) cannot approve business operations (`SEC-AT-15`).
- [ ] State mutations generate structured audit trail records.

### 3. Privacy-by-Design
- [ ] No raw biometric data or templates stored or processed (`INT-03`).
- [ ] PII isolated from operational telemetry logs.

### 4. Code Quality & Test Evidence
- [ ] `npm test` executed locally — 23/23 tests pass with 0 failures.
- [ ] `npm run build` succeeds without compiler errors.
- [ ] `npm run lint` reports 0 warnings/errors.
- [ ] No plaintext secrets or passwords included in commits.
