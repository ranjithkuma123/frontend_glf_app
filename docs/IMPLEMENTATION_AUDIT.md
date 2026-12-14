# PulseWA Cloud — Phase 0 Implementation Audit & Prioritized Repair Plan

**Audit Date**: 2026-12-12  
**Audit Scope**: Full source-code verification of `package.json`, frontend (`frontend/src/*`, `src/*`), backend (`backend/src/*`, `server.ts`), database (`backend/src/database/*`, `src/db/*`), queues/workers, Meta Cloud API integration, webhooks, contact imports, S3 storage, chatbot, subscriptions/billing, Docker, Terraform, ECS, environment config, tests, and prior audit reports.  
**Methodology**: Every finding below was verified directly against source files and live execution paths. Earlier documentation claims (such as `PASS` ratings in `docs/security-and-load-audit.md`) were **not** trusted where underlying code uses in-memory simulations.

---

## 1. Executive Summary & Honest Acceptance Criteria Matrix

**Overall Production Readiness Verdict**: **NOT READY FOR PRODUCTION**

While the existing codebase has a strong modular layout, clean React SaaS dashboard, well-structured 26-table SQL schema with RLS policies, safe zero-dependency OOXML/CSV import parser, and 18 passing local tests, **critical infrastructure layers are currently simulated in memory or split across two implementations**:

| Acceptance Criterion | Current Status | Code-Verified Evidence |
|---|---|---|
| Real PostgreSQL persistence works for core app | **FAIL** | `backend/src/database/connection.ts` hardcodes `new PGlite('memory://')`; `PGHOST`/`PGUSER`/`DB_DRIVER=postgres` are ignored. Only `/api/cloudsql/*` uses `pg.Pool` (`src/db/index.ts`). |
| No accidental production memory database fallback | **FAIL** | `getSharedDatabase()` unconditionally creates `new Database('memory://')` even when `NODE_ENV=production`. |
| Redis and BullMQ actually operate | **FAIL** | `bullmq` and `ioredis` are not installed; `backend/src/queues/campaign.queue.ts` uses in-memory JS `Map`/`Set`/arrays. |
| API and worker processes share infrastructure | **FAIL** | Both `server.ts` and `backend/src/workers/message.worker.ts` call `getSharedDatabase()` (`memory://`) and `sharedCampaignQueue` (in-process `Map`), so separate containers cannot see each other's data or jobs. |
| Tenant isolation verified on real PostgreSQL | **FAIL** | `rls-tenant-isolation.test.ts` proves RLS on PGlite, not against a live PostgreSQL server/RDS instance with a pooled `pg` connection and non-superuser role. |
| Authentication is consistent | **FAIL** | Split between Firebase Auth (`src/middleware/auth.ts`) and custom HS256 JWT persona switcher (`backend/src/middleware/tenantContext.ts`). Core dashboard pages still use persona-switcher JWTs. |
| No development persona auth in production | **FAIL** | `WorkspaceContext.tsx` calls `/api/auth/workspace-session` on load; real login/session flow is not yet wired to core tenant routes. |
| WhatsApp tokens are encrypted | **PASS (Dev) / BLOCKED (Prod KMS)** | AES-256-GCM with `tenantId` AAD is implemented in `crypto.service.ts`; AWS Secrets Manager / KMS key management is not yet provisioned. |
| Meta webhooks are verified | **PASS (Logic) / FAIL (Async & Ordering)** | Timing-safe `GET` challenge and `POST X-Hub-Signature-256` HMAC verification work, but webhooks run synchronously in HTTP request path and lack out-of-order status downgrade protection. |
| Duplicate jobs cannot cause duplicate sends | **PASS (Single-node) / NOT TESTED (Multi-worker PG+Redis)** | Atomic SQL `UPDATE ... WHERE status IN ('pending','queued')` + unique `(tenant_id, idempotency_key)` exist; must be re-verified on real PostgreSQL + BullMQ workers. |
| Campaign state survives restarts | **FAIL** | In-memory PGlite and in-memory queue wipe state on container restart. |
| Campaign retries & DLQ work | **FAIL (Production Queue)** | Works in unit tests on in-memory `CampaignQueueBroker`, not persisted in Redis/BullMQ. |
| Opt-out & consent enforcement works | **PASS (Logic)** | Enforced in `import.service.ts`, `campaign.service.ts`, `whatsapp.service.ts`, and `chatbot.service.ts` (`STOP` keyword). |
| Template policy & 24h CSW enforcement works | **PASS (Logic) / BLOCKED (Live Meta)** | Unapproved templates and expired 24h CSW free-form messages are rejected in code; live Meta Tech Provider App Review is external (`BLOCKED`). |
| Contact import works | **PASS (Logic) / FAIL (S3 persistence)** | Zero-dependency `.xlsx`/CSV parser, E.164 normalization, EICAR/PE/ELF scan, and formula sanitization pass; file storage uses in-memory `sandboxStore` Map. |
| Private S3 uploads work | **FAIL / BLOCKED** | `s3.service.ts` fabricates non-SigV4 URLs with `JWT_SECRET` and stores buffers in memory; `@aws-sdk/client-s3` is not installed and AWS bucket is not deployed. |
| Customer SaaS billing separate from Meta charges | **FAIL** | Only static seeded `subscriptions` rows exist; missing plans, billing history, expiry transitions, upgrade/downgrade, and verified payment webhooks. |
| AWS configuration complete (`ap-south-1`) | **FAIL** | `infrastructure/terraform/main.tf` defaults to `us-east-1` and only provisions one S3 bucket. Missing VPC, RDS, ElastiCache, ECS API + Worker, ALB, Secrets Manager, IAM, WAF, and CloudWatch. |
| CloudWatch monitoring configured | **FAIL** | Not provisioned in Terraform; no alarms for DLQ depth, 5xx rate, RDS CPU/storage, or Redis memory. |
| Security & load tests pass (mock Meta API) | **FAIL (Production Stack)** | Existing 18 tests run on in-memory PGlite + in-memory queue only; auth rate limiting, disabled accounts, billing webhooks, and real PG/Redis load tests are missing. |

