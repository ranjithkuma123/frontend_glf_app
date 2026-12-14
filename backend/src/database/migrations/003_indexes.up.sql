-- Migration 003: High-throughput indexes for 50,000+ daily campaign & message queries

-- Contacts & Opt-out fast lookup for campaign preparation
CREATE INDEX IF NOT EXISTS idx_contacts_tenant_consent
  ON contacts (tenant_id, consent_status, phone_e164);

CREATE INDEX IF NOT EXISTS idx_contact_group_members_group
  ON contact_group_members (tenant_id, contact_group_id, contact_id);

CREATE INDEX IF NOT EXISTS idx_opt_outs_tenant_phone
  ON opt_outs (tenant_id, phone_e164);

-- Campaign scheduling & recipient worker reconciliation
CREATE INDEX IF NOT EXISTS idx_campaigns_status_scheduled
  ON campaigns (status, scheduled_at)
  WHERE status IN ('scheduled', 'running', 'preparing');

CREATE INDEX IF NOT EXISTS idx_campaign_recipients_dispatch
  ON campaign_recipients (tenant_id, campaign_id, status, next_retry_at);

CREATE INDEX IF NOT EXISTS idx_campaign_recipients_unreconciled
  ON campaign_recipients (status, created_at)
  WHERE status = 'pending';

CREATE INDEX IF NOT EXISTS idx_campaign_recipients_provider_msg
  ON campaign_recipients (provider_message_id)
  WHERE provider_message_id IS NOT NULL;

-- Partitioned messages & status events indexes
CREATE INDEX IF NOT EXISTS idx_messages_tenant_campaign_created
  ON messages (tenant_id, campaign_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_messages_provider_message_id
  ON messages (provider_message_id)
  WHERE provider_message_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_messages_tenant_status
  ON messages (tenant_id, status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_message_status_events_provider_msg
  ON message_status_events (provider_message_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_message_status_events_tenant_msg
  ON message_status_events (tenant_id, message_id, created_at DESC);

-- Conversations, chatbot & webhook lookup indexes
CREATE INDEX IF NOT EXISTS idx_chat_conversations_tenant_updated
  ON chat_conversations (tenant_id, status, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_chat_messages_conversation_created
  ON chat_messages (tenant_id, conversation_id, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_chatbot_flows_tenant_active
  ON chatbot_flows (tenant_id, is_active);

CREATE INDEX IF NOT EXISTS idx_webhook_events_hash
  ON webhook_events (event_hash);

CREATE INDEX IF NOT EXISTS idx_usage_records_tenant_date
  ON usage_records (tenant_id, usage_date DESC);

CREATE INDEX IF NOT EXISTS idx_audit_logs_tenant_created
  ON audit_logs (tenant_id, created_at DESC);
