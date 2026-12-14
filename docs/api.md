# PulseWA Cloud — API Reference

Machine-readable OpenAPI 3.1 specification is available at [`docs/openapi.json`](./openapi.json).

## Authentication & Tenant Context
- Protected `/api/*` endpoints require `Authorization: Bearer <HS256 JWT>`.
- Non-Super-Admin requests carrying a mismatched `X-Tenant-Id` header are rejected with `403 Forbidden`.
- All tenant database queries run inside `withTenantTransaction(req.auth.tenantId)` with PostgreSQL RLS active.

## Endpoints Summary
- `GET /api/health` — Database latency, queue stats, migration count, Graph API version
- `POST /api/auth/workspace-session` — Development persona session token issuer (disabled in production)
- `GET /api/overview` — Super Admin platform summary or tenant-scoped dashboard KPIs
- `GET /api/whatsapp/accounts` — Tenant WABAs & phone numbers (encrypted tokens strictly omitted)
- `POST /api/whatsapp/embedded-signup` — Meta Tech Provider OAuth code exchange & encrypted WABA onboarding
- `POST /api/whatsapp/numbers/:id/register` — 6-digit PIN Meta phone registration
- `POST /api/whatsapp/accounts/:id/sync-templates` — Sync Meta templates into PostgreSQL
- `POST /api/whatsapp/send/template` — Send `APPROVED` template message (returns `202 Accepted` with `wamid`)
- `POST /api/whatsapp/send/media` — Send HTTPS image, `.pdf` document, or video
- `GET /api/campaigns`, `POST /api/campaigns`, `POST /api/campaigns/:id/pause`, `POST /api/campaigns/:id/resume`, `POST /api/campaigns/worker/drain`
- `POST /api/imports/presign`, `POST /api/imports/preview`, `POST /api/imports/execute`, `GET /api/imports`, `GET /api/imports/:id/failed-csv`
- `GET /api/chatbot/flows`, `PUT /api/chatbot/flows/:id/nodes`, `GET /api/conversations`, `POST /api/conversations/:id/automation`, `POST /api/conversations/:id/reply`
- `GET /api/webhooks/meta` — Meta `hub.challenge` verification
- `POST /api/webhooks/meta` — HMAC-SHA256 verified delivery status & inbound message webhook
- `GET /api/database/introspect`, `POST /api/database/verify-rls` — Live PostgreSQL schema & RLS verifier
- `GET /api/audit/report` — Live 20-point security & reliability audit + 50k recipient benchmark
