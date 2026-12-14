import type { Database } from '../../database/connection.ts';
import { cryptoService } from '../../services/crypto.service.ts';
import { createModuleLogger } from '../../config/logger.ts';
import { ForbiddenError, NotFoundError, ValidationError } from '../../middleware/errorHandler.ts';
import type { MetaCloudApiClient } from './meta-client.interface.ts';
import {
  type EmbeddedSignupInput,
  type SendInteractiveOrTextInput,
  type SendMediaMessageInput,
  type SendTemplateMessageInput,
} from './whatsapp.types.ts';

const log = createModuleLogger('whatsapp-service');

const E164_REGEX = /^\+[1-9]\d{6,14}$/;

export interface SafeWhatsAppAccount {
  id: string;
  tenant_id: string;
  waba_id: string;
  business_id: string;
  business_name: string;
  token_fingerprint: string;
  graph_api_version: string;
  onboarding_method: string;
  status: string;
  token_expires_at: string | null;
  created_at: string;
}

export interface WhatsAppNumberRow {
  id: string;
  tenant_id: string;
  whatsapp_account_id: string;
  phone_number_id: string;
  display_phone_number: string;
  verified_name: string;
  quality_rating: string;
  messaging_limit_tier: string;
  rate_limit_per_sec: number;
  is_registered: boolean;
  status: string;
}

function validateHttpsMediaUrl(url: string): void {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new ValidationError('Media URL must be a valid URL');
  }
  if (parsed.protocol !== 'https:') {
    throw new ValidationError('Media URL must use HTTPS');
  }
  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '169.254.169.254' ||
    host.startsWith('10.') ||
    host.startsWith('192.168.') ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
  ) {
    throw new ValidationError('Private or internal media URLs are blocked');
  }
}

export class WhatsAppService {
  constructor(
    private readonly db: Database,
    private readonly metaClient: MetaCloudApiClient,
  ) {}

  getMetaClient(): MetaCloudApiClient {
    return this.metaClient;
  }

  /**
   * Lists connected WABA accounts for a tenant. Explicitly omits encrypted_access_token
   * so tokens can never leak into API responses or frontend bundles.
   */
  async listAccounts(tenantId: string): Promise<{
    accounts: SafeWhatsAppAccount[];
    numbers: WhatsAppNumberRow[];
  }> {
    return this.db.withTenantTransaction(tenantId, async (tx) => {
      const accountsRes = await tx.query<SafeWhatsAppAccount>(
        `SELECT id, tenant_id, waba_id, business_id, business_name, token_fingerprint,
                graph_api_version, onboarding_method, status, token_expires_at, created_at
         FROM whatsapp_accounts
         ORDER BY created_at DESC`,
      );
      const numbersRes = await tx.query<WhatsAppNumberRow>(
        `SELECT id, tenant_id, whatsapp_account_id, phone_number_id, display_phone_number,
                verified_name, quality_rating, messaging_limit_tier, rate_limit_per_sec,
                is_registered, status
         FROM whatsapp_numbers
         ORDER BY created_at DESC`,
      );
      return { accounts: accountsRes.rows, numbers: numbersRes.rows };
    });
  }

