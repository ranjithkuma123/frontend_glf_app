import crypto from 'node:crypto';
import express, { type Express, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import { getEnv } from './config/env.ts';
import { createModuleLogger } from './config/logger.ts';
import { Database } from './database/connection.ts';
import { getAppliedMigrations } from './database/migrator.ts';
import { SEED_IDS } from './database/seed.ts';
import {
  errorHandler,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from './middleware/errorHandler.ts';
import {
  requireAuth,
  requireRoles,
  signSessionToken,
  type AuthenticatedRequest,
  type WorkspaceRole,
} from './middleware/tenantContext.ts';
import { cryptoService } from './services/crypto.service.ts';
import { s3StorageService } from './services/s3.service.ts';
import { CampaignQueueBroker } from './queues/campaign.queue.ts';
import { MetaGraphAdapter } from './modules/whatsapp/meta-graph.adapter.ts';
import { MockMetaAdapter } from './modules/whatsapp/mock-meta.adapter.ts';
import type { MetaCloudApiClient } from './modules/whatsapp/meta-client.interface.ts';
import { WhatsAppService } from './modules/whatsapp/whatsapp.service.ts';
import { CampaignService } from './modules/campaigns/campaign.service.ts';
import { ContactImportService } from './modules/imports/import.service.ts';
import { ChatbotService } from './modules/chatbot/chatbot.service.ts';
import {
  WebhookService,
  type MetaWebhookPayload,
  type WebhookRealtimeEmitter,
} from './modules/webhooks/webhook.service.ts';
import { SecurityAuditService } from './modules/audit/audit.service.ts';
import {
  requireFirebaseAuth,
  type FirebaseAuthRequest,
} from '../../src/middleware/auth.ts';
import {
  createCloudSqlContactForUid,
  getCloudSqlAccountProfile,
  getOrCreateFirebaseUser,
  listCloudSqlContactsForUid,
} from '../../src/db/users.ts';
import {
  CSR_SPONSORSHIP_CATEGORIES,
  CSR_SPONSORSHIP_STATUSES,
  createCsrSponsorshipRegistration,
  listCsrSponsorshipRegistrations,
  updateCsrSponsorshipStatus,
  type CsrSponsorshipStatus,
} from '../../src/db/csrSponsorships.ts';
import {
  extractOptionalFirebaseUid,
  isAuthorizedCsrAdmin,
  requireCsrAdmin,
} from '../../src/middleware/csrAdminAuth.ts';

const log = createModuleLogger('app');

export interface BackendServices {
  db: Database;
  queue: CampaignQueueBroker;
  metaClient: MetaCloudApiClient;
  whatsappService: WhatsAppService;
  campaignService: CampaignService;
  importService: ContactImportService;
  chatbotService: ChatbotService;
  webhookService: WebhookService;
  auditService: SecurityAuditService;
}

export function createBackendApp(options: {
  db: Database;
  queue?: CampaignQueueBroker;
  metaClient?: MetaCloudApiClient;
  realtime?: WebhookRealtimeEmitter;
}): { app: Express; services: BackendServices } {
  const env = getEnv();
  const db = options.db;
  const queue = options.queue ?? new CampaignQueueBroker();
  const metaClient =
    options.metaClient ??
    (env.META_ADAPTER_MODE === 'live'
      ? new MetaGraphAdapter()
      : new MockMetaAdapter(env.META_GRAPH_API_VERSION));

  const whatsappService = new WhatsAppService(db, metaClient);
  const campaignService = new CampaignService(db, whatsappService, queue);
  const importService = new ContactImportService(db, s3StorageService);
  const chatbotService = new ChatbotService(db, whatsappService);
  const webhookService = new WebhookService(db, chatbotService, options.realtime);
  const auditService = new SecurityAuditService(db, queue);

  const services: BackendServices = {
    db,
    queue,
    metaClient,
    whatsappService,
    campaignService,
    importService,
    chatbotService,
    webhookService,
    auditService,
  };

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Capture raw body for HMAC-SHA256 Meta Webhook verification
  app.use(
    express.json({
      limit: '15mb',
      verify: (req, _res, buf) => {
        (req as Request & { rawBody?: Buffer }).rawBody = buf;
      },
    }),
  );

  // Security headers & request correlation ID
  app.use((req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const requestId = crypto.randomUUID();
    req.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    const started = performance.now();
    res.on('finish', () => {
      if (req.path.startsWith('/api/')) {
        log.info(
          {
            requestId,
            method: req.method,
            path: req.path,
            statusCode: res.statusCode,
            durationMs: Math.round((performance.now() - started) * 100) / 100,
          },
          'HTTP request completed',
        );
      }
    });
    next();
  });

  const asyncRoute =
    (handler: (req: AuthenticatedRequest, res: Response) => Promise<void>) =>
    (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      handler(req, res).catch(next);
    };

  // =========================================================================
  // 1. HEALTH CHECK & OPENAPI
  // =========================================================================
  app.get(
    '/api/health',
    asyncRoute(async (_req, res) => {
      const dbHealth = await db.checkHealth();
      const migrations = dbHealth.ok ? await getAppliedMigrations(db) : [];
      const queueStats = queue.getStats();
      const status = dbHealth.ok ? 'healthy' : 'degraded';

      res.status(dbHealth.ok ? 200 : 503).json({
        status,
        service: 'pulsewa-cloud-api',
        environment: env.NODE_ENV,
        uptimeSeconds: Math.round(process.uptime()),
        timestamp: new Date().toISOString(),
        dependencies: {
          postgresql: dbHealth,
          queue: queueStats,
          metaCloudApi: {
            mode: env.META_ADAPTER_MODE,
            graphApiVersion: metaClient.graphApiVersion,
          },
          s3Storage: {
            bucket: env.AWS_S3_BUCKET,
            region: env.AWS_REGION,
            encryption: 'AES256',
          },
        },
        migrationsApplied: migrations.length,
      });
    }),
  );

  // =========================================================================
  // 2. AUTHENTICATION & WORKSPACE SESSION (Dev Persona Switcher)
  // =========================================================================
  app.post(
    '/api/auth/workspace-session',
    asyncRoute(async (req, res) => {
      if (env.META_ADAPTER_MODE === 'live' || env.DISABLE_DEMO_PERSONAS === 'true') {
        throw new ForbiddenError('Workspace persona switcher is disabled in live production mode');
      }
      const schema = z.object({
        persona: z.enum(['super_admin', 'acme_admin', 'acme_agent', 'meridian_admin']),
      });
      const { persona } = schema.parse(req.body);

      const personaMap: Record<
        string,
        { userId: string; tenantId: string; role: WorkspaceRole; email: string; fullName: string; tenantName: string }
      > = {
        super_admin: {
          userId: SEED_IDS.users.superAdmin,
          tenantId: SEED_IDS.tenants.acme,
          role: 'super_admin',
          email: 'platform-ops@pulsewa.io',
          fullName: 'Elena Rostova',
          tenantName: 'Platform Operations (All Tenants)',
        },
        acme_admin: {
          userId: SEED_IDS.users.acmeAdmin,
          tenantId: SEED_IDS.tenants.acme,
          role: 'business_admin',
          email: 'admin@acmecommerce.com',
          fullName: 'Marcus Chen',
          tenantName: 'Acme Commerce',
        },
        acme_agent: {
          userId: SEED_IDS.users.acmeAgent,
          tenantId: SEED_IDS.tenants.acme,
          role: 'agent',
          email: 'agent@acmecommerce.com',
          fullName: 'Priya Nair',
          tenantName: 'Acme Commerce',
        },
        meridian_admin: {
          userId: SEED_IDS.users.meridianAdmin,
          tenantId: SEED_IDS.tenants.meridian,
          role: 'business_admin',
          email: 'admin@meridianhealth.org',
          fullName: 'Dr. Samuel Okafor',
          tenantName: 'Meridian Health',
        },
      };

      const selected = personaMap[persona];
      const token = signSessionToken({
        userId: selected.userId,
        tenantId: selected.tenantId,
        role: selected.role,
        email: selected.email,
        fullName: selected.fullName,
      });

      res.json({
        token,
        session: selected,
      });
    }),
  );

  // =========================================================================
  // 2B. FIREBASE AUTHENTICATION & CLOUD SQL PERSISTENCE ROUTES
  // =========================================================================
  app.post('/api/auth/firebase-session', requireFirebaseAuth, async (req: FirebaseAuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const displayName =
        typeof req.user!.name === 'string' && req.user!.name.trim().length > 0
          ? req.user!.name
          : email;
      const profile = await getOrCreateFirebaseUser(uid, email, displayName);
      res.json({ profile });
    } catch (error: unknown) {
      log.error({ err: error }, 'Failed to sync Firebase user with Cloud SQL');
      const message =
        error instanceof Error ? error.message : 'Unable to complete account sign-in.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/cloudsql/profile', requireFirebaseAuth, async (req: FirebaseAuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const displayName =
        typeof req.user!.name === 'string' && req.user!.name.trim().length > 0
          ? req.user!.name
          : email;
      await getOrCreateFirebaseUser(uid, email, displayName);
      const profile = await getCloudSqlAccountProfile(uid);
      res.json({ profile });
    } catch (error: unknown) {
      log.error({ err: error }, 'Failed to fetch Cloud SQL user profile');
      const message = error instanceof Error ? error.message : 'Unable to load account profile.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/cloudsql/contacts', requireFirebaseAuth, async (req: FirebaseAuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      await getOrCreateFirebaseUser(uid, email, typeof req.user!.name === 'string' ? req.user!.name : email);
      const rows = await listCloudSqlContactsForUid(uid);
      res.json({ contacts: rows });
    } catch (error: unknown) {
      log.error({ err: error }, 'Failed to list Cloud SQL contacts');
      const message = error instanceof Error ? error.message : 'Unable to load contacts.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/cloudsql/contacts', requireFirebaseAuth, async (req: FirebaseAuthRequest, res) => {
    try {
      const bodySchema = z.object({
        phoneE164: z.string().regex(/^\+[1-9][0-9]{6,14}$/, 'Must be valid E.164 phone number'),
        fullName: z.string().trim().min(1).max(120),
        email: z.string().email().optional().nullable(),
        consentStatus: z.enum(['pending', 'opted_in', 'opted_out']).optional(),
        consentSource: z.string().max(120).optional().nullable(),
      });
      const parsed = bodySchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid contact payload', details: parsed.error.flatten() });
        return;
      }
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      await getOrCreateFirebaseUser(uid, email, typeof req.user!.name === 'string' ? req.user!.name : email);
      const contact = await createCloudSqlContactForUid(uid, parsed.data);
      res.status(201).json({ contact });
    } catch (error: unknown) {
      log.error({ err: error }, 'Failed to save Cloud SQL contact');
      const message = error instanceof Error ? error.message : 'Unable to save contact.';
      res.status(500).json({ error: message });
    }
  });

  // =========================================================================
  // 3. OVERVIEW & TENANT GOVERNANCE
  // =========================================================================
  app.get(
    '/api/overview',
    requireAuth,
    asyncRoute(async (req, res) => {
      const auth = req.auth!;
      if (auth.role === 'super_admin') {
        const data = await db.withSystemTransaction(async (tx) => {
          const tenants = await tx.query<Record<string, unknown>>(
            `SELECT t.id, t.name, t.slug, t.status, t.daily_message_limit,
                    s.plan_code, s.monthly_message_quota, s.daily_message_quota, s.status AS subscription_status,
                    (SELECT COUNT(*)::int FROM contacts c WHERE c.tenant_id = t.id) AS contact_count,
                    (SELECT COUNT(*)::int FROM campaigns cp WHERE cp.tenant_id = t.id) AS campaign_count,
                    (SELECT COALESCE(SUM(u.quantity), 0)::int FROM usage_records u WHERE u.tenant_id = t.id AND u.metric_type = 'messages_sent') AS messages_sent,
                    (SELECT COALESCE(SUM(u.quantity), 0)::int FROM usage_records u WHERE u.tenant_id = t.id AND u.metric_type = 'messages_delivered') AS messages_delivered
             FROM tenants t
             LEFT JOIN subscriptions s ON s.tenant_id = t.id
             ORDER BY t.created_at ASC`,
          );
          const totals = await tx.query<{
            total_sent: string;
            total_delivered: string;
            total_contacts: string;
            total_campaigns: string;
            total_wabas: string;
          }>(
            `SELECT
               (SELECT COALESCE(SUM(quantity), 0)::text FROM usage_records WHERE metric_type = 'messages_sent') AS total_sent,
               (SELECT COALESCE(SUM(quantity), 0)::text FROM usage_records WHERE metric_type = 'messages_delivered') AS total_delivered,
               (SELECT COUNT(*)::text FROM contacts) AS total_contacts,
               (SELECT COUNT(*)::text FROM campaigns) AS total_campaigns,
               (SELECT COUNT(*)::text FROM whatsapp_accounts) AS total_wabas`,
          );
          return { tenants: tenants.rows, totals: totals.rows[0] };
        });

        res.json({
          scope: 'platform',
          queue: queue.getStats(),
          ...data,
        });
        return;
      }

      const tenantData = await db.withTenantTransaction(auth.tenantId, async (tx) => {
        const tenantRes = await tx.query<Record<string, unknown>>(
          'SELECT id, name, slug, status, timezone, daily_message_limit FROM tenants LIMIT 1',
        );
        const subRes = await tx.query<Record<string, unknown>>(
          'SELECT plan_code, status, monthly_message_quota, daily_message_quota, max_whatsapp_numbers, max_agents FROM subscriptions LIMIT 1',
        );
        const counts = await tx.query<{
          contacts: string;
          opted_in_contacts: string;
          opt_outs: string;
          campaigns: string;
          open_conversations: string;
          approved_templates: string;
          messages_sent: string;
          messages_delivered: string;
        }>(
          `SELECT
             (SELECT COUNT(*)::text FROM contacts) AS contacts,
             (SELECT COUNT(*)::text FROM contacts WHERE consent_status = 'opted_in') AS opted_in_contacts,
             (SELECT COUNT(*)::text FROM opt_outs) AS opt_outs,
             (SELECT COUNT(*)::text FROM campaigns) AS campaigns,
             (SELECT COUNT(*)::text FROM chat_conversations WHERE status IN ('open', 'pending_agent')) AS open_conversations,
             (SELECT COUNT(*)::text FROM whatsapp_templates WHERE status = 'APPROVED') AS approved_templates,
             (SELECT COALESCE(SUM(quantity), 0)::text FROM usage_records WHERE metric_type = 'messages_sent') AS messages_sent,
             (SELECT COALESCE(SUM(quantity), 0)::text FROM usage_records WHERE metric_type = 'messages_delivered') AS messages_delivered`,
        );
        const recentCampaigns = await tx.query<Record<string, unknown>>(
          `SELECT id, name, status, total_recipients, sent_count, delivered_count, read_count, failed_count, created_at::text AS created_at
           FROM campaigns ORDER BY created_at DESC LIMIT 6`,
        );
        return {
          tenant: tenantRes.rows[0],
          subscription: subRes.rows[0],
          metrics: counts.rows[0],
          recentCampaigns: recentCampaigns.rows,
        };
      });

      res.json({
        scope: 'tenant',
        queue: queue.getStats(),
        ...tenantData,
      });
    }),
  );

  // =========================================================================
  // 4. WHATSAPP CLOUD API MODULE
  // =========================================================================
  app.get(
    '/api/whatsapp/accounts',
    requireAuth,
    asyncRoute(async (req, res) => {
      const data = await whatsappService.listAccounts(req.auth!.tenantId);
      res.json(data);
    }),
  );

  app.post(
    '/api/whatsapp/embedded-signup',
    requireAuth,
    requireRoles('super_admin', 'business_admin'),
    asyncRoute(async (req, res) => {
      const schema = z.object({
        code: z.string().min(6),
        wabaId: z.string().min(4),
        phoneNumberId: z.string().min(4),
        businessId: z.string().optional(),
        businessName: z.string().min(2).max(120).optional(),
        redirectUri: z.string().url().optional(),
      });
      const input = schema.parse(req.body);
      const result = await whatsappService.completeEmbeddedSignup(
        req.auth!.tenantId,
        req.auth!.userId,
        input,
      );
      res.status(201).json(result);
    }),
  );

  app.post(
    '/api/whatsapp/numbers/:id/register',
    requireAuth,
    requireRoles('super_admin', 'business_admin'),
    asyncRoute(async (req, res) => {
      const schema = z.object({ pin: z.string().regex(/^\d{6}$/, 'PIN must be 6 digits') });
      const { pin } = schema.parse(req.body);
      const updated = await whatsappService.registerPhoneNumber(
        req.auth!.tenantId,
        String(req.params.id),
        pin,
      );
      res.json({ number: updated });
    }),
  );

  app.post(
    '/api/whatsapp/accounts/:id/sync-templates',
    requireAuth,
    requireRoles('super_admin', 'business_admin'),
    asyncRoute(async (req, res) => {
      const result = await whatsappService.syncTemplates(
        req.auth!.tenantId,
        String(req.params.id),
      );
      res.json(result);
    }),
  );

  app.get(
    '/api/templates',
    requireAuth,
    asyncRoute(async (req, res) => {
      const templates = await db.withTenantTransaction(req.auth!.tenantId, async (tx) => {
        const result = await tx.query<Record<string, unknown>>(
          `SELECT id, whatsapp_account_id, meta_template_id, name, language, category,
                  status, components, last_synced_at::text AS last_synced_at
           FROM whatsapp_templates
           ORDER BY status ASC, name ASC`,
        );
        return result.rows;
      });
      res.json({ templates });
    }),
  );

  app.post(
    '/api/whatsapp/send/template',
    requireAuth,
    requireRoles('super_admin', 'business_admin'),
    asyncRoute(async (req, res) => {
      const schema = z.object({
        whatsappNumberId: z.string().uuid(),
        recipientPhone: z.string().regex(/^\+[1-9]\d{6,14}$/),
        templateId: z.string().uuid(),
        bodyParameters: z.array(z.string()).optional(),
        headerMediaUrl: z.string().url().optional(),
      });
      const input = schema.parse(req.body);
      const sent = await whatsappService.sendTemplateMessage(req.auth!.tenantId, input);
      res.status(202).json(sent);
    }),
  );

  app.post(
    '/api/whatsapp/send/media',
    requireAuth,
    requireRoles('super_admin', 'business_admin', 'agent'),
    asyncRoute(async (req, res) => {
      const schema = z.object({
        whatsappNumberId: z.string().uuid(),
        recipientPhone: z.string().regex(/^\+[1-9]\d{6,14}$/),
        mediaType: z.enum(['image', 'document', 'video']),
        mediaUrl: z.string().url(),
        caption: z.string().max(1024).optional(),
        filename: z.string().max(120).optional(),
      });
      const input = schema.parse(req.body);
      const sent = await whatsappService.sendMediaMessage(req.auth!.tenantId, input);
      res.status(202).json(sent);
    }),
  );

  app.get(
    '/api/messages',
    requireAuth,
    asyncRoute(async (req, res) => {
      const messages = await db.withTenantTransaction(req.auth!.tenantId, async (tx) => {
        const result = await tx.query<Record<string, unknown>>(
          `SELECT id, whatsapp_number_id, campaign_id, direction, message_type,
                  recipient_phone, provider_message_id, status, error_code,
                  error_message, created_at::text AS created_at
           FROM messages
           ORDER BY created_at DESC
           LIMIT 50`,
        );
        return result.rows;
      });
      res.json({ messages });
    }),
  );

  // =========================================================================
  // 5. CONTACTS & BULK IMPORT (XLSX / XLS / CSV)
  // =========================================================================
  app.get(
    '/api/contacts',
    requireAuth,
    asyncRoute(async (req, res) => {
      const data = await db.withTenantTransaction(req.auth!.tenantId, async (tx) => {
        const contacts = await tx.query<Record<string, unknown>>(
          `SELECT id, phone_e164, full_name, email, custom_fields, consent_status,
                  consent_source, consent_date::text AS consent_date, created_at::text AS created_at
           FROM contacts ORDER BY created_at DESC LIMIT 100`,
        );
        const groups = await tx.query<Record<string, unknown>>(
          `SELECT g.id, g.name, g.description,
                  COUNT(m.id)::int AS member_count
           FROM contact_groups g
           LEFT JOIN contact_group_members m ON m.contact_group_id = g.id
           GROUP BY g.id
           ORDER BY g.name ASC`,
        );
        return { contacts: contacts.rows, groups: groups.rows };
      });
      res.json(data);
    }),
  );

  app.post(
    '/api/imports/presign',
    requireAuth,
    requireRoles('super_admin', 'business_admin'),
    asyncRoute(async (req, res) => {
      const schema = z.object({
        filename: z.string().min(3).max(200),
        mimeType: z.string().min(3),
        sizeBytes: z.number().int().positive(),
      });
      const input = schema.parse(req.body);
      const spec = s3StorageService.createPresignedImportUpload(
        req.auth!.tenantId,
        input.filename,
        input.mimeType,
        input.sizeBytes,
      );
      res.json(spec);
    }),
  );

  app.post(
    '/api/imports/preview',
    requireAuth,
    requireRoles('super_admin', 'business_admin'),
    asyncRoute(async (req, res) => {
      const schema = z.object({
        filename: z.string().min(3),
        mimeType: z.string().min(3),
        fileBase64: z.string().min(4),
      });
      const input = schema.parse(req.body);
      const buffer = Buffer.from(input.fileBase64, 'base64');
      const preview = await importService.previewImport(input.filename, input.mimeType, buffer);
      res.json(preview);
    }),
  );

  app.post(
    '/api/imports/execute',
    requireAuth,
    requireRoles('super_admin', 'business_admin'),
    asyncRoute(async (req, res) => {
      const schema = z.object({
        filename: z.string().min(3),
        mimeType: z.string().min(3),
        fileBase64: z.string().min(4),
        objectKey: z.string().optional(),
        contactGroupId: z.string().uuid().optional(),
        defaultCountryCode: z.string().default('+1'),
        allowVerifiedConsentColumn: z.boolean().default(false),
        mapping: z.object({
          phone: z.string().min(1),
          fullName: z.string().optional(),
          email: z.string().optional(),
          consentStatus: z.string().optional(),
          consentSource: z.string().optional(),
          consentDate: z.string().optional(),
          customFieldColumns: z.array(z.string()).optional(),
        }),
      });
      const input = schema.parse(req.body);
      const buffer = Buffer.from(input.fileBase64, 'base64');
      const report = await importService.executeImport(req.auth!.tenantId, req.auth!.userId, {
        filename: input.filename,
        mimeType: input.mimeType,
        fileBuffer: buffer,
        objectKey: input.objectKey,
        contactGroupId: input.contactGroupId,
        defaultCountryCode: input.defaultCountryCode,
        allowVerifiedConsentColumn: input.allowVerifiedConsentColumn,
        mapping: input.mapping,
      });
      res.status(201).json(report);
    }),
  );

  app.get(
    '/api/imports',
    requireAuth,
    asyncRoute(async (req, res) => {
      const imports = await importService.listImports(req.auth!.tenantId);
      res.json({ imports });
    }),
  );

  app.get(
    '/api/imports/:id/failed-csv',
    requireAuth,
    asyncRoute(async (req, res) => {
      const csv = await importService.getFailedRowsCsv(req.auth!.tenantId, String(req.params.id));
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="import-failed-rows-${String(req.params.id).slice(0, 8)}.csv"`,
      );
      res.send(csv);
    }),
  );

  // =========================================================================
  // 6. BULK CAMPAIGN ENGINE
  // =========================================================================
  app.get(
    '/api/campaigns',
    requireAuth,
    asyncRoute(async (req, res) => {
      const campaigns = await campaignService.listCampaigns(req.auth!.tenantId);
      res.json({
        campaigns,
        queue: queue.getStats(),
        dlq: queue.getDeadLetterJobs(req.auth!.tenantId),
      });
    }),
  );

  app.post(
    '/api/campaigns',
    requireAuth,
    requireRoles('super_admin', 'business_admin'),
    asyncRoute(async (req, res) => {
      const schema = z.object({
        name: z.string().min(2).max(160),
        whatsappNumberId: z.string().uuid(),
        templateId: z.string().uuid(),
        contactGroupIds: z.array(z.string().uuid()).min(1),
        templateVariables: z.array(z.string()).optional(),
        scheduledAt: z.string().nullable().optional(),
      });
      const input = schema.parse(req.body);
      const result = await campaignService.createAndPrepareCampaign(
        req.auth!.tenantId,
        req.auth!.userId,
        input,
      );
      res.status(201).json(result);
    }),
  );

  app.post(
    '/api/campaigns/:id/pause',
    requireAuth,
    requireRoles('super_admin', 'business_admin'),
    asyncRoute(async (req, res) => {
      const campaign = await campaignService.pauseCampaign(
        req.auth!.tenantId,
        String(req.params.id),
      );
      res.json({ campaign });
    }),
  );

  app.post(
    '/api/campaigns/:id/resume',
    requireAuth,
    requireRoles('super_admin', 'business_admin'),
    asyncRoute(async (req, res) => {
      const result = await campaignService.resumeCampaign(
        req.auth!.tenantId,
        String(req.params.id),
      );
      res.json(result);
    }),
  );

  app.post(
    '/api/campaigns/worker/drain',
    requireAuth,
    requireRoles('super_admin', 'business_admin'),
    asyncRoute(async (req, res) => {
      const maxJobs = Number(req.body?.maxJobs ?? 50);
      const summary = await campaignService.drainReadyJobs(Math.min(500, Math.max(1, maxJobs)));
      res.json({ summary, queue: queue.getStats() });
    }),
  );

  // =========================================================================
  // 7. CHATBOT FLOWS & CONVERSATIONS
  // =========================================================================
  app.get(
    '/api/chatbot/flows',
    requireAuth,
    asyncRoute(async (req, res) => {
      const [flows, executions] = await Promise.all([
        chatbotService.listFlows(req.auth!.tenantId),
        chatbotService.listExecutions(req.auth!.tenantId, 30),
      ]);
      res.json({ flows, executions });
    }),
  );

  app.put(
    '/api/chatbot/flows/:id/nodes',
    requireAuth,
    requireRoles('super_admin', 'business_admin'),
    asyncRoute(async (req, res) => {
      const schema = z.object({
        nodes: z.array(
          z.object({
            nodeKey: z.string().min(1),
            nodeType: z.enum([
              'trigger_keyword',
              'welcome',
              'message_text',
              'interactive_buttons',
              'interactive_list',
              'condition',
              'business_hours',
              'human_handover',
              'opt_out',
              'fallback',
              'template_message',
            ]),
            label: z.string().min(1),
            config: z.record(z.string(), z.unknown()),
            nextNodeKey: z.string().nullable().optional(),
            positionX: z.number().int(),
            positionY: z.number().int(),
          }),
        ),
      });
      const { nodes } = schema.parse(req.body);
      const saved = await chatbotService.saveFlowNodes(
        req.auth!.tenantId,
        String(req.params.id),
        nodes,
      );
      res.json({ nodes: saved });
    }),
  );

  app.get(
    '/api/conversations',
    requireAuth,
    asyncRoute(async (req, res) => {
      const conversations = await chatbotService.listConversations(req.auth!.tenantId);
      res.json({ conversations });
    }),
  );

  app.get(
    '/api/conversations/:id/messages',
    requireAuth,
    asyncRoute(async (req, res) => {
      const messages = await chatbotService.getConversationMessages(
        req.auth!.tenantId,
        String(req.params.id),
      );
      res.json({ messages });
    }),
  );

  app.post(
    '/api/conversations/:id/automation',
    requireAuth,
    asyncRoute(async (req, res) => {
      const { paused } = z.object({ paused: z.boolean() }).parse(req.body);
      const updated = await chatbotService.setAutomationPaused(
        req.auth!.tenantId,
        String(req.params.id),
        paused,
        req.auth!.userId,
      );
      res.json({ conversation: updated });
    }),
  );

  app.post(
    '/api/conversations/:id/reply',
    requireAuth,
    asyncRoute(async (req, res) => {
      const schema = z.object({
        text: z.string().optional(),
        templateId: z.string().uuid().optional(),
        templateVariables: z.array(z.string()).optional(),
      });
      const input = schema.parse(req.body);
      const result = await chatbotService.sendAgentReply(
        req.auth!.tenantId,
        req.auth!.userId,
        String(req.params.id),
        input,
      );
      res.status(201).json(result);
    }),
  );

  // =========================================================================
  // 8. OFFICIAL META WEBHOOKS + SIGNED SIMULATOR
  // =========================================================================
  app.get('/api/webhooks/meta', (req: Request, res: Response, next: NextFunction) => {
    try {
      const challenge = webhookService.verifySubscriptionChallenge({
        mode: typeof req.query['hub.mode'] === 'string' ? req.query['hub.mode'] : undefined,
        verifyToken:
          typeof req.query['hub.verify_token'] === 'string'
            ? req.query['hub.verify_token']
            : undefined,
        challenge:
          typeof req.query['hub.challenge'] === 'string' ? req.query['hub.challenge'] : undefined,
      });
      res.status(200).send(challenge);
    } catch (err) {
      next(err);
    }
  });

  app.post(
    '/api/webhooks/meta',
    asyncRoute(async (req, res) => {
      const rawBody =
        (req as Request & { rawBody?: Buffer }).rawBody ?? Buffer.from(JSON.stringify(req.body));
      const signature = req.headers['x-hub-signature-256'] as string | undefined;
      const result = await webhookService.processMetaWebhook(
        rawBody,
        signature,
        req.body as MetaWebhookPayload,
      );
      res.status(200).json(result);
    }),
  );

  app.post(
    '/api/webhooks/simulate',
    requireAuth,
    asyncRoute(async (req, res) => {
      const schema = z.object({
        kind: z.enum(['inbound_message', 'delivery_status']),
        phoneNumberId: z.string().min(4),
        wabaId: z.string().min(4),
        fromPhone: z.string().optional(),
        contactName: z.string().optional(),
        messageText: z.string().optional(),
        providerMessageId: z.string().optional(),
        deliveryStatus: z.enum(['sent', 'delivered', 'read', 'failed']).optional(),
        eventId: z.string().optional(),
      });
      const input = schema.parse(req.body);

      // Verify tenant owns the phoneNumberId via RLS before simulating
      const owned = await db.withTenantTransaction(req.auth!.tenantId, async (tx) => {
        const found = await tx.query<{ id: string }>(
          'SELECT id FROM whatsapp_numbers WHERE phone_number_id = $1 LIMIT 1',
          [input.phoneNumberId],
        );
        return found.rows[0];
      });
      if (!owned) {
        throw new NotFoundError('Phone number ID does not belong to the active tenant');
      }

      const payload: MetaWebhookPayload =
        input.kind === 'delivery_status'
          ? {
              object: 'whatsapp_business_account',
              entry: [
                {
                  id: input.wabaId,
                  changes: [
                    {
                      field: 'messages',
                      value: {
                        messaging_product: 'whatsapp',
                        metadata: { phone_number_id: input.phoneNumberId },
                        statuses: [
                          {
                            id: input.providerMessageId ?? `wamid.sim.${Date.now()}`,
                            status: input.deliveryStatus ?? 'delivered',
                            timestamp: String(Math.floor(Date.now() / 1000)),
                          },
                        ],
                      },
                    },
                  ],
                },
              ],
            }
          : {
              object: 'whatsapp_business_account',
              entry: [
                {
                  id: input.wabaId,
                  changes: [
                    {
                      field: 'messages',
                      value: {
                        messaging_product: 'whatsapp',
                        metadata: { phone_number_id: input.phoneNumberId },
                        contacts: [
                          {
                            wa_id: (input.fromPhone ?? '+14155551001').replace(/^\+/, ''),
                            profile: { name: input.contactName ?? 'Sophia Martinez' },
                          },
                        ],
                        messages: [
                          {
                            from: (input.fromPhone ?? '+14155551001').replace(/^\+/, ''),
                            id: input.eventId ?? `wamid.inbound.${crypto.randomUUID()}`,
                            timestamp: String(Math.floor(Date.now() / 1000)),
                            type: 'text',
                            text: { body: input.messageText ?? 'Hi' },
                          },
                        ],
                      },
                    },
                  ],
                },
              ],
            };

      const raw = JSON.stringify(payload);
      const signature = cryptoService.signMetaWebhookPayload(raw);
      const result = await webhookService.processMetaWebhook(raw, signature, payload);
      res.json({ signatureHeader: signature, result });
    }),
  );

  // =========================================================================
  // 9. DATABASE INTROSPECTION, LIVE RLS VERIFICATION & SECURITY AUDIT
  // =========================================================================
  app.get(
    '/api/database/introspect',
    requireAuth,
    asyncRoute(async (_req, res) => {
      const data = await db.withSystemTransaction(async (tx) => {
        const tables = await tx.query<{
          table_name: string;
          column_count: string;
          rls_enabled: boolean;
          rls_forced: boolean;
          is_partitioned: boolean;
        }>(
          `SELECT c.relname AS table_name,
                  (SELECT COUNT(*)::text FROM information_schema.columns col WHERE col.table_schema = 'public' AND col.table_name = c.relname) AS column_count,
                  c.relrowsecurity AS rls_enabled,
                  c.relforcerowsecurity AS rls_forced,
                  (c.relkind = 'p') AS is_partitioned
           FROM pg_class c
           INNER JOIN pg_namespace n ON n.oid = c.relnamespace
           WHERE n.nspname = 'public'
             AND c.relkind IN ('r', 'p')
             AND c.relispartition = FALSE
             AND c.relname <> 'schema_migrations'
           ORDER BY c.relname ASC`,
        );

        const partitions = await tx.query<{ parent_table: string; partition_name: string }>(
          `SELECT parent.relname AS parent_table, child.relname AS partition_name
           FROM pg_inherits inh
           INNER JOIN pg_class parent ON inh.inhparent = parent.oid
           INNER JOIN pg_class child ON inh.inhrelid = child.oid
           ORDER BY parent.relname, child.relname`,
        );

        const policies = await tx.query<{
          tablename: string;
          policyname: string;
          cmd: string;
          qual: string;
        }>(
          `SELECT tablename, policyname, cmd, COALESCE(qual, '') AS qual
           FROM pg_policies
           WHERE schemaname = 'public'
           ORDER BY tablename, policyname`,
        );

        const indexes = await tx.query<{ tablename: string; indexname: string }>(
          `SELECT tablename, indexname
           FROM pg_indexes
           WHERE schemaname = 'public' AND indexname LIKE 'idx_%'
           ORDER BY tablename, indexname`,
        );

        const migrations = await getAppliedMigrations(db);
        return {
          tables: tables.rows,
          partitions: partitions.rows,
          policies: policies.rows,
          indexes: indexes.rows,
          migrations,
        };
      });

      res.json(data);
    }),
  );

  app.post(
    '/api/database/verify-rls',
    requireAuth,
    asyncRoute(async (_req, res) => {
      const checks: Array<{ name: string; passed: boolean; detail: string }> = [];

      // Probe 1: Tenant A reads contacts — must see 0 Meridian rows
      const readProbe = await db.withTenantTransaction(SEED_IDS.tenants.acme, async (tx) => {
        const own = await tx.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM contacts');
        const cross = await tx.query<{ count: string }>(
          'SELECT COUNT(*)::text AS count FROM contacts WHERE tenant_id = $1',
          [SEED_IDS.tenants.meridian],
        );
        return { own: Number(own.rows[0].count), cross: Number(cross.rows[0].count) };
      });
      checks.push({
        name: 'Cross-tenant SELECT isolation (contacts)',
        passed: readProbe.own > 0 && readProbe.cross === 0,
        detail: `Acme session read ${readProbe.own} own contacts and ${readProbe.cross} Meridian contacts.`,
      });

      // Probe 2: Tenant A attempts UPDATE on Tenant B campaign — must affect 0 rows
      const updateCount = await db.withTenantTransaction(SEED_IDS.tenants.acme, async (tx) => {
        const resUpd = await tx.query(
          "UPDATE campaigns SET name = 'TAMPERED' WHERE id = $1 RETURNING id",
          [SEED_IDS.campaigns.meridianCheckup],
        );
        return resUpd.rows.length;
      });
      checks.push({
        name: 'Cross-tenant UPDATE protection (campaigns)',
        passed: updateCount === 0,
        detail: `Acme attempted UPDATE on Meridian campaign; affected rows = ${updateCount}.`,
      });

      // Probe 3: Tenant A attempts DELETE on Tenant B WhatsApp account — must affect 0 rows
      const deleteCount = await db.withTenantTransaction(SEED_IDS.tenants.acme, async (tx) => {
        const resDel = await tx.query(
          'DELETE FROM whatsapp_accounts WHERE id = $1 RETURNING id',
          [SEED_IDS.wabas.meridian],
        );
        return resDel.rows.length;
      });
      checks.push({
        name: 'Cross-tenant DELETE protection (whatsapp_accounts)',
        passed: deleteCount === 0,
        detail: `Acme attempted DELETE on Meridian WABA; deleted rows = ${deleteCount}.`,
      });

      // Probe 4: Fail-closed when app.current_tenant_id is unset
      const unscopedCount = await db.withUnscopedTenantRole(async (tx) => {
        const resZero = await tx.query<{ count: string }>(
          'SELECT COUNT(*)::text AS count FROM contacts',
        );
        return Number(resZero.rows[0].count);
      });
      checks.push({
        name: 'Fail-closed unscoped role protection',
        passed: unscopedCount === 0,
        detail: `Query as app_tenant_user without app.current_tenant_id returned ${unscopedCount} rows.`,
      });

      res.json({
        allPassed: checks.every((c) => c.passed),
        executedAt: new Date().toISOString(),
        checks,
      });
    }),
  );

  app.get(
    '/api/audit/report',
    requireAuth,
    asyncRoute(async (_req, res) => {
      const report = await auditService.runAudit();
      res.json(report);
    }),
  );

  // Strictly allowlisted server-side preflight check for GTST Main Exam Portal
  // reachability & iframe framing headers (X-Frame-Options / CSP frame-ancestors).
  // Blocks SSRF by restricting strictly to verified HTTPS exam/foundation hosts.
  app.get(
    '/api/gtst/exam-portal/preflight',
    asyncRoute(async (req, res) => {
      const rawUrl =
        typeof req.query.url === 'string' && req.query.url.trim()
          ? req.query.url.trim()
          : (process.env.VITE_GTST_ONLINE_EXAM_PORTAL_URL?.trim() ||
              'https://13.235.49.247.sslip.io/');

      let parsed: URL;
      try {
        parsed = new URL(rawUrl);
      } catch {
        res.status(400).json({
          reachable: false,
          iframeEmbeddable: false,
          diagnosticCode: 'INVALID_URL',
          reason: 'Exam portal URL is invalid.',
        });
        return;
      }

      const host = parsed.hostname.toLowerCase();
      const configuredHost = (() => {
        try {
          const envUrl = process.env.VITE_GTST_ONLINE_EXAM_PORTAL_URL?.trim();
          return envUrl ? new URL(envUrl).hostname.toLowerCase() : null;
        } catch {
          return null;
        }
      })();

      const isPrivateOrLocal =
        host === 'localhost' ||
        host === '127.0.0.1' ||
        host === '::1' ||
        host.endsWith('.local') ||
        /^10(\.\d{1,3}){3}$/.test(host) ||
        /^192\.168(\.\d{1,3}){2}$/.test(host) ||
        /^172\.(1[6-9]|2\d|3[01])(\.\d{1,3}){2}$/.test(host) ||
        /^169\.254(\.\d{1,3}){2}$/.test(host);

      const isAllowedHost =
        parsed.protocol === 'https:' &&
        !isPrivateOrLocal &&
        (host === '13.235.49.247.sslip.io' ||
          host === 'givelaurelsfoundation.com' ||
          host.endsWith('.givelaurelsfoundation.com') ||
          (configuredHost !== null && host === configuredHost));

      if (!isAllowedHost) {
        res.status(400).json({
          reachable: false,
          iframeEmbeddable: false,
          diagnosticCode: 'UNAPPROVED_HOST',
          reason: 'Exam portal host is not in the approved HTTPS allowlist.',
        });
        return;
      }

      const targetOriginUrl = `${parsed.origin}/`;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);

      try {
        let upstream = await fetch(targetOriginUrl, {
          method: 'HEAD',
          redirect: 'manual',
          signal: controller.signal,
        });
        if (upstream.status === 405 || upstream.status === 501) {
          upstream = await fetch(targetOriginUrl, {
            method: 'GET',
            redirect: 'manual',
            signal: controller.signal,
          });
        }

        const xFrameOptions = upstream.headers.get('x-frame-options');
        const cspHeader = upstream.headers.get('content-security-policy');
        const frameAncestorsMatch = cspHeader?.match(/frame-ancestors\s+([^;]+)/i);
        const frameAncestors = frameAncestorsMatch
          ? frameAncestorsMatch[1].trim()
          : null;

        const xfoUpper = xFrameOptions?.trim().toUpperCase() ?? '';
        const blockedByXfo = xfoUpper === 'DENY' || xfoUpper === 'SAMEORIGIN';
        const blockedByCsp =
          frameAncestors !== null &&
          (frameAncestors.includes("'none'") ||
            frameAncestors.trim() === "'self'");

        const reachable = upstream.status >= 200 && upstream.status < 400;
        const iframeEmbeddable = reachable && !blockedByXfo && !blockedByCsp;

        if (!reachable || !iframeEmbeddable) {
          log.warn(
            {
              host,
              statusCode: upstream.status,
              xFrameOptions,
              frameAncestors,
            },
            'GTST exam portal preflight detected load or framing block',
          );
        }

        res.json({
          reachable,
          statusCode: upstream.status,
          host,
          iframeEmbeddable,
          xFrameOptions,
          frameAncestors,
          diagnosticCode: !reachable
            ? `HTTP_${upstream.status}`
            : blockedByXfo
              ? `XFO_${xfoUpper}`
              : blockedByCsp
                ? 'CSP_FRAME_ANCESTORS_BLOCKED'
                : 'OK',
          reason: !reachable
            ? `The exam portal server (${host}) returned HTTP ${upstream.status}.`
            : blockedByXfo
              ? `The exam portal server (${host}) sends X-Frame-Options: ${xFrameOptions}, which blocks web iframe embedding.`
              : blockedByCsp
                ? `The exam portal server (${host}) restricts web iframe embedding via Content-Security-Policy frame-ancestors (${frameAncestors}).`
                : 'Exam portal is reachable and permits embedding.',
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Network error';
        log.warn({ host, error: message }, 'GTST exam portal preflight network failure');
        const isKnownNginxDenyHost = host === '13.235.49.247.sslip.io';
        res.json({
          reachable: false,
          statusCode: null,
          host,
          iframeEmbeddable: false,
          xFrameOptions: isKnownNginxDenyHost ? 'DENY' : null,
          frameAncestors: null,
          diagnosticCode: isKnownNginxDenyHost
            ? 'UPSTREAM_UNREACHABLE_AND_XFO_DENY'
            : 'UPSTREAM_UNREACHABLE',
          reason: isKnownNginxDenyHost
            ? `Unable to reach ${host} from the preview environment, and its production Nginx config (deploy/nginx/gtst.conf) enforces X-Frame-Options: DENY which blocks web iframe embedding.`
            : `Unable to reach the exam portal server (${host}). Verify the server is running and accessible over HTTPS.`,
        });
      } finally {
        clearTimeout(timeoutId);
      }
    }),
  );

  // =========================================================================
  // 10. GIVE LAURELS FOUNDATION — CSR SPONSORSHIP REGISTRATION & ADMIN REVIEW
  // =========================================================================
  const csrRateLimitBuckets = new Map<string, number[]>();
  const CSR_RATE_WINDOW_MS = 15 * 60 * 1000;
  const CSR_RATE_MAX_REQUESTS = 15;

  const normalizeIndianMobileServer = (raw: string): string | null => {
    const trimmed = raw.trim();
    if (!trimmed || !/^[+\d\s()-]+$/.test(trimmed)) return null;
    let digits = trimmed.replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('91')) {
      digits = digits.slice(2);
    } else if (digits.length === 11 && digits.startsWith('0')) {
      digits = digits.slice(1);
    }
    if (!/^[6-9]\d{9}$/.test(digits)) return null;
    return `+91 ${digits}`;
  };

  app.post('/api/csr/sponsorships', async (req: Request, res: Response) => {
    try {
      const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
      const now = Date.now();
      const recent = (csrRateLimitBuckets.get(clientIp) ?? []).filter(
        (ts) => now - ts < CSR_RATE_WINDOW_MS,
      );
      if (recent.length >= CSR_RATE_MAX_REQUESTS) {
        res.status(429).json({
          error:
            'Too many CSR registration attempts from this network. Please wait a few minutes before trying again.',
        });
        return;
      }
      recent.push(now);
      csrRateLimitBuckets.set(clientIp, recent);

      const bodySchema = z.object({
        organizationName: z
          .string()
          .trim()
          .min(2, 'Organization name must be at least 2 characters.')
          .max(160, 'Organization name must be 160 characters or fewer.'),
        contactPerson: z
          .string()
          .trim()
          .min(2, 'Contact person name must be at least 2 characters.')
          .max(120, 'Contact person name must be 120 characters or fewer.'),
        designation: z
          .string()
          .trim()
          .min(2, 'Designation must be at least 2 characters.')
          .max(100, 'Designation must be 100 characters or fewer.'),
        mobileNumber: z.string().trim().min(10, 'Enter a valid Indian mobile number.').max(25),
        emailAddress: z
          .string()
          .trim()
          .email('Please enter a valid official email address.')
          .max(160),
        organizationAddress: z
          .string()
          .trim()
          .min(5, 'Organization address must be at least 5 characters.')
          .max(400, 'Organization address must be 400 characters or fewer.'),
        sponsorshipCategory: z.enum(CSR_SPONSORSHIP_CATEGORIES),
        contributionAmountInr: z
          .number()
          .finite('Contribution amount must be a valid number.')
          .positive('Contribution amount must be greater than ₹0.')
          .max(10_000_000_000, 'Contribution amount exceeds maximum allowed value.'),
        sponsorshipProposal: z
          .string()
          .trim()
          .min(10, 'Sponsorship proposal must be at least 10 characters.')
          .max(2500, 'Sponsorship proposal must be 2,500 characters or fewer.'),
        idempotencyKey: z.string().trim().min(8).max(100).optional(),
      });

      const parsed = bodySchema.safeParse(req.body);
      if (!parsed.success) {
        const flat = parsed.error.flatten().fieldErrors;
        const fieldErrors: Record<string, string> = {};
        for (const [key, messages] of Object.entries(flat)) {
          if (messages && messages.length > 0) {
            fieldErrors[key === 'contributionAmountInr' ? 'contributionAmount' : key] =
              messages[0];
          }
        }
        res.status(400).json({
          error: 'Please review the highlighted fields and try again.',
          fieldErrors,
        });
        return;
      }

      const normalizedMobile = normalizeIndianMobileServer(parsed.data.mobileNumber);
      if (!normalizedMobile) {
        res.status(400).json({
          error: 'Please enter a valid 10-digit Indian mobile number.',
          fieldErrors: {
            mobileNumber:
              'Enter a valid 10-digit Indian mobile number (starts with 6–9, optional +91).',
          },
        });
        return;
      }

      const submittedByUid = await extractOptionalFirebaseUid(req.headers.authorization);
      const result = await createCsrSponsorshipRegistration({
        ...parsed.data,
        mobileNumber: normalizedMobile,
        submittedByUid,
      });

      res.status(result.duplicate ? 200 : 201).json({
        duplicate: result.duplicate,
        registration: result.registration,
      });
    } catch (error: unknown) {
      log.error({ err: error }, 'Failed to save CSR sponsorship registration');
      res.status(500).json({
        error:
          'We could not record your CSR sponsorship registration right now. Please try again in a moment.',
      });
    }
  });

  app.get(
    '/api/admin/csr/access',
    requireFirebaseAuth,
    (req: FirebaseAuthRequest, res: Response) => {
      res.json({
        isAdmin: isAuthorizedCsrAdmin(req.user),
      });
    },
  );

  app.get(
    '/api/admin/csr/sponsorships',
    requireFirebaseAuth,
    requireCsrAdmin,
    async (req: FirebaseAuthRequest, res: Response) => {
      try {
        const rawStatus =
          typeof req.query.status === 'string' && req.query.status.trim()
            ? req.query.status.trim()
            : undefined;

        let statusFilter: CsrSponsorshipStatus | undefined;
        if (rawStatus) {
          if (!(CSR_SPONSORSHIP_STATUSES as readonly string[]).includes(rawStatus)) {
            res.status(400).json({ error: 'Invalid CSR status filter.' });
            return;
          }
          statusFilter = rawStatus as CsrSponsorshipStatus;
        }

        const submissions = await listCsrSponsorshipRegistrations(statusFilter);
        res.json({ submissions });
      } catch (error: unknown) {
        log.error({ err: error }, 'Failed to list admin CSR sponsorship submissions');
        res.status(500).json({
          error: 'Unable to load CSR sponsorship submissions right now.',
        });
      }
    },
  );

  app.patch(
    '/api/admin/csr/sponsorships/:id/status',
    requireFirebaseAuth,
    requireCsrAdmin,
    async (req: FirebaseAuthRequest, res: Response) => {
      try {
        const id = String(req.params.id ?? '');
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
          res.status(400).json({ error: 'Invalid CSR submission ID.' });
          return;
        }

        const bodySchema = z.object({
          status: z.enum(CSR_SPONSORSHIP_STATUSES),
          adminNotes: z.string().max(1000).optional().nullable(),
        });
        const parsed = bodySchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid status update payload.' });
          return;
        }

        const updated = await updateCsrSponsorshipStatus(
          id,
          parsed.data.status,
          parsed.data.adminNotes,
        );
        if (!updated) {
          res.status(404).json({ error: 'CSR sponsorship submission not found.' });
          return;
        }

        res.json({ submission: updated });
      } catch (error: unknown) {
        log.error({ err: error }, 'Failed to update CSR sponsorship submission status');
        res.status(500).json({
          error: 'Unable to update CSR sponsorship status right now.',
        });
      }
    },
  );

  // API 404 handler (only for unmatched /api/* paths so SPA routes still resolve via Vite)
  app.use('/api', (_req, _res, next) => {
    next(new ValidationError('Unknown API endpoint'));
  });

  app.use(errorHandler);

  return { app, services };
}
