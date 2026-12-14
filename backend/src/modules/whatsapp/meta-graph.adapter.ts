import { getEnv } from '../../config/env.ts';
import type { MetaCloudApiClient } from './meta-client.interface.ts';
import {
  MetaApiError,
  type MetaSendMessageResponse,
  type MetaTemplateRecord,
  type MetaTokenExchangeResult,
  type MetaWabaDetails,
} from './whatsapp.types.ts';

const RETRYABLE_META_CODES = new Set([
  4, // Application request limit reached
  17, // User request limit reached
  80007, // Rate limit issues
  130429, // Throughput rate limit hit
  131048, // Spam rate limit hit
  131056, // Pair rate limit hit
  131000, // Something went wrong (transient)
]);

export class MetaGraphAdapter implements MetaCloudApiClient {
  public readonly graphApiVersion: string;
  private readonly baseUrl: string;
  private readonly timeoutMs: number;

  constructor(options?: { graphApiVersion?: string; baseUrl?: string; timeoutMs?: number }) {
    const env = getEnv();
    this.graphApiVersion = options?.graphApiVersion ?? env.META_GRAPH_API_VERSION;
    this.baseUrl = (options?.baseUrl ?? env.META_GRAPH_BASE_URL).replace(/\/$/, '');
    this.timeoutMs = options?.timeoutMs ?? 15000;
  }

  private buildUrl(endpointPath: string): string {
    const cleanPath = endpointPath.startsWith('/') ? endpointPath : `/${endpointPath}`;
    return `${this.baseUrl}/${this.graphApiVersion}${cleanPath}`;
  }

  private async requestJson<T>(
    url: string,
    init: RequestInit,
  ): Promise<T> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(url, {
        ...init,
        signal: controller.signal,
      });

      const body = (await response.json().catch(() => ({}))) as Record<string, unknown>;
      if (!response.ok) {
        const metaErr = (body.error ?? {}) as {
          message?: string;
          code?: number;
        };
        const code = Number(metaErr.code ?? response.status);
        const retryAfter = response.headers.get('retry-after');
        const isRetryable =
          response.status === 429 ||
          response.status >= 500 ||
          RETRYABLE_META_CODES.has(code);

        throw new MetaApiError({
          message: metaErr.message ?? `Meta Graph API returned HTTP ${response.status}`,
          httpStatus: response.status,
          metaErrorCode: code,
          retryable: isRetryable,
          retryAfterSeconds: retryAfter ? Number(retryAfter) : isRetryable ? 5 : undefined,
        });
      }

      return body as T;
    } catch (err) {
      if (err instanceof MetaApiError) {
        throw err;
      }
      if (err instanceof Error && err.name === 'AbortError') {
        throw new MetaApiError({
          message: `Meta Graph API request timed out after ${this.timeoutMs}ms`,
          httpStatus: 504,
          metaErrorCode: 131000,
          retryable: true,
          retryAfterSeconds: 3,
        });
      }
      throw new MetaApiError({
        message: err instanceof Error ? err.message : 'Network error contacting Meta Graph API',
        httpStatus: 503,
        metaErrorCode: 131000,
        retryable: true,
        retryAfterSeconds: 5,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  async exchangeEmbeddedSignupCode(params: {
    code: string;
    redirectUri?: string;
  }): Promise<MetaTokenExchangeResult> {
    const env = getEnv();
    if (!env.META_APP_ID || !env.META_APP_SECRET) {
      throw new MetaApiError({
        message: 'META_APP_ID and META_APP_SECRET must be configured for live Embedded Signup',
        httpStatus: 500,
        metaErrorCode: 190,
        retryable: false,
      });
    }

    const query = new URLSearchParams({
      client_id: env.META_APP_ID,
      client_secret: env.META_APP_SECRET,
      code: params.code,
    });
    if (params.redirectUri) {
      query.set('redirect_uri', params.redirectUri);
    }

    const res = await this.requestJson<{
      access_token: string;
      token_type?: string;
      expires_in?: number;
    }>(`${this.buildUrl('/oauth/access_token')}?${query.toString()}`, {
      method: 'GET',
    });

    return {
      accessToken: res.access_token,
      tokenType: res.token_type ?? 'bearer',
      expiresInSeconds: res.expires_in,
    };
  }

  async getWabaDetails(params: {
    wabaId: string;
    accessToken: string;
  }): Promise<MetaWabaDetails> {
    const res = await this.requestJson<{
      id: string;
      name?: string;
      owner_business_info?: { id?: string };
      phone_numbers?: {
        data?: Array<{
          id: string;
          display_phone_number: string;
          verified_name?: string;
          quality_rating?: 'GREEN' | 'YELLOW' | 'RED' | 'UNKNOWN';
          messaging_limit_tier?: string;
        }>;
      };
    }>(
      this.buildUrl(
        `/${encodeURIComponent(params.wabaId)}?fields=id,name,owner_business_info,phone_numbers{id,display_phone_number,verified_name,quality_rating,messaging_limit_tier}`,
      ),
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${params.accessToken}`,
        },
      },
    );

    return {
      id: res.id,
      name: res.name ?? 'WhatsApp Business Account',
      businessId: res.owner_business_info?.id ?? 'unknown',
      phoneNumbers: (res.phone_numbers?.data ?? []).map((p) => ({
        id: p.id,
        displayPhoneNumber: p.display_phone_number,
        verifiedName: p.verified_name ?? 'Verified Business',
        qualityRating: p.quality_rating ?? 'UNKNOWN',
        messagingLimitTier: p.messaging_limit_tier ?? 'TIER_1K',
      })),
    };
  }

  async registerPhoneNumber(params: {
    phoneNumberId: string;
    pin: string;
    accessToken: string;
  }): Promise<{ success: boolean }> {
    return this.requestJson<{ success: boolean }>(
      this.buildUrl(`/${encodeURIComponent(params.phoneNumberId)}/register`),
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${params.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          pin: params.pin,
        }),
      },
    );
  }

  async listMessageTemplates(params: {
    wabaId: string;
    accessToken: string;
  }): Promise<MetaTemplateRecord[]> {
    const res = await this.requestJson<{ data?: MetaTemplateRecord[] }>(
      this.buildUrl(`/${encodeURIComponent(params.wabaId)}/message_templates?limit=200`),
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${params.accessToken}`,
        },
      },
    );
    return res.data ?? [];
  }

  async sendMessagePayload(params: {
    phoneNumberId: string;
    accessToken: string;
    payload: Record<string, unknown>;
  }): Promise<MetaSendMessageResponse> {
    return this.requestJson<MetaSendMessageResponse>(
      this.buildUrl(`/${encodeURIComponent(params.phoneNumberId)}/messages`),
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${params.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(params.payload),
      },
    );
  }
}
