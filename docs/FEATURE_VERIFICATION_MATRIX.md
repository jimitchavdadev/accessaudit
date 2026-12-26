# AccessAudit — Feature Verification Matrix

| Feature | Requirement | UI | Backend | Database | Tests | Verification | Result | Evidence | Remediation |
|---|---|---|---|---|---|---|---|---|---|
| Authentication & RBAC | Reviewer/Admin login; Admin-only revoke | `login-panel.component.ts` | `POST /api/auth/login`, `auth.guard.ts` | Dev/env users | `audit.spec.ts` | Unauth returns 401; login issues bearer token | Pass | `audit.spec.ts`, `accessaudit.spec.ts` | Added `auth.guard.ts` & `LoginPanelComponent` |
| Health Check | Verify Postgres + Redis | N/A | `GET /api/health` | `identitySnapshot.count()` + Redis ping | Live `curl` | Returns 200 `{status: 'ok', redis: 'ok'}` | Pass | `audit.controller.ts` | Added Redis ping & `503` on failure |
| Snapshot Ingestion & Risk Rules | Validate DTO, evaluate SoD/Excessive/Dormant, preserve REVOKED | `app.component.ts` form | `POST /api/audit/snapshots`, `dto.ts` | `IdentitySnapshot` (`@@unique([principal, systemName])`) | `audit.spec.ts`, `accessaudit.spec.ts` | E2E submit + reload persistence | Pass | `audit.spec.ts`, `accessaudit.spec.ts` | Added `validateSnapshotDto`, token parsing, compound unique |
| BullMQ Campaign Worker | Consume `audit-campaigns` jobs | N/A | `campaign.processor.ts` | Redis BullMQ | Backend startup & ingest | Worker registered & processes flagged jobs | Pass | `campaign.processor.ts` | Implemented `@Processor('audit-campaigns')` |
| Access Revocation | Admin revokes active flagged identity | `Revoke` button | `POST /api/audit/identities/:id/revoke` | `IdentitySnapshot` | `audit.spec.ts`, `accessaudit.spec.ts` | Missing ID -> 404; duplicate -> 409; UI persists REVOKED | Pass | `accessaudit.spec.ts` | Added `404`/`409`, preserved `riskFlag` |
