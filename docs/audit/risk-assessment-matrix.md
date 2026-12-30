# Risk Assessment & Treatment Matrix

**Document Ref**: `DOC-AUD-002`  
**Classification**: Audit Risk Register / Tier-1  
**Standard**: ISO/IEC 27005:2022 / ISO 31000:2018

---

## 1. Risk Evaluation Criteria

- **Likelihood**: 1 (Rare), 2 (Unlikely), 3 (Possible), 4 (Likely), 5 (Almost Certain)
- **Impact**: 1 (Insignificant), 2 (Minor), 3 (Moderate), 4 (Major), 5 (Catastrophic)
- **Risk Score** = $\text{Likelihood} \times \text{Impact}$  
  - *Low*: $1–6$  
  - *Medium*: $8–12$  
  - *High*: $15–25$

---

## 2. Industrial Minerals ERP Risk Register

| Risk ID | Threat Scenario | Initial L | Initial I | Pre-Score | Treatment & Mitigating Controls | Residual L | Residual I | Post-Score |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **RSK-01** | Out-of-spec mineral powder dispatched to plastic masterbatch client | 3 | 5 | **15 (High)** | Automated dispatch blocker `DB-004` + mandatory Laser PSD monotonicity validation | 1 | 4 | **4 (Low)** |
| **RSK-02** | Weighbridge load cell drift / fraud causing mass reconciliation loss | 4 | 4 | **16 (High)** | Automatic zero-drift detection + ticket tamper seal + bucket count cross-check (`REQ-RM-010`) | 1 | 3 | **3 (Low)** |
| **RSK-03** | Plant network outage halting milling and weighbridge gate operations | 4 | 4 | **16 (High)** | Offline Edge Node store-and-forward architecture with local SQLite buffer (`TFA-03`) | 2 | 2 | **4 (Low)** |
| **RSK-04** | Mill main bearing catastrophic mechanical seizure ($>65^\circ\text{C}$) | 3 | 5 | **15 (High)** | Real-time DE/NDE PT100 temperature monitoring with automatic interlock trip at $65^\circ\text{C}$ | 1 | 4 | **4 (Low)** |
| **RSK-05** | SysAdmin tampering with historical production yields to inflate efficiency | 2 | 4 | **8 (Med)** | Segregation of Duties (`SEC-AT-15`) + append-only immutable audit trail | 1 | 3 | **3 (Low)** |
| **RSK-06** | Data privacy fine under Egyptian Law 151/2020 for storing employee fingerprints | 3 | 4 | **12 (Med)** | Zero raw biometric storage policy (`INT-03`); edge hardware one-way punch hashing | 1 | 2 | **2 (Low)** |
| **RSK-07** | Silent corruption or bit-rot in backup archives preventing disaster recovery | 2 | 5 | **10 (Med)** | Mandatory 64-char SHA-256 checksums (`TFA-05`) + quarterly automated restore drills | 1 | 3 | **3 (Low)** |
