import { useCallback, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  updateProfile,
  type User,
} from '@firebase/auth';
import { auth, logOut, signInWithGoogle } from '../lib/firebase.ts';
import { clearLocalAuthSessionArtifacts } from './preferencesService.ts';

export type AuthSessionStatus = 'loading' | 'authenticated' | 'unauthenticated';

export interface AuthenticatedUserProfile {
  uid: string;
  displayName: string | null;
  email: string | null;
  emailVerified: boolean;
  phoneNumber: string | null;
  photoURL: string | null;
  role: string | null;
  providerIds: readonly string[];
  primaryProviderLabel: string;
  hasPasswordProvider: boolean;
  createdAt?: string;
  lastSignInAt?: string;
}

function resolveProviderLabel(providerIds: readonly string[]): string {
  if (providerIds.includes('google.com')) return 'Google Account';
  if (providerIds.includes('password')) return 'Email & Password';
  if (providerIds.includes('phone')) return 'Phone Authentication';
  return 'Firebase Authentication';
}

function mapFirebaseUser(
  user: User,
  verifiedRoleClaim: string | null,
): AuthenticatedUserProfile {
  const providerIds = user.providerData
    .map((entry) => entry.providerId)
    .filter(Boolean);

  return {
    uid: user.uid,
    displayName: user.displayName?.trim() || null,
    email: user.email?.trim() || null,
    emailVerified: user.emailVerified,
    phoneNumber: user.phoneNumber?.trim() || null,
    photoURL: user.photoURL?.trim() || null,
    role: verifiedRoleClaim,
    providerIds,
    primaryProviderLabel: resolveProviderLabel(providerIds),
    hasPasswordProvider: providerIds.includes('password'),
    createdAt: user.metadata.creationTime,
    lastSignInAt: user.metadata.lastSignInTime,
  };
}

function formatFirebaseAuthError(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = String((error as { code?: unknown }).code);
    if (code === 'auth/popup-closed-by-user') {
      return 'Sign-in window was closed before completing authentication.';
    }
    if (code === 'auth/popup-blocked') {
      return 'Pop-up sign-in was blocked by your browser. Please allow pop-ups and try again.';
    }
    if (code === 'auth/network-request-failed') {
      return 'Network connection error. Please check your internet connection and try again.';
    }
    if (code === 'auth/requires-recent-login') {
      return 'For your security, please sign in again before completing this action.';
    }
    if (code === 'auth/too-many-requests') {
      return 'Too many attempts. Please wait a moment and try again.';
    }
  }
  return fallback;
}

export function formatAuthTimestamp(timestamp?: string): string | undefined {
  if (!timestamp) return undefined;
  const parsed = new Date(timestamp);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsed);
}

/**
 * Masks an email address softly for privacy-conscious display where needed,
 * while preserving recognizability (e.g. a***@example.com).
 */
export function formatPrivacyEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return email;
  if (local.length <= 2) return `${local[0]}*@${domain}`;
  return `${local.slice(0, 2)}${'•'.repeat(Math.min(local.length - 2, 5))}@${domain}`;
}

export interface UseAuthenticatedProfileResult {
  authStatus: AuthSessionStatus;
  profile: AuthenticatedUserProfile | null;
  authError: string | null;
  isSigningIn: boolean;
  signIn: () => Promise<boolean>;
  updateDisplayName: (nextDisplayName: string) => Promise<{ ok: boolean; error?: string }>;
  sendPasswordReset: () => Promise<{ ok: boolean; error?: string }>;
  performLogout: () => Promise<{ ok: boolean; error?: string }>;
  clearAuthError: () => void;
}

/**
 * Reuses the existing Firebase Authentication instance (src/lib/firebase.ts)
 * without introducing mock accounts, hardcoded credentials, or unverified roles.
 */
export function useAuthenticatedProfile(): UseAuthenticatedProfileResult {
  const [authStatus, setAuthStatus] = useState<AuthSessionStatus>('loading');
  const [profile, setProfile] = useState<AuthenticatedUserProfile | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const hydrateUser = useCallback(async (user: User | null) => {
    if (!user) {
      setProfile(null);
      setAuthStatus('unauthenticated');
      return;
    }

    let verifiedRoleClaim: string | null = null;
    try {
      const tokenResult = await user.getIdTokenResult();
      const rawRole = tokenResult.claims?.role;
      if (typeof rawRole === 'string' && rawRole.trim().length > 0) {
        verifiedRoleClaim = rawRole.trim();
      }
    } catch {
      // Token claim lookup is optional; keep role null if offline or unavailable
    }

    setProfile(mapFirebaseUser(user, verifiedRoleClaim));
    setAuthStatus('authenticated');
  }, []);

  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        if (!active) return;
        void hydrateUser(user);
      },
      () => {
        if (!active) return;
        setProfile(null);
        setAuthStatus('unauthenticated');
        setAuthError('Unable to verify your sign-in session right now.');
      },
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, [hydrateUser]);

  const signIn = useCallback(async (): Promise<boolean> => {
    if (isSigningIn) return false;
    setIsSigningIn(true);
    setAuthError(null);
    try {
      const credential = await signInWithGoogle();
      await hydrateUser(credential.user);
      return true;
    } catch (error) {
      setAuthError(
        formatFirebaseAuthError(
          error,
          'Unable to sign in right now. Please try again.',
        ),
      );
      return false;
    } finally {
      setIsSigningIn(false);
    }
  }, [hydrateUser, isSigningIn]);

  const updateDisplayName = useCallback(
    async (
      nextDisplayName: string,
    ): Promise<{ ok: boolean; error?: string }> => {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        return {
          ok: false,
          error: 'Your session has expired. Please sign in again.',
        };
      }

      const trimmed = nextDisplayName.trim();
      if (trimmed.length < 2) {
        return {
          ok: false,
          error: 'Full name must be at least 2 characters.',
        };
      }
      if (trimmed.length > 80) {
        return {
          ok: false,
          error: 'Full name must be 80 characters or fewer.',
        };
      }

      try {
        await updateProfile(currentUser, { displayName: trimmed });
        await currentUser.reload();
        await hydrateUser(auth.currentUser);
        return { ok: true };
      } catch (error) {
        return {
          ok: false,
          error: formatFirebaseAuthError(
            error,
            'Could not update your profile right now. Please check your connection and try again.',
          ),
        };
      }
    },
    [hydrateUser],
  );

  const sendPasswordReset = useCallback(async (): Promise<{
    ok: boolean;
    error?: string;
  }> => {
    const currentUser = auth.currentUser;
    if (!currentUser || !currentUser.email) {
      return {
        ok: false,
        error: 'No verified email address is available for password reset.',
      };
    }

    try {
      await sendPasswordResetEmail(auth, currentUser.email);
      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        error: formatFirebaseAuthError(
          error,
          'Unable to send a password reset link right now. Please try again.',
        ),
      };
    }
  }, []);

  const performLogout = useCallback(async (): Promise<{
    ok: boolean;
    error?: string;
  }> => {
    try {
      await logOut();
      clearLocalAuthSessionArtifacts();
      setProfile(null);
      setAuthStatus('unauthenticated');
      setAuthError(null);
      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        error: formatFirebaseAuthError(
          error,
          'Could not complete logout cleanly. Please try again.',
        ),
      };
    }
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  return {
    authStatus,
    profile,
    authError,
    isSigningIn,
    signIn,
    updateDisplayName,
    sendPasswordReset,
    performLogout,
    clearAuthError,
  };
}
