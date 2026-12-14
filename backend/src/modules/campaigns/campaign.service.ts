import type { Database } from '../../database/connection.ts';
import { createModuleLogger } from '../../config/logger.ts';
import { ForbiddenError, NotFoundError, ValidationError } from '../../middleware/errorHandler.ts';
import { CampaignQueueBroker, type CampaignRecipientJob } from '../../queues/campaign.queue.ts';
import type { WhatsAppService } from '../whatsapp/whatsapp.service.ts';
import { MetaApiError } from '../whatsapp/whatsapp.types.ts';

const log = createModuleLogger('campaign-service');

export interface CreateCampaignInput {
  name: string;
  whatsappNumberId: string;
  templateId: string;
  contactGroupIds: string[];
  templateVariables?: string[];
  scheduledAt?: string | null;
}

export interface CampaignRow {
  id: string;
  tenant_id: string;
  whatsapp_number_id: string;
  template_id: string;
  name: string;
  status: string;
  scheduled_at: string | null;
  total_recipients: number;
  excluded_opt_out: number;
  excluded_no_consent: number;
  excluded_duplicates: number;
  queued_count: number;
  sent_count: number;
  delivered_count: number;
  read_count: number;
  failed_count: number;
  created_at: string;
}

export interface BulkRecipientCandidate {
  contactId: string;
  phoneE164: string;
  consentStatus: 'opted_in' | 'pending' | 'opted_out';
}

export interface PreparedBatchResult {
  eligible: BulkRecipientCandidate[];
  excludedOptOut: number;
  excludedNoConsent: number;
  excludedDuplicates: number;
}

/**
 * Pure deterministic preparation filter suitable for 50,000+ recipients in milliseconds:
 * validates consent === 'opted_in', excludes opt-outs, and removes duplicate phone numbers.
 */
export function filterAndDeduplicateRecipients(
  candidates: BulkRecipientCandidate[],
  optOutPhones: Set<string>,
): PreparedBatchResult {
  const seenPhones = new Set<string>();
  const eligible: BulkRecipientCandidate[] = [];
  let excludedOptOut = 0;
  let excludedNoConsent = 0;
  let excludedDuplicates = 0;

  for (const c of candidates) {
    if (seenPhones.has(c.phoneE164)) {
      excludedDuplicates++;
      continue;
    }
    seenPhones.add(c.phoneE164);

    if (c.consentStatus === 'opted_out' || optOutPhones.has(c.phoneE164)) {
      excludedOptOut++;
      continue;
    }
    if (c.consentStatus !== 'opted_in') {
      excludedNoConsent++;
      continue;
    }
    eligible.push(c);
  }

  return { eligible, excludedOptOut, excludedNoConsent, excludedDuplicates };
}

export class CampaignService {
  constructor(
    private readonly db: Database,
    private readonly whatsappService: WhatsAppService,
    private readonly queue: CampaignQueueBroker,
  ) {}

  async listCampaigns(tenantId: string): Promise<CampaignRow[]> {
    return this.db.withTenantTransaction(tenantId, async (tx) => {
      const res = await tx.query<CampaignRow>(
        `SELECT id, tenant_id, whatsapp_number_id, template_id, name, status,
                scheduled_at::text AS scheduled_at, total_recipients, excluded_opt_out,
                excluded_no_consent, excluded_duplicates, queued_count, sent_count,
                delivered_count, read_count, failed_count, created_at::text AS created_at
         FROM campaigns
         ORDER BY created_at DESC`,
      );
      return res.rows;
    });
  }

