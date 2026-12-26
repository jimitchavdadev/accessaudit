# AccessAudit — Independent Initial Audit Report

**Audit Date:** 2026-12-20 to 2026-12-26  
**Branch Audited:** `dev` (`ee7117a`) -> Remediated on `audit/remediation`

## Executive Summary
Baseline audit of **AccessAudit** revealed critical security, data-integrity, and reliability defects:
- **P0 Unauthenticated API & Swagger:** All `/api/audit/*` endpoints and `/api/docs` were unauthenticated with `origin: '*'`.
- **P1 Unhandled 500 Crashes:** Missing `roles` caused `TypeError` (`500`) in `evaluateIdentityRisk`; missing `:id` on `/revoke` threw unhandled Prisma `P2025` (`500`).
- **P1 Dead BullMQ Queue:** `audit-campaigns` queue had no `@Processor` consumer, causing jobs to pile up in Redis.
- **P1 Revocation Bypass & Flawed Unique Constraint:** Re-ingesting a `REVOKED` principal silently reset `status: 'ACTIVE'`, `revokeAccess` erased `riskFlag: 'NONE'`, and `principal @unique` prevented tracking one principal across multiple systems.
- **P2 UI & Test Gaps:** `daysInactive` was hidden from the table, `AppComponent` lacked error/loading handling, and tests never exercised endpoints, persistence, or revocation.
