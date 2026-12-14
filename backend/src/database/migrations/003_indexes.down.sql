-- Rollback Migration 003: Drop performance indexes

DROP INDEX IF EXISTS idx_audit_logs_tenant_created;
DROP INDEX IF EXISTS idx_usage_records_tenant_date;
DROP INDEX IF EXISTS idx_webhook_events_hash;
DROP INDEX IF EXISTS idx_chatbot_flows_tenant_active;
DROP INDEX IF EXISTS idx_chat_messages_conversation_created;
DROP INDEX IF EXISTS idx_chat_conversations_tenant_updated;
DROP INDEX IF EXISTS idx_message_status_events_tenant_msg;
DROP INDEX IF EXISTS idx_message_status_events_provider_msg;
DROP INDEX IF EXISTS idx_messages_tenant_status;
DROP INDEX IF EXISTS idx_messages_provider_message_id;
DROP INDEX IF EXISTS idx_messages_tenant_campaign_created;
DROP INDEX IF EXISTS idx_campaign_recipients_provider_msg;
DROP INDEX IF EXISTS idx_campaign_recipients_unreconciled;
DROP INDEX IF EXISTS idx_campaign_recipients_dispatch;
DROP INDEX IF EXISTS idx_campaigns_status_scheduled;
DROP INDEX IF EXISTS idx_opt_outs_tenant_phone;
DROP INDEX IF EXISTS idx_contact_group_members_group;
DROP INDEX IF EXISTS idx_contacts_tenant_consent;
