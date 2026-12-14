import crypto from 'node:crypto';
import type { Database } from '../../database/connection.ts';
import { getEnv } from '../../config/env.ts';
import { createModuleLogger } from '../../config/logger.ts';
import { cryptoService } from '../../services/crypto.service.ts';
import { UnauthorizedError } from '../../middleware/errorHandler.ts';
import type { ChatbotService } from '../chatbot/chatbot.service.ts';

const log = createModuleLogger('webhook-service');

export interface MetaWebhookPayload {
  object: string;
  entry?: Array<{
    id: string; // WABA ID
    changes?: Array<{
      field: string;
      value: {
        messaging_product?: string;
        metadata?: {
          display_phone_number?: string;
          phone_number_id?: string;
        };
        contacts?: Array<{
          profile?: { name?: string };
          wa_id: string;
        }>;
        messages?: Array<{
          from: string;
          id: string;
          timestamp: string;
          type: string;
          text?: { body: string };
          interactive?: {
            type: string;
            button_reply?: { id: string; title: string };
            list_reply?: { id: string; title: string };
          };
        }>;
        statuses?: Array<{
          id: string; // provider_message_id (wamid)
          status: 'sent' | 'delivered' | 'read' | 'failed';
          timestamp: string;
          recipient_id?: string;
          errors?: Array<{ code: number; title: string }>;
        }>;
      };
    }>;
  }>;
}

export interface WebhookRealtimeEmitter {
  emitToTenant(tenantId: string, event: string, payload: unknown): void;
}

export interface WebhookProcessResult {
  accepted: boolean;
  deduplicatedCount: number;
  statusesProcessed: number;
  inboundProcessed: number;
  chatbotOutcomes: Array<{ messageId: string; outcome: string; replyText?: string }>;
}

export class WebhookService {
  constructor(
    private readonly db: Database,
    private readonly chatbotService: ChatbotService,
    private readonly realtime?: WebhookRealtimeEmitter,
  ) {}

