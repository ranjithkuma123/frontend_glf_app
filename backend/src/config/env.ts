import crypto from 'node:crypto';
import { z } from 'zod';

const optionalUrl = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
  z.string().url().optional(),
);

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  APP_URL: optionalUrl,
  DISABLE_DEMO_PERSONAS: z.enum(['true', 'false']).default('false'),

  // Database configuration (supports PostgreSQL in Docker/AWS and embedded PGlite in sandbox/test)
  DB_DRIVER: z.enum(['pglite', 'postgres']).default('pglite'),
  PGHOST: z.string().default('localhost'),
  PGPORT: z.coerce.number().int().default(5432),
  PGDATABASE: z.string().default('whatsapp_saas'),
  PGUSER: z.string().default('postgres'),
  PGPASSWORD: z.string().optional(),
  PGLITE_DATA_DIR: z.string().default('memory://'),

  // Redis / BullMQ configuration
  REDIS_URL: z.string().default('redis://localhost:6379'),
  QUEUE_DRIVER: z.enum(['memory', 'bullmq']).default('memory'),

  // AWS S3 private media & import bucket configuration
  AWS_REGION: z.string().default('us-east-1'),
  AWS_S3_BUCKET: z.string().default('pulsewa-private-media'),
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
  S3_PRESIGN_EXPIRY_SECONDS: z.coerce.number().int().min(60).max(3600).default(300),

  // Meta WhatsApp Cloud API configuration
  META_GRAPH_API_VERSION: z
    .string()
    .regex(/^v\d+\.\d+$/, 'META_GRAPH_API_VERSION must match vXX.Y (e.g. v21.0)')
    .default('v21.0'),
  META_GRAPH_BASE_URL: z.string().url().default('https://graph.facebook.com'),
  META_APP_ID: z.string().optional(),
  META_APP_SECRET: z.string().optional(),
  META_WEBHOOK_VERIFY_TOKEN: z.string().optional(),
  META_ADAPTER_MODE: z.enum(['mock', 'live']).default('mock'),

  // Encryption & Security
  TOKEN_ENCRYPTION_KEY: z.string().optional(),
  JWT_SECRET: z.string().optional(),
  CORS_ALLOWED_ORIGINS: z.string().default('http://localhost:3000'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
});

export type AppEnv = z.infer<typeof envSchema> & {
  resolvedEncryptionKey: Buffer;
  resolvedJwtSecret: string;
  resolvedWebhookVerifyToken: string;
  resolvedMetaAppSecret: string;
  usingEphemeralSecrets: boolean;
};

let cachedEnv: AppEnv | null = null;

function deriveKey32(rawKey: string | undefined, requireStrict: boolean, name: string): { key: Buffer; ephemeral: boolean } {
  if (rawKey && rawKey.trim().length > 0) {
    if (/^[0-9a-fA-F]{64}$/.test(rawKey.trim())) {
      return { key: Buffer.from(rawKey.trim(), 'hex'), ephemeral: false };
    }
    return { key: crypto.createHash('sha256').update(rawKey.trim()).digest(), ephemeral: false };
  }
  if (requireStrict) {
    throw new Error(`Missing required live production secret: ${name}`);
  }
  return { key: crypto.randomBytes(32), ephemeral: true };
}

export function validateEnv(source: Record<string, string | undefined> = process.env): AppEnv {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  const data = parsed.data;
  const requireStrictLiveSecrets = data.NODE_ENV === 'production' && data.META_ADAPTER_MODE === 'live';
  let usingEphemeralSecrets = false;

  const encryptionResult = deriveKey32(
    data.TOKEN_ENCRYPTION_KEY,
    requireStrictLiveSecrets,
    'TOKEN_ENCRYPTION_KEY',
  );
  if (encryptionResult.ephemeral) {
    usingEphemeralSecrets = true;
  }

  let resolvedJwtSecret: string;
  if (data.JWT_SECRET && data.JWT_SECRET.trim().length >= 16) {
    resolvedJwtSecret = data.JWT_SECRET.trim();
  } else if (requireStrictLiveSecrets) {
    throw new Error('Missing required live production secret: JWT_SECRET');
  } else {
    usingEphemeralSecrets = true;
    resolvedJwtSecret = crypto.randomBytes(32).toString('hex');
  }

  let resolvedWebhookVerifyToken: string;
  if (data.META_WEBHOOK_VERIFY_TOKEN && data.META_WEBHOOK_VERIFY_TOKEN.trim().length > 0) {
    resolvedWebhookVerifyToken = data.META_WEBHOOK_VERIFY_TOKEN.trim();
  } else if (requireStrictLiveSecrets) {
    throw new Error('Missing required live production secret: META_WEBHOOK_VERIFY_TOKEN');
  } else {
    usingEphemeralSecrets = true;
    resolvedWebhookVerifyToken = crypto.randomBytes(24).toString('hex');
  }

  let resolvedMetaAppSecret: string;
  if (data.META_APP_SECRET && data.META_APP_SECRET.trim().length > 0) {
    resolvedMetaAppSecret = data.META_APP_SECRET.trim();
  } else if (requireStrictLiveSecrets) {
    throw new Error('Missing required live production secret: META_APP_SECRET');
  } else {
    usingEphemeralSecrets = true;
    resolvedMetaAppSecret = crypto.randomBytes(24).toString('hex');
  }

  if (data.NODE_ENV === 'production' && usingEphemeralSecrets) {
    console.warn(
      '[PulseWA] Starting with ephemeral per-instance keys because TOKEN_ENCRYPTION_KEY / JWT_SECRET are not configured in environment secrets.',
    );
  }

  return {
    ...data,
    resolvedEncryptionKey: encryptionResult.key,
    resolvedJwtSecret,
    resolvedWebhookVerifyToken,
    resolvedMetaAppSecret,
    usingEphemeralSecrets,
  };
}

export function getEnv(): AppEnv {
  if (!cachedEnv) {
    cachedEnv = validateEnv(process.env);
  }
  return cachedEnv;
}

export function resetEnvCache(): void {
  cachedEnv = null;
}
