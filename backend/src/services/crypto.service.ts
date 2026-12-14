import crypto from 'node:crypto';
import { getEnv } from '../config/env.ts';

export interface EncryptedPayload {
  ciphertext: string;
  iv: string;
  authTag: string;
  keyVersion: number;
  algorithm: 'aes-256-gcm';
}

const ALGORITHM = 'aes-256-gcm';
const IV_BYTES = 12;
const KEY_VERSION = 1;

export class CryptoService {
  private readonly key: Buffer;

  constructor(keyOverride?: Buffer) {
    this.key = keyOverride ?? getEnv().resolvedEncryptionKey;
    if (this.key.length !== 32) {
      throw new Error('Encryption key must be exactly 32 bytes for AES-256-GCM');
    }
  }

  encryptSecret(plaintext: string, aad?: string): string {
    if (!plaintext) {
      throw new Error('Cannot encrypt empty secret');
    }
    const iv = crypto.randomBytes(IV_BYTES);
    const cipher = crypto.createCipheriv(ALGORITHM, this.key, iv);
    if (aad) {
      cipher.setAAD(Buffer.from(aad, 'utf8'));
    }
    const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();

    const payload: EncryptedPayload = {
      ciphertext: encrypted.toString('base64'),
      iv: iv.toString('base64'),
      authTag: authTag.toString('base64'),
      keyVersion: KEY_VERSION,
      algorithm: ALGORITHM,
    };
    return `v${KEY_VERSION}:${Buffer.from(JSON.stringify(payload), 'utf8').toString('base64')}`;
  }

  decryptSecret(serialized: string, aad?: string): string {
    const colonIdx = serialized.indexOf(':');
    if (colonIdx === -1) {
      throw new Error('Invalid encrypted secret envelope');
    }
    const rawJson = Buffer.from(serialized.slice(colonIdx + 1), 'base64').toString('utf8');
    const payload = JSON.parse(rawJson) as EncryptedPayload;
    if (payload.algorithm !== ALGORITHM) {
      throw new Error(`Unsupported encryption algorithm: ${String(payload.algorithm)}`);
    }

    const decipher = crypto.createDecipheriv(
      ALGORITHM,
      this.key,
      Buffer.from(payload.iv, 'base64'),
    );
    if (aad) {
      decipher.setAAD(Buffer.from(aad, 'utf8'));
    }
    decipher.setAuthTag(Buffer.from(payload.authTag, 'base64'));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(payload.ciphertext, 'base64')),
      decipher.final(),
    ]);
    return decrypted.toString('utf8');
  }

  signMetaWebhookPayload(rawBody: string | Buffer, appSecret?: string): string {
    const secret = appSecret ?? getEnv().resolvedMetaAppSecret;
    const digest = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
    return `sha256=${digest}`;
  }

  verifyMetaWebhookSignature(
    rawBody: string | Buffer,
    signatureHeader: string | undefined,
    appSecret?: string,
  ): boolean {
    if (!signatureHeader || !signatureHeader.startsWith('sha256=')) {
      return false;
    }
    const expected = this.signMetaWebhookPayload(rawBody, appSecret);
    const a = Buffer.from(signatureHeader, 'utf8');
    const b = Buffer.from(expected, 'utf8');
    if (a.length !== b.length) {
      return false;
    }
    return crypto.timingSafeEqual(a, b);
  }

  sha256Hex(input: string | Buffer): string {
    return crypto.createHash('sha256').update(input).digest('hex');
  }

  maskTokenFingerprint(token: string): string {
    if (token.length <= 8) return '••••••••';
    return `${token.slice(0, 4)}••••••••${token.slice(-4)}`;
  }
}

export const cryptoService = new CryptoService();
