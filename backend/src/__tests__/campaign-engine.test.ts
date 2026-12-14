import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Database } from '../database/connection.ts';
import { migrateUp } from '../database/migrator.ts';
import { SEED_IDS, seedDevelopmentData } from '../database/seed.ts';
import { CampaignQueueBroker } from '../queues/campaign.queue.ts';
import { MockMetaAdapter } from '../modules/whatsapp/mock-meta.adapter.ts';
import { WhatsAppService } from '../modules/whatsapp/whatsapp.service.ts';
import {
  CampaignService,
  filterAndDeduplicateRecipients,
  type BulkRecipientCandidate,
} from '../modules/campaigns/campaign.service.ts';
import { ChatbotService } from '../modules/chatbot/chatbot.service.ts';
import { WebhookService, type MetaWebhookPayload } from '../modules/webhooks/webhook.service.ts';
import { cryptoService } from '../services/crypto.service.ts';

describe('Production Bulk Campaign Engine (50k/day target)', () => {
  let db: Database;
  let queue: CampaignQueueBroker;
  let metaMock: MockMetaAdapter;
  let whatsappService: WhatsAppService;
  let campaignService: CampaignService;
  let webhookService: WebhookService;

  beforeEach(async () => {
    db = new Database('memory://');
    await migrateUp(db);
    await seedDevelopmentData(db);
    queue = new CampaignQueueBroker();
    metaMock = new MockMetaAdapter('v21.0');
    whatsappService = new WhatsAppService(db, metaMock);
    campaignService = new CampaignService(db, whatsappService, queue);
    webhookService = new WebhookService(db, new ChatbotService(db, whatsappService));
  });

  afterEach(async () => {
    await db.close();
  });

  it('prepares a 50,000-recipient campaign with accurate consent, opt-out, and duplicate exclusions', () => {
    const candidates: BulkRecipientCandidate[] = [];
    const optOuts = new Set<string>();
    for (let i = 0; i < 50_000; i++) {
      // 500 duplicates, 1,000 opt-outs, 1,500 pending consent
      const phone =
        i < 500
          ? `+14150000001` // 499 duplicates of first contact
          : `+1415${String(1000000 + i).slice(0, 7)}`;
      const consentStatus: BulkRecipientCandidate['consentStatus'] =
        i >= 500 && i < 1500 ? 'opted_out' : i >= 1500 && i < 3000 ? 'pending' : 'opted_in';
      if (consentStatus === 'opted_out') optOuts.add(phone);
      candidates.push({
        contactId: `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`,
        phoneE164: phone,
        consentStatus,
      });
    }

    const start = performance.now();
    const prepared = filterAndDeduplicateRecipients(candidates, optOuts);
    const elapsedMs = performance.now() - start;

    expect(prepared.excludedDuplicates).toBe(499);
    expect(prepared.excludedOptOut).toBe(1000);
    expect(prepared.excludedNoConsent).toBe(1500);
    expect(prepared.eligible.length).toBe(50_000 - 499 - 1000 - 1500);
    expect(elapsedMs).toBeLessThan(500);
  });

  it('handles Redis outage with durable PostgreSQL outbox and reliable DB-to-queue reconciliation', async () => {
    queue.setRedisOutage(true);

    const created = await campaignService.createAndPrepareCampaign(
      SEED_IDS.tenants.acme,
      SEED_IDS.users.acmeAdmin,
      {
        name: 'Outage Resilient Campaign',
        whatsappNumberId: SEED_IDS.numbers.acme,
        templateId: SEED_IDS.templates.acmeOrderUpdate,
        contactGroupIds: [SEED_IDS.groups.acmeVip],
      },
    );

    // 3 opted-in contacts persisted in PG even though Redis was down
    expect(created.campaign.total_recipients).toBe(3);
    expect(created.campaign.excluded_opt_out).toBe(1);
    expect(created.campaign.excluded_no_consent).toBe(1);
    expect(created.reconciliationPending).toBe(true);
    expect(created.enqueuedJobs).toBe(0);

    // Redis recovers -> reconcile pending recipients and drain worker
    queue.setRedisOutage(false);
    const reconciled = await campaignService.reconcilePendingRecipients(
      SEED_IDS.tenants.acme,
      created.campaign.id,
    );
    expect(reconciled).toBe(3);

    const drain = await campaignService.drainReadyJobs(20);
    expect(drain.accepted).toBe(3);
    expect(metaMock.sentCalls.length).toBe(3);

    // Must NOT mark delivered on API accept — delivered_count remains 0 until webhook
    const afterSend = await campaignService.getCampaignById(
      SEED_IDS.tenants.acme,
      created.campaign.id,
    );
    expect(afterSend.sent_count).toBe(3);
    expect(afterSend.delivered_count).toBe(0);

    // Signed webhook confirms delivery -> delivered_count increments to 1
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
                    id: metaMock.sentCalls[0].wamid,
                    status: 'delivered',
                    timestamp: String(Math.floor(Date.now() / 1000)),
                  },
                ],
              },
            },
          ],
        },
      ],
    };
    const raw = JSON.stringify(payload);
    await webhookService.processMetaWebhook(raw, cryptoService.signMetaWebhookPayload(raw), payload);

    const afterWebhook = await campaignService.getCampaignById(
      SEED_IDS.tenants.acme,
      created.campaign.id,
    );
    expect(afterWebhook.delivered_count).toBe(1);
  });

  it('recovers cleanly from worker restart and prevents duplicate sends on duplicate jobs', async () => {
    const created = await campaignService.createAndPrepareCampaign(
      SEED_IDS.tenants.acme,
      SEED_IDS.users.acmeAdmin,
      {
        name: 'Worker Restart Campaign',
        whatsappNumberId: SEED_IDS.numbers.acme,
        templateId: SEED_IDS.templates.acmeOrderUpdate,
        contactGroupIds: [SEED_IDS.groups.acmeVip],
      },
    );

    // Process only 1 job, then simulate worker crash/queue wipe
    const firstPass = await campaignService.drainReadyJobs(1);
    expect(firstPass.accepted).toBe(1);
    queue.simulateWorkerCrashReset();

    // Reconcile orphaned queued recipients after restart
    const recovered = await campaignService.reconcilePendingRecipients(
      SEED_IDS.tenants.acme,
      created.campaign.id,
      { recoverOrphanedQueued: true },
    );
    expect(recovered).toBe(2);

    const secondPass = await campaignService.drainReadyJobs(10);
    expect(secondPass.accepted).toBe(2);
    expect(metaMock.sentCalls.length).toBe(3);

    // Force duplicate job dispatch for an already-accepted recipient -> must be skipped!
    const existingRec = await db.withTenantTransaction(SEED_IDS.tenants.acme, async (tx) => {
      const r = await tx.query<{ id: string }>(
        'SELECT id FROM campaign_recipients WHERE campaign_id = $1 LIMIT 1',
        [created.campaign.id],
      );
      return r.rows[0];
    });
    const dupOutcome = await campaignService.processSingleJob({
      jobId: 'forced-duplicate-job',
      tenantId: SEED_IDS.tenants.acme,
      campaignId: created.campaign.id,
      recipientId: existingRec.id,
      whatsappNumberId: SEED_IDS.numbers.acme,
      attempt: 0,
      maxAttempts: 5,
      availableAt: Date.now(),
      enqueuedAt: Date.now(),
    });
    expect(dupOutcome).toBe('duplicate_skipped');
    expect(metaMock.sentCalls.length).toBe(3);
  });

  it('retries Meta API timeouts & 429 rate limits and routes exhausted jobs to Dead-Letter Queue', async () => {
    metaMock.setFaultMode('rate_limit');
    const created = await campaignService.createAndPrepareCampaign(
      SEED_IDS.tenants.acme,
      SEED_IDS.users.acmeAdmin,
      {
        name: 'Rate Limit Backoff Campaign',
        whatsappNumberId: SEED_IDS.numbers.acme,
        templateId: SEED_IDS.templates.acmeOrderUpdate,
        contactGroupIds: [SEED_IDS.groups.acmeVip],
      },
    );

    // First attempt hits 130429 rate limit -> scheduled for retry & backs off phone number
    const first = await campaignService.drainReadyJobs(1);
    expect(first.retrying).toBe(1);

    // Rate-limit window lifts -> reset bucket & drain retries so queued recipients succeed
    metaMock.setFaultMode('none');
    await new Promise((r) => setTimeout(r, 120));
    queue.rateLimiter.reset();
    const second = await campaignService.drainReadyJobs(10);
    expect(second.accepted).toBeGreaterThanOrEqual(1);

    // Persistent timeout exhausts max_attempts and moves to DLQ
    metaMock.setFaultMode('timeout');
    const dlqCampaign = await campaignService.createAndPrepareCampaign(
      SEED_IDS.tenants.acme,
      SEED_IDS.users.acmeAdmin,
      {
        name: 'DLQ Exhaustion Campaign',
        whatsappNumberId: SEED_IDS.numbers.acme,
        templateId: SEED_IDS.templates.acmeOrderUpdate,
        contactGroupIds: [SEED_IDS.groups.acmeVip],
      },
    );

    // Force max_attempts = 2 for fast deterministic DLQ verification
    await db.withTenantTransaction(SEED_IDS.tenants.acme, async (tx) => {
      await tx.query('UPDATE campaign_recipients SET max_attempts = 2 WHERE campaign_id = $1', [
        dlqCampaign.campaign.id,
      ]);
    });

    // Exhaust attempts on recipients by advancing clock past exponential backoff
    for (let round = 0; round < 4; round++) {
      queue.rateLimiter.reset();
      await campaignService.drainReadyJobs(10, Date.now() + 60_000 * (round + 1));
    }
    expect(queue.getDeadLetterJobs(SEED_IDS.tenants.acme).length).toBeGreaterThanOrEqual(1);
  });

  it('supports campaign pause/resume and fair round-robin scheduling across tenants', async () => {
    const acmeCamp = await campaignService.createAndPrepareCampaign(
      SEED_IDS.tenants.acme,
      SEED_IDS.users.acmeAdmin,
      {
        name: 'Pause Test Campaign',
        whatsappNumberId: SEED_IDS.numbers.acme,
        templateId: SEED_IDS.templates.acmeOrderUpdate,
        contactGroupIds: [SEED_IDS.groups.acmeVip],
      },
    );

    // Pause before draining -> 0 messages sent
    await campaignService.pauseCampaign(SEED_IDS.tenants.acme, acmeCamp.campaign.id);
    const pausedDrain = await campaignService.drainReadyJobs(10);
    expect(pausedDrain.paused).toBe(3);
    expect(pausedDrain.accepted).toBe(0);

    // Resume Acme + launch Meridian simultaneously to test fair scheduling
    await campaignService.resumeCampaign(SEED_IDS.tenants.acme, acmeCamp.campaign.id);
    await campaignService.createAndPrepareCampaign(
      SEED_IDS.tenants.meridian,
      SEED_IDS.users.meridianAdmin,
      {
        name: 'Meridian Concurrent Campaign',
        whatsappNumberId: SEED_IDS.numbers.meridian,
        templateId: SEED_IDS.templates.meridianReminder,
        contactGroupIds: [SEED_IDS.groups.meridianPatients],
      },
    );

    const fairDrain = await campaignService.drainReadyJobs(10);
    expect(fairDrain.accepted).toBe(5); // 3 Acme + 2 Meridian
    // Verify round-robin interleaving (first two processed jobs belong to distinct tenants)
    expect(fairDrain.tenantOrder[0]).not.toBe(fairDrain.tenantOrder[1]);
  });
});
