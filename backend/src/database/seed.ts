import crypto from 'node:crypto';
import type { Database } from './connection.ts';
import { cryptoService } from '../services/crypto.service.ts';
import { createModuleLogger } from '../config/logger.ts';

const log = createModuleLogger('seed');

export const SEED_IDS = {
  roles: {
    superAdmin: '10000000-0000-4000-8000-000000000001',
    businessAdmin: '10000000-0000-4000-8000-000000000002',
    agent: '10000000-0000-4000-8000-000000000003',
  },
  tenants: {
    acme: '20000000-0000-4000-8000-000000000001',
    meridian: '20000000-0000-4000-8000-000000000002',
  },
  users: {
    superAdmin: '30000000-0000-4000-8000-000000000001',
    acmeAdmin: '30000000-0000-4000-8000-000000000002',
    acmeAgent: '30000000-0000-4000-8000-000000000003',
    meridianAdmin: '30000000-0000-4000-8000-000000000004',
  },
  wabas: {
    acme: '40000000-0000-4000-8000-000000000001',
    meridian: '40000000-0000-4000-8000-000000000002',
  },
  numbers: {
    acme: '50000000-0000-4000-8000-000000000001',
    meridian: '50000000-0000-4000-8000-000000000002',
  },
  templates: {
    acmeOrderUpdate: '60000000-0000-4000-8000-000000000001',
    acmeSeasonalPromo: '60000000-0000-4000-8000-000000000002',
    acmePendingDraft: '60000000-0000-4000-8000-000000000003',
    meridianReminder: '60000000-0000-4000-8000-000000000004',
  },
  groups: {
    acmeVip: '70000000-0000-4000-8000-000000000001',
    meridianPatients: '70000000-0000-4000-8000-000000000002',
  },
  campaigns: {
    acmeLaunch: '80000000-0000-4000-8000-000000000001',
    meridianCheckup: '80000000-0000-4000-8000-000000000002',
  },
  flows: {
    acmeSupport: '90000000-0000-4000-8000-000000000001',
    meridianTriage: '90000000-0000-4000-8000-000000000002',
  },
} as const;

