-- Migration 002: PostgreSQL Row Level Security (RLS) for strict multi-tenant isolation
-- Creates non-superuser, NOBYPASSRLS role app_tenant_user and enforces fail-closed policies
-- using current_setting('app.current_tenant_id', true)::uuid on every tenant-scoped table.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_tenant_user') THEN
    CREATE ROLE app_tenant_user NOSUPERUSER NOBYPASSRLS NOLOGIN;
  END IF;
END
$$;

GRANT USAGE ON SCHEMA public TO app_tenant_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_tenant_user;

-- Helper function to safely read current tenant UUID from transaction-local GUC
CREATE OR REPLACE FUNCTION current_app_tenant_id() RETURNS UUID AS $$
  SELECT NULLIF(current_setting('app.current_tenant_id', true), '')::uuid;
$$ LANGUAGE SQL STABLE;

-- Tenant self-isolation on tenants table (read-only for tenant role)
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenants FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_tenants ON tenants;
CREATE POLICY tenant_isolation_tenants ON tenants
  FOR SELECT
  TO app_tenant_user
  USING (id = current_app_tenant_id());

-- Roles: tenant role can read system roles (tenant_id IS NULL) or own tenant roles, write own only
ALTER TABLE roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE roles FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_roles_select ON roles;
CREATE POLICY tenant_isolation_roles_select ON roles
  FOR SELECT
  TO app_tenant_user
  USING (tenant_id IS NULL OR tenant_id = current_app_tenant_id());

DROP POLICY IF EXISTS tenant_isolation_roles_write ON roles;
CREATE POLICY tenant_isolation_roles_write ON roles
  FOR ALL
  TO app_tenant_user
  USING (tenant_id = current_app_tenant_id())
  WITH CHECK (tenant_id = current_app_tenant_id());

-- Permissions: readable if linked role is system or owned by current tenant
ALTER TABLE permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE permissions FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_permissions ON permissions;
CREATE POLICY tenant_isolation_permissions ON permissions
  FOR SELECT
  TO app_tenant_user
  USING (
    EXISTS (
      SELECT 1 FROM roles r
      WHERE r.id = permissions.role_id
        AND (r.tenant_id IS NULL OR r.tenant_id = current_app_tenant_id())
    )
  );

-- Apply strict tenant_id = current_app_tenant_id() RLS on all 23 directly tenant-scoped tables
DO $$
DECLARE
  tbl TEXT;
  tenant_tables TEXT[] := ARRAY[
    'users',
    'subscriptions',
    'whatsapp_accounts',
    'whatsapp_numbers',
    'whatsapp_templates',
    'contacts',
    'contact_groups',
    'contact_group_members',
    'contact_imports',
    'media_files',
    'campaigns',
    'campaign_recipients',
    'messages',
    'message_status_events',
    'chat_conversations',
    'chat_messages',
    'chatbot_flows',
    'chatbot_nodes',
    'chatbot_executions',
    'webhook_events',
    'opt_outs',
    'usage_records',
    'audit_logs'
  ];
BEGIN
  FOREACH tbl IN ARRAY tenant_tables LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation_%I ON %I;', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY tenant_isolation_%I ON %I FOR ALL TO app_tenant_user USING (tenant_id = current_app_tenant_id()) WITH CHECK (tenant_id = current_app_tenant_id());',
      tbl,
      tbl
    );
  END LOOP;
END
$$;