---

## 2. Detailed Code-Verified Issue Register

### Issue 1 — Core Database Uses Volatile In-Memory PGlite Instead of Real PostgreSQL (`CRITICAL`)
- **File path**: `backend/src/database/connection.ts` (lines 19–180), `server.ts` (lines 20–24), `backend/src/workers/message.worker.ts` (lines 27–28)
- **Current implementation**: `Database` directly instantiates `new PGlite(dataDir)` and `getSharedDatabase()` hardcodes `new Database('memory://')`. Environment variables `DB_DRIVER`, `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, `PGPASSWORD`, and `PGSSL` are parsed by `env.ts` but never read by `connection.ts`.
- **Actual problem**: All core business data (tenants, WhatsApp accounts, encrypted tokens, contacts, campaigns, recipients, messages, chatbot flows, webhooks, audit logs) is stored in volatile process memory and lost on restart. API and worker processes cannot share state.
- **Business or security impact**: Total data loss on restart or deploy; impossible to run separate API and worker processes; unable to run production multi-tenant workloads.
- **Required modification**: Implement a unified `pg.Pool`-backed `Database` adapter in `backend/src/database/connection.ts` supporting `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, `PGPASSWORD`, `PGSSL` (and structured `SQL_HOST`/`SQL_USER`/`SQL_PASSWORD`/`SQL_DB_NAME` when running on AI Studio Cloud SQL), transaction-scoped `SET LOCAL ROLE` + `set_config('app.current_tenant_id', $1, true)` with guaranteed client `release()`, graceful shutdown (`pool.end()`), and hard fail-fast startup in `NODE_ENV=production` if real PostgreSQL config is missing. Isolate PGlite strictly to an opt-in test adapter (`DB_DRIVER=pglite` in `test`/`development` only).
- **Test needed to verify**: Automated PostgreSQL integration tests verifying persistent writes across new connections/restarts, pooled connection cleanup (no leaked `app.current_tenant_id` between requests), transaction rollback on error, and fail-fast error when `NODE_ENV=production` lacks PG credentials.

