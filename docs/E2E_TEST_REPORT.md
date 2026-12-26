# AccessAudit — E2E Test Report

## Test Environment
- Backend: NestJS + Prisma + BullMQ (`127.0.0.1:14704`) + PostgreSQL 16 (`16104`) + Redis 7 (`17004`)
- Frontend: Angular dev server (`http://127.0.0.1:13704`)
- Browser: Headless Chromium via Playwright (`accessaudit/frontend/e2e/accessaudit.spec.ts`)

## Executed Scenarios
1. **Authentication:** Signed in as `admin` (`AdminPass#2026`), verified `Privilege Review Campaign` table loaded.
2. **SoD Snapshot Evaluation:** Submitted `e2e-<ts>@corp.local`, `ERP-Test`, `CREATE_VENDOR,APPROVE_PAYMENT`, `15`; verified `risk=SOD_CONFLICT`.
3. **Reload Persistence:** Reloaded page and verified `SOD_CONFLICT` row persisted in PostgreSQL.
4. **Access Revocation:** Clicked `Revoke`, verified `REVOKED` status persisted.
5. **Adversarial API Checks:** Unauthenticated `GET /api/audit/overview` returned `401`.

## Results
- Backend Jest Tests: **4 passed** (`test/audit.spec.ts`)
- Playwright E2E: **1 passed** (`8.4s`)
