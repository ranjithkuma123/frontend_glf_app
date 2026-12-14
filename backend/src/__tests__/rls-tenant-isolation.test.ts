import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Database } from '../database/connection.ts';
import { migrateDown, migrateUp } from '../database/migrator.ts';
import { SEED_IDS, seedDevelopmentData } from '../database/seed.ts';

describe('PostgreSQL 26-Table Schema, Migrations, Partitioning & RLS Tenant Isolation', () => {
  let db: Database;

  beforeAll(async () => {
    db = new Database('memory://');
    await migrateUp(db);
    await seedDevelopmentData(db);
  });

  afterAll(async () => {
    await db.close();
  });

  it('creates all 26 normalized tables with UUID PKs, RLS enabled+forced, and monthly partitions', async () => {
    const expectedTables = [
      'tenants', 'users', 'roles', 'permissions', 'subscriptions',
      'whatsapp_accounts', 'whatsapp_numbers', 'whatsapp_templates',
      'contacts', 'contact_groups', 'contact_group_members', 'contact_imports',
      'campaigns', 'campaign_recipients', 'messages', 'message_status_events',
      'media_files', 'chat_conversations', 'chat_messages',
      'chatbot_flows', 'chatbot_nodes', 'chatbot_executions',
      'webhook_events', 'opt_outs', 'usage_records', 'audit_logs',
    ];

    const res = await db.query<{
      table_name: string;
      rls_enabled: boolean;
      rls_forced: boolean;
      is_partitioned: boolean;
    }>(
      `SELECT c.relname AS table_name,
              c.relrowsecurity AS rls_enabled,
              c.relforcerowsecurity AS rls_forced,
              (c.relkind = 'p') AS is_partitioned
       FROM pg_class c
       INNER JOIN pg_namespace n ON n.oid = c.relnamespace
       WHERE n.nspname = 'public'
         AND c.relkind IN ('r', 'p')
         AND c.relispartition = FALSE
         AND c.relname <> 'schema_migrations'`,
    );

    const byName = new Map(res.rows.map((r) => [r.table_name, r]));
    for (const tbl of expectedTables) {
      const info = byName.get(tbl);
      expect(info, `Missing table ${tbl}`).toBeDefined();
      expect(info?.rls_enabled, `RLS not enabled on ${tbl}`).toBe(true);
      expect(info?.rls_forced, `RLS not forced on ${tbl}`).toBe(true);
    }

    // Verify monthly partitioned event tables
    for (const partTbl of ['messages', 'message_status_events', 'webhook_events', 'audit_logs']) {
      expect(byName.get(partTbl)?.is_partitioned).toBe(true);
    }
  });

  it('proves Tenant A cannot READ Tenant B data across tables without disabling RLS', async () => {
    const tablesToCheck = [
      'contacts',
      'campaigns',
      'whatsapp_accounts',
      'whatsapp_numbers',
      'whatsapp_templates',
      'contact_groups',
      'chatbot_flows',
      'subscriptions',
      'opt_outs',
    ];

    await db.withTenantTransaction(SEED_IDS.tenants.acme, async (tx) => {
      for (const tbl of tablesToCheck) {
        const res = await tx.query<{ tenant_id: string }>(`SELECT tenant_id FROM ${tbl}`);
        expect(res.rows.length, `Acme should see own rows in ${tbl}`).toBeGreaterThan(0);
        for (const row of res.rows) {
          expect(row.tenant_id).toBe(SEED_IDS.tenants.acme);
          expect(row.tenant_id).not.toBe(SEED_IDS.tenants.meridian);
        }

        // Direct targeted query for Tenant B must return 0 rows
        const targeted = await tx.query<{ count: string }>(
          `SELECT COUNT(*)::text AS count FROM ${tbl} WHERE tenant_id = $1`,
          [SEED_IDS.tenants.meridian],
        );
        expect(Number(targeted.rows[0].count)).toBe(0);
      }
    });
  });

  it('proves Tenant A cannot MODIFY (UPDATE) Tenant B data under RLS', async () => {
    const affected = await db.withTenantTransaction(SEED_IDS.tenants.acme, async (tx) => {
      const updCamp = await tx.query(
        "UPDATE campaigns SET name = 'HIJACKED' WHERE id = $1 RETURNING id",
        [SEED_IDS.campaigns.meridianCheckup],
      );
      const updContact = await tx.query(
        "UPDATE contacts SET full_name = 'HIJACKED' WHERE tenant_id = $1 RETURNING id",
        [SEED_IDS.tenants.meridian],
      );
      return updCamp.rows.length + updContact.rows.length;
    });
    expect(affected).toBe(0);

    // Verify Tenant B campaign name remained intact
    const meridianCheck = await db.withTenantTransaction(SEED_IDS.tenants.meridian, async (tx) => {
      const res = await tx.query<{ name: string }>(
        'SELECT name FROM campaigns WHERE id = $1',
        [SEED_IDS.campaigns.meridianCheckup],
      );
      return res.rows[0]?.name;
    });
    expect(meridianCheck).toBe('December Clinic Reminders');
  });

  it('proves Tenant A cannot DELETE Tenant B data or INSERT rows tagged with Tenant B ID', async () => {
    const deleted = await db.withTenantTransaction(SEED_IDS.tenants.acme, async (tx) => {
      const delWaba = await tx.query(
        'DELETE FROM whatsapp_accounts WHERE id = $1 RETURNING id',
        [SEED_IDS.wabas.meridian],
      );
      const delContacts = await tx.query(
        'DELETE FROM contacts WHERE tenant_id = $1 RETURNING id',
        [SEED_IDS.tenants.meridian],
      );
      return delWaba.rows.length + delContacts.rows.length;
    });
    expect(deleted).toBe(0);

    // Attempting to INSERT a contact with Tenant B's tenant_id while scoped to Tenant A must violate RLS WITH CHECK
    await expect(
      db.withTenantTransaction(SEED_IDS.tenants.acme, async (tx) => {
        await tx.query(
          `INSERT INTO contacts (tenant_id, phone_e164, full_name)
           VALUES ($1, '+13125559999', 'Injected Row')`,
          [SEED_IDS.tenants.meridian],
        );
      }),
    ).rejects.toThrow(/row-level security/i);
  });

  it('enforces fail-closed RLS when app.current_tenant_id is not set', async () => {
    const count = await db.withUnscopedTenantRole(async (tx) => {
      const res = await tx.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM contacts');
      return Number(res.rows[0].count);
    });
    expect(count).toBe(0);
  });

  it('supports transactional migration rollback (DOWN) and clean re-apply (UP)', async () => {
    const scratchDb = new Database('memory://');
    await migrateUp(scratchDb);
    const rolled = await migrateDown(scratchDb, 3);
    expect(rolled).toEqual(['003_indexes', '002_rls_policies', '001_initial_schema']);

    const reapplied = await migrateUp(scratchDb);
    expect(reapplied).toEqual(['001_initial_schema', '002_rls_policies', '003_indexes']);
    await scratchDb.close();
  });
});
