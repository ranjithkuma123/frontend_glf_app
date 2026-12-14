import { relations } from 'drizzle-orm';
import {
  bigint,
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

// 1. tenants
export const tenants = pgTable('tenants', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  status: text('status').notNull().default('active'),
  timezone: text('timezone').notNull().default('UTC'),
  dailyMessageLimit: integer('daily_message_limit').notNull().default(5000),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// 2. roles
export const roles = pgTable(
  'roles',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tenantId: uuid('tenant_id').references(() => tenants.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    slug: text('slug').notNull(),
    description: text('description').notNull().default(''),
    isSystem: boolean('is_system').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('roles_tenant_slug_uidx').on(table.tenantId, table.slug)],
);

// 3. permissions
export const permissions = pgTable(
  'permissions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    roleId: uuid('role_id')
      .notNull()
      .references(() => roles.id, { onDelete: 'cascade' }),
    resource: text('resource').notNull(),
    action: text('action').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('permissions_role_resource_action_uidx').on(table.roleId, table.resource, table.action)],
);

// 4. users (linked to Firebase Auth via uid)
export const users = pgTable(
  'users',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    uid: text('uid').unique(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    roleId: uuid('role_id')
      .notNull()
      .references(() => roles.id, { onDelete: 'restrict' }),
    email: text('email').notNull(),
    fullName: text('full_name').notNull(),
    passwordHash: text('password_hash').notNull().default('firebase_oauth'),
    isActive: boolean('is_active').notNull().default(true),
    lastLoginAt: timestamp('last_login_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('users_tenant_email_uidx').on(table.tenantId, table.email)],
);

// 5. subscriptions
export const subscriptions = pgTable('subscriptions', {
  id: uuid('id').defaultRandom().primaryKey(),
  tenantId: uuid('tenant_id')
    .notNull()
    .unique()
    .references(() => tenants.id, { onDelete: 'cascade' }),
  planCode: text('plan_code').notNull().default('growth'),
  status: text('status').notNull().default('active'),
  monthlyMessageQuota: integer('monthly_message_quota').notNull().default(150000),
  dailyMessageQuota: integer('daily_message_quota').notNull().default(15000),
  maxWhatsappNumbers: integer('max_whatsapp_numbers').notNull().default(5),
  maxAgents: integer('max_agents').notNull().default(10),
  currentPeriodStart: timestamp('current_period_start', { withTimezone: true }).defaultNow().notNull(),
  currentPeriodEnd: timestamp('current_period_end', { withTimezone: true }).defaultNow().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// 6. whatsapp_accounts
export const whatsappAccounts = pgTable(
  'whatsapp_accounts',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    wabaId: text('waba_id').notNull(),
    businessId: text('business_id').notNull(),
    businessName: text('business_name').notNull(),
    encryptedAccessToken: text('encrypted_access_token').notNull(),
    tokenFingerprint: text('token_fingerprint').notNull(),
    graphApiVersion: text('graph_api_version').notNull().default('v21.0'),
    onboardingMethod: text('onboarding_method').notNull().default('embedded_signup'),
    status: text('status').notNull().default('connected'),
    tokenExpiresAt: timestamp('token_expires_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('whatsapp_accounts_tenant_waba_uidx').on(table.tenantId, table.wabaId)],
);

// 7. whatsapp_numbers
export const whatsappNumbers = pgTable(
  'whatsapp_numbers',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    whatsappAccountId: uuid('whatsapp_account_id')
      .notNull()
      .references(() => whatsappAccounts.id, { onDelete: 'cascade' }),
    phoneNumberId: text('phone_number_id').notNull(),
    displayPhoneNumber: text('display_phone_number').notNull(),
    verifiedName: text('verified_name').notNull(),
    qualityRating: text('quality_rating').notNull().default('GREEN'),
    messagingLimitTier: text('messaging_limit_tier').notNull().default('TIER_10K'),
    rateLimitPerSec: integer('rate_limit_per_sec').notNull().default(10),
    isRegistered: boolean('is_registered').notNull().default(false),
    status: text('status').notNull().default('active'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('whatsapp_numbers_tenant_phone_uidx').on(table.tenantId, table.phoneNumberId)],
);

// 8. whatsapp_templates
export const whatsappTemplates = pgTable(
  'whatsapp_templates',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    whatsappAccountId: uuid('whatsapp_account_id')
      .notNull()
      .references(() => whatsappAccounts.id, { onDelete: 'cascade' }),
    metaTemplateId: text('meta_template_id').notNull(),
    name: text('name').notNull(),
    language: text('language').notNull().default('en_US'),
    category: text('category').notNull(),
    status: text('status').notNull(),
    components: jsonb('components').notNull().default([]),
    lastSyncedAt: timestamp('last_synced_at', { withTimezone: true }).defaultNow().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('whatsapp_templates_tenant_acct_name_lang_uidx').on(
      table.tenantId,
      table.whatsappAccountId,
      table.name,
      table.language,
    ),
  ],
);

// 9. contacts
export const contacts = pgTable(
  'contacts',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    phoneE164: text('phone_e164').notNull(),
    fullName: text('full_name').notNull().default(''),
    email: text('email'),
    customFields: jsonb('custom_fields').notNull().default({}),
    consentStatus: text('consent_status').notNull().default('pending'),
    consentSource: text('consent_source'),
    consentDate: timestamp('consent_date', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('contacts_tenant_phone_uidx').on(table.tenantId, table.phoneE164),
    index('contacts_tenant_consent_idx').on(table.tenantId, table.consentStatus),
  ],
);

// 10. contact_groups
export const contactGroups = pgTable(
  'contact_groups',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    description: text('description').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('contact_groups_tenant_name_uidx').on(table.tenantId, table.name)],
);

// 11. contact_group_members
export const contactGroupMembers = pgTable(
  'contact_group_members',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    contactGroupId: uuid('contact_group_id')
      .notNull()
      .references(() => contactGroups.id, { onDelete: 'cascade' }),
    contactId: uuid('contact_id')
      .notNull()
      .references(() => contacts.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('contact_group_members_uidx').on(table.tenantId, table.contactGroupId, table.contactId),
  ],
);

// 12. contact_imports
export const contactImports = pgTable('contact_imports', {
  id: uuid('id').defaultRandom().primaryKey(),
  tenantId: uuid('tenant_id')
    .notNull()
    .references(() => tenants.id, { onDelete: 'cascade' }),
  uploadedBy: uuid('uploaded_by').references(() => users.id, { onDelete: 'set null' }),
  s3ObjectKey: text('s3_object_key').notNull(),
  originalFilename: text('original_filename').notNull(),
  mimeType: text('mime_type').notNull(),
  fileSizeBytes: bigint('file_size_bytes', { mode: 'number' }).notNull(),
  scanStatus: text('scan_status').notNull().default('pending'),
  status: text('status').notNull().default('pending'),
  columnMapping: jsonb('column_mapping').notNull().default({}),
  totalRows: integer('total_rows').notNull().default(0),
  importedRows: integer('imported_rows').notNull().default(0),
  duplicateRows: integer('duplicate_rows').notNull().default(0),
  failedRows: integer('failed_rows').notNull().default(0),
  failedRowsCsv: text('failed_rows_csv'),
  errorSummary: text('error_summary'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  completedAt: timestamp('completed_at', { withTimezone: true }),
});

// 13. media_files
export const mediaFiles = pgTable(
  'media_files',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    uploadedBy: uuid('uploaded_by').references(() => users.id, { onDelete: 'set null' }),
    s3Bucket: text('s3_bucket').notNull(),
    s3Key: text('s3_key').notNull(),
    mimeType: text('mime_type').notNull(),
    mediaType: text('media_type').notNull(),
    fileSizeBytes: bigint('file_size_bytes', { mode: 'number' }).notNull(),
    sha256Checksum: text('sha256_checksum').notNull(),
    metaMediaId: text('meta_media_id'),
    scanStatus: text('scan_status').notNull().default('clean'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('media_files_tenant_s3_key_uidx').on(table.tenantId, table.s3Key)],
);

// 14. campaigns
export const campaigns = pgTable(
  'campaigns',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    whatsappNumberId: uuid('whatsapp_number_id')
      .notNull()
      .references(() => whatsappNumbers.id, { onDelete: 'restrict' }),
    templateId: uuid('template_id')
      .notNull()
      .references(() => whatsappTemplates.id, { onDelete: 'restrict' }),
    mediaFileId: uuid('media_file_id').references(() => mediaFiles.id, { onDelete: 'set null' }),
    createdBy: uuid('created_by').references(() => users.id, { onDelete: 'set null' }),
    name: text('name').notNull(),
    status: text('status').notNull().default('draft'),
    scheduledAt: timestamp('scheduled_at', { withTimezone: true }),
    startedAt: timestamp('started_at', { withTimezone: true }),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    templateVariables: jsonb('template_variables').notNull().default([]),
    totalRecipients: integer('total_recipients').notNull().default(0),
    excludedOptOut: integer('excluded_opt_out').notNull().default(0),
    excludedNoConsent: integer('excluded_no_consent').notNull().default(0),
    excludedDuplicates: integer('excluded_duplicates').notNull().default(0),
    queuedCount: integer('queued_count').notNull().default(0),
    sentCount: integer('sent_count').notNull().default(0),
    deliveredCount: integer('delivered_count').notNull().default(0),
    readCount: integer('read_count').notNull().default(0),
    failedCount: integer('failed_count').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('campaigns_tenant_status_idx').on(table.tenantId, table.status, table.scheduledAt)],
);

// 15. campaign_recipients
export const campaignRecipients = pgTable(
  'campaign_recipients',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    campaignId: uuid('campaign_id')
      .notNull()
      .references(() => campaigns.id, { onDelete: 'cascade' }),
    contactId: uuid('contact_id')
      .notNull()
      .references(() => contacts.id, { onDelete: 'cascade' }),
    phoneE164: text('phone_e164').notNull(),
    idempotencyKey: text('idempotency_key').notNull(),
    status: text('status').notNull().default('pending'),
    attempts: integer('attempts').notNull().default(0),
    maxAttempts: integer('max_attempts').notNull().default(5),
    nextRetryAt: timestamp('next_retry_at', { withTimezone: true }),
    enqueuedAt: timestamp('enqueued_at', { withTimezone: true }),
    providerMessageId: text('provider_message_id'),
    lastErrorCode: text('last_error_code'),
    lastErrorMessage: text('last_error_message'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('campaign_recipients_campaign_contact_uidx').on(table.tenantId, table.campaignId, table.contactId),
    uniqueIndex('campaign_recipients_idempotency_uidx').on(table.tenantId, table.idempotencyKey),
    index('campaign_recipients_status_retry_idx').on(table.tenantId, table.status, table.nextRetryAt),
  ],
);

// 16. messages
export const messages = pgTable(
  'messages',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    whatsappNumberId: uuid('whatsapp_number_id')
      .notNull()
      .references(() => whatsappNumbers.id, { onDelete: 'restrict' }),
    campaignId: uuid('campaign_id').references(() => campaigns.id, { onDelete: 'set null' }),
    campaignRecipientId: uuid('campaign_recipient_id').references(() => campaignRecipients.id, {
      onDelete: 'set null',
    }),
    contactId: uuid('contact_id').references(() => contacts.id, { onDelete: 'set null' }),
    direction: text('direction').notNull(),
    messageType: text('message_type').notNull(),
    recipientPhone: text('recipient_phone').notNull(),
    providerMessageId: text('provider_message_id'),
    idempotencyKey: text('idempotency_key'),
    status: text('status').notNull().default('queued'),
    payload: jsonb('payload').notNull().default({}),
    apiResponse: jsonb('api_response'),
    errorCode: text('error_code'),
    errorMessage: text('error_message'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('messages_tenant_provider_id_idx').on(table.tenantId, table.providerMessageId),
    index('messages_tenant_campaign_idx').on(table.tenantId, table.campaignId, table.status),
  ],
);

// 17. message_status_events
export const messageStatusEvents = pgTable(
  'message_status_events',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    messageId: uuid('message_id').notNull(),
    providerMessageId: text('provider_message_id').notNull(),
    status: text('status').notNull(),
    providerTimestamp: timestamp('provider_timestamp', { withTimezone: true }),
    rawPayload: jsonb('raw_payload').notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('message_status_events_provider_idx').on(table.tenantId, table.providerMessageId)],
);

// 18. chat_conversations
export const chatConversations = pgTable(
  'chat_conversations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    whatsappNumberId: uuid('whatsapp_number_id')
      .notNull()
      .references(() => whatsappNumbers.id, { onDelete: 'cascade' }),
    contactId: uuid('contact_id')
      .notNull()
      .references(() => contacts.id, { onDelete: 'cascade' }),
    assignedAgentId: uuid('assigned_agent_id').references(() => users.id, { onDelete: 'set null' }),
    status: text('status').notNull().default('open'),
    automationPaused: boolean('automation_paused').notNull().default(false),
    lastInboundAt: timestamp('last_inbound_at', { withTimezone: true }),
    customerServiceWindowExpiresAt: timestamp('customer_service_window_expires_at', { withTimezone: true }),
    lastMessagePreview: text('last_message_preview').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('chat_conversations_tenant_num_contact_uidx').on(
      table.tenantId,
      table.whatsappNumberId,
      table.contactId,
    ),
  ],
);

// 19. chat_messages
export const chatMessages = pgTable(
  'chat_messages',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    conversationId: uuid('conversation_id')
      .notNull()
      .references(() => chatConversations.id, { onDelete: 'cascade' }),
    senderType: text('sender_type').notNull(),
    senderUserId: uuid('sender_user_id').references(() => users.id, { onDelete: 'set null' }),
    providerMessageId: text('provider_message_id'),
    messageType: text('message_type').notNull().default('text'),
    body: text('body').notNull(),
    metadata: jsonb('metadata').notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('chat_messages_conv_created_idx').on(table.tenantId, table.conversationId, table.createdAt)],
);

// 20. chatbot_flows
export const chatbotFlows = pgTable(
  'chatbot_flows',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    whatsappNumberId: uuid('whatsapp_number_id').references(() => whatsappNumbers.id, { onDelete: 'set null' }),
    name: text('name').notNull(),
    description: text('description').notNull().default(''),
    isActive: boolean('is_active').notNull().default(true),
    timezone: text('timezone').notNull().default('UTC'),
    businessHours: jsonb('business_hours').notNull().default({ days: [1, 2, 3, 4, 5], start: '09:00', end: '18:00' }),
    maxHopsPerTurn: integer('max_hops_per_turn').notNull().default(10),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('chatbot_flows_tenant_name_uidx').on(table.tenantId, table.name)],
);

