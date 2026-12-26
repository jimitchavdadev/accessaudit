# AccessAudit — Remediation Report

## Changes Made
1. **`backend/src/auth.guard.ts`, `dto.ts`, `campaign.processor.ts` (new):** Added bearer token auth + RBAC, strict DTO validation, and BullMQ worker.
2. **`backend/src/audit.service.ts` & `audit.controller.ts`:** Fixed role tokenization/precedence, preserved `REVOKED` status on re-ingest, added `404`/`409` on revoke, and added Redis ping to `/api/health`.
3. **`backend/prisma/schema.prisma`:** Replaced `@unique` on `principal` with `@@unique([principal, systemName])` and added `updatedAt`.
4. **`backend/src/main.ts` & `docker-compose.yml`:** Restricted CORS, gated Swagger, parameterized Postgres env, and added `aa_pgdata` volume.
5. **`frontend/src/app/login-panel.component.ts` & `app.component.ts`:** Added login UI, `Inactive` column, error/loading states, and `Sign Out`.
6. **`backend/test/audit.spec.ts` & `frontend/e2e/accessaudit.spec.ts`:** Added unit tests for validation/auth/service rules and full-stack E2E revocation test.
