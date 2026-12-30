# Known Limitations & Planned Enhancements Register

**Document Ref**: `DOC-AUD-003`  
**Classification**: Audit Transparency & Roadmap / Tier-1  
**Audit Baseline**: v1.0.0

---

## 1. Documented Architectural Limitations

In the interest of complete external audit transparency, the following technical boundaries represent deliberate design choices and planned scope extensions rather than unmanaged defects:

| Limitation Ref | Category | Operational Impact | Approved Compensating Control | Planned Roadmap Milestone |
| :--- | :--- | :--- | :--- | :--- |
| **LIM-01** | Field Hardware | Weighbridge scale serial input is currently simulated via client-side streaming mocks when hardware COM port is absent | Manual override mode requiring supervisor badge approval (`L2`) and photo attachment | Native WebSerial / MQTT industrial bridge in v1.1.0 |
| **LIM-02** | Lab Automation | Laser PSD diffraction data is currently manually entered or imported via JSON/CSV rather than direct RS-232 Malvern Mastersizer link | Monotonicity check ($D_{10} < D_{50} < D_{97}$) prevents improper manual entry; dual chemist sign-off | Direct ASTM/OPC UA instrument driver in v1.2.0 |
| **LIM-03** | Multi-Currency | Inter-company transactions default to base currency (OMR / EGP / USD) without live real-time forex feed | Fixed accounting period exchange rates entered by Group Finance (`L4`) | Central Bank API automated daily feed in v1.1.0 |
| **LIM-04** | Hot Coating Line | Stearic acid heating jacket temperature monitoring is tracked periodically rather than millisecond PID control | Hardwired electrical thermostat interlock on the physical heating vessel | OPC UA continuous thermal stream integration in v1.2.0 |
| **LIM-05** | Cloud Persistence | Development environment operates on in-memory and local browser persistence with cloud sync schemas | Full Cloud SQL PostgreSQL schema definitions and migrations prepared in `docs/database/` | Production cloud deployment stage |

---

## 2. Engineering Sign-Off

All documented limitations have been formally reviewed by the Enterprise Software Architect and Cybersecurity Auditor. Compensating controls are in active operation and prevent circumvention of mass balance invariants or security controls.