// 21. chatbot_nodes
export const chatbotNodes = pgTable(
  'chatbot_nodes',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    flowId: uuid('flow_id')
      .notNull()
      .references(() => chatbotFlows.id, { onDelete: 'cascade' }),
    nodeKey: text('node_key').notNull(),
    nodeType: text('node_type').notNull(),
    label: text('label').notNull(),
    config: jsonb('config').notNull().default({}),
    nextNodeKey: text('next_node_key'),
    positionX: integer('position_x').notNull().default(0),
    positionY: integer('position_y').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('chatbot_nodes_tenant_flow_key_uidx').on(table.tenantId, table.flowId, table.nodeKey)],
);

// 22. chatbot_executions
export const chatbotExecutions = pgTable(
  'chatbot_executions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    flowId: uuid('flow_id')
      .notNull()
      .references(() => chatbotFlows.id, { onDelete: 'cascade' }),
    conversationId: uuid('conversation_id')
      .notNull()
      .references(() => chatConversations.id, { onDelete: 'cascade' }),
    triggerMessageId: text('trigger_message_id'),
    matchedRule: text('matched_rule'),
    visitedNodes: jsonb('visited_nodes').notNull().default([]),
    outcome: text('outcome').notNull(),
    errorMessage: text('error_message'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('chatbot_executions_tenant_conv_idx').on(table.tenantId, table.conversationId)],
);