### Issue 2 — Split Competing Database Connections & Schema Drift (`CRITICAL`)
- **File path**: `src/db/index.ts`, `src/db/schema.ts`, `src/db/users.ts`, `backend/src/database/migrations/001_initial_schema.up.sql`, `backend/src/database/migrations/002_rls_policies.up.sql`
- **Current implementation**: Two separate database layers exist simultaneously: (1) `src/db/index.ts` (Drizzle + `pg.Pool` to Cloud SQL) used only by `/api/auth/firebase-session` and `/api/cloudsql/*`, and (2) `backend/src/database/connection.ts` (PGlite + raw SQL migrations) used by all other `/api/*` routes. Additionally, `src/db/schema.ts` has `users.uid` and unpartitioned tables without `CHECK` constraints, whereas `001_initial_schema.up.sql` has monthly partitions and `CHECK` constraints but lacks `users.uid` and billing/payment tables.
- **Actual problem**: Two competing DB connections and two diverging schema definitions violate single-source-of-truth database architecture.
- **Business or security impact**: Users synced via Firebase Auth into `src/db/users.ts` do not exist in the core tables used by campaigns/contacts/WhatsApp routes, causing split-brain state and migration failures.
- **Required modification**: Consolidate onto ONE authoritative PostgreSQL pool & schema. Add safe forward SQL migration (`004_auth_billing_and_hardening.up.sql`) adding `users.uid` (Firebase UID), `tenant_memberships`, `billing_plans`, `billing_invoices`, `payment_webhook_events`, `chat_internal_notes`, and keeping `src/db/schema.ts` strictly synchronized with the SQL migrations without dropping existing tables.
- **Test needed to verify**: Migration UP/DOWN verification + Drizzle-vs-SQL schema parity check querying `information_schema.columns` on PostgreSQL.

### Issue 3 — Campaign Queue Uses In-Memory JavaScript Maps/Arrays Instead of Redis + BullMQ (`CRITICAL`)
- **File path**: `backend/src/queues/campaign.queue.ts` (lines 28–206), `backend/src/workers/message.worker.ts` (lines 1–59), `package.json`
- **Current implementation**: `CampaignQueueBroker` stores pending jobs in `queuesByTenant = new Map()`, deduplication keys in `knownJobIds = new Set()`, DLQ in `dlq = []`, and per-phone rate limits in `PhoneRateLimiter`'s in-memory `Map`. `bullmq` and `ioredis` are not installed. `message.worker.ts` polls `sharedCampaignQueue` every 1 second inside its own process and never calls `reconcilePendingRecipients()` or scheduled campaign activation.
- **Actual problem**: Jobs queued by the API process never reach a separate worker process. Process restarts wipe the queue, DLQ, and rate-limiter state. Multiple workers cannot coordinate per-phone-number Meta rate limits.
- **Business or security impact**: Campaigns silently stall in multi-container deployments; bursts across multiple workers can breach Meta rate limits and trigger account throttling/suspension.
- **Required modification**: Install `bullmq` and `ioredis`. Implement a real `BullMqCampaignQueue` backed by Redis (`REDIS_URL`) with persistent jobs, delayed retries, dead-letter queue (`campaign-dlq`), distributed Redis token-bucket / sliding-window per-phone-number rate limiting, tenant-fair scheduling, worker concurrency, graceful `SIGTERM` shutdown, and a periodic PostgreSQL outbox reconciler + scheduled campaign activator in `message.worker.ts`. Keep the in-memory broker strictly for isolated unit tests (`QUEUE_DRIVER=memory` disallowed in production).
- **Test needed to verify**: Real/mocked BullMQ worker lifecycle tests proving job persistence across API/worker restart, Redis outage recovery via PostgreSQL reconciliation, duplicate job deduplication, fair multi-tenant scheduling, per-number rate limiting, and DLQ routing.

