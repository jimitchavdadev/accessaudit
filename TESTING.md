# AccessAudit — Testing Guide

- Backend Jest: `cd backend && npm run lint && npm run build && npm test` (4 unit tests covering policy rules, DTO validation, auth tokens, and revocation/re-ingest persistence)
- Frontend Build & E2E: `cd frontend && NG_CLI_ANALYTICS=false npm run build && npx playwright test --reporter=list` (1 full-stack Playwright E2E test covering login, SoD evaluation, reload persistence, and revocation)
