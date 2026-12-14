# PostgreSQL Database Architecture (26 Normalized Tables)

## Schema Highlights
- **Primary Keys**: `UUID` (`gen_random_uuid()`) across all 26 tables.
- **Row Level Security (RLS)**: Enabled and forced (`ENABLE ROW LEVEL SECURITY` + `FORCE ROW LEVEL SECURITY`) on all 26 tables. Application tenant transactions execute `SET LOCAL ROLE app_tenant_user` (`NOSUPERUSER NOBYPASSRLS`) and `SELECT set_config('app.current_tenant_id', $1, true)`.
- **Fail-Closed Guarantee**: If `app.current_tenant_id` is unset, `current_app_tenant_id()` returns `NULL`, yielding 0 readable rows and blocking all writes.
- **Monthly Range Partitioning**: `messages`, `message_status_events`, `webhook_events`, and `audit_logs` are partitioned by `RANGE (created_at)` with monthly partitions (`_2026_11`, `_2026_12`, `_2027_01`) plus a `_default` safety partition.
- **Migrations & Rollback**: Transactional `.up.sql` and `.down.sql` scripts tracked in `schema_migrations`:
  - `001_initial_schema` (26 tables + monthly partitions)
  - `002_rls_policies` (`app_tenant_user` role + 26 RLS policies)
  - `003_indexes` (18 targeted composite & partial indexes for 50k/day workloads)

## Complete Table Inventory
1. `tenants` — Root tenant registry and daily limits
2. `roles` — System and tenant-scoped RBAC roles
3. `permissions` — Normalized resource/action grants per role
4. `users` — Tenant users with scrypt password hashes
5. `subscriptions` — Plan tier, daily/monthly quotas, max numbers/agents
6. `whatsapp_accounts` — Connected WABAs with AES-256-GCM encrypted tokens
7. `whatsapp_numbers` — Registered Cloud API phone numbers & rate limits
8. `whatsapp_templates` — Synced Meta templates with `APPROVED` enforcement
9. `contacts` — E.164 validated contacts, JSONB custom fields, consent audit
10. `contact_groups` — Tenant audience segments
11. `contact_group_members` — Many-to-many contact/group join
12. `contact_imports` — S3 import jobs, scan status, counts, failed-row CSV
13. `media_files` — Private S3 media references & SHA-256 checksums
14. `campaigns` — Bulk campaign metadata, schedule, exclusion & delivery counters
15. `campaign_recipients` — Durable DB outbox with unique `idempotency_key`
16. `messages` *(partitioned)* — Outbound/inbound messages with Meta `wamid`
17. `message_status_events` *(partitioned)* — Immutable webhook status audit trail
18. `chat_conversations` — Per-contact threads, agent assignment, 24h CSW window
19. `chat_messages` — Customer, bot, and human agent message history
20. `chatbot_flows` — Automation flows, timezone, business hours, max hops
21. `chatbot_nodes` — Visual flow graph nodes (trigger, buttons, list, handover, opt-out)
22. `chatbot_executions` — Automation execution traces & outcomes
23. `webhook_events` *(partitioned)* — Deduplicated Meta webhook deliveries
24. `opt_outs` — Tenant-isolated opt-out suppression registry
25. `usage_records` — Daily tenant usage metering for quota enforcement
26. `audit_logs` *(partitioned)* — Immutable security & compliance audit trail