### Issue 4 — Split Authentication & Active Demo Persona Switcher (`HIGH`)
- **File path**: `backend/src/app.ts` (lines 170–310), `backend/src/middleware/tenantContext.ts`, `src/middleware/auth.ts`, `frontend/src/context/WorkspaceContext.tsx`, `frontend/src/layouts/AppShell.tsx`
- **Current implementation**: Core routes use `requireAuth` (`tenantContext.ts`) expecting custom HS256 JWTs minted by `POST /api/auth/workspace-session` (which accepts `{ persona: 'acme_admin' | ... }` with zero password/OAuth verification). Meanwhile, Firebase Auth (`requireFirebaseAuth`) is only mounted on `/api/auth/firebase-session` and `/api/cloudsql/*`. Furthermore, `requireAuth` never verifies `users.is_active` or `tenants.status` against the database, and auth endpoints have no rate limiting.
- **Actual problem**: Production cannot rely on an unauthenticated persona switcher; frontend Firebase sign-in does not automatically grant an authorized tenant session for the main dashboard tabs.
- **Business or security impact**: Any unauthenticated caller hitting `/api/auth/workspace-session` could impersonate `super_admin` or any tenant if not disabled in production; disabled user accounts retain access until JWT expiry.
- **Required modification**: Consolidate authentication into one documented flow: (1) Verify Firebase ID token on backend (`adminAuth.verifyIdToken`), (2) Look up internal user by `uid` (or atomic upsert on first sign-in), verify `users.is_active === true` and `tenants.status === 'active'`, resolve authorized tenant memberships and RBAC role server-side, (3) Issue a short-lived signed workspace session token bound to verified `(userId, tenantId, role)` or accept verified Firebase Bearer tokens directly across all `/api/*` routes, (4) Support authorized tenant switching (`POST /api/auth/select-tenant`) only among tenants where the user holds an active membership, (5) Add rate limiting to `/api/auth/*` endpoints, and (6) Hard-disable `/api/auth/workspace-session` whenever `NODE_ENV=production` (unless explicitly opted into staging sandbox mode with a dedicated flag).
- **Test needed to verify**: Automated auth tests for valid token, invalid signature, expired token, disabled user account (`is_active=false`), unauthorized tenant switch attempt, role escalation (`agent` calling admin route), and auth endpoint rate limiting.

### Issue 5 — Simulated S3 Storage & Non-SigV4 Presigned URLs (`HIGH`)
- **File path**: `backend/src/services/s3.service.ts` (lines 46–190), `package.json`
- **Current implementation**: `createPresignedImportUpload()` computes a custom HMAC with `env.resolvedJwtSecret` and appends it to an S3 URL string; actual uploaded buffers are stored in an in-memory `Map` (`sandboxStore`). `@aws-sdk/client-s3` and `@aws-sdk/s3-request-presigner` are not installed. No presigned download URLs or media upload presigning exist for WhatsApp attachments (`media_files`).
- **Actual problem**: Generated presigned URLs will be rejected with `403 SignatureDoesNotMatch` by real AWS S3. Uploaded files disappear on restart and are invisible to worker processes.
- **Business or security impact**: Contact imports and WhatsApp media attachments fail in AWS production; memory bloat under large uploads.
- **Required modification**: Install `@aws-sdk/client-s3` and `@aws-sdk/s3-request-presigner`. Use the AWS SDK default credential provider chain (supporting ECS IAM Task Roles without static keys in production) to generate real SigV4 presigned PUT/GET URLs with `ServerSideEncryption: 'AES256'`, strict `tenants/{tenantId}/` prefix checks, `media_files` upload/download support, and automatic temporary object cleanup after import processing. Retain local sandbox store strictly for `NODE_ENV=test` / local mock mode.
- **Test needed to verify**: Unit tests validating tenant prefix isolation, MIME/size/magic-byte/EICAR rejection, SigV4 client invocation mocking, and authorization checks before presigned download URL generation.

### Issue 6 — `docker-compose.yml` Init Script Bug Runs `.down.sql` Migrations (`CRITICAL`)
- **File path**: `docker-compose.yml` (line 14)
- **Current implementation**: Mounts `./backend/src/database/migrations:/docker-entrypoint-initdb.d:ro`.
- **Actual problem**: Official `postgres:16-alpine` runs every `.sql` file in `/docker-entrypoint-initdb.d` in alphabetical order: `001_initial_schema.down.sql` executes BEFORE `001_initial_schema.up.sql`, and `002_rls_policies.down.sql` / `003_indexes.down.sql` execute alongside `.up.sql`, causing init errors or missing policies/indexes.
- **Business or security impact**: Fresh Docker PostgreSQL environments boot with broken or inconsistent schemas.
- **Required modification**: Remove the `/docker-entrypoint-initdb.d` mount from `docker-compose.yml`; run the transactional Node.js migrator (`npm run db:migrate`) explicitly as an init command or controlled startup step that only executes `*.up.sql` in version order.
- **Test needed to verify**: Clean migration runner test verifying only `*.up.sql` executes in order and `schema_migrations` records applied versions idempotently.