  /**
   * Meta Tech Provider Embedded Signup completion:
   * 1. Exchanges authorization code server-side for access token.
   * 2. Encrypts token with AES-256-GCM bound to tenantId AAD (never stored plaintext).
   * 3. Fetches WABA details and stores WABA + Phone Number atomically.
   */
  async completeEmbeddedSignup(
    tenantId: string,
    actorUserId: string | null,
    input: EmbeddedSignupInput,
  ): Promise<{ account: SafeWhatsAppAccount; number: WhatsAppNumberRow }> {
    const tokenResult = await this.metaClient.exchangeEmbeddedSignupCode({
      code: input.code,
      redirectUri: input.redirectUri,
    });

    const wabaDetails = await this.metaClient.getWabaDetails({
      wabaId: input.wabaId,
      accessToken: tokenResult.accessToken,
    });

    const encryptedToken = cryptoService.encryptSecret(tokenResult.accessToken, tenantId);
    const fingerprint = cryptoService.maskTokenFingerprint(tokenResult.accessToken);
    const expiresAt = tokenResult.expiresInSeconds
      ? new Date(Date.now() + tokenResult.expiresInSeconds * 1000).toISOString()
      : null;

    return this.db.withTenantTransaction(tenantId, async (tx) => {
      // Enforce subscription max_whatsapp_numbers quota
      const quotaRes = await tx.query<{ max_whatsapp_numbers: number }>(
        'SELECT max_whatsapp_numbers FROM subscriptions WHERE status IN ($1, $2) LIMIT 1',
        ['active', 'trialing'],
      );
      const countRes = await tx.query<{ count: string }>(
        'SELECT COUNT(*)::text AS count FROM whatsapp_numbers',
      );
      const maxNumbers = quotaRes.rows[0]?.max_whatsapp_numbers ?? 2;
      if (Number(countRes.rows[0]?.count ?? 0) >= maxNumbers) {
        throw new ForbiddenError(
          `Subscription limit reached: maximum ${maxNumbers} WhatsApp phone numbers allowed on current plan`,
        );
      }

      const accRes = await tx.query<SafeWhatsAppAccount>(
        `INSERT INTO whatsapp_accounts (
           tenant_id, waba_id, business_id, business_name, encrypted_access_token,
           token_fingerprint, graph_api_version, onboarding_method, status, token_expires_at
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'embedded_signup', 'connected', $8)
         ON CONFLICT (tenant_id, waba_id)
         DO UPDATE SET
           business_name = EXCLUDED.business_name,
           encrypted_access_token = EXCLUDED.encrypted_access_token,
           token_fingerprint = EXCLUDED.token_fingerprint,
           graph_api_version = EXCLUDED.graph_api_version,
           status = 'connected',
           token_expires_at = EXCLUDED.token_expires_at,
           updated_at = NOW()
         RETURNING id, tenant_id, waba_id, business_id, business_name, token_fingerprint,
                   graph_api_version, onboarding_method, status, token_expires_at, created_at`,
        [
          tenantId,
          input.wabaId,
          input.businessId ?? wabaDetails.businessId,
          input.businessName ?? wabaDetails.name,
          encryptedToken,
          fingerprint,
          this.metaClient.graphApiVersion,
          expiresAt,
        ],
      );

      const account = accRes.rows[0];
      const matchedPhone = wabaDetails.phoneNumbers[0];

      const numRes = await tx.query<WhatsAppNumberRow>(
        `INSERT INTO whatsapp_numbers (
           tenant_id, whatsapp_account_id, phone_number_id, display_phone_number,
           verified_name, quality_rating, messaging_limit_tier, is_registered, status
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, FALSE, 'pending_verification')
         ON CONFLICT (tenant_id, phone_number_id)
         DO UPDATE SET
           whatsapp_account_id = EXCLUDED.whatsapp_account_id,
           display_phone_number = EXCLUDED.display_phone_number,
           verified_name = EXCLUDED.verified_name,
           updated_at = NOW()
         RETURNING id, tenant_id, whatsapp_account_id, phone_number_id, display_phone_number,
                   verified_name, quality_rating, messaging_limit_tier, rate_limit_per_sec,
                   is_registered, status`,
        [
          tenantId,
          account.id,
          input.phoneNumberId,
          matchedPhone?.displayPhoneNumber ?? '+1 (555) 010-0000',
          input.businessName ?? matchedPhone?.verifiedName ?? account.business_name,
          matchedPhone?.qualityRating ?? 'GREEN',
          matchedPhone?.messagingLimitTier ?? 'TIER_10K',
        ],
      );

      await tx.query(
        `INSERT INTO audit_logs (tenant_id, actor_user_id, action, resource_type, resource_id, metadata)
         VALUES ($1, $2, 'whatsapp.embedded_signup.completed', 'whatsapp_accounts', $3, $4::jsonb)`,
        [
          tenantId,
          actorUserId,
          account.id,
          JSON.stringify({ wabaId: input.wabaId, phoneNumberId: input.phoneNumberId }),
        ],
      );

      log.info({ tenantId, wabaId: input.wabaId }, 'Completed Meta Embedded Signup with encrypted token');
      return { account, number: numRes.rows[0] };
    });
  }

