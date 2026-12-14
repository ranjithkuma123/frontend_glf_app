import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Database } from '../database/connection.ts';
import { migrateUp } from '../database/migrator.ts';
import { SEED_IDS, seedDevelopmentData } from '../database/seed.ts';
import { CampaignQueueBroker } from '../queues/campaign.queue.ts';
import { MockMetaAdapter } from '../modules/whatsapp/mock-meta.adapter.ts';
import { WhatsAppService } from '../modules/whatsapp/whatsapp.service.ts';
import { ChatbotService } from '../modules/chatbot/chatbot.service.ts';
import { WebhookService, type MetaWebhookPayload } from '../modules/webhooks/webhook.service.ts';
import { SecurityAuditService } from '../modules/audit/audit.service.ts';
import { cryptoService } from '../services/crypto.service.ts';

describe('Pre-Production Security Audit & Load/Failover Verification', () => {
  let db: Database;
  let queue: CampaignQueueBroker;
  let webhookService: WebhookService;
  let auditService: SecurityAuditService;

  beforeAll(async () => {
    db = new Database('memory://');
    await migrateUp(db);
    await seedDevelopmentData(db);
    queue = new CampaignQueueBroker();
    const whatsappService = new WhatsAppService(db, new MockMetaAdapter('v21.0'));
    webhookService = new WebhookService(db, new ChatbotService(db, whatsappService));
    auditService = new SecurityAuditService(db, queue);
  });

  afterAll(async () => {
    await db.close();
  });

  it('handles signed webhook bursts with concurrent duplicates cleanly', async () => {
    const bursts = Array.from({ length: 40 }, (_, i) => {
      // Every 4th event is an exact duplicate of the previous one
      const uniqueIdx = i % 4 === 3 ? i - 1 : i;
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
                  statuses: [
                    {
                      id: `wamid.burst.${uniqueIdx}`,
                      status: 'delivered',
                      timestamp: '1765590000',
                    },
                  ],
                },
              },
            ],
          },
        ],
      };
      const raw = JSON.stringify(payload);
      const sig = cryptoService.signMetaWebhookPayload(raw);
      return { raw, sig, payload };
    });

    let totalProcessed = 0;
    let totalDeduped = 0;
    for (const item of bursts) {
      const res = await webhookService.processMetaWebhook(item.raw, item.sig, item.payload);
      totalProcessed += res.statusesProcessed;
      totalDeduped += res.deduplicatedCount;
    }

    expect(totalProcessed).toBe(30);
    expect(totalDeduped).toBe(10);
  });

  it('handles database failover cleanly and recovers once connectivity restores', async () => {
    db.setSimulatedFailure(true);
    const degraded = await db.checkHealth();
    expect(degraded.ok).toBe(false);

    db.setSimulatedFailure(false);
    const recovered = await db.checkHealth();
    expect(recovered.ok).toBe(true);
  });

  it('generates an honest 20-point pre-production audit report without falsely claiming readiness', async () => {
    const report = await auditService.runAudit();

    expect(report.checks.length).toBe(20);
    expect(report.summary.FAIL).toBe(0);
    expect(report.summary.PASS).toBeGreaterThanOrEqual(16);
    // In local sandbox without live AWS S3 / Meta App Review / Prod RDS alerting,
    // audit MUST truthfully mark external controls BLOCKED / FIX REQUIRED and NOT claim productionReady=true
    expect(report.summary.BLOCKED).toBeGreaterThanOrEqual(1);
    expect(report.productionReady).toBe(false);
    expect(report.loadBenchmark.recipientsPrepared).toBeGreaterThan(45_000);
    expect(report.loadBenchmark.preparationMs).toBeLessThan(1000);
  });
});
