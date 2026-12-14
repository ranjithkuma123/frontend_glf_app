import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Database } from '../database/connection.ts';
import { migrateUp } from '../database/migrator.ts';
import { SEED_IDS, seedDevelopmentData } from '../database/seed.ts';
import { cryptoService } from '../services/crypto.service.ts';
import { MockMetaAdapter } from '../modules/whatsapp/mock-meta.adapter.ts';
import { WhatsAppService } from '../modules/whatsapp/whatsapp.service.ts';
import { ChatbotService } from '../modules/chatbot/chatbot.service.ts';
import { WebhookService, type MetaWebhookPayload } from '../modules/webhooks/webhook.service.ts';
import { getEnv } from '../config/env.ts';

describe('Official Meta WhatsApp Cloud API Integration & Webhooks', () => {
  let db: Database;
  let metaMock: MockMetaAdapter;
  let whatsappService: WhatsAppService;
  let webhookService: WebhookService;

  beforeAll(async () => {
    db = new Database('memory://');
    await migrateUp(db);
    await seedDevelopmentData(db);
    metaMock = new MockMetaAdapter('v21.0');
    whatsappService = new WhatsAppService(db, metaMock);
    const chatbotService = new ChatbotService(db, whatsappService);
    webhookService = new WebhookService(db, chatbotService);
  });

  afterAll(async () => {
    await db.close();
  });

  it('completes Meta Embedded Signup, encrypts tokens with tenant AAD, and never exposes tokens', async () => {
    const result = await whatsappService.completeEmbeddedSignup(
      SEED_IDS.tenants.acme,
      SEED_IDS.users.acmeAdmin,
      {
        code: 'OAUTH_CODE_EMBEDDED_SIGNUP_12345',
        wabaId: '777888999000111',
        phoneNumberId: '666555444333222',
        businessName: 'Acme Enterprise Desk',
      },
    );

    expect(result.account.waba_id).toBe('777888999000111');
    expect('encrypted_access_token' in result.account).toBe(false);
    expect('access_token' in result.account).toBe(false);

    // Inspect raw DB row to verify token is encrypted (no plaintext EAAG_ stored)
    const rawRow = await db.withTenantTransaction(SEED_IDS.tenants.acme, async (tx) => {
      const r = await tx.query<{ encrypted_access_token: string }>(
        'SELECT encrypted_access_token FROM whatsapp_accounts WHERE id = $1',
        [result.account.id],
      );
      return r.rows[0];
    });
    expect(rawRow.encrypted_access_token.startsWith('v1:')).toBe(true);
    expect(rawRow.encrypted_access_token).not.toContain('EAAG_');

    // Cross-tenant decryption must fail AES-GCM auth tag validation
    expect(() =>
      cryptoService.decryptSecret(rawRow.encrypted_access_token, SEED_IDS.tenants.meridian),
    ).toThrow();

    // Phone number registration rejects non-6-digit PIN and succeeds with 6-digit PIN
    await expect(
      whatsappService.registerPhoneNumber(SEED_IDS.tenants.acme, result.number.id, '123'),
    ).rejects.toThrow(/6 numeric digits/i);

    const registered = await whatsappService.registerPhoneNumber(
      SEED_IDS.tenants.acme,
      result.number.id,
      '654321',
    );
    expect(registered.is_registered).toBe(true);
    expect(registered.status).toBe('active');
  });

  it('syncs templates, blocks unapproved templates and opt-outs, and sends text/image/PDF/video messages', async () => {
    const sync = await whatsappService.syncTemplates(SEED_IDS.tenants.acme, SEED_IDS.wabas.acme);
    expect(sync.syncedCount).toBe(3);
    expect(sync.approvedCount).toBeGreaterThanOrEqual(2);

    // Must block PENDING unapproved template
    await expect(
      whatsappService.sendTemplateMessage(SEED_IDS.tenants.acme, {
        whatsappNumberId: SEED_IDS.numbers.acme,
        recipientPhone: '+14155551001',
        templateId: SEED_IDS.templates.acmePendingDraft,
      }),
    ).rejects.toThrow(/cannot be sent until APPROVED/i);

    // Must block opted-out phone number
    await expect(
      whatsappService.sendTemplateMessage(SEED_IDS.tenants.acme, {
        whatsappNumberId: SEED_IDS.numbers.acme,
        recipientPhone: '+14155551005',
        templateId: SEED_IDS.templates.acmeOrderUpdate,
      }),
    ).rejects.toThrow(/opted out/i);

    // Send approved template message -> status must be 'accepted' (NOT 'delivered')
    const tplSent = await whatsappService.sendTemplateMessage(SEED_IDS.tenants.acme, {
      whatsappNumberId: SEED_IDS.numbers.acme,
      recipientPhone: '+14155551001',
      templateId: SEED_IDS.templates.acmeOrderUpdate,
      bodyParameters: ['Sophia', 'ORD-99', 'Tomorrow'],
    });
    expect(tplSent.status).toBe('accepted');
    expect(tplSent.providerMessageId.startsWith('wamid.')).toBe(true);

    // Send Image, PDF document, and Video media messages
    const img = await whatsappService.sendMediaMessage(SEED_IDS.tenants.acme, {
      whatsappNumberId: SEED_IDS.numbers.acme,
      recipientPhone: '+14155551001',
      mediaType: 'image',
      mediaUrl: 'https://cdn.example.com/photo.jpg',
      caption: 'Product preview',
    });
    expect(img.providerMessageId.startsWith('wamid.')).toBe(true);

    // Document enforces PDF
    await expect(
      whatsappService.sendMediaMessage(SEED_IDS.tenants.acme, {
        whatsappNumberId: SEED_IDS.numbers.acme,
        recipientPhone: '+14155551001',
        mediaType: 'document',
        mediaUrl: 'https://cdn.example.com/archive.exe',
        filename: 'malware.exe',
      }),
    ).rejects.toThrow(/PDF/i);

    const pdf = await whatsappService.sendMediaMessage(SEED_IDS.tenants.acme, {
      whatsappNumberId: SEED_IDS.numbers.acme,
      recipientPhone: '+14155551001',
      mediaType: 'document',
      mediaUrl: 'https://cdn.example.com/invoice.pdf',
      filename: 'invoice.pdf',
    });
    expect(pdf.providerMessageId.startsWith('wamid.')).toBe(true);

    const video = await whatsappService.sendMediaMessage(SEED_IDS.tenants.acme, {
      whatsappNumberId: SEED_IDS.numbers.acme,
      recipientPhone: '+14155551001',
      mediaType: 'video',
      mediaUrl: 'https://cdn.example.com/walkthrough.mp4',
      caption: 'Quick guide',
    });
    expect(video.providerMessageId.startsWith('wamid.')).toBe(true);

    // Verify Webhook challenge verification + HMAC-SHA256 signature + duplicate deduplication
    const challenge = webhookService.verifySubscriptionChallenge({
      mode: 'subscribe',
      verifyToken: getEnv().resolvedWebhookVerifyToken,
      challenge: 'challenge_998877',
    });
    expect(challenge).toBe('challenge_998877');

    expect(() =>
      webhookService.verifySubscriptionChallenge({
        mode: 'subscribe',
        verifyToken: 'wrong-token',
        challenge: 'challenge_998877',
      }),
    ).toThrow(/mismatch/i);

    const statusPayload: MetaWebhookPayload = {
      object: 'whatsapp_business_account',
      entry: [
        {
          id: '104920384710291',
          changes: [
            {
              field: 'messages',
              value: {
                messaging_product: 'whatsapp',
                metadata: { phone_number_id: '391827364500101' },
                statuses: [
                  {
                    id: tplSent.providerMessageId,
                    status: 'delivered',
                    timestamp: String(Math.floor(Date.now() / 1000)),
                  },
                ],
              },
            },
          ],
        },
      ],
    };
    const rawBody = JSON.stringify(statusPayload);
    const validSig = cryptoService.signMetaWebhookPayload(rawBody);

    // Forged signature must fail
    await expect(
      webhookService.processMetaWebhook(rawBody, 'sha256=forgedsignature', statusPayload),
    ).rejects.toThrow(/Invalid X-Hub-Signature-256/i);

    // Valid signature processes once
    const first = await webhookService.processMetaWebhook(rawBody, validSig, statusPayload);
    expect(first.statusesProcessed).toBe(1);
    expect(first.deduplicatedCount).toBe(0);

    // Exact replay must be deduplicated
    const replay = await webhookService.processMetaWebhook(rawBody, validSig, statusPayload);
    expect(replay.statusesProcessed).toBe(0);
    expect(replay.deduplicatedCount).toBe(1);

    // Confirm message status transitioned to 'delivered' via webhook
    const updatedMsg = await db.withTenantTransaction(SEED_IDS.tenants.acme, async (tx) => {
      const r = await tx.query<{ status: string }>(
        'SELECT status FROM messages WHERE provider_message_id = $1',
        [tplSent.providerMessageId],
      );
      return r.rows[0];
    });
    expect(updatedMsg.status).toBe('delivered');
  });
});
