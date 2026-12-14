-- Rollback Migration 002: Remove RLS policies and helper function

DO $$
DECLARE
  tbl TEXT;
  all_tables TEXT[] := ARRAY[
    'tenants', 'roles', 'permissions', 'users', 'subscriptions',
    'whatsapp_accounts', 'whatsapp_numbers', 'whatsapp_templates',
    'contacts', 'contact_groups', 'contact_group_members', 'contact_imports',
    'media_files', 'campaigns', 'campaign_recipients', 'messages',
    'message_status_events', 'chat_conversations', 'chat_messages',
    'chatbot_flows', 'chatbot_nodes', 'chatbot_executions',
    'webhook_events', 'opt_outs', 'usage_records', 'audit_logs'
  ];
BEGIN
  FOREACH tbl IN ARRAY all_tables LOOP
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation_%I ON %I;', tbl, tbl);
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation_%I_select ON %I;', tbl, tbl);
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation_%I_write ON %I;', tbl, tbl);
    EXECUTE format('ALTER TABLE %I NO FORCE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('ALTER TABLE %I DISABLE ROW LEVEL SECURITY;', tbl);
  END LOOP;
END
$$;

DROP FUNCTION IF EXISTS current_app_tenant_id();