  /**
   * Transactionally creates a campaign, validates template APPROVED status & subscription limits,
   * filters consent/opt-outs/duplicates, creates campaign_recipients rows, and reconciles into BullMQ.
   */
  async createAndPrepareCampaign(
    tenantId: string,
    actorUserId: string | null,
    input: CreateCampaignInput,
  ): Promise<{ campaign: CampaignRow; enqueuedJobs: number; reconciliationPending: boolean }> {
    if (!input.contactGroupIds || input.contactGroupIds.length === 0) {
      throw new ValidationError('At least one contact group must be selected');
    }

    const scheduledDate = input.scheduledAt ? new Date(input.scheduledAt) : null;
    if (scheduledDate && Number.isNaN(scheduledDate.getTime())) {
      throw new ValidationError('Invalid scheduledAt timestamp');
    }
    const isFutureScheduled = Boolean(scheduledDate && scheduledDate.getTime() > Date.now());

    const created = await this.db.withTenantTransaction(tenantId, async (tx) => {
      // 1. Verify subscription is active and enforce daily quota
      const subRes = await tx.query<{ status: string; daily_message_quota: number }>(
        'SELECT status, daily_message_quota FROM subscriptions LIMIT 1',
      );
      const sub = subRes.rows[0];
      if (!sub || (sub.status !== 'active' && sub.status !== 'trialing')) {
        throw new ForbiddenError('An active subscription is required to launch campaigns');
      }

      // 2. Verify template belongs to tenant AND is APPROVED by Meta
      const tplRes = await tx.query<{ id: string; name: string; status: string }>(
        'SELECT id, name, status FROM whatsapp_templates WHERE id = $1',
        [input.templateId],
      );
      const tpl = tplRes.rows[0];
      if (!tpl) {
        throw new NotFoundError('Selected WhatsApp template not found');
      }
      if (tpl.status !== 'APPROVED') {
        throw new ForbiddenError(
          `Template '${tpl.name}' is ${tpl.status}. Only APPROVED templates can be used in bulk campaigns.`,
        );
      }

      // 3. Verify WhatsApp phone number belongs to tenant
      const numRes = await tx.query<{ id: string }>(
        'SELECT id FROM whatsapp_numbers WHERE id = $1',
        [input.whatsappNumberId],
      );
      if (numRes.rows.length === 0) {
        throw new NotFoundError('Selected WhatsApp phone number not found');
      }

      // 4. Load contact candidates from selected groups + tenant opt-outs
      const placeholders = input.contactGroupIds.map((_, i) => `$${i + 1}`).join(', ');
      const candidatesRes = await tx.query<{
        contact_id: string;
        phone_e164: string;
        consent_status: 'opted_in' | 'pending' | 'opted_out';
      }>(
        `SELECT c.id AS contact_id, c.phone_e164, c.consent_status
         FROM contact_group_members m
         INNER JOIN contacts c ON c.id = m.contact_id
         WHERE m.contact_group_id IN (${placeholders})
         ORDER BY c.created_at ASC`,
        input.contactGroupIds,
      );

      const optOutsRes = await tx.query<{ phone_e164: string }>('SELECT phone_e164 FROM opt_outs');
      const optOutSet = new Set(optOutsRes.rows.map((r) => r.phone_e164));

      const prepared = filterAndDeduplicateRecipients(
        candidatesRes.rows.map((r) => ({
          contactId: r.contact_id,
          phoneE164: r.phone_e164,
          consentStatus: r.consent_status,
        })),
        optOutSet,
      );

      // Enforce daily subscription quota
      const usageRes = await tx.query<{ quantity: string }>(
        `SELECT COALESCE(SUM(quantity), 0)::text AS quantity
         FROM usage_records
         WHERE usage_date = CURRENT_DATE AND metric_type = 'messages_sent'`,
      );
      const usedToday = Number(usageRes.rows[0]?.quantity ?? 0);
      if (usedToday + prepared.eligible.length > sub.daily_message_quota) {
        throw new ForbiddenError(
          `Campaign (${prepared.eligible.length} recipients) exceeds remaining daily quota (${Math.max(0, sub.daily_message_quota - usedToday)} left of ${sub.daily_message_quota})`,
        );
      }

      const initialStatus = isFutureScheduled
        ? 'scheduled'
        : prepared.eligible.length > 0
          ? 'running'
          : 'completed';

      // 5. Insert campaign row
      const campRes = await tx.query<CampaignRow>(
        `INSERT INTO campaigns (
           tenant_id, whatsapp_number_id, template_id, created_by, name, status,
           scheduled_at, started_at, template_variables, total_recipients,
           excluded_opt_out, excluded_no_consent, excluded_duplicates
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10, $11, $12, $13)
         RETURNING id, tenant_id, whatsapp_number_id, template_id, name, status,
                   scheduled_at::text AS scheduled_at, total_recipients, excluded_opt_out,
                   excluded_no_consent, excluded_duplicates, queued_count, sent_count,
                   delivered_count, read_count, failed_count, created_at::text AS created_at`,
        [
          tenantId,
          input.whatsappNumberId,
          input.templateId,
          actorUserId,
          input.name,
          initialStatus,
          scheduledDate ? scheduledDate.toISOString() : null,
          isFutureScheduled ? null : new Date().toISOString(),
          JSON.stringify(input.templateVariables ?? []),
          prepared.eligible.length,
          prepared.excludedOptOut,
          prepared.excludedNoConsent,
          prepared.excludedDuplicates,
        ],
      );
      const campaign = campRes.rows[0];

      // 6. Transactionally insert campaign_recipients as durable DB outbox (`status = 'pending'`)
      const BATCH_SIZE = 200;
      for (let i = 0; i < prepared.eligible.length; i += BATCH_SIZE) {
        const slice = prepared.eligible.slice(i, i + BATCH_SIZE);
        const values: unknown[] = [];
        const tuples: string[] = [];

        slice.forEach((rec, idx) => {
          const base = idx * 5;
          tuples.push(`($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, 'pending')`);
          values.push(
            tenantId,
            campaign.id,
            rec.contactId,
            rec.phoneE164,
            `${campaign.id}:${rec.contactId}`,
          );
        });

        await tx.query(
          `INSERT INTO campaign_recipients (
             tenant_id, campaign_id, contact_id, phone_e164, idempotency_key, status
           ) VALUES ${tuples.join(', ')}
           ON CONFLICT (tenant_id, campaign_id, contact_id) DO NOTHING`,
          values,
        );
      }

      return campaign;
    });

    // 7. Reconcile DB pending recipients into BullMQ (survives Redis outage safely)
    let enqueuedJobs = 0;
    let reconciliationPending = false;
    if (!isFutureScheduled && created.total_recipients > 0) {
      try {
        enqueuedJobs = await this.reconcilePendingRecipients(tenantId, created.id);
      } catch (err) {
        reconciliationPending = true;
        log.warn(
          { err, tenantId, campaignId: created.id },
          'Redis unavailable during initial enqueue; recipients preserved in PostgreSQL for reconciliation',
        );
      }
    }

    const refreshed = await this.getCampaignById(tenantId, created.id);
    return { campaign: refreshed, enqueuedJobs, reconciliationPending };
  }

