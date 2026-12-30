# System Architecture Specification

**Document Ref**: `DOC-ARCH-001`  
**Classification**: Audit Ready / Tier-1 Technical Documentation  
**Standard Compliance**: ISO/IEC/IEEE 42010:2011, ISA-95 (IEC 62264) Levels 3 & 4

---

## 1. Enterprise Hierarchy & Structural Topology

The Industrial Minerals ERP is structured across five structural abstraction tiers conforming to `REQ-ORG-001` through `REQ-ORG-005`:

1. **Enterprise Group Level**: Corporate governance, group financial consolidation, strategic capital allocation, global procurement negotiations.
2. **Operating Company Level (`companyId`)**: Legally distinct legal entities (e.g., `COMP_APEX` Apex Minerals LLC, `COMP_APEX_2` Apex Industrial Powders). Each operating company maintains distinct tax IDs, commercial registrations, and segregated general ledgers.
3. **Industrial Processing Plant Level (`plantId`)**: Physical operational facilities (e.g., `PLANT_SOHAR_01` Sohar Industrial Port Plant, `PLANT_YANBU_02` Yanbu Minerals Processing Facility). Each plant owns dedicated land, weighbridges, utility feeds, and environmental permits.
4. **Production Lines & Kiln Units**: Physical processing circuits within each plant. In the baseline implementation, Plant Sohar operates 5 continuous milling lines (`REQ-PRD-001`):
   - **Line 1 (Primary Jaw & Impact Crushing)**: Run-of-mine feed sizing to $0–40\text{ mm}$.
   - **Line 2 (Raymond Roller Mill Line)**: Intermediate milling producing $40–150\ \mu\text{m}$ industrial fillers.
   - **Line 3 (Vertical Roller Mill Line)**: Ultra-fine grinding circuit with dynamic air classifier producing $5–25\ \mu\text{m}$ technical grades.
   - **Line 4 (Continuous Ball Mill & Multi-Stage Air Classifier)**: Ultra-fine micronized calcium carbonate ($2–45\ \mu\text{m}$) for paper, plastics, and paints.
   - **Line 5 (Continuous Hot Coating Line)**: Continuous surface modification with stearic acid ($38–45^\circ\text{C}$, $0.8–1.2\%\ \text{w/w}$) for hydrophobic masterbatch polymers.
5. **Storage & Process Silo Nodes (`siloId`)**:
   - **8 In-Process Buffer Silos**: Feed bins directly coupled to mill intake mechanisms (`REQ-PRD-021`).
   - **8 Finished Product Storage Silos**: Nominal $50\text{ t}$ capacity each (total $400\text{ t}$ capacity), equipped with pneumatic level transmitters and load cell weighing.

---

## 2. ISA-95 Functional Level Integration Model

```
+-------------------------------------------------------------------------+
| Level 4: Enterprise Business Planning & Logistics (ERP Layer)          |
| Multi-Company Financials | Procurement | Sales Orders | HR & Governance |
+-------------------------------------------------------------------------+
                                   |
                                   v
+-------------------------------------------------------------------------+
| Level 3: Manufacturing Operations Management (MES Layer)                |
| Production Dispatch | Weighbridge Gross-Tare-Net | Laboratory QC Gating |
| 15-Code Shift Downtime Tracking | Batch Release Approval (L3)           |
+-------------------------------------------------------------------------+
                                   |
                                   v
+-------------------------------------------------------------------------+
| Level 2: Supervisory Control & Data Acquisition (SCADA Layer)           |
| Central Supervisory HMI | Silo Level Displays | Alarm Management        |
| Bearing DE/NDE Temperature Alarms (60°C Warn / 65°C Alarm)             |
+-------------------------------------------------------------------------+
                                   |
                                   v
+-------------------------------------------------------------------------+
| Level 1: Programmable Logic Controllers (PLC Layer)                    |
| Mixed Architecture: Dedicated PLC for Mill Feeder Speed, Motor Amps,   |
| Classifier RPM, Stearic Acid Dosing Pumps, Bagging Line Counters        |
+-------------------------------------------------------------------------+
                                   |
                                   v
+-------------------------------------------------------------------------+
| Level 0: Physical Field Instrumentation & Actuators                    |
| Load Cells | PT100 Resistance Temperature Detectors | Laser PSD Analyzers|
+-------------------------------------------------------------------------+
```

---

## 3. Approved Electrical & Automation Architectural Invariants

As ratified in the engineering baseline:
1. **Electrical Power Distribution Panels**: **Centralized Configuration**. Plant motor control centers (MCC) and main switchboards are concentrated in a pressurized, climate-controlled electrical substation room to prevent conductive mineral dust ingress.
2. **Programmable Logic Controller (PLC) Architecture**: **Mixed Topology**. Distributed PLCs manage localized high-speed PID loops (mill feed rate vs. mill main motor current), while communicating over deterministic industrial Ethernet (PROFINET/Modbus TCP) to the supervisory node.
3. **Supervisory Control (SCADA) Architecture**: **Centralized SCADA Host**. Real-time telemetry, historical trending, and safety interlocks are aggregated into a central plant control room server.

---

## 4. Edge-Node Store-and-Forward Synchronisation Model (`TFA-03`)

In remote quarry and industrial processing sites where WAN connections may experience high latency or intermittent disconnection:
- Each plant site deploys an **Edge Gateway Node** running a lightweight local ledger.
- Local transactions (weighbridge gross-tare weighings, bagging counters, operator shift logs) are stored with monotonic local sequence numbers and UUIDv4 tokens.
- When uplink WAN connectivity is restored, the Edge Node streams buffered transactions to the Central Cloud Ledger (`POST /api/sync/transactions`).
- **Conflict Resolution Determinism**: In conflicts where concurrent modifications occur on the same entity, the transaction signed by the higher Clearance Tier (`L3` vs. `L1`) takes mathematical precedence. Timestamps in UTC break ties (`DB-AT-09`).