  /**
   * Registers a WhatsApp phone number with Meta Cloud API using a 6-digit 2FA PIN.
   */
  async registerPhoneNumber(
    tenantId: string,
    whatsappNumberId: string,
    pin: string,
  ): Promise<WhatsAppNumberRow> {
    const context = await this.loadNumberAndDecryptedToken(tenantId, whatsappNumberId);
    const result = await this.metaClient.registerPhoneNumber({
      phoneNumberId: context.phoneNumberId,
      pin,
      accessToken: context.accessToken,
    });
    if (!result.success) {
      throw new ValidationError('Meta Cloud API rejected phone number registration');
    }

    return this.db.withTenantTransaction(tenantId, async (tx) => {
      const updated = await tx.query<WhatsAppNumberRow>(
        `UPDATE whatsapp_numbers
         SET is_registered = TRUE, status = 'active', updated_at = NOW()
         WHERE id = $1
         RETURNING id, tenant_id, whatsapp_account_id, phone_number_id, display_phone_number,
                   verified_name, quality_rating, messaging_limit_tier, rate_limit_per_sec,
                   is_registered, status`,
        [whatsappNumberId],
      );
      return updated.rows[0];
    });
  }

  /**
   * Synchronizes templates from Meta Cloud API for a tenant's WABA.
   */
  async syncTemplates(tenantId: string, whatsappAccountId: string): Promise<{
    syncedCount: number;
    approvedCount: number;
    templates: Array<Record<string, unknown>>;
  }> {
    const accountCtx = await this.db.withTenantTransaction(tenantId, async (tx) => {
      const res = await tx.query<{
        id: string;
        waba_id: string;
        encrypted_access_token: string;
      }>(
        'SELECT id, waba_id, encrypted_access_token FROM whatsapp_accounts WHERE id = $1',
        [whatsappAccountId],
      );
      return res.rows[0];
    });

    if (!accountCtx) {
      throw new NotFoundError('WhatsApp account not found for this tenant');
    }

    const accessToken = cryptoService.decryptSecret(accountCtx.encrypted_access_token, tenantId);
    const metaTemplates = await this.metaClient.listMessageTemplates({
      wabaId: accountCtx.waba_id,
      accessToken,
    });

    return this.db.withTenantTransaction(tenantId, async (tx) => {
      for (const tpl of metaTemplates) {
        await tx.query(
          `INSERT INTO whatsapp_templates (
             tenant_id, whatsapp_account_id, meta_template_id, name, language,
             category, status, components, last_synced_at
           ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, NOW())
           ON CONFLICT (tenant_id, whatsapp_account_id, name, language)
           DO UPDATE SET
             meta_template_id = EXCLUDED.meta_template_id,
             category = EXCLUDED.category,
             status = EXCLUDED.status,
             components = EXCLUDED.components,
             last_synced_at = NOW(),
             updated_at = NOW()`,
          [
            tenantId,
            whatsappAccountId,
            tpl.id,
            tpl.name,
            tpl.language,
            tpl.category,
            tpl.status,
            JSON.stringify(tpl.components),
          ],
        );
      }

      const listRes = await tx.query<Record<string, unknown>>(
        `SELECT id, meta_template_id, name, language, category, status, components, last_synced_at
         FROM whatsapp_templates
         WHERE whatsapp_account_id = $1
         ORDER BY status ASC, name ASC`,
        [whatsappAccountId],
      );
      const approvedCount = listRes.rows.filter((t) => t.status === 'APPROVED').length;
      return {
        syncedCount: metaTemplates.length,
        approvedCount,
        templates: listRes.rows,
      };
    });
  }

