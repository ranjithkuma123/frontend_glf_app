import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { getEnv } from '../config/env.ts';
import { ForbiddenError, UnauthorizedError } from './errorHandler.ts';

export type WorkspaceRole = 'super_admin' | 'business_admin' | 'agent';

export interface AuthSessionPayload {
  userId: string;
  tenantId: string;
  role: WorkspaceRole;
  email: string;
  fullName: string;
  exp: number;
}

export interface AuthenticatedRequest extends Request {
  auth?: AuthSessionPayload;
  requestId?: string;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64').toString('utf8');
}

export function signSessionToken(payload: Omit<AuthSessionPayload, 'exp'>, ttlSeconds = 3600): string {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const fullPayload: AuthSessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const body = base64UrlEncode(JSON.stringify(fullPayload));
  const sig = crypto
    .createHmac('sha256', getEnv().resolvedJwtSecret)
    .update(`${header}.${body}`)
    .digest();
  return `${header}.${body}.${base64UrlEncode(sig)}`;
}

export function verifySessionToken(token: string): AuthSessionPayload {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new UnauthorizedError('Malformed bearer token');
  }
  const [header, body, sig] = parts;
  const expectedSig = base64UrlEncode(
    crypto
      .createHmac('sha256', getEnv().resolvedJwtSecret)
      .update(`${header}.${body}`)
      .digest(),
  );
  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    throw new UnauthorizedError('Invalid token signature');
  }

  const parsed = JSON.parse(base64UrlDecode(body)) as AuthSessionPayload;
  if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
    throw new UnauthorizedError('Session token expired');
  }
  if (!UUID_REGEX.test(parsed.tenantId) || !UUID_REGEX.test(parsed.userId)) {
    throw new UnauthorizedError('Invalid token tenant or user claims');
  }
  return parsed;
}

export function requireAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next(new UnauthorizedError('Missing Bearer authentication token'));
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  try {
    req.auth = verifySessionToken(token);
    // Defense-in-depth: if client passes x-tenant-id header, ensure it matches signed token tenant
    // (unless super_admin explicitly querying cross-tenant admin routes)
    const headerTenant = req.headers['x-tenant-id'];
    if (
      typeof headerTenant === 'string' &&
      headerTenant.length > 0 &&
      req.auth.role !== 'super_admin' &&
      headerTenant !== req.auth.tenantId
    ) {
      next(new ForbiddenError('Tenant header mismatch: cross-tenant access blocked'));
      return;
    }
    next();
  } catch (err) {
    next(err);
  }
}

export function requireRoles(...allowedRoles: WorkspaceRole[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.auth) {
      next(new UnauthorizedError());
      return;
    }
    if (!allowedRoles.includes(req.auth.role)) {
      next(new ForbiddenError(`Role '${req.auth.role}' is not authorized for this action`));
      return;
    }
    next();
  };
}
