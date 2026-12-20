# Development and Setup — AccessAudit: Enterprise Permission Auditor (S04)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. Environment Variables (`.env.example`)
- `POSTGRES_USER`
- `POSTGRES_PASSWORD`
- `POSTGRES_DB`
- `DATABASE_URL`
- `REDIS_HOST`
- `REDIS_PORT`
- `API_PORT`
- `WEB_PORT`

## 2. Setup Instructions (from `README.md`)
# AccessAudit — Enterprise Permission Auditor

AccessAudit (`S04`) audits identity snapshots across enterprise connectors, flags dormant accounts (`>= 90` days inactive), Segregation-of-Duties (SoD) conflicts, and excessive admin privileges, queues BullMQ review campaigns, and supports access revocation.

## Quick Start

1. Start PostgreSQL and Redis:
   ```bash
   cp .env.example .env
   docker compose -f docker-compose.yml -f docker-compose.host.yml up -d
   ```
2. Setup & run NestJS backend (`http://127.0.0.1:14704`, OpenAPI at `/api/docs`):
   ```bash
   set -a && source .env && set +a
   cd backend && npm install && npx prisma generate && npx prisma db push && npm run prisma:seed && npm run build && npm start
   ```
3. Setup & run Angular frontend (`http://127.0.0.1:13704`):
   ```bash
   cd frontend && npm install && npm start
   ```

