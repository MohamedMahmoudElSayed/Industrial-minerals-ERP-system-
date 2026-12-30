# Deployment & Operational Staging Procedure

**Document Ref**: `DOC-DEP-001`  
**Classification**: DevOps & Deployment Governance / Tier-1  
**Target Environments**: Plant Edge Appliance / Central Cloud Cluster

---

## 1. Multi-Target Deployment Architecture

The Industrial Minerals ERP is architected for two concurrent deployment targets:
1. **Central Enterprise Cloud Instance**:
   - Aggregates multi-plant operational data.
   - Hosts group-level financial ledgers, purchasing, and executive analytics.
   - Managed via standard container orchestration (Kubernetes / Docker Compose).
2. **Plant Edge Node Appliance**:
   - Ruggedized industrial PC located inside the plant electrical substation.
   - Operates autonomous local weighbridge and packaging data capture during WAN outages.
   - Uses local SQLite append ledger and syncs upstream via HTTPS store-and-forward.

---

## 2. Release & Staging Workflow

```
[Git Feature Branch] 
         |
         v
[CI Automated Gates: Build + Lint + Test (23/23 Pass)]
         |
         v
[Staging Pre-Release Sandbox (Automated DB Migration & Seed)]
         |
         v
[Lead Architect & Plant QA Sign-Off (Dual Key)]
         |
         v
[Rolling Blue-Green Central Deployment] ---> [Edge Appliance Over-The-Air Update]
```

---

## 3. Production Release Checklist

Before initiating production deployment:
1. **Database Snapshot**: Execute pre-migration snapshot and record 64-character SHA-256 hash (`TFA-05`).
2. **CI Pipeline Green**: Verify that `.github/workflows/ci.yml` and `security.yml` passed without warnings.
3. **Environment Secrets**: Verify that `.env.production` contains all necessary operational variables without committed test keys.
4. **Edge Node Health Check**: Confirm all plant edge gateways have completed prior sync batches with zero uncommitted transactions.
5. **Zero Downtime Migration**: Ensure backward-compatible database schema migrations.
