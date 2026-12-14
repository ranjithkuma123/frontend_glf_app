import type {
  MetaSendMessageResponse,
  MetaTemplateRecord,
  MetaTokenExchangeResult,
  MetaWabaDetails,
} from './whatsapp.types.ts';

export interface MetaCloudApiClient {
  readonly graphApiVersion: string;

  exchangeEmbeddedSignupCode(params: {
    code: string;
    redirectUri?: string;
  }): Promise<MetaTokenExchangeResult>;

  getWabaDetails(params: {
    wabaId: string;
    accessToken: string;
  }): Promise<MetaWabaDetails>;

  registerPhoneNumber(params: {
    phoneNumberId: string;
    pin: string;
    accessToken: string;
  }): Promise<{ success: boolean }>;

  listMessageTemplates(params: {
    wabaId: string;
    accessToken: string;
  }): Promise<MetaTemplateRecord[]>;

  sendMessagePayload(params: {
    phoneNumberId: string;
    accessToken: string;
    payload: Record<string, unknown>;
  }): Promise<MetaSendMessageResponse>;
}
