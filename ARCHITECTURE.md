# Industrial Minerals ERP — System Architecture

## 1. Architectural Foundations & Domain Context

The Industrial Minerals ERP is engineered for continuous 24/7/365 processing of industrial non-metallic minerals (calcium carbonate, dolomite, talc, silica, barite, kaolin, gypsum). Unlike discrete assembly manufacturing, mineral processing is characterized by:
- Continuous bulk material flow governed by physical mass conservation.
- Strict particle size distribution (PSD) tolerances measured in micrometers ($\mu\text{m}$).
- Severe abrasive and vibrational operating environments demanding condition monitoring.
- High electrical energy consumption (ball mills, classifying fans, high-pressure blowers).
- Harsh remote quarry/plant network conditions requiring offline edge-node autonomy.

```
                      +---------------------------------------+
                      |       Enterprise Group HQ             |
                      |   (Financials, Consolidation, BI)     |
                      +-------------------+-------------------+
                                          |
                      +-------------------+-------------------+
                      |       Operating Company Ledger        |
                      |     (Comp A: Apex / Comp B: Apex 2)   |
                      +-------------------+-------------------+
                                          |
                      +-------------------+-------------------+
                      |        Industrial Plant Node          |
                      |   (Plant Sohar 01, Plant Yanbu 02)    |
                      +-------------------+-------------------+
                                          |
         +--------------------------------+--------------------------------+
         |                                |                                |
+--------+--------+              +--------+--------+              +--------+--------+
|  Primary Jaw &  |              |  Milling Lines  |              | Continuous Hot  |
| Impact Crushing |              | (Raymond, VRM,  |              | Coating Line    |
| (0 - 40 mm)     |              |  Ball Mill)     |              | (Stearic Acid)  |
+--------+--------+              +--------+--------+              +--------+--------+
         |                                |                                |
         v                                v                                v
+-----------------+              +-----------------+              +-----------------+
| Raw Stockpiles  |              | 8 Process Silos |              | 8 Storage Silos |
| & Weighbridge   |              | (Buffer In-Proc)|              | (50t each=400t) |
+-----------------+              +-----------------+              +-----------------+
                                                                           |
                                                                           v
                                                                  +-----------------+
                                                                  | Packaging &     |
                                                                  | Dispatch Gating |
                                                                  +-----------------+
```

---

## 2. The Eight Functional Pillars

### Pillar 1: Enterprise Organization & Multi-Tenancy
- Hierarchical isolation: `Group -> Company -> Plant -> Production Line -> Silo`.
- Strict logical row-level data partitioning on `companyId` and `plantId`.
- Cross-company operational transactions are prohibited; inter-company billing follows formal purchase order exchange.

### Pillar 2: Weighbridge & Mass Balance
- Certified gross-tare-net digital capture from electronic load cells.
- Real-time reconciliation between certified weighbridge tonnage and loader wheel bucket estimates ($2.0 \dots 2.5\text{ t/bucket}$).
- Raw material stockpile moisture compensation and density calibration.

### Pillar 3: Multi-Line Continuous Grinding & Classification
- **Line 1 (Jaw/Impact Crusher)**: Primary run-of-mine sizing.
- **Line 2 (Raymond Roller Mill)**: Medium fines ($40–150\ \mu\text{m}$).
- **Line 3 (Vertical Roller Mill)**: Ultra-fine grinding ($5–25\ \mu\text{m}$) with integrated dynamic separator.
- **Line 4 (Continuous Ball Mill & Air Classifier)**: Closed-circuit grinding ($2–45\ \mu\text{m}$).
- **Line 5 (Continuous Hot Coating Line)**: Controlled addition of molten stearic acid ($38–45^\circ\text{C}$, $0.8–1.2\%\ \text{w/w}$) for hydrophobic treated calcium carbonate.
- Distinct handling of **8 Process Buffer Silos** and **8 Finished Product Storage Silos** ($50\text{ t}$ nominal each).
- Sacking line mechanical counter separation from upstream grinding mass calculations.

### Pillar 4: Continuous Shift & Downtime Analytics
- Three continuous 8-hour shifts (`S1: 06:00–14:00`, `S2: 14:00–22:00`, `S3: 22:00–06:00`).
- Midnight wrap-around duration calculations:
  $$\text{Duration} = (\text{Time}_{\text{To}} - \text{Time}_{\text{From}} + 24\text{ h}) \pmod{24\text{ h}}$$
- 15 standard downtime failure codes across 6 root-cause categories (`A` to `F`).
- Pareto analysis differentiating internal mechanical/electrical failures from external grid disruptions.

### Pillar 5: Quality Control Release Gating
- Laser diffraction PSD validation ensuring monotonicity:
  $$D_{10} < D_{50} < D_{97}$$
- Multi-parameter specifications:
  - Whiteness Index ($WI \ge 94.0\%$)
  - ISO Brightness ($R_{457} \ge 96.0\%$)
  - Calcium Carbonate ($\text{CaCO}_3 \ge 98.5\%$)
  - Loss on Ignition ($\text{LOI} \le 0.50\%$)
  - Coating rate evaluation by toluene extract / acid solubility.
- Automated gate `DB-004`: Out-of-spec batches automatically enter `QC_HOLD` or `REJECTED`, strictly disabling dispatch reservation. Unentered tests never evaluate as pass (`DB-007`).

### Pillar 6: Predictive Equipment Condition Monitoring
- Real-time sensor telemetry:
  - Drive-End (DE) and Non-Drive-End (NDE) bearing temperatures.
  - Bearing vibration RMS ($\text{mm/s}$).
  - Motor current ($\text{A}$) and supply voltage ($\text{V}$).
- Automated safety thresholds:
  - Advisory warning at $\ge 60^\circ\text{C}$.
  - Protective trip / emergency alarm at $\ge 65^\circ\text{C}$.

### Pillar 7: Edge Node Store-and-Forward Sync
- High-availability hybrid architecture:
  - Plant local nodes operate autonomously during WAN backhaul outages.
  - Transactions stored in persistent local append log with UUIDv4 correlation identifiers.
  - Monotonic transaction sequence numbers prevent replay attacks.
  - Deterministic conflict resolution rules based on timestamp and clearance tier.

### Pillar 8: Disaster Recovery & Immutable Audit Trail
- Cryptographic SHA-256 checksums recorded on every backup snapshot.
- Periodic restore verification into isolated database sandboxes (`POC-DR-03..04`).
- Append-only audit log capturing: `userId`, `userRole`, `companyId`, `plantId`, `operation`, `recordRef`, `timestampUtc`, `newValueJson`, `outcome`, `diagnostics`.

---

## 3. Technology Stack & Integration Boundaries

| Tier | Component | Technology | Rationale |
| :--- | :--- | :--- | :--- |
| **Frontend** | Application Shell | React 19 + TypeScript + Vite | Rapid client-side rendering, type-safe domain models |
| **Styling** | UI Design System | Tailwind CSS v4 + Lucide Icons | Compact bundle, responsive industrial floor viewports |
| **Backend** | API Gateway | Express / Node.js 20 LTS | Lightweight proxy, edge-node store-and-forward endpoints |
| **Persistence** | Operational Store | SQLite / PostgreSQL Schema Ready | Multi-tenant row partitioning, ACID transactions |
| **Testing** | Automated QA | Node.js Native Runner (`node:test`) | Zero external test dependencies, high execution speed |
| **Security** | Clearance & RBAC | 5-Tier Level Architecture (`L1..L5`) | Segregation of Duties, audited state transitions |
