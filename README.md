# AccessAudit

**Enterprise Permission Auditor — Segregation of Duties (SoD), Dormant Accounts & Access Revocation**

AccessAudit is a NestJS + Angular 19 platform for ingesting identity snapshots across target systems, evaluating Segregation of Duties (SoD) conflicts, excessive privileges, and dormant accounts, queuing flagged review jobs through BullMQ + Redis, and revoking risky access in PostgreSQL.

---

## Table of Contents

- [Problem Statement & Value Proposition](#problem-statement--value-proposition)
- [Key Capabilities](#key-capabilities)
- [Application Screenshots & Visual Evidence](#application-screenshots--visual-evidence)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Major Workflows](#major-workflows)
- [Database & Data Model](#database--data-model)
- [API Overview](#api-overview)
- [Authentication & Security](#authentication--security)
- [Project Structure](#project-structure)
- [Local Setup & Running](#local-setup--running)
- [Automated Tests & Verification Results](#automated-tests--verification-results)
- [Known Limitations & Roadmap](#known-limitations--roadmap)
- [Documentation Index](#documentation-index)
- [Contributing](#contributing)

---

## Problem Statement & Value Proposition

Manual periodic access reviews miss toxic role combinations (`CREATE_VENDOR` + `APPROVE_PAYMENT`), stale accounts (`>= 90` days inactive), and standing `ADMIN_FULL` entitlements. AccessAudit evaluates tokenized role snapshots deterministically, tracks identities per `(principal, systemName)` pair, preserves `REVOKED` status across re-ingestion, and processes flagged review campaigns asynchronously via BullMQ.

---

## Key Capabilities

- **Authenticated Reviewer & Admin Console:** HMAC-SHA256 bearer auth (`POST /api/auth/login`) with `REVIEWER` and `ADMIN` roles (`AuthGuard`).
- **Tokenized Policy Engine (`evaluateIdentityRisk`):** Evaluates comma-separated role tokens in precedence order: `SOD_CONFLICT` > `EXCESSIVE` (`ADMIN_FULL`) > `DORMANT` (`daysInactive >= 90`) > `NONE`.
- **BullMQ Campaign Worker (`CampaignProcessor`):** Enqueues `policy-evaluated` jobs for flagged risks and processes them via `@Processor('audit-campaigns')`.
- **Non-Bypassable Revocation:** `POST /api/audit/identities/:id/revoke` (`ADMIN` only) marks status `REVOKED` while preserving `riskFlag`, returns `404`/`409` on missing or duplicate IDs, and snapshot re-ingestion preserves `REVOKED` status.

---

## Application Screenshots & Visual Evidence

| Screenshot | What It Demonstrates | Verification |
|---|---|---|
| [login.png](docs/assets/screenshots/login.png) | Auditor authentication gate before accessing identity campaign | Verified via `audit.spec.ts` & `curl` (`401` unauth) |
| [dashboard.png](docs/assets/screenshots/dashboard.png) | KPI cards, Privilege Review Campaign table (with `Inactive` days), and snapshot form | Verified via `accessaudit.spec.ts` |
| [workflow-completed.png](docs/assets/screenshots/workflow-completed.png) | SoD snapshot evaluated (`SOD_CONFLICT`) and revoked (`REVOKED`) | Verified across `page.reload()` in `accessaudit.spec.ts` |
| [mobile-dashboard.png](docs/assets/screenshots/mobile-dashboard.png) | Responsive mobile layout (`390x844`) | Verified in headless Chromium |

### Login & Dashboard
![AccessAudit Login](docs/assets/screenshots/login.png)
![AccessAudit Dashboard](docs/assets/screenshots/dashboard.png)

### SoD Evaluation & Revocation Workflow
![AccessAudit Workflow Completed](docs/assets/screenshots/workflow-completed.png)
![AccessAudit Mobile Dashboard](docs/assets/screenshots/mobile-dashboard.png)

---

## Technology Stack

- **Frontend:** Angular 19 (standalone components), TypeScript
- **Backend:** NestJS 10, Prisma 5, BullMQ 5 (`@nestjs/bullmq`), Swagger (`@nestjs/swagger` in non-prod)
- **Datastores:** PostgreSQL 16, Redis 7
- **Testing:** Jest, Playwright (Chromium E2E)

---

## System Architecture

```mermaid
flowchart LR
  UI["Angular 19 SPA (127.0.0.1:13704)"] -->|"Bearer JWT + JSON"| API["NestJS API (127.0.0.1:14704)"]
  API --> GUARD["AuthGuard & DTO Validation"]
  API --> DB[("PostgreSQL 16 (127.0.0.1:16104)")]
  API -->|"audit-campaigns"| REDIS[("Redis 7 (127.0.0.1:17004)")]
  REDIS --> WORKER["CampaignProcessor (@Processor)"]
```

---

## Major Workflows

1. **Authenticate:** Sign in as `admin` or `reviewer` (`POST /api/auth/login`).
2. **Ingest & Evaluate Snapshot:** Submit principal email, system name, comma-separated roles, and days inactive (`POST /api/audit/snapshots`). Flagged accounts enqueue a BullMQ `policy-evaluated` job.
3. **Revoke Access:** `ADMIN` clicks **Revoke** (`POST /api/audit/identities/:id/revoke`), setting `status = 'REVOKED'` while retaining the historical `riskFlag`.

---

## Database & Data Model

Defined in `backend/prisma/schema.prisma`:
- **`IdentitySnapshot`:** `id`, `principal`, `systemName`, `roles`, `daysInactive`, `riskFlag`, `status`, `updatedAt`, with compound unique constraint `@@unique([principal, systemName])`.

---

## API Overview

| Method & Path | Auth | Purpose |
|---|---|---|
| `POST /api/auth/login` | Public | Issue bearer token (`admin` / `reviewer`) |
| `GET /api/health` | Public | Verify PostgreSQL & Redis connectivity (`200` / `503`) |
| `GET /api/audit/overview` | Bearer | Metrics and identity snapshots |
| `POST /api/audit/snapshots` | `REVIEWER`, `ADMIN` | Validate DTO (`400`), evaluate risk, upsert, enqueue BullMQ job |
| `POST /api/audit/identities/:id/revoke` | `ADMIN` | Mark identity `REVOKED` (`404` missing, `409` already revoked) |

---

## Authentication & Security

- `AuthGuard` protects all `/api/audit/*` routes; CORS is restricted via `CORS_ORIGINS`.
- Swagger UI (`/api/docs`) is disabled when `NODE_ENV=production`.
- `validateSnapshotDto` enforces bounded strings and `daysInactive` in `[0, 36500]`.

---

## Project Structure

```text
accessaudit/
├── backend/
│   ├── prisma/{schema.prisma,seed.ts}
│   ├── src/{app.module.ts,audit.controller.ts,audit.service.ts,auth.guard.ts,campaign.processor.ts,dto.ts,main.ts,prisma.module.ts}
│   └── test/audit.spec.ts
├── frontend/
│   ├── src/app/{app.component.ts,login-panel.component.ts}
│   └── e2e/accessaudit.spec.ts
├── docs/
├── docker-compose.yml
└── docker-compose.host.yml
```

---

## Local Setup & Running

### 1. Start PostgreSQL & Redis
```bash
docker compose up -d
# On hosts without Docker bridge veth support:
docker compose -f docker-compose.yml -f docker-compose.host.yml up -d
```

### 2. Push Schema, Seed & Start Backend (`127.0.0.1:14704`)
```bash
cd backend
npm ci
set -a && source ../.env && set +a
npx prisma db push && npm run prisma:seed
npm run build && npm start
```

### 3. Start Frontend (`127.0.0.1:13704`)
```bash
cd frontend
npm ci
npm start
```
Default local credentials: `admin` / `AdminPass#2026` (or `reviewer` / `ReviewerPass#2026`).

---

## Automated Tests & Verification Results

- **Backend Jest:** `cd backend && npm run lint && npm run build && npm test` -> **4 passed** (`16.4s`).
- **Frontend Build:** `cd frontend && npx tsc --noEmit -p tsconfig.app.json && npm run build` -> **passed**.
- **Playwright E2E:** `cd frontend && npx playwright test --reporter=list` -> **1 passed** (`8.4s`).
- **Adversarial API Check:** Unauthenticated `GET /api/audit/overview` returns `401`.

---

## Known Limitations & Roadmap

- External SaaS connectors (AWS IAM, Okta, GitHub) are not implemented; snapshots enter via API/UI or `seed.ts`.
- Uses `prisma db push` rather than versioned `prisma/migrations/` and unauthenticated local Redis.

---

## Documentation Index

- [AUDIT_REPORT.md](docs/AUDIT_REPORT.md) · [FEATURE_VERIFICATION_MATRIX.md](docs/FEATURE_VERIFICATION_MATRIX.md)
- [DEFECT_REGISTER.md](docs/DEFECT_REGISTER.md) · [E2E_TEST_REPORT.md](docs/E2E_TEST_REPORT.md)
- [SECURITY_AUDIT.md](docs/SECURITY_AUDIT.md) · [CODE_QUALITY_REPORT.md](docs/CODE_QUALITY_REPORT.md)
- [REMEDIATION_REPORT.md](docs/REMEDIATION_REPORT.md) · [FINAL_QUALITY_REPORT.md](docs/FINAL_QUALITY_REPORT.md)
- [TESTING.md](TESTING.md)

---

## Contributing

1. Branch from `dev` and keep source files `<= 200` lines.
2. Run `npm test`, `npm run build`, and `npx playwright test` before opening a PR.

## License

Copyright 2026 Jimit Chavda. Licensed under the [Apache License, Version 2.0](LICENSE).
