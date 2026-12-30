# Engineering Standards & Architecture Conventions

**Document Ref**: `DOC-ENG-001`  
**Classification**: Engineering Governance / External Audit Ready  
**Scope**: Codebase conventions, TypeScript typing discipline, transaction boundaries, error management

---

## 1. Naming & Structural Conventions

1. **Directories**:
   - `src/components/`: Modular React components. Use PascalCase filenames (e.g., `ProductionView.tsx`, `AuditTrailView.tsx`).
   - `src/context/`: Domain state management providers.
   - `src/types/`: Formal TypeScript domain interfaces and invariants. No arbitrary types.
   - `src/utils/`: Pure helper functions with deterministic outputs.
   - `tests/`: Automated unit and integration tests. Filenames end in `.test.ts`.

2. **Variables & Constants**:
   - Variables and object properties: `camelCase` (e.g., `netTonnes`, `loaderBucketCount`).
   - Global static definitions, enums, lookup tables: `UPPER_SNAKE_CASE` (e.g., `STANDARD_SHIFTS`, `DOWNTIME_CODES`).
   - React components and TypeScript interfaces/types: `PascalCase` (e.g., `WeighbridgeTicket`, `ProductionViewProps`).

3. **Domain Identifier Taxonomies**:
   - Entities must follow prefix codes:
     - Companies: `COMP_<NAME>` (e.g., `COMP_APEX`)
     - Plants: `PLANT_<LOCATION>_<NN>` (e.g., `PLANT_SOHAR_01`)
     - Lines: `LINE_<NN>` (e.g., `LINE_01` to `LINE_05`)
     - Silos: `SILO_<PROCESS|STORAGE>_<NN>`
     - Batches: `BAT-<YYYY>-<NNNN>`
     - Weighbridge Tickets: `WB-<YYYY>-<NNNNN>`
     - Audit Events: `AUD_<NNN>` or `EVT_<NAME>`

---

## 2. Separation of Concerns & Modular Architecture

The ERP adheres to strict separation between:
1. **Presentation Layer (React Components)**:
   - Stateless or minimally stateful components rendering visual tables, forms, and charts.
   - UI components NEVER directly mutate database records or execute business calculations without invoking Context API operations.
2. **Domain Logic Layer (`ERPContext.tsx`)**:
   - Encapsulates business validation rules (mass conservation, QC gating, clearance validation).
   - Responsible for atomic state transitions and emitting structured audit events.
3. **Data Model Layer (`src/types/erp.ts` & `src/data/initialData.ts`)**:
   - Rigid TypeScript type system enforcing domain invariants at compile time.
4. **Integration & Edge Layer (`SyncManagerView.tsx` & `/api/sync/`)**:
   - Manages asynchronous store-and-forward queues, network failure handling, and idempotent transaction deduplication.

---

## 3. Transaction Integrity & Rollback Rules

1. **All-or-Nothing Mutation Boundaries**:
   - Multi-step operations (e.g., Weighbridge Ticket Generation $\rightarrow$ Stockpile Inventory Increment $\rightarrow$ Audit Log Append) must succeed atomically.
   - If an error occurs at any stage, the transaction must roll back and leave state identical to the pre-transaction state.
2. **Deterministic Mass Conservation**:
   - Physical mass balance must always balance:
     $$\text{Raw Feed (t)} = \text{Finished Packed (t)} + \text{Baghouse Dust Loss (t)} \pm \Delta \text{In-Process Silo Hold-Up (t)}$$
   - Any unexplained mass deficit exceeding $1.5\%$ triggers an automated operational discrepancy flag.

---

## 4. Input Validation & Error Handling Standards

1. **Boundary & Type Validation**:
   - Every input parameter received from forms or API endpoints must be validated against physical bounds (e.g., truck gross weight must be $>0$ and $\le 120\text{ t}$; bearing temperature cannot be $< -20^\circ\text{C}$ or $> 200^\circ\text{C}$).
2. **Defensive Programming**:
   - Always verify that object references and array items exist prior to property access (guards against `TypeError: Cannot read properties of undefined`).
3. **Information Disclosure Prevention**:
   - System error handlers must catch exceptions and display clean, localized business error messages to operators. Internal stack traces, SQL syntax, or internal filesystem paths must NEVER be displayed in the user interface or client response bodies.
