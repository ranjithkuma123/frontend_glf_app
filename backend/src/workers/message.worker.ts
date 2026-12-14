import 'dotenv/config';
import { createModuleLogger } from '../config/logger.ts';
import { getSharedDatabase } from '../database/connection.ts';
import { migrateUp } from '../database/migrator.ts';
import { sharedCampaignQueue } from '../queues/campaign.queue.ts';
import { MockMetaAdapter } from '../modules/whatsapp/mock-meta.adapter.ts';
import { MetaGraphAdapter } from '../modules/whatsapp/meta-graph.adapter.ts';
import { WhatsAppService } from '../modules/whatsapp/whatsapp.service.ts';
import { CampaignService } from '../modules/campaigns/campaign.service.ts';
import { getEnv } from '../config/env.ts';

const log = createModuleLogger('message-worker');

export async function runWorkerCycle(
  campaignService: CampaignService,
  batchSize = 20,
): Promise<number> {
  const result = await campaignService.drainReadyJobs(batchSize);
  if (result.processed > 0) {
    log.info(result, 'Processed campaign worker dispatch cycle');
  }
  return result.processed;
}

async function startStandaloneWorker(): Promise<void> {
  const env = getEnv();
  const db = getSharedDatabase();
  await migrateUp(db);

  const metaClient =
    env.META_ADAPTER_MODE === 'live'
      ? new MetaGraphAdapter()
      : new MockMetaAdapter(env.META_GRAPH_API_VERSION);
  const whatsappService = new WhatsAppService(db, metaClient);
  const campaignService = new CampaignService(db, whatsappService, sharedCampaignQueue);

  log.info({ driver: env.QUEUE_DRIVER }, 'WhatsApp campaign worker started');

  const timer = setInterval(() => {
    runWorkerCycle(campaignService, 25).catch((err) => {
      log.error({ err }, 'Worker cycle encountered an error');
    });
  }, 1000);

  const shutdown = () => {
    clearInterval(timer);
    db.close().finally(() => process.exit(0));
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  startStandaloneWorker().catch((err) => {
    log.fatal({ err }, 'Failed to start campaign worker');
    process.exit(1);
  });
}