### Issue 7 — Outdated Meta Graph API Version (`v21.0`) & Synchronous Webhook Processing (`MEDIUM`)
- **File path**: `backend/src/config/env.ts` (line 38), `backend/src/modules/whatsapp/meta-graph.adapter.ts`, `backend/src/modules/webhooks/webhook.service.ts` (lines 94–408), `backend/src/database/migrations/001_initial_schema.up.sql` (line 80)
- **Current implementation**: Default Graph API version is `v21.0` (current official latest is `v27.0` as of Nov 2026). `MetaGraphAdapter` lacks media upload (`POST /{phone-number-id}/media`), token rotation/disconnection, and WABA health checks. `WebhookService.processMetaWebhook` runs inbound chatbot execution synchronously before returning HTTP `200`, and `applyDeliveryStatus` unconditionally overwrites `messages.status` even if an older `sent` event arrives after `delivered`/`read`.
- **Actual problem**: Deprecated API version risk; slow webhook responses (>5s) cause Meta webhook retries and bursts; out-of-order status webhooks corrupt campaign delivery analytics.
- **Business or security impact**: Meta may throttle or drop webhooks if acknowledgment exceeds timeout; delivery/read counts can regress on out-of-order events.
- **Required modification**: Update configurable default `META_GRAPH_API_VERSION` to `v27.0`; add media upload, token rotation/revocation, and account health check methods to `WhatsAppService` + `MetaGraphAdapter`; enforce monotonic status transitions (`queued -> accepted -> sent -> delivered -> read`, never downgrading `read` back to `sent`/`delivered`); enqueue heavy webhook processing asynchronously while returning `200 OK` immediately after signature verification + raw event persistence.
- **Test needed to verify**: Tests for out-of-order webhook delivery (`read` followed by late `sent`), duplicate webhook suppression, media upload handling, token rotation/revocation, and Graph API version configuration.

### Issue 8 — Incomplete Campaign Lifecycle & Missing Scheduler/Reconciler Loop (`MEDIUM`)
- **File path**: `backend/src/modules/campaigns/campaign.service.ts`, `backend/src/workers/message.worker.ts`, `backend/src/app.ts`
- **Current implementation**: Supports `create`, `pause`, `resume`, `reconcile`, and `drainReadyJobs`, but lacks `edit` (draft/scheduled), `cancel` (stopping pending/queued recipients), `partially_completed` terminal status when some recipients succeed and some hit DLQ, direct CSV recipient list attachment, and background periodic execution of `activateScheduledCampaigns()` + `reconcilePendingRecipients()` in `message.worker.ts`.
- **Actual problem**: Scheduled campaigns never auto-launch without a manual API call, and cancelled campaigns cannot be cleanly terminated.
- **Business or security impact**: Missed scheduled marketing/utility sends; customers cannot cancel mistaken campaigns before completion.
- **Required modification**: Add `updateDraftCampaign`, `cancelCampaign`, `activateDueScheduledCampaigns` (UTC storage with tenant timezone conversion), `partially_completed` completion calculation, and run scheduler + outbox reconciler loops safely with PostgreSQL advisory locks / `FOR UPDATE SKIP LOCKED` in `message.worker.ts`.
- **Test needed to verify**: Automated tests for draft edit, timezone-aware scheduled launch, cancellation stopping further sends, and `partially_completed` status accuracy.

