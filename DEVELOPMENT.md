# Industrial Minerals ERP — Development Guide

This guide provides instructions for setting up, developing, testing, and verifying the Industrial Minerals ERP platform on local development workstations.

---

## 1. Prerequisites

- **Node.js**: `v20.18.0 LTS` or higher
- **npm**: `v10.8.0` or higher
- **Git**: `2.34+`
- **Modern Browser**: Chrome, Edge, Firefox, or Safari with WebGL & modern ES module support

Verify your environment:
```bash
node -v
npm -v
git --version
```

---

## 2. Setup & Installation

Clone the repository and install dependencies:
```bash
git clone https://github.com/MohamedMahmoudElSayed/Industrial-minerals-ERP-system-.git
cd Industrial-minerals-ERP-system-

# Install npm packages
npm install
```

---

## 3. Configuration Management

Copy the example environment configuration:
```bash
cp .env.example .env.local
```

### Environment Variables Overview
| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `NODE_ENV` | Application execution environment | `development` |
| `PORT` | Local dev server port | `3000` |
| `VITE_APP_NAME` | Display title for ERP interface | `Industrial Minerals ERP` |
| `VITE_ENABLE_AUDIT_LOGGING`| Enable full client audit telemetry | `true` |
| `VITE_DEFAULT_TENANT` | Default company tenant ID | `COMP_APEX` |
| `VITE_DEFAULT_PLANT` | Default plant node ID | `PLANT_SOHAR_01` |

> **Security Warning**: Never populate `.env` files with production cryptographic keys, real database credentials, or plain-text service passwords.

---

## 4. Development Workflow & Commands

### Running the Development Server
```bash
npm run dev
```
The application will launch on `http://localhost:3000`.

### Running Automated Audit Tests
The test suite utilizes the native Node.js test runner (`node:test`) and TypeScript loader (`tsx`). It executes all 9 domain suites covering 23 audit invariants:
```bash
npm test
```

To run a specific test suite in isolation:
```bash
npx tsx --test tests/qc-gating.test.ts
```

### Type Checking & Build Verification
```bash
npm run build
```

### Static Analysis & Linting
```bash
npm run lint
```

---

## 5. Coding Standards & Architectural Boundaries

1. **TypeScript Strictness**:
   - Explicit types for all exported entities, state variables, and component properties.
   - Avoid `any`. Use discriminated unions for polymorphic messages and states (e.g., `SyncState`, `DowntimeCategory`).

2. **Error Boundary & Exception Handling**:
   - Wrap async operations in try/catch blocks.
   - Never suppress errors silently without emitting structured diagnostic logs.
   - Sanitize all error logs: never print full stack traces, credentials, or session tokens to client consoles.

3. **Domain Invariant Preservation**:
   - When modifying production line calculations or silo allocations, ensure tests in `tests/production-reconciliation.test.ts` continue to pass.
   - When modifying weighbridge data structures, ensure tests in `tests/weighbridge-mass-balance.test.ts` continue to pass.
   - When modifying QC approval logic, verify `tests/qc-gating.test.ts`.

---

## 6. Pre-Commit Verification Checklist

Before pushing changes or submitting a Pull Request:
- [ ] `npm test` passes with 23/23 tests green.
- [ ] `npm run build` succeeds without TypeScript compiler errors.
- [ ] `npm run lint` reports zero errors.
- [ ] No uncommitted scratch files or real secrets in git status.