// 23. webhook_events
export const webhookEvents = pgTable(
  'webhook_events',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tenantId: uuid('tenant_id').references(() => tenants.id, { onDelete: 'set null' }),
    provider: text('provider').notNull().default('meta_whatsapp'),
    eventHash: text('event_hash').notNull().unique(),
    wabaId: text('waba_id'),
    phoneNumberId: text('phone_number_id'),
    eventType: text('event_type').notNull(),
    signatureVerified: boolean('signature_verified').notNull().default(false),
    processed: boolean('processed').notNull().default(false),
    payload: jsonb('payload').notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('webhook_events_tenant_created_idx').on(table.tenantId, table.createdAt)],
);

// 24. opt_outs
export const optOuts = pgTable(
  'opt_outs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    contactId: uuid('contact_id').references(() => contacts.id, { onDelete: 'set null' }),
    phoneE164: text('phone_e164').notNull(),
    reason: text('reason').notNull().default('customer_keyword'),
    source: text('source').notNull().default('whatsapp_inbound'),
    optedOutAt: timestamp('opted_out_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('opt_outs_tenant_phone_uidx').on(table.tenantId, table.phoneE164)],
);

// 25. usage_records
export const usageRecords = pgTable(
  'usage_records',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    usageDate: date('usage_date').defaultNow().notNull(),
    metricType: text('metric_type').notNull(),
    quantity: bigint('quantity', { mode: 'number' }).notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('usage_records_tenant_date_metric_uidx').on(table.tenantId, table.usageDate, table.metricType)],
);