### Issue 9 — Chatbot & Live Inbox Missing Agent Assignment, Status Workflow & Internal Notes (`MEDIUM`)
- **File path**: `backend/src/modules/chatbot/chatbot.service.ts`, `backend/src/app.ts`
- **Current implementation**: Supports keyword/button/list matching, business hours, handover pause, 24h CSW checks, STOP opt-outs, and cycle detection. However, there are no endpoints/UI for assigning a conversation to a specific agent, changing conversation status (`open`/`pending_agent`/`resolved`/`closed`), adding internal agent-only notes, or deduplicating duplicate `triggerMessageId` bot turns.
- **Actual problem**: Human agents cannot collaborate via internal notes or manage ticket lifecycle; repeated webhook delivery of the same inbound `wamid` could trigger duplicate bot replies if `recordUniqueWebhookEvent` is bypassed.
- **Business or security impact**: Duplicate customer replies degrade WhatsApp quality rating; support teams lack inbox workflow controls.
- **Required modification**: Add `chat_internal_notes` table (with RLS), agent assignment + status update routes, and idempotent `trigger_message_id` check in `ChatbotService.handleInboundMessage`.
- **Test needed to verify**: Tests for duplicate `triggerMessageId` suppression, agent assignment, status transitions, and RLS isolation on internal notes.

### Issue 10 — SaaS Subscription & Billing Module Incomplete (`MEDIUM`)
- **File path**: `backend/src/app.ts`, `backend/src/database/migrations/001_initial_schema.up.sql`, `backend/src/modules/` (no `billing/` module exists yet)
- **Current implementation**: Only a static `subscriptions` table seeded with 2 rows. No `billing` module, no plan catalog, no upgrade/downgrade API, no billing history/invoices, no expiry handling, and no Razorpay/payment webhook signature verifier.
- **Actual problem**: Platform cannot manage customer SaaS subscriptions independently of Meta's direct messaging billing.
- **Business or security impact**: Cannot onboard paying tenants, enforce trial/subscription expiration, or verify SaaS subscription payments securely.
- **Required modification**: Create `backend/src/modules/billing/billing.service.ts` + migrations (`billing_plans`, `billing_invoices`, `payment_webhook_events` with RLS) enforcing the rule that **customers pay Meta directly for WhatsApp messaging while PulseWA bills SaaS plans separately**. Implement plan listing, subscription activation/upgrade/downgrade, expiry enforcement, billing history, and timing-safe Razorpay HMAC-SHA256 webhook verification (never trusting frontend callbacks alone).
- **Test needed to verify**: Automated billing tests for activation, upgrade/downgrade, expiry blocking sends, quota enforcement, and valid/invalid payment webhook signatures.

### Issue 11 — AWS Infrastructure & Terraform Severely Incomplete and Wrong Region (`HIGH`)
- **File path**: `infrastructure/terraform/main.tf`, `infrastructure/aws/ecs-task-definition.json`, `infrastructure/docker/backend.Dockerfile`
- **Current implementation**:
  - `main.tf` targets `us-east-1` (required: **`ap-south-1`** Mumbai) and only declares 1 S3 bucket. No VPC, subnets, NAT, ALB, ECS cluster/services (API + Worker), RDS PostgreSQL, ElastiCache Redis, IAM roles, Secrets Manager, Security Groups, CloudWatch alarms, or WAF.
  - `ecs-task-definition.json` hardcodes `ACCOUNT_ID` and `us-east-1`, has no worker task definition, misses `PGHOST`/`REDIS_URL`/`JWT_SECRET`, and lacks health checks.
  - `backend.Dockerfile` runs `npm install` without building `dist/`, runs dev `tsx` directly, and does not produce a clean multi-stage production image.
- **Actual problem**: Current IaC cannot deploy PulseWA Cloud to AWS `ap-south-1`.
- **Business or security impact**: Deployment blocker; missing network isolation for RDS/Redis and missing operational alerting.
- **Required modification**: Author complete, modular, variable-driven Terraform in `infrastructure/terraform/` targeting `ap-south-1` (with zero hardcoded account IDs/secrets), plus `terraform.tfvars.example`, `infrastructure/terraform/README.md`, separate ECS Fargate API & Worker task definitions, and hardened multi-stage Dockerfiles. Do **not** auto-apply Terraform.
- **Test needed to verify**: `terraform fmt -check` / syntax validation (if CLI available) and static audit verifying zero hardcoded secrets/account IDs, private subnets for RDS/Redis, and `ap-south-1` defaults.

