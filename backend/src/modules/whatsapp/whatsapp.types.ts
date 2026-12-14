export interface EmbeddedSignupInput {
  code: string;
  wabaId: string;
  phoneNumberId: string;
  businessId?: string;
  businessName?: string;
  redirectUri?: string;
}

export interface MetaTokenExchangeResult {
  accessToken: string;
  tokenType: string;
  expiresInSeconds?: number;
}

export interface MetaWabaDetails {
  id: string;
  name: string;
  businessId: string;
  phoneNumbers: Array<{
    id: string;
    displayPhoneNumber: string;
    verifiedName: string;
    qualityRating: 'GREEN' | 'YELLOW' | 'RED' | 'UNKNOWN';
    messagingLimitTier: string;
  }>;
}

export interface MetaTemplateRecord {
  id: string;
  name: string;
  language: string;
  category: 'MARKETING' | 'UTILITY' | 'AUTHENTICATION';
  status: 'APPROVED' | 'PENDING' | 'REJECTED' | 'PAUSED' | 'DISABLED';
  components: Array<Record<string, unknown>>;
}

export interface MetaSendMessageResponse {
  messaging_product: 'whatsapp';
  contacts: Array<{ input: string; wa_id: string }>;
  messages: Array<{ id: string; message_status?: string }>;
}

export class MetaApiError extends Error {
  public readonly httpStatus: number;
  public readonly metaErrorCode: number;
  public readonly retryable: boolean;
  public readonly retryAfterSeconds?: number;

  constructor(params: {
    message: string;
    httpStatus: number;
    metaErrorCode: number;
    retryable: boolean;
    retryAfterSeconds?: number;
  }) {
    super(params.message);
    this.httpStatus = params.httpStatus;
    this.metaErrorCode = params.metaErrorCode;
    this.retryable = params.retryable;
    this.retryAfterSeconds = params.retryAfterSeconds;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export interface SendTemplateMessageInput {
  whatsappNumberId: string;
  recipientPhone: string;
  templateId: string;
  bodyParameters?: string[];
  headerMediaUrl?: string;
  idempotencyKey?: string;
  campaignId?: string;
  campaignRecipientId?: string;
  contactId?: string;
}

export interface SendMediaMessageInput {
  whatsappNumberId: string;
  recipientPhone: string;
  mediaType: 'image' | 'document' | 'video';
  mediaUrl: string;
  caption?: string;
  filename?: string;
  idempotencyKey?: string;
  contactId?: string;
}

export interface SendInteractiveOrTextInput {
  whatsappNumberId: string;
  recipientPhone: string;
  text: string;
  buttons?: Array<{ id: string; title: string }>;
  listSections?: Array<{
    title: string;
    rows: Array<{ id: string; title: string; description?: string }>;
  }>;
  contactId?: string;
  idempotencyKey?: string;
}