  /**
   * Sends an APPROVED template message via Meta Cloud API.
   * Strictly refuses any template whose status !== 'APPROVED', checks opt_outs,
   * persists provider message ID (wamid) with status = 'accepted' (NEVER 'delivered').
   */
  async sendTemplateMessage(
    tenantId: string,
    input: SendTemplateMessageInput,
  ): Promise<{ messageId: string; providerMessageId: string; status: 'accepted'; apiResponse: unknown }> {
    if (!E164_REGEX.test(input.recipientPhone)) {
      throw new ValidationError('Recipient phone must be valid E.164 format (e.g. +14155551001)');
    }

    const { numberCtx, template } = await this.db.withTenantTransaction(tenantId, async (tx) => {
      // Check opt-out registry before sending
      const optOut = await tx.query<{ id: string }>(
        'SELECT id FROM opt_outs WHERE phone_e164 = $1 LIMIT 1',
        [input.recipientPhone],
      );
      if (optOut.rows.length > 0) {
        throw new ForbiddenError(`Recipient ${input.recipientPhone} has opted out of WhatsApp messaging`);
      }

      const tplRes = await tx.query<{
        id: string;
        name: string;
        language: string;
        status: string;
      }>('SELECT id, name, language, status FROM whatsapp_templates WHERE id = $1', [
        input.templateId,
      ]);
      const foundTpl = tplRes.rows[0];
      if (!foundTpl) {
        throw new NotFoundError('WhatsApp template not found');
      }
      if (foundTpl.status !== 'APPROVED') {
        throw new ForbiddenError(
          `WhatsApp policy violation: template '${foundTpl.name}' is ${foundTpl.status} and cannot be sent until APPROVED`,
        );
      }

      const numRes = await tx.query<{
        phone_number_id: string;
        encrypted_access_token: string;
      }>(
        `SELECT n.phone_number_id, a.encrypted_access_token
         FROM whatsapp_numbers n
         INNER JOIN whatsapp_accounts a ON a.id = n.whatsapp_account_id
         WHERE n.id = $1`,
        [input.whatsappNumberId],
      );
      const numRow = numRes.rows[0];
      if (!numRow) {
        throw new NotFoundError('WhatsApp phone number not found for tenant');
      }

      return { numberCtx: numRow, template: foundTpl };
    });

    const components: Array<Record<string, unknown>> = [];
    if (input.headerMediaUrl) {
      validateHttpsMediaUrl(input.headerMediaUrl);
      components.push({
        type: 'header',
        parameters: [{ type: 'image', image: { link: input.headerMediaUrl } }],
      });
    }
    if (input.bodyParameters && input.bodyParameters.length > 0) {
      components.push({
        type: 'body',
        parameters: input.bodyParameters.map((text) => ({ type: 'text', text })),
      });
    }

    const payload: Record<string, unknown> = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: input.recipientPhone,
      type: 'template',
      template: {
        name: template.name,
        language: { code: template.language },
        ...(components.length > 0 ? { components } : {}),
      },
    };

    const accessToken = cryptoService.decryptSecret(numberCtx.encrypted_access_token, tenantId);
    const apiResponse = await this.metaClient.sendMessagePayload({
      phoneNumberId: numberCtx.phone_number_id,
      accessToken,
      payload,
    });

    const providerMessageId = apiResponse.messages[0]?.id;
    if (!providerMessageId) {
      throw new ValidationError('Meta API response did not return a WhatsApp message ID');
    }

    const messageId = await this.persistAcceptedOutboundMessage(tenantId, {
      whatsappNumberId: input.whatsappNumberId,
      campaignId: input.campaignId,
      campaignRecipientId: input.campaignRecipientId,
      contactId: input.contactId,
      messageType: 'template',
      recipientPhone: input.recipientPhone,
      providerMessageId,
      idempotencyKey: input.idempotencyKey,
      payload,
      apiResponse,
    });

