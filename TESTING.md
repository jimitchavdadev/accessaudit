# AccessAudit — Testing Guide

- Backend Jest: `cd backend && npm run lint && npm run build && npm test` (`1 passed`)
- Frontend Build & E2E: `cd frontend && NG_CLI_ANALYTICS=false npm run build && npx playwright test --reporter=list` (`1 passed (1.1s)`)