  /**
   * Meta Webhook GET verification handshake (`hub.mode`, `hub.verify_token`, `hub.challenge`).
   */
  verifySubscriptionChallenge(params: {
    mode?: string;
    verifyToken?: string;
    challenge?: string;
  }): string {
    const expected = getEnv().resolvedWebhookVerifyToken;
    if (params.mode !== 'subscribe' || !params.verifyToken || !params.challenge) {
      throw new UnauthorizedError('Invalid Meta webhook verification parameters');
    }
    const a = Buffer.from(params.verifyToken, 'utf8');
    const b = Buffer.from(expected, 'utf8');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      throw new UnauthorizedError('Meta webhook verify token mismatch');
    }
    return params.challenge;
  }

  /**
   * Verifies `X-Hub-Signature-256` HMAC-SHA256 over raw body, deduplicates webhook events,
   * updates delivery statuses (sent/delivered/read/failed), and routes inbound messages to chatbot.
   */
  async processMetaWebhook(
    rawBody: string | Buffer,
    signatureHeader: string | undefined,
    payload: MetaWebhookPayload,
    appSecretOverride?: string,
  ): Promise<WebhookProcessResult> {
    const validSig = cryptoService.verifyMetaWebhookSignature(
      rawBody,
      signatureHeader,
      appSecretOverride,
    );
    if (!validSig) {
      log.warn('Rejected Meta webhook with invalid X-Hub-Signature-256');
      throw new UnauthorizedError('Invalid X-Hub-Signature-256 webhook signature');
    }

    let deduplicatedCount = 0;
    let statusesProcessed = 0;
    let inboundProcessed = 0;
    const chatbotOutcomes: Array<{ messageId: string; outcome: string; replyText?: string }> = [];

    for (const entry of payload.entry ?? []) {
      const wabaId = entry.id;
      for (const change of entry.changes ?? []) {
        const value = change.value;
        const phoneNumberId = value.metadata?.phone_number_id;
        if (!phoneNumberId) continue;

        // Resolve tenant & internal whatsapp_number UUID (system lookup before entering RLS scope)
        const numberRow = await this.db.withSystemTransaction(async (tx) => {
          const res = await tx.query<{ id: string; tenant_id: string }>(
            'SELECT id, tenant_id FROM whatsapp_numbers WHERE phone_number_id = $1 LIMIT 1',
            [phoneNumberId],
          );
          return res.rows[0];
        });

        if (!numberRow) {
          log.warn({ phoneNumberId, wabaId }, 'Received webhook for unknown WhatsApp phone_number_id');
          continue;
        }

        const tenantId = numberRow.tenant_id;
        const internalNumberId = numberRow.id;

        // Process delivery status webhooks (sent / delivered / read / failed)
        for (const st of value.statuses ?? []) {
          const eventHash = cryptoService.sha256Hex(
            `status:${tenantId}:${st.id}:${st.status}:${st.timestamp}`,
          );
          const insertedEvent = await this.recordUniqueWebhookEvent(tenantId, {
            eventHash,
            wabaId,
            phoneNumberId,
            eventType: `status.${st.status}`,
            payload: st,
          });
          if (!insertedEvent) {
            deduplicatedCount++;
            continue;
          }

          await this.applyDeliveryStatus(tenantId, st);
          statusesProcessed++;

          this.realtime?.emitToTenant(tenantId, 'message:status', {
            providerMessageId: st.id,
            status: st.status,
            timestamp: st.timestamp,
          });
        }

        // Process inbound customer messages
        for (const msg of value.messages ?? []) {
          const eventHash = cryptoService.sha256Hex(`inbound:${tenantId}:${msg.id}`);
          const insertedEvent = await this.recordUniqueWebhookEvent(tenantId, {
            eventHash,
            wabaId,
            phoneNumberId,
            eventType: `message.${msg.type}`,
            payload: msg,
          });
          if (!insertedEvent) {
            deduplicatedCount++;
            continue;
          }

          const phoneE164 = msg.from.startsWith('+') ? msg.from : `+${msg.from.replace(/\D/g, '')}`;
          const contactName =
            value.contacts?.find((c) => c.wa_id === msg.from)?.profile?.name ?? phoneE164;

          const messageText =
            msg.text?.body ??
            msg.interactive?.button_reply?.id ??
            msg.interactive?.list_reply?.id ??
            msg.interactive?.button_reply?.title ??
            '';

          const { contactId, conversationId } = await this.db.withTenantTransaction(
            tenantId,
            async (tx) => {
              // Upsert contact (never auto-grants marketing opt-in)
              const contactRes = await tx.query<{ id: string }>(
                `INSERT INTO contacts (tenant_id, phone_e164, full_name, consent_status)
                 VALUES ($1, $2, $3, 'pending')
                 ON CONFLICT (tenant_id, phone_e164)
                 DO UPDATE SET full_name = COALESCE(NULLIF(contacts.full_name, ''), EXCLUDED.full_name), updated_at = NOW()
                 RETURNING id`,
                [tenantId, phoneE164, contactName],
              );
              const cid = contactRes.rows[0].id;

              // Upsert conversation and open/refresh 24-hour customer service window
              const convRes = await tx.query<{ id: string }>(
                `INSERT INTO chat_conversations (
                   tenant_id, whatsapp_number_id, contact_id, status,
                   last_inbound_at, customer_service_window_expires_at, last_message_preview
                 ) VALUES ($1, $2, $3, 'open', NOW(), NOW() + INTERVAL '24 hours', $4)
                 ON CONFLICT (tenant_id, whatsapp_number_id, contact_id)
                 DO UPDATE SET
                   last_inbound_at = NOW(),
                   customer_service_window_expires_at = NOW() + INTERVAL '24 hours',
                   last_message_preview = EXCLUDED.last_message_preview,
                   updated_at = NOW()
                 RETURNING id`,
                [tenantId, internalNumberId, cid, messageText.slice(0, 140)],
              );
              const convId = convRes.rows[0].id;

              await tx.query(
                `INSERT INTO chat_messages (
                   tenant_id, conversation_id, sender_type, provider_message_id, message_type, body, metadata
                 ) VALUES ($1, $2, 'customer', $3, $4, $5, $6::jsonb)`,
                [
                  tenantId,
                  convId,
                  msg.id,
                  msg.type === 'interactive' ? 'interactive' : 'text',
                  messageText,
                  JSON.stringify(msg),
                ],
              );

              return { contactId: cid, conversationId: convId };
            },
          );

          const botResult = await this.chatbotService.handleInboundMessage(tenantId, {
            conversationId,
            whatsappNumberId: internalNumberId,
            contactId,
            phoneE164,
            messageText,
            triggerMessageId: msg.id,
          });

          chatbotOutcomes.push({
            messageId: msg.id,
            outcome: botResult.outcome,
            replyText: botResult.replyText,
          });
          inboundProcessed++;

          this.realtime?.emitToTenant(tenantId, 'conversation:updated', {
            conversationId,
            phoneE164,
            inboundText: messageText,
            botOutcome: botResult.outcome,
            botReply: botResult.replyText,
          });
        }
      }
    }

    return {
      accepted: true,
      deduplicatedCount,
      statusesProcessed,
      inboundProcessed,
      chatbotOutcomes,
    };
  }

  private async recordUniqueWebhookEvent(
    tenantId: string,
    params: {
      eventHash: string;
      wabaId: string;
      phoneNumberId: string;
      eventType: string;
      payload: unknown;
    },
  ): Promise<boolean> {
    return this.db.withTenantTransaction(tenantId, async (tx) => {
      const existing = await tx.query<{ id: string }>(
        'SELECT id FROM webhook_events WHERE event_hash = $1 LIMIT 1',
        [params.eventHash],
      );
      if (existing.rows.length > 0) {
        return false;
      }

      await tx.query(
        `INSERT INTO webhook_events (
           tenant_id, provider, event_hash, waba_id, phone_number_id,
           event_type, signature_verified, processed, payload
         ) VALUES ($1, 'meta_whatsapp', $2, $3, $4, $5, TRUE, TRUE, $6::jsonb)`,
        [
          tenantId,
          params.eventHash,
          params.wabaId,
          params.phoneNumberId,
          params.eventType,
          JSON.stringify(params.payload),
        ],
      );
      return true;
    });
  }

  private async applyDeliveryStatus(
    tenantId: string,
    st: {
      id: string;
      status: 'sent' | 'delivered' | 'read' | 'failed';
      timestamp: string;
      errors?: Array<{ code: number; title: string }>;
    },
  ): Promise<void> {
    const providerTs = /^\d+$/.test(st.timestamp)
      ? new Date(Number(st.timestamp) * 1000).toISOString()
      : new Date().toISOString();

    await this.db.withTenantTransaction(tenantId, async (tx) => {
      const msgRes = await tx.query<{
        id: string;
        campaign_id: string | null;
        campaign_recipient_id: string | null;
        status: string;
      }>(
        `SELECT id, campaign_id, campaign_recipient_id, status
         FROM messages
         WHERE provider_message_id = $1
         LIMIT 1`,
        [st.id],
      );

      const msg = msgRes.rows[0];
      if (!msg) return;

      await tx.query(
        `INSERT INTO message_status_events (
           tenant_id, message_id, provider_message_id, status, provider_timestamp, raw_payload
         ) VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
        [tenantId, msg.id, st.id, st.status, providerTs, JSON.stringify(st)],
      );

      const errCode = st.errors?.[0]?.code ? String(st.errors[0].code) : null;
      const errMsg = st.errors?.[0]?.title ?? null;

      await tx.query(
        `UPDATE messages
         SET status = $2,
             error_code = COALESCE($3, error_code),
             error_message = COALESCE($4, error_message),
             updated_at = NOW()
         WHERE id = $1`,
        [msg.id, st.status, errCode, errMsg],
      );

      if (msg.campaign_recipient_id) {
        const mappedRecStatus = st.status === 'sent' ? 'accepted' : st.status;
        await tx.query(
          `UPDATE campaign_recipients
           SET status = $2,
               last_error_code = COALESCE($3, last_error_code),
               last_error_message = COALESCE($4, last_error_message),
               updated_at = NOW()
           WHERE id = $1`,
          [msg.campaign_recipient_id, mappedRecStatus, errCode, errMsg],
        );
      }

      if (msg.campaign_id) {
        if (st.status === 'delivered' && msg.status !== 'delivered' && msg.status !== 'read') {
          await tx.query(
            'UPDATE campaigns SET delivered_count = delivered_count + 1, updated_at = NOW() WHERE id = $1',
            [msg.campaign_id],
          );
          await tx.query(
            `INSERT INTO usage_records (tenant_id, usage_date, metric_type, quantity)
             VALUES ($1, CURRENT_DATE, 'messages_delivered', 1)
             ON CONFLICT (tenant_id, usage_date, metric_type)
             DO UPDATE SET quantity = usage_records.quantity + 1, updated_at = NOW()`,
            [tenantId],
          );
        } else if (st.status === 'read' && msg.status !== 'read') {
          await tx.query(
            `UPDATE campaigns
             SET read_count = read_count + 1,
                 delivered_count = CASE WHEN $2 NOT IN ('delivered', 'read') THEN delivered_count + 1 ELSE delivered_count END,
                 updated_at = NOW()
             WHERE id = $1`,
            [msg.campaign_id, msg.status],
          );
        } else if (st.status === 'failed' && msg.status !== 'failed') {
          await tx.query(
            'UPDATE campaigns SET failed_count = failed_count + 1, updated_at = NOW() WHERE id = $1',
            [msg.campaign_id],
          );
        }
      }
    });
  }
}
