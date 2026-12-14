import { createModuleLogger } from '../config/logger.ts';

const log = createModuleLogger('campaign-queue');

export interface CampaignRecipientJob {
  jobId: string;
  tenantId: string;
  campaignId: string;
  recipientId: string;
  whatsappNumberId: string;
  attempt: number;
  maxAttempts: number;
  availableAt: number;
  enqueuedAt: number;
}

export interface DeadLetterRecord {
  job: CampaignRecipientJob;
  reason: string;
  errorCode: string;
  failedAt: string;
}

/**
 * Per-phone-number token bucket rate limiter to honor Meta throughput tiers
 * (default 5-10 msg/sec initially, scalable to 80-1000 msg/sec per tier).
 */
export class PhoneRateLimiter {
  private buckets = new Map<string, { tokens: number; lastRefillMs: number }>();

  tryConsume(phoneNumberId: string, ratePerSecond: number, nowMs = Date.now()): boolean {
    const rate = Math.max(1, ratePerSecond);
    const bucket = this.buckets.get(phoneNumberId) ?? { tokens: rate, lastRefillMs: nowMs };
    const elapsedSec = Math.max(0, (nowMs - bucket.lastRefillMs) / 1000);
    bucket.tokens = Math.min(rate, bucket.tokens + elapsedSec * rate);
    bucket.lastRefillMs = nowMs;

    if (bucket.tokens >= 1) {
      bucket.tokens -= 1;
      this.buckets.set(phoneNumberId, bucket);
      return true;
    }
    this.buckets.set(phoneNumberId, bucket);
    return false;
  }

  applyBackoff(phoneNumberId: string, retryAfterSeconds: number, nowMs = Date.now()): void {
    this.buckets.set(phoneNumberId, {
      tokens: -Math.max(1, Math.ceil(retryAfterSeconds)),
      lastRefillMs: nowMs,
    });
  }

  reset(): void {
    this.buckets.clear();
  }
}

/**
 * BullMQ-compatible queue broker with:
 * - Fair weighted round-robin scheduling across tenants
 * - Job deduplication by jobId
 * - Delayed retries with exponential backoff
 * - Dead-letter queue (DLQ) for exhausted jobs
 * - Redis outage & worker restart simulation hooks for automated resilience tests
 */
export class CampaignQueueBroker {
  private queuesByTenant = new Map<string, CampaignRecipientJob[]>();
  private knownJobIds = new Set<string>();
  private tenantOrder: string[] = [];
  private roundRobinIndex = 0;
  private dlq: DeadLetterRecord[] = [];
  private redisUnavailable = false;
  public readonly rateLimiter = new PhoneRateLimiter();

  setRedisOutage(down: boolean): void {
    this.redisUnavailable = down;
    log.warn({ redisUnavailable: down }, 'Queue broker Redis connectivity state updated');
  }

  isRedisUnavailable(): boolean {
    return this.redisUnavailable;
  }

  private assertRedisOnline(): void {
    if (this.redisUnavailable) {
      throw new Error('Redis connection refused: BullMQ queue temporarily unavailable');
    }
  }

  async enqueue(job: CampaignRecipientJob): Promise<boolean> {
    this.assertRedisOnline();
    if (this.knownJobIds.has(job.jobId)) {
      return false; // Deduplicated by BullMQ jobId semantics
    }
    this.knownJobIds.add(job.jobId);
    let tenantQueue = this.queuesByTenant.get(job.tenantId);
    if (!tenantQueue) {
      tenantQueue = [];
      this.queuesByTenant.set(job.tenantId, tenantQueue);
      this.tenantOrder.push(job.tenantId);
    }
    tenantQueue.push(job);
    return true;
  }

  async scheduleRetry(job: CampaignRecipientJob, delayMs: number): Promise<void> {
    this.assertRedisOnline();
    // Allow re-enqueue of same recipient on retry with incremented attempt
    const retryJob: CampaignRecipientJob = {
      ...job,
      attempt: job.attempt + 1,
      availableAt: Date.now() + delayMs,
    };
    let tenantQueue = this.queuesByTenant.get(job.tenantId);
    if (!tenantQueue) {
      tenantQueue = [];
      this.queuesByTenant.set(job.tenantId, tenantQueue);
      this.tenantOrder.push(job.tenantId);
    }
    tenantQueue.push(retryJob);
  }

  async moveToDeadLetter(job: CampaignRecipientJob, errorCode: string, reason: string): Promise<void> {
    this.dlq.push({
      job,
      errorCode,
      reason,
      failedAt: new Date().toISOString(),
    });
  }

  /**
   * Fair-schedules the next ready job across tenants using round-robin selection
   * so one high-volume tenant cannot starve other tenants sharing the 50,000 msg/day cluster.
   */
  dequeueFairNext(nowMs = Date.now()): CampaignRecipientJob | null {
    this.assertRedisOnline();
    if (this.tenantOrder.length === 0) return null;

    const totalTenants = this.tenantOrder.length;
    for (let offset = 0; offset < totalTenants; offset++) {
      const idx = (this.roundRobinIndex + offset) % totalTenants;
      const tenantId = this.tenantOrder[idx];
      const q = this.queuesByTenant.get(tenantId);
      if (!q || q.length === 0) continue;

      const readyIdx = q.findIndex((j) => j.availableAt <= nowMs);
      if (readyIdx !== -1) {
        const [job] = q.splice(readyIdx, 1);
        this.knownJobIds.delete(job.jobId);
        this.roundRobinIndex = (idx + 1) % totalTenants;
        return job;
      }
    }
    return null;
  }

  /**
   * Simulates a worker crash / restart where unacknowledged in-memory state resets,
   * while PostgreSQL remains the source of truth for reconciliation.
   */
  simulateWorkerCrashReset(): void {
    this.queuesByTenant.clear();
    this.knownJobIds.clear();
    this.tenantOrder = [];
    this.roundRobinIndex = 0;
  }

  getStats(): {
    queuedCount: number;
    dlqCount: number;
    activeTenants: number;
    redisConnected: boolean;
  } {
    let queuedCount = 0;
    let activeTenants = 0;
    for (const q of this.queuesByTenant.values()) {
      if (q.length > 0) {
        activeTenants++;
        queuedCount += q.length;
      }
    }
    return {
      queuedCount,
      dlqCount: this.dlq.length,
      activeTenants,
      redisConnected: !this.redisUnavailable,
    };
  }

  getDeadLetterJobs(tenantId?: string): DeadLetterRecord[] {
    if (!tenantId) return [...this.dlq];
    return this.dlq.filter((d) => d.job.tenantId === tenantId);
  }

  clear(): void {
    this.simulateWorkerCrashReset();
    this.dlq = [];
    this.rateLimiter.reset();
    this.redisUnavailable = false;
  }
}

export const sharedCampaignQueue = new CampaignQueueBroker();