  async getCampaignById(tenantId: string, campaignId: string): Promise<CampaignRow> {
    return this.db.withTenantTransaction(tenantId, async (tx) => {
      const res = await tx.query<CampaignRow>(
        `SELECT id, tenant_id, whatsapp_number_id, template_id, name, status,
                scheduled_at::text AS scheduled_at, total_recipients, excluded_opt_out,
                excluded_no_consent, excluded_duplicates, queued_count, sent_count,
                delivered_count, read_count, failed_count, created_at::text AS created_at
         FROM campaigns WHERE id = $1`,
        [campaignId],
      );
      if (!res.rows[0]) {
        throw new NotFoundError('Campaign not found');
      }
      return res.rows[0];
    });
  }

  /**
   * Reliable database-to-queue reconciliation:
   * Picks up any `pending` (or orphaned `queued`/`sending` after worker crash) recipients
   * for active running campaigns and enqueues them idempotently into BullMQ.
   */
  async reconcilePendingRecipients(
    tenantId: string,
    campaignId?: string,
    options?: { recoverOrphanedQueued?: boolean },
  ): Promise<number> {
    if (this.queue.isRedisUnavailable()) {
      throw new Error('Cannot reconcile while Redis queue is offline');
    }

    const eligibleStatuses = options?.recoverOrphanedQueued
      ? ['pending', 'queued']
      : ['pending'];

    const rows = await this.db.withTenantTransaction(tenantId, async (tx) => {
      const statusList = eligibleStatuses.map((_, i) => `$${i + 1}`).join(', ');
      const params: unknown[] = [...eligibleStatuses];
      let campaignClause = '';
      if (campaignId) {
        params.push(campaignId);
        campaignClause = `AND r.campaign_id = $${params.length}`;
      }

      const res = await tx.query<{
        id: string;
        campaign_id: string;
        whatsapp_number_id: string;
        attempts: number;
        max_attempts: number;
      }>(
        `SELECT r.id, r.campaign_id, c.whatsapp_number_id, r.attempts, r.max_attempts
         FROM campaign_recipients r
         INNER JOIN campaigns c ON c.id = r.campaign_id
         WHERE c.status = 'running'
           AND r.status IN (${statusList})
           ${campaignClause}
         ORDER BY r.created_at ASC
         LIMIT 5000`,
        params,
      );
      return res.rows;
    });

    let enqueued = 0;
    const queuedIdsByCampaign = new Map<string, string[]>();

    for (const row of rows) {
      const added = await this.queue.enqueue({
        jobId: `camp:${row.campaign_id}:rec:${row.id}`,
        tenantId,
        campaignId: row.campaign_id,
        recipientId: row.id,
        whatsappNumberId: row.whatsapp_number_id,
        attempt: row.attempts,
        maxAttempts: row.max_attempts,
        availableAt: Date.now(),
        enqueuedAt: Date.now(),
      });
      if (added) {
        enqueued++;
        const list = queuedIdsByCampaign.get(row.campaign_id) ?? [];
        list.push(row.id);
        queuedIdsByCampaign.set(row.campaign_id, list);
      }
    }

    if (queuedIdsByCampaign.size > 0) {
      await this.db.withTenantTransaction(tenantId, async (tx) => {
        for (const [campId, recIds] of queuedIdsByCampaign.entries()) {
          const placeholders = recIds.map((_, i) => `$${i + 1}`).join(', ');
          await tx.query(
            `UPDATE campaign_recipients
             SET status = 'queued', enqueued_at = NOW(), updated_at = NOW()
             WHERE id IN (${placeholders}) AND status = 'pending'`,
            recIds,
          );
          await tx.query(
            `UPDATE campaigns
             SET queued_count = (
               SELECT COUNT(*) FROM campaign_recipients
               WHERE campaign_id = $1 AND status IN ('queued', 'sending', 'accepted', 'delivered', 'read')
             ), updated_at = NOW()
             WHERE id = $1`,
            [campId],
          );
        }
      });
    }

    return enqueued;
  }

