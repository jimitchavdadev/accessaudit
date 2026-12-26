# AccessAudit — Defect Register

| ID | Severity | Affected Feature | Root Cause | Fix Applied | Verification | Status |
|---|---|---|---|---|---|---|
| AA-D01 | P0 | Auth & RBAC | No auth guards on `/api/audit/*` or Swagger | Added `auth.guard.ts` (`AuthGuard`, `@Roles`) & `login-panel.component.ts` | `audit.spec.ts` + `curl` 401 | Resolved |
| AA-D02 | P1 | Validation & 500s | Missing DTO validation & `P2025` handling | Added `validateSnapshotDto` (`400`) and `NotFoundException`/`ConflictException` (`404`/`409`) | `audit.spec.ts` | Resolved |
| AA-D03 | P1 | CORS & Swagger | `origin: '*'` and unconditional Swagger | Restricted `CORS_ORIGINS` and gated Swagger to non-production | `main.ts` | Resolved |
| AA-D04 | P1 | BullMQ Worker | No `@Processor` for `audit-campaigns` | Added `CampaignProcessor` (`WorkerHost`) and enqueued only flagged risks | `app.module.ts` | Resolved |
| AA-D05 | P1 | Data Integrity | `principal @unique` & upsert resetting `REVOKED` to `ACTIVE` | Changed to `@@unique([principal, systemName])`, preserved `status` on update, kept `riskFlag` on revoke | `schema.prisma`, `audit.service.ts` | Resolved |
| AA-D06 | P2 | Risk Evaluation | Substring `.includes()` & dormant masking SoD/excessive | Tokenized comma-separated roles & ordered `SOD_CONFLICT > EXCESSIVE > DORMANT` | `audit.spec.ts` | Resolved |
| AA-D07 | P2 | Frontend UX | Missing `daysInactive` column, error/loading states, generic revoke msg | Added `Inactive` column, `errorMsg`, `loading`, `busy`, `Sign Out` | `accessaudit.spec.ts` | Resolved |
| AA-D08 | P2 | Health & Tests | Health ignored Redis; shallow unit/E2E tests | Added Redis ping to `/api/health`; expanded Jest & Playwright specs | `npm test`, `playwright test` | Resolved |
