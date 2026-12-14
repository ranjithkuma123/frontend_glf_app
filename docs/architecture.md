# PulseWA Cloud — System Architecture & Phased Implementation Plan

## 1. Platform Target & Capacity Budget
- **Throughput Target**: 50,000+ WhatsApp messages/day across all connected business tenants.
- **Dispatch Profile**: 5–10 jobs/sec initial sustained rate per phone number (36,000 messages/hour per active phone number), scaling horizontally via BullMQ workers and per-phone token buckets respecting Meta Cloud API throughput tiers (`TIER_1K` → `TIER_100K` → Unlimited).
- **Strict Multi-Tenancy**: Enforced simultaneously at the API layer (signed HS256 JWT + tenant mismatch checks), Application Service layer (`withTenantTransaction(tenantId)`), Storage layer (`tenants/{tenantId}/...`), Socket.IO layer (`tenant:{tenantId}` rooms), and Database layer (**PostgreSQL Row Level Security with `FORCE ROW LEVEL SECURITY` and `NOBYPASSRLS` role `app_tenant_user`**).

## 2. Core Data Flows
- **Multi-Tenant ERD**: 26 normalized UUID-keyed tables with monthly range partitioning on `messages`, `message_status_events`, `webhook_events`, and `audit_logs`.
- **Campaign Execution Pipeline**:
  1. Business Admin creates campaign with approved template + contact groups.
  2. Preparation engine validates `consent_status = 'opted_in'`, excludes `opt_outs`, deduplicates `phone_e164`, and checks daily subscription quota.
  3. Transactional write inserts `campaign_recipients` (`status = 'pending'`) as a durable database outbox.
  4. Reconciler enqueues jobs into BullMQ (`Redis`) with deterministic `jobId`.
  5. Fair round-robin scheduler + per-phone rate limiter dispatches to workers.
  6. Worker claims row atomically (`pending/queued -> sending`), calls Meta Cloud API, persists `wamid` with `status = 'accepted'` (**never** marks `delivered` on API accept).
  7. Transient timeouts / Meta 429 (`130429`, `131048`) back off and retry exponentially; exhausted jobs route to Dead-Letter Queue (`dlq`).
  8. Signed Meta Webhooks (`X-Hub-Signature-256`) update `delivered`, `read`, or `failed` and push live Socket.IO events.
- **Inbound Chatbot Pipeline**:
  1. Customer message arrives at `POST /api/webhooks/meta`.
  2. HMAC-SHA256 verified over raw body & deduplicated via SHA-256 `event_hash`.
  3. Tenant & WhatsApp number resolved -> conversation upserted -> 24-hour customer service window refreshed.
  4. Opt-out keywords (`STOP`, `UNSUBSCRIBE`, `CANCEL`) processed first unconditionally.
  5. Human handover pause (`automation_paused = true`) respected immediately.
  6. Flow graph traversed with cycle detection & `max_hops_per_turn` loop guard (Welcome, Pricing List, Business Hours branch, Support Ticket, Human Agent handover, Fallback).

## 3. Phased Implementation Roadmap
- **Phase 1 — Monorepo & Foundation**: Folder structure, Zod env validation, Pino secret-redacting logger, Docker Compose (PostgreSQL 16 + Redis 7), Terraform S3 security, `/api/health`, OpenAPI 3.1.
- **Phase 2 — PostgreSQL Database & RLS**: 26 normalized tables, UUID PKs, monthly partitions, composite/partial indexes, UP/DOWN migrations, dev seeds, automated cross-tenant RLS isolation test suite.
- **Phase 3 — Official Meta WhatsApp Cloud API**: Embedded Signup token exchange, AES-256-GCM AAD token encryption, phone registration, template sync, approved-only sending, text/image/PDF/video messages, webhook challenge & HMAC verification.
- **Phase 4 — Bulk Campaign Engine**: Consent/opt-out/duplicate filtering, transactional outbox, DB-to-queue reconciliation, fair multi-tenant scheduling, per-phone rate limiter, pause/resume, retries, DLQ, 50k preparation tests.
- **Phase 5 — Bulk Contact Import**: Private S3 presigned URLs, MIME/size/magic-byte & antivirus scan, XLSX/XLS/CSV parsing, formula-injection sanitization, E.164 normalization, strict non-automatic marketing consent, failed-row CSV download.
- **Phase 6 — Multi-Tenant Chatbot & Visual Flow Builder**: Keyword/button/list rules, business hours, 24h customer service window enforcement, human takeover pause, infinite loop prevention, visual flow editor.
- **Phase 7 — Pre-Production Security & Load Audit**: 20-point audit matrix (`PASS`/`FAIL`/`BLOCKED`/`FIX REQUIRED`) + 50,000-recipient load & failover test suite.