  /**
   * Activates due scheduled campaigns whose scheduled_at <= now.
   */
  async triggerDueScheduledCampaigns(tenantId: string, now = new Date()): Promise<number> {
    const dueIds = await this.db.withTenantTransaction(tenantId, async (tx) => {
      const res = await tx.query<{ id: string }>(
        `UPDATE campaigns
         SET status = 'running', started_at = NOW(), updated_at = NOW()
         WHERE status = 'scheduled' AND scheduled_at <= $1
         RETURNING id`,
        [now.toISOString()],
      );
      return res.rows.map((r) => r.id);
    });

    for (const id of dueIds) {
      await this.reconcilePendingRecipients(tenantId, id);
    }
    return dueIds.length;
  }

  async pauseCampaign(tenantId: string, campaignId: string): Promise<CampaignRow> {
    return this.db.withTenantTransaction(tenantId, async (tx) => {
      const res = await tx.query<CampaignRow>(
        `UPDATE campaigns
         SET status = 'paused', updated_at = NOW()
         WHERE id = $1 AND status IN ('running', 'scheduled')
         RETURNING id, tenant_id, whatsapp_number_id, template_id, name, status,
                   scheduled_at::text AS scheduled_at, total_recipients, excluded_opt_out,
                   excluded_no_consent, excluded_duplicates, queued_count, sent_count,
                   delivered_count, read_count, failed_count, created_at::text AS created_at`,
        [campaignId],
      );
      if (!res.rows[0]) {
        throw new NotFoundError('Running or scheduled campaign not found');
      }
      return res.rows[0];
    });
  }

  async resumeCampaign(tenantId: string, campaignId: string): Promise<{ campaign: CampaignRow; enqueued: number }> {
    await this.db.withTenantTransaction(tenantId, async (tx) => {
      const res = await tx.query<{ id: string }>(
        `UPDATE campaigns
         SET status = 'running', updated_at = NOW()
         WHERE id = $1 AND status = 'paused'
         RETURNING id`,
        [campaignId],
      );
      if (res.rows.length === 0) {
        throw new NotFoundError('Paused campaign not found');
      }
      // Reset any queued recipients back to pending so reconciliation re-dispatches cleanly
      await tx.query(
        `UPDATE campaign_recipients
         SET status = 'pending', updated_at = NOW()
         WHERE campaign_id = $1 AND status = 'queued'`,
        [campaignId],
      );
    });

    const enqueued = await this.reconcilePendingRecipients(tenantId, campaignId);
    const campaign = await this.getCampaignById(tenantId, campaignId);
    return { campaign, enqueued };
  }

