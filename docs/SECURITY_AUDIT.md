# AccessAudit — Security Audit

## Verified Controls (Post-Remediation)
- **Authentication & RBAC:** `AuthGuard` enforces HMAC-SHA256 bearer tokens on `/api/audit/*`; `ADMIN` role required for `/revoke`.
- **CORS & Docs:** CORS restricted to `CORS_ORIGINS`; Swagger disabled when `NODE_ENV=production`.
- **Input Validation:** `validateSnapshotDto` enforces non-empty bounded strings and `daysInactive` in `[0, 36500]`.
- **Data Integrity:** `REVOKED` accounts cannot be silently reactivated via snapshot re-ingestion; `riskFlag` is preserved on revocation.

## Unresolved / Out-of-Scope Production Risks
- Enterprise connectors (AWS/Okta/GitHub) are not integrated; snapshots are ingested via API/UI.
- Dev credentials and Redis without password in `docker-compose.yml` should be hardened for production.
