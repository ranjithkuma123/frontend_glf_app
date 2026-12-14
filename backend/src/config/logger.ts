import pino from 'pino';
import { getEnv } from './env.ts';

const REDACT_PATHS = [
  'req.headers.authorization',
  'req.headers.cookie',
  'req.headers["x-hub-signature-256"]',
  '*.accessToken',
  '*.access_token',
  '*.encryptedAccessToken',
  '*.encrypted_access_token',
  '*.password',
  '*.passwordHash',
  '*.password_hash',
  '*.secret',
  '*.apiKey',
  '*.token',
];

export const logger = pino({
  level: process.env.NODE_ENV === 'test' ? 'silent' : getEnv().LOG_LEVEL,
  redact: {
    paths: REDACT_PATHS,
    censor: '[REDACTED]',
  },
  base: {
    service: 'pulsewa-backend',
    env: getEnv().NODE_ENV,
  },
  timestamp: pino.stdTimeFunctions.isoTime,
});

export function createModuleLogger(moduleName: string) {
  return logger.child({ module: moduleName });
}
