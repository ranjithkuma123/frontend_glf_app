import crypto from 'node:crypto';
import type { MetaCloudApiClient } from './meta-client.interface.ts';
import {
  MetaApiError,
  type MetaSendMessageResponse,
  type MetaTemplateRecord,
  type MetaTokenExchangeResult,
  type MetaWabaDetails,
} from './whatsapp.types.ts';

export type MockFaultMode = 'none' | 'timeout' | 'rate_limit' | 'permanent_error' | 'fail_once_timeout';

export interface MockSentCall {
  phoneNumberId: string;
  payload: Record<string, unknown>;
  wamid: string;
  timestamp: string;
}

/**
 * Deterministic Meta Cloud API mock adapter for sandbox operation, automated tests, and load tests.
 * Never sends live WhatsApp traffic.
 */
export class MockMetaAdapter implements MetaCloudApiClient {
  public readonly graphApiVersion: string;
  public readonly sentCalls: MockSentCall[] = [];
  private faultMode: MockFaultMode = 'none';
  private faultCountByRecipient = new Map<string, number>();

  constructor(graphApiVersion = 'v21.0') {
    this.graphApiVersion = graphApiVersion;
  }

  setFaultMode(mode: MockFaultMode): void {
    this.faultMode = mode;
    this.faultCountByRecipient.clear();
  }

  reset(): void {
    this.sentCalls.length = 0;
    this.faultMode = 'none';
    this.faultCountByRecipient.clear();
  }

  async exchangeEmbeddedSignupCode(params: {
    code: string;
  }): Promise<MetaTokenExchangeResult> {
    if (!params.code || params.code.trim().length < 6) {
      throw new MetaApiError({
        message: 'Invalid OAuth authorization code from Meta Embedded Signup',
        httpStatus: 400,
        metaErrorCode: 100,
        retryable: false,
      });
    }
    return {
      accessToken: `EAAG_MOCK_TECH_PROVIDER_${crypto.createHash('sha256').update(params.code).digest('hex').slice(0, 24)}`,
      tokenType: 'bearer',
      expiresInSeconds: 5184000, // 60-day system/exchange token
    };
  }

  async getWabaDetails(params: {
    wabaId: string;
    accessToken: string;
  }): Promise<MetaWabaDetails> {
    return {
      id: params.wabaId,
      name: `WABA ${params.wabaId.slice(-4)}`,
      businessId: `biz_${params.wabaId.slice(-6)}`,
      phoneNumbers: [
        {
          id: `pn_${params.wabaId.slice(-6)}`,
          displayPhoneNumber: '+1 (415) 555-0199',
          verifiedName: `Verified Tenant ${params.wabaId.slice(-4)}`,
          qualityRating: 'GREEN',
          messagingLimitTier: 'TIER_100K',
        },
      ],
    };
  }

  async registerPhoneNumber(params: {
    phoneNumberId: string;
    pin: string;
  }): Promise<{ success: boolean }> {
    if (!/^\d{6}$/.test(params.pin)) {
      throw new MetaApiError({
        message: 'Registration PIN must be exactly 6 numeric digits',
        httpStatus: 400,
        metaErrorCode: 100,
        retryable: false,
      });
    }
    return { success: true };
  }

  async listMessageTemplates(_params: {
    wabaId: string;
    accessToken: string;
  }): Promise<MetaTemplateRecord[]> {
    return [
      {
        id: 'meta_tpl_sync_001',
        name: 'order_dispatch_update',
        language: 'en_US',
        category: 'UTILITY',
        status: 'APPROVED',
        components: [
          {
            type: 'BODY',
            text: 'Hi {{1}}, your order {{2}} is on the way and scheduled for {{3}}.',
          },
        ],
      },
      {
        id: 'meta_tpl_sync_002',
        name: 'invoice_pdf_notice',
        language: 'en_US',
        category: 'UTILITY',
        status: 'APPROVED',
        components: [
          { type: 'HEADER', format: 'DOCUMENT' },
          { type: 'BODY', text: 'Hello {{1}}, please find your statement {{2}} attached.' },
        ],
      },
      {
        id: 'meta_tpl_sync_003',
        name: 'draft_unreviewed_campaign',
        language: 'en_US',
        category: 'MARKETING',
        status: 'PENDING',
        components: [{ type: 'BODY', text: 'Pending Meta template review.' }],
      },
    ];
  }

  async sendMessagePayload(params: {
    phoneNumberId: string;
    accessToken: string;
    payload: Record<string, unknown>;
  }): Promise<MetaSendMessageResponse> {
    const to = String(params.payload.to ?? 'unknown');

    if (this.faultMode === 'timeout') {
      throw new MetaApiError({
        message: 'Meta Graph API request timed out',
        httpStatus: 504,
        metaErrorCode: 131000,
        retryable: true,
        retryAfterSeconds: 1,
      });
    }

    if (this.faultMode === 'fail_once_timeout') {
      const seen = this.faultCountByRecipient.get(to) ?? 0;
      this.faultCountByRecipient.set(to, seen + 1);
      if (seen === 0) {
        throw new MetaApiError({
          message: 'Transient Meta Graph API timeout',
          httpStatus: 504,
          metaErrorCode: 131000,
          retryable: true,
          retryAfterSeconds: 0.05,
        });
      }
    }

    if (this.faultMode === 'rate_limit') {
      const seen = this.faultCountByRecipient.get(to) ?? 0;
      this.faultCountByRecipient.set(to, seen + 1);
      if (seen === 0) {
        throw new MetaApiError({
          message: 'Throughput rate limit exceeded (130429)',
          httpStatus: 429,
          metaErrorCode: 130429,
          retryable: true,
          retryAfterSeconds: 0.05,
        });
      }
    }

    if (this.faultMode === 'permanent_error') {
      throw new MetaApiError({
        message: 'Recipient phone number not on WhatsApp (131026)',
        httpStatus: 400,
        metaErrorCode: 131026,
        retryable: false,
      });
    }

    const wamid = `wamid.HBgM${crypto.randomBytes(12).toString('base64url')}`;
    this.sentCalls.push({
      phoneNumberId: params.phoneNumberId,
      payload: params.payload,
      wamid,
      timestamp: new Date().toISOString(),
    });

    return {
      messaging_product: 'whatsapp',
      contacts: [{ input: to, wa_id: to.replace(/^\+/, '') }],
      messages: [{ id: wamid, message_status: 'accepted' }],
    };
  }
}
