import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildXlsxBuffer } from '../modules/imports/ooxml.parser.ts';
import { Database } from '../database/connection.ts';
import { migrateUp } from '../database/migrator.ts';
import { SEED_IDS, seedDevelopmentData } from '../database/seed.ts';
import { ContactImportService, normalizeToE164, sanitizeSpreadsheetText } from '../modules/imports/import.service.ts';
import { S3StorageService } from '../services/s3.service.ts';
import { MockMetaAdapter } from '../modules/whatsapp/mock-meta.adapter.ts';
import { WhatsAppService } from '../modules/whatsapp/whatsapp.service.ts';
import { ChatbotService } from '../modules/chatbot/chatbot.service.ts';
import { WebhookService, type MetaWebhookPayload } from '../modules/webhooks/webhook.service.ts';
import { cryptoService } from '../services/crypto.service.ts';

describe('Bulk Contact Import (XLSX/CSV) & Multi-Tenant WhatsApp Chatbot', () => {
  let db: Database;
  let storage: S3StorageService;
  let importService: ContactImportService;
  let whatsappService: WhatsAppService;
  let chatbotService: ChatbotService;
  let webhookService: WebhookService;

  beforeEach(async () => {
    db = new Database('memory://');
    await migrateUp(db);
    await seedDevelopmentData(db);
    storage = new S3StorageService();
    importService = new ContactImportService(db, storage);
    whatsappService = new WhatsAppService(db, new MockMetaAdapter('v21.0'));
    chatbotService = new ChatbotService(db, whatsappService);
    webhookService = new WebhookService(db, chatbotService);
  });

  afterEach(async () => {
    await db.close();
  });

  it('imports XLSX files, normalizes E.164, blocks malware, sanitizes formulas, and never auto-grants marketing consent', async () => {
    expect(normalizeToE164('(415) 555-8200', '+1')).toBe('+14155558200');
    expect(normalizeToE164('not-a-phone', '+1')).toBeNull();
    expect(sanitizeSpreadsheetText('=CMD|calc')).toBe("'=CMD|calc");

    // Block EICAR malware test signature
    const eicarBuffer = Buffer.from(
      'X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*',
    );
    await expect(
      importService.executeImport(SEED_IDS.tenants.acme, SEED_IDS.users.acmeAdmin, {
        filename: 'infected.csv',
        mimeType: 'text/csv',
        fileBuffer: eicarBuffer,
        mapping: { phone: 'Phone' },
      }),
    ).rejects.toThrow(/security scanner/i);

    // Build genuine OOXML XLSX workbook in memory (zero vulnerable dependencies)
    const xlsxBuffer = buildXlsxBuffer([
      ['Phone', 'Name', 'City', 'ConsentStatus', 'ConsentSource', 'ConsentDate'],
      ['(212) 555-7701', 'Aria Coleman', 'NYC', 'opted_in', 'web_signup', '2026-12-01'],
      ['+1 212 555 7702', '=SUM(A1:A2)', 'Chicago', 'opted_in', '', ''], // missing source & date -> must stay pending!
      ['2125557701', 'Duplicate Aria', 'NYC', 'pending', '', ''],
      ['abc123', 'Invalid Phone', 'LA', 'pending', '', ''],
    ]);

    const report = await importService.executeImport(
      SEED_IDS.tenants.acme,
      SEED_IDS.users.acmeAdmin,
      {
        filename: 'customers.xlsx',
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        fileBuffer: xlsxBuffer,
        contactGroupId: SEED_IDS.groups.acmeVip,
        allowVerifiedConsentColumn: true,
        mapping: {
          phone: 'Phone',
          fullName: 'Name',
          consentStatus: 'ConsentStatus',
          consentSource: 'ConsentSource',
          consentDate: 'ConsentDate',
          customFieldColumns: ['City'],
        },
      },
    );

    expect(report.totalRows).toBe(4);
    expect(report.importedRows).toBe(2);
    expect(report.duplicateRows).toBe(1);
    expect(report.failedRows).toBe(1);
    expect(report.consentOptedInRows).toBe(1);
    expect(report.consentPendingRows).toBe(1);
    expect(report.failedRowsCsv).toContain('abc123');

    // Verify formula neutralization and consent status persisted properly
    const saved = await db.withTenantTransaction(SEED_IDS.tenants.acme, async (tx) => {
      const r = await tx.query<{
        phone_e164: string;
        full_name: string;
        consent_status: string;
        custom_fields: Record<string, string>;
      }>(
        "SELECT phone_e164, full_name, consent_status, custom_fields FROM contacts WHERE phone_e164 IN ('+12125557701', '+12125557702') ORDER BY phone_e164",
      );
      return r.rows;
    });
    expect(saved[0].consent_status).toBe('opted_in');
    expect(saved[0].custom_fields.City).toBe('NYC');
    expect(saved[1].consent_status).toBe('pending'); // Never auto-granted!
    expect(saved[1].full_name).toBe("'=SUM(A1:A2)"); // Formula neutralized!
  });

  it('runs webhook-triggered chatbot flows, business hours, handover pause, STOP opt-out, 24h CSW window, and loop guard', async () => {
    const sendInboundWebhook = async (text: string, msgId: string) => {
      const payload: MetaWebhookPayload = {
        object: 'whatsapp_business_account',
        entry: [
          {
            id: '104920384710291',
            changes: [
              {
                field: 'messages',
                value: {
                  metadata: { phone_number_id: '391827364500101' },
                  contacts: [{ wa_id: '14155551001', profile: { name: 'Sophia Martinez' } }],
                  messages: [
                    {
                      from: '14155551001',
                      id: msgId,
                      timestamp: String(Math.floor(Date.now() / 1000)),
                      type: 'text',
                      text: { body: text },
                    },
                  ],
                },
              },
            ],
          },
        ],
      };
      const raw = JSON.stringify(payload);
      return webhookService.processMetaWebhook(raw, cryptoService.signMetaWebhookPayload(raw), payload);
    };

    // 1. Greeting triggers welcome with interactive buttons
    const greet = await sendInboundWebhook('Hello', 'wamid.in.1');
    expect(greet.chatbotOutcomes[0].outcome).toBe('responded');
    expect(greet.chatbotOutcomes[0].replyText).toContain('Welcome to Acme Commerce');

    // 2. Fallback on unmatched text
    const fallback = await sendInboundWebhook('random xyz question', 'wamid.in.2');
    expect(fallback.chatbotOutcomes[0].outcome).toBe('fallback');

    // 3. Human agent handover pauses automation
    const handover = await sendInboundWebhook('Agent', 'wamid.in.3');
    expect(handover.chatbotOutcomes[0].outcome).toBe('handover');

    // 4. While paused for human agent, bot stays silent
    const silenced = await sendInboundWebhook('Pricing', 'wamid.in.4');
    expect(silenced.chatbotOutcomes[0].outcome).toBe('paused_for_agent');

    // 5. STOP opt-out still executes even when automation is paused!
    const optOut = await sendInboundWebhook('STOP', 'wamid.in.5');
    expect(optOut.chatbotOutcomes[0].outcome).toBe('opted_out');

    const optOutCount = await db.withTenantTransaction(SEED_IDS.tenants.acme, async (tx) => {
      const r = await tx.query<{ count: string }>(
        "SELECT COUNT(*)::text AS count FROM opt_outs WHERE phone_e164 = '+14155551001'",
      );
      return Number(r.rows[0].count);
    });
    expect(optOutCount).toBe(1);

    // 6. Outside 24h customer service window: free-form agent reply must be blocked
    const convs = await chatbotService.listConversations(SEED_IDS.tenants.acme);
    const convId = String(convs[0].id);
    await db.withTenantTransaction(SEED_IDS.tenants.acme, async (tx) => {
      await tx.query(
        "UPDATE chat_conversations SET customer_service_window_expires_at = NOW() - INTERVAL '2 hours', automation_paused = FALSE WHERE id = $1",
        [convId],
      );
    });
    await expect(
      chatbotService.sendAgentReply(SEED_IDS.tenants.acme, SEED_IDS.users.acmeAgent, convId, {
        text: 'Free-form message outside 24h window',
      }),
    ).rejects.toThrow(/24-hour customer service window has expired/i);

    // 7. Infinite loop prevention: create cyclic flow nodes A -> B -> A and verify loop_prevented
    await chatbotService.saveFlowNodes(SEED_IDS.tenants.acme, SEED_IDS.flows.acmeSupport, [
      {
        nodeKey: 'loop_a',
        nodeType: 'trigger_keyword',
        label: 'Loop A',
        config: { keywords: ['cycle'] },
        nextNodeKey: 'loop_b',
        positionX: 0,
        positionY: 0,
      },
      {
        nodeKey: 'loop_b',
        nodeType: 'trigger_keyword',
        label: 'Loop B',
        config: {},
        nextNodeKey: 'loop_a',
        positionX: 100,
        positionY: 0,
      },
    ]);

    const loopResult = await chatbotService.handleInboundMessage(SEED_IDS.tenants.acme, {
      conversationId: convId,
      whatsappNumberId: SEED_IDS.numbers.acme,
      contactId: String(convs[0].contact_id),
      phoneE164: '+14155551001',
      messageText: 'cycle',
    });
    expect(loopResult.outcome).toBe('loop_prevented');
    expect(loopResult.visitedNodes).toEqual(['loop_a', 'loop_b']);
  });
});