### Issue 12 — Cloud Run Startup Crash on Missing Optional Secrets (Fixed in Pre-Phase 0 Hotfix, Needs Secret Audit Alignment) (`MEDIUM`)
- **File path**: `backend/src/config/env.ts` (lines 56–128), `backend/src/modules/audit/audit.service.ts`
- **Current implementation**: `env.ts` previously crashed Cloud Run boot with `Missing required production secret: TOKEN_ENCRYPTION_KEY` when deploying preview/staging builds without custom secrets configured. We patched `env.ts` to require strict secrets when `META_ADAPTER_MODE=live` and warn on ephemeral keys otherwise.
- **Actual problem**: `SecurityAuditService` does not yet check `env.usingEphemeralSecrets`, `env.DB_DRIVER !== 'postgres'`, or `env.QUEUE_DRIVER !== 'bullmq'` when grading controls #1, #2, #5, #8–#10, and #18, causing false `PASS` flags in `docs/security-and-load-audit.md`.
- **Business or security impact**: Misleading production readiness reports.
- **Required modification**: Update `SecurityAuditService.runAudit()` so controls reflect actual runtime drivers (`postgres` vs `pglite`, `bullmq` vs `memory`, persistent vs ephemeral encryption keys, live vs mock S3/Meta).
- **Test needed to verify**: Audit test asserting `productionReady === false` whenever PGlite, memory queue, or ephemeral keys are active.

---

## 3. Repository Dependency Map

```
[React + Vite Frontend] (frontend/src/* + src/lib/firebase.ts)
   ├── WorkspaceContext.tsx ──► POST /api/auth/workspace-session (Legacy Dev Switcher)
   │                        ──► POST /api/auth/firebase-session  (Firebase ID Token -> Cloud SQL)
   │                        ──► Socket.IO /socket.io             (HS256 JWT Tenant Room)
   └── 6 SaaS Pages ──────────► /api/*                           (Express REST API)

[Express API Server] (server.ts -> backend/src/app.ts)
   ├── Middleware:
   │    ├── tenantContext.ts (HS256 JWT + RBAC)  ◄── NEEDS CONSOLIDATION WITH ──► src/middleware/auth.ts (Firebase Admin)
   │    └── errorHandler.ts
   ├── Core Services (currently bound to PGlite 'memory://' + in-memory Queue!):
   │    ├── WhatsAppService ──► MetaGraphAdapter / MockMetaAdapter + CryptoService
   │    ├── CampaignService ──► CampaignQueueBroker (IN-MEMORY MAP!) + WhatsAppService
   │    ├── ContactImportService ──► S3StorageService (IN-MEMORY MAP!) + ooxml.parser.ts
   │    ├── ChatbotService ──► WhatsAppService
   │    ├── WebhookService ──► ChatbotService + Socket.IO emitter
   │    └── SecurityAuditService
   └── Cloud SQL Routes (/api/cloudsql/*) ──► src/db/users.ts ──► src/db/index.ts (pg.Pool + Drizzle)

[Standalone Worker] (backend/src/workers/message.worker.ts)
   └── Currently creates isolated PGlite 'memory://' + isolated in-memory CampaignQueueBroker (DISCONNECTED FROM API!)
```

---

## 4. High-Risk Changes & Safety Guardrails

1. **Database Engine Cutover (Phase 1)**: Switching `backend/src/database/connection.ts` from PGlite to `pg.Pool` touches every service and test. Guardrail: preserve exact `SqlExecutor` transaction interface, ensure `SET LOCAL ROLE` + `set_config` run inside `BEGIN ... COMMIT` on a single checked-out `PoolClient` with `finally { client.release() }`, and never drop existing tables in Cloud SQL.
2. **Authentication Consolidation (Phase 2)**: Consolidating Firebase Auth and workspace JWTs affects all frontend pages and Socket.IO auth. Guardrail: keep existing RBAC roles (`super_admin`, `business_admin`, `agent`), enforce DB-backed `is_active` & membership checks, and test every protected route before removing dev fallback in production.
3. **Redis/BullMQ Queue Cutover (Phase 3)**: Changing `CampaignQueueBroker` to async Redis/BullMQ impacts `CampaignService` and all campaign/load tests. Guardrail: define a clean `CampaignQueueInterface` implemented by both `BullMqCampaignQueue` (Redis production) and `InMemoryCampaignQueue` (isolated unit test adapter only), ensuring zero duplicate sends via PostgreSQL atomic transitions.
4. **AWS Terraform Generation (Phase 8)**: Provisioning VPC/RDS/ElastiCache/ECS incurs cloud costs and security perimeter changes. Guardrail: generate reviewable Terraform modules with zero hardcoded credentials/account IDs and **never** auto-apply or destroy AWS resources.