function hashDevPassword(label: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(label, salt, 32).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export async function seedDevelopmentData(db: Database): Promise<void> {
  const existing = await db.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM tenants');
  if (Number(existing.rows[0]?.count ?? 0) > 0) {
    return;
  }

  await db.withSystemTransaction(async (tx) => {
    // 1. Tenants
    await tx.query(
      `INSERT INTO tenants (id, name, slug, status, timezone, daily_message_limit)
       VALUES
         ($1, 'Acme Commerce', 'acme-commerce', 'active', 'America/New_York', 25000),
         ($2, 'Meridian Health', 'meridian-health', 'active', 'America/Chicago', 25000)`,
      [SEED_IDS.tenants.acme, SEED_IDS.tenants.meridian],
    );

    // 2. System Roles
    await tx.query(
      `INSERT INTO roles (id, tenant_id, name, slug, description, is_system)
       VALUES
         ($1, NULL, 'Super Admin', 'super_admin', 'Platform-wide governance across tenants and billing', TRUE),
         ($2, NULL, 'Business Admin', 'business_admin', 'Full tenant workspace management', TRUE),
         ($3, NULL, 'Support Agent', 'agent', 'Live conversation handling and human handover', TRUE)`,
      [SEED_IDS.roles.superAdmin, SEED_IDS.roles.businessAdmin, SEED_IDS.roles.agent],
    );

    // 3. Permissions
    const rolePerms: Array<[string, string, string]> = [
      [SEED_IDS.roles.superAdmin, 'tenants', 'manage'],
      [SEED_IDS.roles.superAdmin, 'audit', 'read'],
      [SEED_IDS.roles.businessAdmin, 'campaigns', 'manage'],
      [SEED_IDS.roles.businessAdmin, 'contacts', 'manage'],
      [SEED_IDS.roles.businessAdmin, 'whatsapp', 'manage'],
      [SEED_IDS.roles.businessAdmin, 'chatbot', 'manage'],
      [SEED_IDS.roles.agent, 'conversations', 'manage'],
      [SEED_IDS.roles.agent, 'contacts', 'read'],
    ];
    for (const [roleId, resource, action] of rolePerms) {
      await tx.query(
        'INSERT INTO permissions (role_id, resource, action) VALUES ($1, $2, $3)',
        [roleId, resource, action],
      );
    }

    // 4. Users
    await tx.query(
      `INSERT INTO users (id, tenant_id, role_id, email, full_name, password_hash)
       VALUES
         ($1, $2, $3, 'platform-ops@pulsewa.io', 'Elena Rostova', $4),
         ($5, $2, $6, 'admin@acmecommerce.com', 'Marcus Chen', $7),
         ($8, $2, $9, 'agent@acmecommerce.com', 'Priya Nair', $10),
         ($11, $12, $6, 'admin@meridianhealth.org', 'Dr. Samuel Okafor', $13)`,
      [
        SEED_IDS.users.superAdmin,
        SEED_IDS.tenants.acme,
        SEED_IDS.roles.superAdmin,
        hashDevPassword('dev-super-admin'),
        SEED_IDS.users.acmeAdmin,
        SEED_IDS.roles.businessAdmin,
        hashDevPassword('dev-acme-admin'),
        SEED_IDS.users.acmeAgent,
        SEED_IDS.roles.agent,
        hashDevPassword('dev-acme-agent'),
        SEED_IDS.users.meridianAdmin,
        SEED_IDS.tenants.meridian,
        hashDevPassword('dev-meridian-admin'),
      ],
    );

    // 5. Subscriptions
    await tx.query(
      `INSERT INTO subscriptions (tenant_id, plan_code, status, monthly_message_quota, daily_message_quota, max_whatsapp_numbers, max_agents)
       VALUES
         ($1, 'scale', 'active', 750000, 25000, 5, 20),
         ($2, 'enterprise', 'active', 1500000, 25000, 10, 50)`,
      [SEED_IDS.tenants.acme, SEED_IDS.tenants.meridian],
    );

    // 6. WhatsApp Accounts (AES-256-GCM encrypted permanent tokens, bound to tenantId AAD)
    const acmeDemoToken = `EAAG_ACME_DEV_TOKEN_${crypto.randomBytes(12).toString('hex')}`;
    const meridianDemoToken = `EAAG_MERIDIAN_DEV_TOKEN_${crypto.randomBytes(12).toString('hex')}`;

    await tx.query(
      `INSERT INTO whatsapp_accounts (id, tenant_id, waba_id, business_id, business_name, encrypted_access_token, token_fingerprint, graph_api_version, onboarding_method, status)
       VALUES
         ($1, $2, '104920384710291', '884710293847101', 'Acme Commerce Inc.', $3, $4, 'v21.0', 'embedded_signup', 'connected'),
         ($5, $6, '209834710293844', '991827364510922', 'Meridian Health Network', $7, $8, 'v21.0', 'embedded_signup', 'connected')`,
      [
        SEED_IDS.wabas.acme,
        SEED_IDS.tenants.acme,
        cryptoService.encryptSecret(acmeDemoToken, SEED_IDS.tenants.acme),
        cryptoService.maskTokenFingerprint(acmeDemoToken),
        SEED_IDS.wabas.meridian,
        SEED_IDS.tenants.meridian,
        cryptoService.encryptSecret(meridianDemoToken, SEED_IDS.tenants.meridian),
        cryptoService.maskTokenFingerprint(meridianDemoToken),
      ],
    );

    // 7. WhatsApp Numbers
    await tx.query(
      `INSERT INTO whatsapp_numbers (id, tenant_id, whatsapp_account_id, phone_number_id, display_phone_number, verified_name, quality_rating, messaging_limit_tier, rate_limit_per_sec, is_registered, status)
       VALUES
         ($1, $2, $3, '391827364500101', '+1 (415) 555-0192', 'Acme Commerce Support', 'GREEN', 'TIER_100K', 10, TRUE, 'active'),
         ($4, $5, $6, '391827364500202', '+1 (312) 555-0148', 'Meridian Care Desk', 'GREEN', 'TIER_100K', 10, TRUE, 'active')`,
      [
        SEED_IDS.numbers.acme,
        SEED_IDS.tenants.acme,
        SEED_IDS.wabas.acme,
        SEED_IDS.numbers.meridian,
        SEED_IDS.tenants.meridian,
        SEED_IDS.wabas.meridian,
      ],
    );

    // 8. WhatsApp Templates (includes APPROVED and PENDING to enforce policy checks)
    await tx.query(
      `INSERT INTO whatsapp_templates (id, tenant_id, whatsapp_account_id, meta_template_id, name, language, category, status, components)
       VALUES
         ($1, $2, $3, 'meta_tpl_9001', 'order_dispatch_update', 'en_US', 'UTILITY', 'APPROVED', $4::jsonb),
         ($5, $2, $3, 'meta_tpl_9002', 'winter_collection_offer', 'en_US', 'MARKETING', 'APPROVED', $6::jsonb),
         ($7, $2, $3, 'meta_tpl_9003', 'unapproved_flash_sale', 'en_US', 'MARKETING', 'PENDING', $8::jsonb),
         ($9, $10, $11, 'meta_tpl_9004', 'appointment_confirmation', 'en_US', 'UTILITY', 'APPROVED', $12::jsonb)`,
      [
        SEED_IDS.templates.acmeOrderUpdate,
        SEED_IDS.tenants.acme,
        SEED_IDS.wabas.acme,
        JSON.stringify([
          { type: 'BODY', text: 'Hi {{1}}, your Acme order {{2}} has shipped and will arrive by {{3}}.' },
        ]),
        SEED_IDS.templates.acmeSeasonalPromo,
        JSON.stringify([
          { type: 'HEADER', format: 'IMAGE' },
          { type: 'BODY', text: 'Hello {{1}}, enjoy early member access to our seasonal catalog. Reply STOP to opt out.' },
        ]),
        SEED_IDS.templates.acmePendingDraft,
        JSON.stringify([
          { type: 'BODY', text: 'Draft promotional template awaiting Meta approval.' },
        ]),
        SEED_IDS.templates.meridianReminder,
        SEED_IDS.tenants.meridian,
        SEED_IDS.wabas.meridian,
        JSON.stringify([
          { type: 'BODY', text: 'Hello {{1}}, reminder for your Meridian clinic visit on {{2}}.' },
        ]),
      ],
    );

    // 9. Contacts (Opted-in, Pending consent, and Opted-out for realistic compliance testing)
    const acmeContacts = [
      ['+14155551001', 'Sophia Martinez', 'sophia@example.com', 'opted_in', 'checkout_optin', { tier: 'vip', city: 'San Francisco' }],
      ['+14155551002', 'Liam Anderson', 'liam@example.com', 'opted_in', 'web_form', { tier: 'vip', city: 'Seattle' }],
      ['+14155551003', 'Nadia Patel', 'nadia@example.com', 'opted_in', 'web_form', { tier: 'standard', city: 'Austin' }],
      ['+14155551004', 'Daniel Brooks', 'daniel@example.com', 'pending', null, { tier: 'lead', city: 'Boston' }],
      ['+14155551005', 'Chloe Kim', 'chloe@example.com', 'opted_out', 'whatsapp_stop', { tier: 'standard', city: 'Denver' }],
    ] as const;

    const acmeContactIds: string[] = [];
    for (const [phone, name, email, consent, source, custom] of acmeContacts) {
      const res = await tx.query<{ id: string }>(
        `INSERT INTO contacts (tenant_id, phone_e164, full_name, email, consent_status, consent_source, consent_date, custom_fields)
         VALUES ($1, $2, $3, $4, $5, $6, CASE WHEN $5 = 'opted_in' THEN NOW() - INTERVAL '14 days' ELSE NULL END, $7::jsonb)
         RETURNING id`,
        [SEED_IDS.tenants.acme, phone, name, email, consent, source, JSON.stringify(custom)],
      );
      acmeContactIds.push(res.rows[0].id);
    }

    const meridianContacts = [
      ['+13125552001', 'Evelyn Carter', 'evelyn@meridian-patient.test', 'opted_in', 'patient_portal', { clinic: 'North Loop' }],
      ['+13125552002', 'Noah Bennett', 'noah@meridian-patient.test', 'opted_in', 'patient_portal', { clinic: 'Westside' }],
      ['+13125552003', 'Grace Rivera', 'grace@meridian-patient.test', 'opted_out', 'sms_stop', { clinic: 'North Loop' }],
    ] as const;

    const meridianContactIds: string[] = [];
    for (const [phone, name, email, consent, source, custom] of meridianContacts) {
      const res = await tx.query<{ id: string }>(
        `INSERT INTO contacts (tenant_id, phone_e164, full_name, email, consent_status, consent_source, consent_date, custom_fields)
         VALUES ($1, $2, $3, $4, $5, $6, CASE WHEN $5 = 'opted_in' THEN NOW() - INTERVAL '30 days' ELSE NULL END, $7::jsonb)
         RETURNING id`,
        [SEED_IDS.tenants.meridian, phone, name, email, consent, source, JSON.stringify(custom)],
      );
      meridianContactIds.push(res.rows[0].id);
    }

    // 10 & 11. Contact Groups & Members
    await tx.query(
      `INSERT INTO contact_groups (id, tenant_id, name, description)
       VALUES
         ($1, $2, 'VIP Customers', 'High-value opted-in e-commerce subscribers'),
         ($3, $4, 'Scheduled Patients', 'Patients enrolled in appointment reminders')`,
      [
        SEED_IDS.groups.acmeVip,
        SEED_IDS.tenants.acme,
        SEED_IDS.groups.meridianPatients,
        SEED_IDS.tenants.meridian,
      ],
    );

    for (const contactId of acmeContactIds) {
      await tx.query(
        'INSERT INTO contact_group_members (tenant_id, contact_group_id, contact_id) VALUES ($1, $2, $3)',
        [SEED_IDS.tenants.acme, SEED_IDS.groups.acmeVip, contactId],
      );
    }
    for (const contactId of meridianContactIds) {
      await tx.query(
        'INSERT INTO contact_group_members (tenant_id, contact_group_id, contact_id) VALUES ($1, $2, $3)',
        [SEED_IDS.tenants.meridian, SEED_IDS.groups.meridianPatients, contactId],
      );
    }

    // 12. Opt-outs
    await tx.query(
      `INSERT INTO opt_outs (tenant_id, contact_id, phone_e164, reason, source)
       VALUES
         ($1, $2, '+14155551005', 'Replied STOP', 'whatsapp_inbound'),
         ($3, $4, '+13125552003', 'Portal opt-out', 'patient_portal')`,
      [SEED_IDS.tenants.acme, acmeContactIds[4], SEED_IDS.tenants.meridian, meridianContactIds[2]],
    );

    // 13. Seed Campaigns & Messages
    await tx.query(
      `INSERT INTO campaigns (id, tenant_id, whatsapp_number_id, template_id, created_by, name, status, total_recipients, excluded_opt_out, excluded_no_consent, sent_count, delivered_count, read_count, failed_count, started_at, completed_at)
       VALUES
         ($1, $2, $3, $4, $5, 'Q4 Order Dispatch Alerts', 'completed', 3, 1, 1, 3, 3, 2, 0, NOW() - INTERVAL '4 hours', NOW() - INTERVAL '3 hours'),
         ($6, $7, $8, $9, $10, 'December Clinic Reminders', 'completed', 2, 1, 0, 2, 2, 1, 0, NOW() - INTERVAL '2 hours', NOW() - INTERVAL '1 hour')`,
      [
        SEED_IDS.campaigns.acmeLaunch,
        SEED_IDS.tenants.acme,
        SEED_IDS.numbers.acme,
        SEED_IDS.templates.acmeOrderUpdate,
        SEED_IDS.users.acmeAdmin,
        SEED_IDS.campaigns.meridianCheckup,
        SEED_IDS.tenants.meridian,
        SEED_IDS.numbers.meridian,
        SEED_IDS.templates.meridianReminder,
        SEED_IDS.users.meridianAdmin,
      ],
    );

    // Sample messages & status events for Acme
    const msgRes = await tx.query<{ id: string }>(
      `INSERT INTO messages (tenant_id, whatsapp_number_id, campaign_id, contact_id, direction, message_type, recipient_phone, provider_message_id, idempotency_key, status, payload, api_response)
       VALUES
         ($1, $2, $3, $4, 'outbound', 'template', '+14155551001', 'wamid.HBgLMTQxNTU1NTEwMDEVAgARGBI5Q0E0', 'seed-acme-msg-1', 'read', '{"template":"order_dispatch_update"}'::jsonb, '{"messaging_product":"whatsapp"}'::jsonb)
       RETURNING id`,
      [SEED_IDS.tenants.acme, SEED_IDS.numbers.acme, SEED_IDS.campaigns.acmeLaunch, acmeContactIds[0]],
    );

    await tx.query(
      `INSERT INTO message_status_events (tenant_id, message_id, provider_message_id, status, provider_timestamp, raw_payload)
       VALUES
         ($1, $2, 'wamid.HBgLMTQxNTU1NTEwMDEVAgARGBI5Q0E0', 'sent', NOW() - INTERVAL '3 hours 50 minutes', '{"status":"sent"}'::jsonb),
         ($1, $2, 'wamid.HBgLMTQxNTU1NTEwMDEVAgARGBI5Q0E0', 'delivered', NOW() - INTERVAL '3 hours 49 minutes', '{"status":"delivered"}'::jsonb),
         ($1, $2, 'wamid.HBgLMTQxNTU1NTEwMDEVAgARGBI5Q0E0', 'read', NOW() - INTERVAL '3 hours 40 minutes', '{"status":"read"}'::jsonb)`,
      [SEED_IDS.tenants.acme, msgRes.rows[0].id],
    );

    // 14. Seed Chatbot Flow & Nodes (matches uploaded Mermaid automation diagram)
    await tx.query(
      `INSERT INTO chatbot_flows (id, tenant_id, whatsapp_number_id, name, description, is_active, timezone, business_hours, max_hops_per_turn)
       VALUES
         ($1, $2, $3, 'Acme Customer Concierge', 'Automated welcome, pricing, support ticket, human handover, and opt-out flow', TRUE, 'America/New_York', '{"days":[1,2,3,4,5],"start":"09:00","end":"18:00"}'::jsonb, 10),
         ($4, $5, $6, 'Meridian Care Triage', 'Clinic hours check, appointment help, and nurse handover flow', TRUE, 'America/Chicago', '{"days":[1,2,3,4,5],"start":"08:00","end":"17:00"}'::jsonb, 10)`,
      [
        SEED_IDS.flows.acmeSupport,
        SEED_IDS.tenants.acme,
        SEED_IDS.numbers.acme,
        SEED_IDS.flows.meridianTriage,
        SEED_IDS.tenants.meridian,
        SEED_IDS.numbers.meridian,
      ],
    );

    const acmeNodes: Array<[string, string, string, Record<string, unknown>, string | null, number, number]> = [
      ['opt_out_rule', 'opt_out', 'Opt-Out Guard', { keywords: ['stop', 'unsubscribe', 'cancel'], reply: 'You have been unsubscribed from Acme Commerce WhatsApp updates.' }, null, 40, 40],
      ['greeting_rule', 'welcome', 'Greeting & Welcome', { keywords: ['hi', 'hello', 'hey', 'start'], reply: 'Welcome to Acme Commerce! Choose an option below or reply with Pricing, Support, or Agent.', buttons: [{ id: 'btn_pricing', title: 'Pricing' }, { id: 'btn_support', title: 'Support' }, { id: 'btn_agent', title: 'Human Agent' }] }, null, 260, 40],
      ['pricing_rule', 'interactive_list', 'Send Pricing Information', { keywords: ['pricing', 'price', 'plans', 'btn_pricing'], reply: 'Here are our Acme Commerce fulfillment tiers:', sections: [{ title: 'Plans', rows: [{ id: 'starter', title: 'Starter — $49/mo', description: 'Up to 5,000 messages' }, { id: 'scale', title: 'Scale — $199/mo', description: 'Up to 25,000 messages/day' }] }] }, null, 480, 40],
      ['support_rule', 'business_hours', 'Business Hours Check', { keywords: ['support', 'help', 'issue', 'btn_support'], insideHoursNode: 'support_ticket', outsideHoursNode: 'after_hours_notice' }, 'support_ticket', 40, 210],
      ['support_ticket', 'message_text', 'Create Support Ticket', { reply: 'We created a priority support ticket for your request. Reply with your order ID or type Agent to speak with a specialist.' }, null, 260, 210],
      ['after_hours_notice', 'message_text', 'After-Hours Auto-Reply', { reply: 'Our support desk is currently outside business hours (Mon–Fri 09:00–18:00 ET). We logged your ticket and will respond first thing next business day.' }, null, 480, 210],
      ['agent_rule', 'human_handover', 'Assign Human Agent', { keywords: ['agent', 'human', 'representative', 'btn_agent'], assignAgentId: SEED_IDS.users.acmeAgent, reply: 'Connecting you to Priya Nair from our support team. Automated bot replies are now paused.' }, null, 260, 380],
      ['fallback_rule', 'fallback', 'Fallback Response', { reply: 'Thanks for reaching out to Acme Commerce. Reply Pricing, Support, or Agent — or STOP to opt out.' }, null, 480, 380],
    ];

    for (const [key, type, label, cfg, nextKey, x, y] of acmeNodes) {
      await tx.query(
        `INSERT INTO chatbot_nodes (tenant_id, flow_id, node_key, node_type, label, config, next_node_key, position_x, position_y)
         VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9)`,
        [SEED_IDS.tenants.acme, SEED_IDS.flows.acmeSupport, key, type, label, JSON.stringify(cfg), nextKey, x, y],
      );
    }

    // 15. Seed Conversations & Chat Messages
    const convRes = await tx.query<{ id: string }>(
      `INSERT INTO chat_conversations (tenant_id, whatsapp_number_id, contact_id, status, automation_paused, last_inbound_at, customer_service_window_expires_at, last_message_preview)
       VALUES ($1, $2, $3, 'open', FALSE, NOW() - INTERVAL '20 minutes', NOW() + INTERVAL '23 hours 40 minutes', 'Hi, can you share pricing plans?')
       RETURNING id`,
      [SEED_IDS.tenants.acme, SEED_IDS.numbers.acme, acmeContactIds[0]],
    );

    await tx.query(
      `INSERT INTO chat_messages (tenant_id, conversation_id, sender_type, message_type, body)
       VALUES
         ($1, $2, 'customer', 'text', 'Hi, can you share pricing plans?'),
         ($1, $2, 'bot', 'interactive', 'Here are our Acme Commerce fulfillment tiers: Starter ($49/mo) & Scale ($199/mo).')`,
      [SEED_IDS.tenants.acme, convRes.rows[0].id],
    );

    // 16. Usage records & audit log
    await tx.query(
      `INSERT INTO usage_records (tenant_id, usage_date, metric_type, quantity)
       VALUES
         ($1, CURRENT_DATE, 'messages_sent', 14280),
         ($1, CURRENT_DATE, 'messages_delivered', 13964),
         ($1, CURRENT_DATE, 'chatbot_turns', 412),
         ($2, CURRENT_DATE, 'messages_sent', 9840),
         ($2, CURRENT_DATE, 'messages_delivered', 9712)`,
      [SEED_IDS.tenants.acme, SEED_IDS.tenants.meridian],
    );

    await tx.query(
      `INSERT INTO audit_logs (tenant_id, actor_user_id, action, resource_type, resource_id, metadata)
       VALUES
         ($1, $2, 'whatsapp.account.connected', 'whatsapp_accounts', $3, '{"onboarding":"embedded_signup"}'::jsonb),
         ($4, $5, 'whatsapp.account.connected', 'whatsapp_accounts', $6, '{"onboarding":"embedded_signup"}'::jsonb)`,
      [
        SEED_IDS.tenants.acme,
        SEED_IDS.users.acmeAdmin,
        SEED_IDS.wabas.acme,
        SEED_IDS.tenants.meridian,
        SEED_IDS.users.meridianAdmin,
        SEED_IDS.wabas.meridian,
      ],
    );
  });

  log.info('Seeded development multi-tenant dataset (Acme Commerce & Meridian Health)');
}