  /**
   * Worker execution for a single queued campaign recipient job.
   * Enforces:
   * - Campaign pause state
   * - Per-phone-number rate limit
   * - Atomic idempotent claim (prevents duplicate sending even under duplicate queue deliveries)
   * - Exponential backoff retry for transient errors & rate limits
   * - Dead-letter queue for exhausted jobs
   * - Never marks delivered on API accept (sets status = 'accepted' only)
   */
  async processSingleJob(job: CampaignRecipientJob): Promise<'accepted' | 'paused' | 'rate_limited' | 'duplicate_skipped' | 'retrying' | 'dlq' | 'failed'> {
    // 1. Atomic check + claim inside RLS tenant transaction
    const claim = await this.db.withTenantTransaction(job.tenantId, async (tx) => {
      const rowRes = await tx.query<{
        id: string;
        campaign_id: string;
        contact_id: string;
        phone_e164: string;
        idempotency_key: string;
        status: string;
        attempts: number;
        max_attempts: number;
        campaign_status: string;
        template_id: string;
        template_variables: string[];
        whatsapp_number_id: string;
        rate_limit_per_sec: number;
      }>(
        `SELECT r.id, r.campaign_id, r.contact_id, r.phone_e164, r.idempotency_key, r.status,
                r.attempts, r.max_attempts, c.status AS campaign_status, c.template_id,
                c.template_variables, c.whatsapp_number_id, n.rate_limit_per_sec
         FROM campaign_recipients r
         INNER JOIN campaigns c ON c.id = r.campaign_id
         INNER JOIN whatsapp_numbers n ON n.id = c.whatsapp_number_id
         WHERE r.id = $1`,
        [job.recipientId],
      );

      const rec = rowRes.rows[0];
      if (!rec) return { state: 'missing' as const };
      if (rec.campaign_status === 'paused' || rec.campaign_status === 'cancelled') {
        return { state: 'paused' as const };
      }
      // Duplicate send guard: only transition from pending/queued
      if (rec.status !== 'pending' && rec.status !== 'queued') {
        return { state: 'duplicate' as const };
      }

      // Per-phone-number rate limit check BEFORE claiming
      if (!this.queue.rateLimiter.tryConsume(rec.whatsapp_number_id, rec.rate_limit_per_sec)) {
        return { state: 'rate_limited' as const };
      }

      const claimed = await tx.query<{ attempts: number }>(
        `UPDATE campaign_recipients
         SET status = 'sending', attempts = attempts + 1, updated_at = NOW()
         WHERE id = $1 AND status IN ('pending', 'queued')
         RETURNING attempts`,
        [rec.id],
      );
      if (claimed.rows.length === 0) {
        return { state: 'duplicate' as const };
      }

      return {
        state: 'claimed' as const,
        rec: { ...rec, attempts: claimed.rows[0].attempts },
      };
    });

    if (claim.state === 'missing' || claim.state === 'duplicate') {
      return 'duplicate_skipped';
    }
    if (claim.state === 'paused') {
      return 'paused';
    }
    if (claim.state === 'rate_limited') {
      await this.queue.scheduleRetry(job, 150);
      return 'rate_limited';
    }

    const { rec } = claim;

    try {
      const sent = await this.whatsappService.sendTemplateMessage(job.tenantId, {
        whatsappNumberId: rec.whatsapp_number_id,
        recipientPhone: rec.phone_e164,
        templateId: rec.template_id,
        bodyParameters: Array.isArray(rec.template_variables) ? rec.template_variables : [],
        idempotencyKey: rec.idempotency_key,
        campaignId: rec.campaign_id,
        campaignRecipientId: rec.id,
        contactId: rec.contact_id,
      });

      // Mark recipient 'accepted' (NOT 'delivered' — webhook confirms delivered/read)
      await this.db.withTenantTransaction(job.tenantId, async (tx) => {
        await tx.query(
          `UPDATE campaign_recipients
           SET status = 'accepted', provider_message_id = $2, last_error_code = NULL,
               last_error_message = NULL, updated_at = NOW()
           WHERE id = $1`,
          [rec.id, sent.providerMessageId],
        );

        await tx.query(
          `UPDATE campaigns
           SET sent_count = sent_count + 1,
               status = CASE
                 WHEN (SELECT COUNT(*) FROM campaign_recipients WHERE campaign_id = $1 AND status IN ('pending', 'queued', 'sending')) = 0
                 THEN 'completed'
                 ELSE status
               END,
               completed_at = CASE
                 WHEN (SELECT COUNT(*) FROM campaign_recipients WHERE campaign_id = $1 AND status IN ('pending', 'queued', 'sending')) = 0
                 THEN NOW()
                 ELSE completed_at
               END,
               updated_at = NOW()
           WHERE id = $1`,
          [rec.campaign_id],
        );
      });

      return 'accepted';
    } catch (error) {
      const isMetaErr = error instanceof MetaApiError;
      const retryable = isMetaErr ? error.retryable : false;
      const errCode = isMetaErr ? String(error.metaErrorCode) : 'SEND_ERROR';
      const errMsg = error instanceof Error ? error.message : 'Unknown error sending message';

      if (isMetaErr && (error.httpStatus === 429 || error.metaErrorCode === 130429 || error.metaErrorCode === 131048)) {
        this.queue.rateLimiter.applyBackoff(rec.whatsapp_number_id, error.retryAfterSeconds ?? 1);
      }

      if (retryable && rec.attempts < rec.max_attempts) {
        const retrySec = isMetaErr ? (error.retryAfterSeconds ?? 0.05) : 0.05;
        const backoffMs = Math.min(30000, Math.round(retrySec * 1000 * Math.pow(2, rec.attempts - 1)));
        await this.db.withTenantTransaction(job.tenantId, async (tx) => {
          await tx.query(
            `UPDATE campaign_recipients
             SET status = 'queued',
                 next_retry_at = NOW() + ($2 || ' milliseconds')::interval,
                 last_error_code = $3,
                 last_error_message = $4,
                 updated_at = NOW()
             WHERE id = $1`,
            [rec.id, String(backoffMs), errCode, errMsg],
          );
        });
        await this.queue.scheduleRetry(job, backoffMs);
        return 'retrying';
      }

      // Exhausted retries -> Dead Letter Queue; Permanent error -> failed
      const finalStatus = retryable ? 'dlq' : 'failed';
      await this.db.withTenantTransaction(job.tenantId, async (tx) => {
        await tx.query(
          `UPDATE campaign_recipients
           SET status = $2, last_error_code = $3, last_error_message = $4, updated_at = NOW()
           WHERE id = $1`,
          [rec.id, finalStatus, errCode, errMsg],
        );
        await tx.query(
          `UPDATE campaigns
           SET failed_count = failed_count + 1, updated_at = NOW()
           WHERE id = $1`,
          [rec.campaign_id],
        );
      });

      if (finalStatus === 'dlq') {
        await this.queue.moveToDeadLetter(job, errCode, errMsg);
        return 'dlq';
      }
      return 'failed';
    }
  }