---

## 5. Prioritized Phase-by-Phase Repair Plan

| Phase | Priority | Objective | Key Files Targeted |
|---|---|---|---|
| **Phase 1** | P0 (Highest) | Real `pg.Pool` PostgreSQL adapter (`PGHOST`/`SQL_HOST` + SSL + pooling + graceful shutdown + fail-fast in prod), schema consolidation (`004` forward migration + `src/db/schema.ts` sync), fix `docker-compose.yml` init bug, verify RLS on real PostgreSQL role | `backend/src/database/connection.ts`, `backend/src/database/migrations/004_*.sql`, `src/db/schema.ts`, `docker-compose.yml` |
| **Phase 2** | P0 | Unified Firebase Auth + server-resolved tenant membership & RBAC, active account checks, auth rate limiting, disable dev persona switcher in production, wire frontend login/tenant selection | `backend/src/middleware/tenantContext.ts`, `src/middleware/auth.ts`, `backend/src/app.ts`, `frontend/src/context/WorkspaceContext.tsx` |
| **Phase 3** | P0 | Real Redis + BullMQ persistent queue, distributed Redis per-phone rate limiter, fair multi-tenant worker, durable PostgreSQL outbox reconciliation & scheduled campaign activation, graceful worker shutdown | `backend/src/queues/campaign.queue.ts`, `backend/src/queues/bullmq.queue.ts`, `backend/src/workers/message.worker.ts` |
| **Phase 4** | P1 | Update configurable Meta Graph API default to `v27.0`, add media upload + token rotation/revocation + connection health check, monotonic delivery status transitions, async webhook processing queue | `backend/src/modules/whatsapp/*`, `backend/src/modules/webhooks/webhook.service.ts` |
| **Phase 5** | P1 | Complete campaign lifecycle (`edit`, `cancel`, `partially_completed`, direct recipient upload, tenant-timezone scheduling) & connect UI controls | `backend/src/modules/campaigns/campaign.service.ts`, `frontend/src/pages/CampaignsPage.tsx` |
| **Phase 6** | P1 | Real AWS SDK v3 S3 SigV4 presigned PUT/GET URLs + IAM role support + temp cleanup; chatbot agent assignment, ticket statuses, internal notes, and duplicate turn guard | `backend/src/services/s3.service.ts`, `backend/src/modules/chatbot/chatbot.service.ts`, `frontend/src/pages/ChatbotPage.tsx` |
| **Phase 7** | P1 | Separate SaaS subscription & billing module (plans, trial/expiry, upgrade/downgrade, billing history, Razorpay webhook HMAC verification — never double-charging Meta messaging fees) | `backend/src/modules/billing/*`, `backend/src/app.ts`, `frontend/src/pages/OverviewPage.tsx` |
| **Phase 8** | P2 | Full AWS Mumbai (`ap-south-1`) Terraform stack (VPC, ALB, ECS API + Worker, RDS, ElastiCache, S3, IAM, Secrets Manager, CloudWatch, WAF), hardened multi-stage Dockerfiles, `terraform.tfvars.example` & runbooks | `infrastructure/terraform/*`, `infrastructure/aws/*`, `infrastructure/docker/*` |
| **Phase 9** | P2 | Comprehensive automated tests (DB, auth, RLS, campaigns, queue, Meta, imports, billing) + mocked-Meta 1k/5k/10k/50k load & failover benchmarks | `backend/src/__tests__/*`, `docs/LOAD_TEST_REPORT.md` |
| **Phase 10** | P2 | Honest final production readiness audit (`SecurityAuditService` aligned with real drivers) + all required architecture, security, deployment, checklist, and rollback docs | `docs/*.md`, `backend/src/modules/audit/audit.service.ts` |