    return { messageId, providerMessageId, status: 'accepted', apiResponse };
  }

  /**
   * Sends Image, PDF Document, or Video media message via Meta Cloud API.
   */
  async sendMediaMessage(
    tenantId: string,
    input: SendMediaMessageInput,
  ): Promise<{ messageId: string; providerMessageId: string; status: 'accepted'; apiResponse: unknown }> {
    if (!E164_REGEX.test(input.recipientPhone)) {
      throw new ValidationError('Recipient phone must be valid E.164 format');
    }
    validateHttpsMediaUrl(input.mediaUrl);

    if (input.mediaType === 'document') {
      const lowerUrl = input.mediaUrl.toLowerCase();
      const lowerName = (input.filename ?? '').toLowerCase();
      if (!lowerUrl.includes('.pdf') && !lowerName.endsWith('.pdf')) {
        throw new ValidationError('Document sending requires a PDF filename or .pdf media URL');
      }
    }

    const ctx = await this.loadNumberAndDecryptedToken(tenantId, input.whatsappNumberId);

    const mediaBlock: Record<string, unknown> = { link: input.mediaUrl };
    if (input.caption && input.mediaType !== 'document') {
      mediaBlock.caption = input.caption;
    }
    if (input.mediaType === 'document') {
      mediaBlock.filename = input.filename ?? 'document.pdf';
      if (input.caption) mediaBlock.caption = input.caption;
    }

    const payload: Record<string, unknown> = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: input.recipientPhone,
      type: input.mediaType,
      [input.mediaType]: mediaBlock,
    };

    const apiResponse = await this.metaClient.sendMessagePayload({
      phoneNumberId: ctx.phoneNumberId,
      accessToken: ctx.accessToken,
      payload,
    });
    const providerMessageId = apiResponse.messages[0]?.id;
    if (!providerMessageId) {
      throw new ValidationError('Meta API response missing wamid');
    }

    const messageId = await this.persistAcceptedOutboundMessage(tenantId, {
      whatsappNumberId: input.whatsappNumberId,
      contactId: input.contactId,
      messageType: input.mediaType,
      recipientPhone: input.recipientPhone,
      providerMessageId,
      idempotencyKey: input.idempotencyKey,
      payload,
      apiResponse,
    });

    return { messageId, providerMessageId, status: 'accepted', apiResponse };
  }

  /**
   * Sends free-form text or interactive button/list reply inside an open 24-hour customer service window.
   */
  async sendSessionMessage(
    tenantId: string,
    input: SendInteractiveOrTextInput,
  ): Promise<{ messageId: string; providerMessageId: string; status: 'accepted' }> {
    const ctx = await this.loadNumberAndDecryptedToken(tenantId, input.whatsappNumberId);

    let payload: Record<string, unknown>;
    let messageType: 'text' | 'interactive' = 'text';

    if (input.buttons && input.buttons.length > 0) {
      messageType = 'interactive';
      payload = {
        messaging_product: 'whatsapp',
        to: input.recipientPhone,
        type: 'interactive',
        interactive: {
          type: 'button',
          body: { text: input.text },
          action: {
            buttons: input.buttons.slice(0, 3).map((b) => ({
              type: 'reply',
              reply: { id: b.id, title: b.title.slice(0, 20) },
            })),
          },
        },
      };
    } else if (input.listSections && input.listSections.length > 0) {
      messageType = 'interactive';
      payload = {
        messaging_product: 'whatsapp',
        to: input.recipientPhone,
        type: 'interactive',
        interactive: {
          type: 'list',
          body: { text: input.text },
          action: {
            button: 'View Options',
            sections: input.listSections,
          },
        },
      };
    } else {
      payload = {
        messaging_product: 'whatsapp',
        to: input.recipientPhone,
        type: 'text',
        text: { body: input.text, preview_url: false },
      };
    }

    const apiResponse = await this.metaClient.sendMessagePayload({
      phoneNumberId: ctx.phoneNumberId,
      accessToken: ctx.accessToken,
      payload,
    });
    const providerMessageId = apiResponse.messages[0]?.id ?? 'wamid.unknown';

    const messageId = await this.persistAcceptedOutboundMessage(tenantId, {
      whatsappNumberId: input.whatsappNumberId,
      contactId: input.contactId,
      messageType,
      recipientPhone: input.recipientPhone,
      providerMessageId,
      idempotencyKey: input.idempotencyKey,
      payload,
      apiResponse,
    });

    return { messageId, providerMessageId, status: 'accepted' };
  }

  private async loadNumberAndDecryptedToken(
    tenantId: string,
    whatsappNumberId: string,
  ): Promise<{ phoneNumberId: string; accessToken: string }> {
    const row = await this.db.withTenantTransaction(tenantId, async (tx) => {
      const res = await tx.query<{
        phone_number_id: string;
        encrypted_access_token: string;
      }>(
        `SELECT n.phone_number_id, a.encrypted_access_token
         FROM whatsapp_numbers n
         INNER JOIN whatsapp_accounts a ON a.id = n.whatsapp_account_id
         WHERE n.id = $1`,
        [whatsappNumberId],
      );
      return res.rows[0];
    });
    if (!row) {
      throw new NotFoundError('WhatsApp phone number not found for tenant');
    }
    return {
      phoneNumberId: row.phone_number_id,
      accessToken: cryptoService.decryptSecret(row.encrypted_access_token, tenantId),
    };
  }

  private async persistAcceptedOutboundMessage(
    tenantId: string,
    params: {
      whatsappNumberId: string;
      campaignId?: string;
      campaignRecipientId?: string;
      contactId?: string;
      messageType: 'template' | 'text' | 'image' | 'document' | 'video' | 'interactive';
      recipientPhone: string;
      providerMessageId: string;
      idempotencyKey?: string;
      payload: Record<string, unknown>;
      apiResponse: unknown;
    },
  ): Promise<string> {
    return this.db.withTenantTransaction(tenantId, async (tx) => {
      const msgRes = await tx.query<{ id: string }>(
        `INSERT INTO messages (
           tenant_id, whatsapp_number_id, campaign_id, campaign_recipient_id, contact_id,
           direction, message_type, recipient_phone, provider_message_id, idempotency_key,
           status, payload, api_response
         ) VALUES ($1, $2, $3, $4, $5, 'outbound', $6, $7, $8, $9, 'accepted', $10::jsonb, $11::jsonb)
         RETURNING id`,
        [
          tenantId,
          params.whatsappNumberId,
          params.campaignId ?? null,
          params.campaignRecipientId ?? null,
          params.contactId ?? null,
          params.messageType,
          params.recipientPhone,
          params.providerMessageId,
          params.idempotencyKey ?? null,
          JSON.stringify(params.payload),
          JSON.stringify(params.apiResponse),
        ],
      );

      await tx.query(
        `INSERT INTO message_status_events (
           tenant_id, message_id, provider_message_id, status, provider_timestamp, raw_payload
         ) VALUES ($1, $2, $3, 'accepted', NOW(), $4::jsonb)`,
        [
          tenantId,
          msgRes.rows[0].id,
          params.providerMessageId,
          JSON.stringify(params.apiResponse),
        ],
      );

      await tx.query(
        `INSERT INTO usage_records (tenant_id, usage_date, metric_type, quantity)
         VALUES ($1, CURRENT_DATE, 'messages_sent', 1)
         ON CONFLICT (tenant_id, usage_date, metric_type)
         DO UPDATE SET quantity = usage_records.quantity + 1, updated_at = NOW()`,
        [tenantId],
      );

      return msgRes.rows[0].id;
    });
  }
}
