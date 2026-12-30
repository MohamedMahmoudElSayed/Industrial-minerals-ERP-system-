# Data Flow & Transaction Sequence Diagrams

**Document Ref**: `DOC-ARCH-003`  
**Classification**: Audit Ready / Tier-1 Technical Documentation  
**Standard Compliance**: ISO/IEC 19510 / BPMN 2.0 / UML Sequence Diagrams

---

## 1. Weighbridge Gross-Tare-Net & Discrepancy Gate (DFD-01)

This flow illustrates the physical-to-digital validation of incoming bulk mineral raw materials (`REQ-RM-001..010`):

```
+---------------+        +------------------+        +-------------------+        +--------------------+
| Incoming Truck| -----> | Electronic Scale | -----> | Weighbridge Client| -----> | ERP Domain Ledger  |
+---------------+        +------------------+        +-------------------+        +--------------------+
        |                         |                            |                            |
        | 1. Drives onto deck     |                            |                            |
        |------------------------>|                            |                            |
        |                         | 2. Stabilized Gross (t)    |                            |
        |                         |--------------------------->|                            |
        |                         |                            | 3. Query PO & Supplier     |
        |                         |                            |--------------------------->|
        |                         |                            |                            | 4. Validate PO Open
        |                         |                            |                            |    & Max Truck Tonnes
        |                         |                            |<---------------------------|
        | 5. Dumps raw rock       |                            |                            |
        |    at stockpile         |                            |                            |
        |                         |                            |                            |
        | 6. Returns to scale     |                            |                            |
        |------------------------>|                            |                            |
        |                         | 7. Stabilized Tare (t)     |                            |
        |                         |--------------------------->|                            |
        |                         |                            | 8. Net = Gross - Tare      |
        |                         |                            |    Calculate Discrepancy   |
        |                         |                            |    against Bill of Lading  |
        |                         |                            |                            |
        |                         |                            | 9. Check Tolerance:        |
        |                         |                            |    If > 0.5% -> WARN       |
        |                         |                            |    If > 1.0% -> HOLD BLOCK  |
        |                         |                            |--------------------------->|
        |                         |                            |                            | 10. Commit Ticket &
        |                         |                            |                            |     Append Audit Log
        |                         |                            |<---------------------------|
        |<-----------------------------------------------------|
        | 11. Printed Certified Ticket Issued                  |
```

---

## 2. Laboratory QC Release & Warehouse Dispatch Gating (DFD-02)

This sequence diagrams the mandatory quality gating mechanism enforcing rules `DB-004` and `DB-007`:

```
+---------------+        +------------------+        +-------------------+        +--------------------+
|  Milling Line |        | Laboratory Chem  |        | QC Lead / Manager |        | Warehouse Dispatch |
+---------------+        +------------------+        +-------------------+        +--------------------+
        |                         |                            |                            |
        | 1. Completes Batch Sacking                           |                            |
        |    Status: PENDING_QC   |                            |                            |
        |------------------------>|                            |                            |
        |                         | 2. Draws Sample & Runs     |                            |
        |                         |    Laser PSD & Whiteness   |                            |
        |                         |                            |                            |
        |                         | 3. Submit PSD Test Results |                            |
        |                         |    Validates D10<D50<D97   |                            |
        |                         |--------------------------->|                            |
        |                         |                            | 4. Review Spec Conformity  |
        |                         |                            |    If ANY metric fails OR  |
        |                         |                            |    is missing:             |
        |                         |                            |    Mark 'QC_HOLD'          |
        |                         |                            |                            |
        |                         |                            | 5. If fully PASS & L3 sign:|
        |                         |                            |    Dual-sign CoA           |
        |                         |                            |    Mark 'APPROVED'         |
        |                         |                            |--------------------------->|
        |                         |                            |                            | 6. Customer Order
        |                         |                            |                            |    Dispatch Request
        |                         |                            |                            |
        |                         |                            |                            | 7. Gate Rule DB-004:
        |                         |                            |                            |    If Status != APPROVED
        |                         |                            |                            |    DISPATCH REJECTED!
        |                         |                            |                            |    Else: Generate BOL
```

---

## 3. Edge-Node Store-and-Forward Synchronisation Flow (DFD-03)

This flow illustrates how plant edge nodes maintain autonomous operation and sync to the central server (`TFA-03`):

```
+--------------------+        +-------------------+        +-------------------+        +--------------------+
| Plant Floor Action | -----> | Local Edge SQLite | -----> | Sync Daemon (Edge)| -----> | Central ERP Server |
+--------------------+        +-------------------+        +-------------------+        +--------------------+
          |                             |                            |                            |
          | 1. Post Weighing / Batch    |                            |                            |
          |---------------------------->|                            |                            |
          |                             | 2. Assign UUIDv4 & SeqNo   |                            |
          |                             |    Mark PENDING_SYNC       |                            |
          |                             |                            |                            |
          |                             |                            | 3. Detect WAN Status       |
          |                             |                            |    [Check Ping / Health]   |
          |                             |                            |                            |
          |                             |                            |-- WAN Disconnected ------->| [Fails quietly;
          |                             |                            |                            |  Local ops continue]
          |                             |                            |                            |
          |                             |                            |-- WAN Restored ----------->|
          |                             |                            |                            |
          |                             | 4. Fetch Pending Batch     | 5. POST /api/sync/batch    |
          |                             |<---------------------------|--------------------------->|
          |                             |                            |                            | 6. Deduplicate UUIDs
          |                             |                            |                            |    Validate Signatures
          |                             |                            |                            |    Apply Clearance SoD
          |                             |                            |<---------------------------|
          |                             | 7. Mark 'CENTRAL_ACCEPTED' | 8. 200 OK Sync Confirmed   |
          |                             |<---------------------------|                            |
```
