# Database Schema Architecture & Referential Integrity

**Document Ref**: `DOC-DB-001`  
**Classification**: Database Architecture / External Audit Ready  
**Target Engines**: PostgreSQL 16+ / SQLite 3.45+ (Edge Store)

---

## 1. Relational Entity-Relationship Model (Core Tables)

```
+--------------------------------+
| companies                      |
+--------------------------------+
| PK company_id VARCHAR(32)      |
|    name VARCHAR(128)           |
|    commercial_reg VARCHAR(64)  |
|    created_at TIMESTAMPTZ      |
+--------------------------------+
               | 1
               |
               | N
+--------------------------------+
| plants                         |
+--------------------------------+
| PK plant_id VARCHAR(32)        |
| FK company_id VARCHAR(32)      |
|    name VARCHAR(128)           |
|    location VARCHAR(128)       |
|    timezone VARCHAR(32)        |
+--------------------------------+
               | 1
               |
               +-------------------------------------------+
               | N                                         | N
+--------------------------------+          +--------------------------------+
| production_lines               |          | silos                          |
+--------------------------------+          +--------------------------------+
| PK line_id VARCHAR(32)         |          | PK silo_id VARCHAR(32)         |
| FK plant_id VARCHAR(32)        |          | FK plant_id VARCHAR(32)        |
|    name VARCHAR(128)           |          |    silo_type (PROCESS|STORAGE) |
|    technology_type VARCHAR(64) |          |    nominal_capacity_tonnes NUM |
|    rated_tonnes_per_hour NUM   |          |    current_level_tonnes NUM    |
+--------------------------------+          +--------------------------------+
               | 1                                         | 1
               |                                           |
               | N                                         | N
+--------------------------------+          +--------------------------------+
| production_batches             |          | weighbridge_tickets            |
+--------------------------------+          +--------------------------------+
| PK batch_id VARCHAR(64)        |          | PK ticket_id VARCHAR(64)       |
| FK line_id VARCHAR(32)         |          | FK plant_id VARCHAR(32)        |
| FK plant_id VARCHAR(32)        |          | FK company_id VARCHAR(32)      |
| FK company_id VARCHAR(32)      |          |    ticket_number VARCHAR(64)   |
|    product_code VARCHAR(32)    |          |    supplier_name VARCHAR(128)  |
|    actual_packed_tonnes NUM    |          |    gross_weight_tonnes NUM     |
|    calculated_mill_tonnes NUM  |          |    tare_weight_tonnes NUM      |
|    qc_status VARCHAR(32)       |          |    net_weight_tonnes NUM       |
|    shift_id VARCHAR(8)         |          |    discrepancy_tonnes NUM      |
|    created_at TIMESTAMPTZ      |          |    created_at TIMESTAMPTZ      |
+--------------------------------+          +--------------------------------+
```

---

## 2. Integrity Constraints & Domain Business Invariants

### Constraint C-01: Weighbridge Mass Conservation
```sql
CONSTRAINT chk_weighbridge_net_weight 
CHECK (ABS(net_weight_tonnes - (gross_weight_tonnes - tare_weight_tonnes)) <= 0.01);
```
Enforces that Net weight is physically equal to Gross minus Tare within the $10\text{ kg}$ resolution of industrial vehicle scales (`REQ-RM-003`).

### Constraint C-02: Ticket Uniqueness
```sql
CONSTRAINT uq_weighbridge_ticket_number 
UNIQUE (ticket_number);
```
Guarantees global uniqueness across all tickets issued at any plant scale (`INT-BR-02`).

### Constraint C-03: Silo Nominal Limits
```sql
CONSTRAINT chk_silo_capacity 
CHECK (current_level_tonnes >= 0.0 AND current_level_tonnes <= nominal_capacity_tonnes);
```
Prevents physical overfill conditions.

### Constraint C-04: Multi-Tenant Partitioning (`DB-AT-01`)
All operational tables must enforce non-nullable foreign keys:
```sql
ALTER TABLE production_batches 
  ADD CONSTRAINT fk_batch_company FOREIGN KEY (company_id) REFERENCES companies(company_id),
  ADD CONSTRAINT fk_batch_plant FOREIGN KEY (plant_id) REFERENCES plants(plant_id);
```

---

## 3. Indexing Strategy for Industrial Query Workloads

| Table | Index Columns | Index Type | Query Objective |
| :--- | :--- | :--- | :--- |
| `production_batches` | `(company_id, plant_id, created_at DESC)` | B-Tree | Rapid tenant-isolated shift report generation |
| `weighbridge_tickets` | `(plant_id, ticket_number)` | Unique B-Tree | Mill gate vehicle lookup and duplicate rejection |
| `downtime_records` | `(line_id, start_timestamp)` | B-Tree | Real-time shift supervisor handover and Pareto analytics |
| `audit_log_entries` | `(timestamp_utc DESC, severity)` | BRIN / B-Tree | High-throughput immutable audit compliance inspection |