// 26. audit_logs
export const auditLogs = pgTable(
  'audit_logs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tenantId: uuid('tenant_id').references(() => tenants.id, { onDelete: 'set null' }),
    actorUserId: uuid('actor_user_id').references(() => users.id, { onDelete: 'set null' }),
    action: text('action').notNull(),
    resourceType: text('resource_type').notNull(),
    resourceId: text('resource_id'),
    ipAddress: text('ip_address'),
    metadata: jsonb('metadata').notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('audit_logs_tenant_created_idx').on(table.tenantId, table.createdAt)],
);

// 27. csr_sponsorship_registrations (Give Laurels Foundation CSR Sponsorship Portal)
export const csrSponsorshipRegistrations = pgTable(
  'csr_sponsorship_registrations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    referenceCode: text('reference_code').notNull().unique(),
    organizationName: text('organization_name').notNull(),
    contactPerson: text('contact_person').notNull(),
    designation: text('designation').notNull(),
    mobileNumber: text('mobile_number').notNull(),
    emailAddress: text('email_address').notNull(),
    organizationAddress: text('organization_address').notNull(),
    sponsorshipCategory: text('sponsorship_category').notNull(),
    contributionAmountInr: bigint('contribution_amount_inr', { mode: 'number' }).notNull(),
    sponsorshipProposal: text('sponsorship_proposal').notNull(),
    status: text('status').notNull().default('New'),
    idempotencyKey: text('idempotency_key').unique(),
    submittedByUid: text('submitted_by_uid'),
    adminNotes: text('admin_notes'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('csr_sponsorship_status_created_idx').on(table.status, table.createdAt),
    index('csr_sponsorship_email_idx').on(table.emailAddress),
  ],
);

// Relations
export const tenantsRelations = relations(tenants, ({ many, one }) => ({
  users: many(users),
  subscription: one(subscriptions, {
    fields: [tenants.id],
    references: [subscriptions.tenantId],
  }),
  contacts: many(contacts),
  campaigns: many(campaigns),
  whatsappAccounts: many(whatsappAccounts),
}));

export const usersRelations = relations(users, ({ one }) => ({
  tenant: one(tenants, {
    fields: [users.tenantId],
    references: [tenants.id],
  }),
  role: one(roles, {
    fields: [users.roleId],
    references: [roles.id],
  }),
}));
