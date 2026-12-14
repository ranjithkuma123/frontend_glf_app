import type { Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../lib/firebase-admin.ts';
import type { FirebaseAuthRequest } from './auth.ts';

const INITIAL_OWNER_ADMIN_EMAIL = 'rk5759706@gmail.com';
const ADMIN_ROLE_VALUES = new Set(['admin', 'super_admin', 'business_admin']);

function getConfiguredAdminEmails(): Set<string> {
  const configured = (process.env.CSR_ADMIN_EMAILS ?? '')
    .split(',')
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);

  return new Set([INITIAL_OWNER_ADMIN_EMAIL, ...configured]);
}

/**
 * Verifies whether a Firebase-authenticated user holds administrator rights
 * to review and manage CSR sponsorship submissions.
 */
export function isAuthorizedCsrAdmin(user?: DecodedIdToken): boolean {
  if (!user) return false;

  const rawRole = typeof user.role === 'string' ? user.role.trim().toLowerCase() : '';
  if (ADMIN_ROLE_VALUES.has(rawRole) || user.admin === true) {
    return true;
  }

  const email = typeof user.email === 'string' ? user.email.trim().toLowerCase() : '';
  if (email && user.email_verified === true && getConfiguredAdminEmails().has(email)) {
    return true;
  }

  return false;
}

/**
 * Express middleware enforcing administrator authorization after requireFirebaseAuth.
 */
export function requireCsrAdmin(
  req: FirebaseAuthRequest,
  res: Response,
  next: NextFunction,
): void {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized: Sign-in required.' });
    return;
  }
  if (!isAuthorizedCsrAdmin(req.user)) {
    res.status(403).json({
      error: 'Forbidden: Administrator privileges are required to view CSR sponsorship submissions.',
    });
    return;
  }
  next();
}

/**
 * Best-effort extraction of an authenticated Firebase UID from a Bearer token
 * on public submission endpoints without blocking unauthenticated sponsors.
 */
export async function extractOptionalFirebaseUid(
  authHeader?: string,
): Promise<string | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) return null;
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    return decoded.uid;
  } catch {
    return null;
  }
}
