# PulseWA Cloud — Multi-Tenant WhatsApp Bulk Messaging SaaS

Production-grade multi-tenant WhatsApp Business Cloud API platform built with React + Vite + TypeScript, Node.js + Express + TypeScript, PostgreSQL (Row Level Security + Monthly Partitioning), BullMQ/Redis campaign queues, S3 private uploads, and Socket.IO real-time updates.

## Architecture Highlights
- **26 Normalized PostgreSQL Tables** with UUID PKs, `FORCE ROW LEVEL SECURITY`, non-superuser `app_tenant_user` role, monthly range partitions (`messages`, `message_status_events`, `webhook_events`, `audit_logs`), and transactional UP/DOWN migrations.
- **Official Meta WhatsApp Cloud API** integration: Embedded Signup OAuth code exchange, AES-256-GCM AAD token encryption (never exposed to frontend), phone number registration, approved template sync, text/image/PDF/video messaging, and `X-Hub-Signature-256` verified webhooks with duplicate deduplication.
- **50,000+ Daily Bulk Campaign Engine**: Consent + opt-out + duplicate filtering, transactional DB-to-queue outbox reconciliation, fair round-robin multi-tenant scheduling, per-phone rate limiting, pause/resume, exponential backoff retries, Dead-Letter Queue (DLQ), and webhook-confirmed delivery statuses.
- **Bulk Contact Import (XLSX/XLS/CSV)**: Private S3 presigned URLs, MIME/size/magic-byte & malware scan, CSV formula-injection neutralization, E.164 normalization, non-automatic marketing consent compliance, and downloadable failed-row CSV reports.
- **Multi-Tenant Chatbot & Visual Flow Builder**: Keyword rules, interactive buttons/lists, business hours branching, 24-hour customer service window enforcement, human agent takeover pause, automatic STOP opt-out handling, and infinite loop prevention.

## Quickstart
```bash
# Run full-stack application on port 3000
npm run dev

# Run complete automated test suite (RLS isolation, WhatsApp API, 50k campaign engine, imports, chatbot, load & security audit)
npx vitest run

# Local Docker development stack (PostgreSQL 16 + Redis 7 + API + Worker)
docker compose up --build
```