  /**
   * Drains ready jobs fairly across tenants (used by background worker loop and automated tests).
   */
  async drainReadyJobs(maxJobs = 100, nowMs = Date.now()): Promise<{
    processed: number;
    accepted: number;
    retrying: number;
    dlq: number;
    failed: number;
    paused: number;
    duplicateSkipped: number;
    tenantOrder: string[];
  }> {
    const summary = {
      processed: 0,
      accepted: 0,
      retrying: 0,
      dlq: 0,
      failed: 0,
      paused: 0,
      duplicateSkipped: 0,
      tenantOrder: [] as string[],
    };

    for (let i = 0; i < maxJobs; i++) {
      const job = this.queue.dequeueFairNext(nowMs);
      if (!job) break;
      summary.processed++;
      summary.tenantOrder.push(job.tenantId);

      const outcome = await this.processSingleJob(job);
      if (outcome === 'accepted') summary.accepted++;
      else if (outcome === 'retrying' || outcome === 'rate_limited') summary.retrying++;
      else if (outcome === 'dlq') summary.dlq++;
      else if (outcome === 'failed') summary.failed++;
      else if (outcome === 'paused') summary.paused++;
      else if (outcome === 'duplicate_skipped') summary.duplicateSkipped++;
    }

    return summary;
  }
}
