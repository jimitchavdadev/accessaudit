# Codebase Guide — AccessAudit: Enterprise Permission Auditor (S04)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. Directory & File Inventory
Total tracked source/config files (excluding `node_modules`, `.next`, `.git`, build caches): **33**

```text
.env
.env.example
.gitignore
CHANGELOG.md
PROJECT_STATUS.md
README.md
TESTING.md
docker-compose.host.yml
docker-compose.yml
backend/jest.config.js
backend/nest-cli.json
backend/package-lock.json
backend/package.json
backend/tsconfig.build.json
backend/tsconfig.json
backend/prisma/schema.prisma
backend/prisma/seed.ts
backend/src/app.module.ts
backend/src/audit.controller.ts
backend/src/audit.service.ts
backend/src/main.ts
backend/src/prisma.module.ts
backend/test/audit.spec.ts
frontend/angular.json
frontend/package-lock.json
frontend/package.json
frontend/playwright.config.ts
frontend/tsconfig.app.json
frontend/e2e/accessaudit.spec.ts
frontend/src/index.html
frontend/src/main.ts
frontend/src/styles.css
frontend/src/app/app.component.ts
```

## 2. Entry Points & Key Files
- **Frontend entry/pages:**
- `frontend/src/app/app.component.ts`
- **Test suites:**
- `backend/test/audit.spec.ts`
- `frontend/e2e/accessaudit.spec.ts`

## 3. Dependency Management
- **Backend packages:** @nestjs/bullmq, @nestjs/cli, @nestjs/common, @nestjs/core, @nestjs/platform-express, @nestjs/swagger, @prisma/client, @types/jest, @types/node, bullmq, jest, prisma, reflect-metadata, rxjs, ts-jest, tsx, typescript
- **Frontend packages:** @angular-devkit/build-angular, @angular/cli, @angular/common, @angular/compiler, @angular/compiler-cli, @angular/core, @angular/forms, @angular/platform-browser, @playwright/test, rxjs, tslib, typescript, zone.js
