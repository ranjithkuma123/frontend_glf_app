import React, { useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  BellRing,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  HelpCircle,
  Info,
  KeyRound,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  Mail,
  Palette,
  Pencil,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import packageJson from '../../package.json';
import { FOUNDATION_IDENTITY } from '../data/foundation.ts';
import {
  formatAuthTimestamp,
  formatPrivacyEmail,
  type UseAuthenticatedProfileResult,
} from '../services/authProfileService.ts';
import { useAppPreferences } from '../services/preferencesService.ts';
import { CsrAdminSubmissionsPanel } from '../components/csr/CsrAdminSubmissionsPanel.tsx';
import { LogoutConfirmDialog } from '../components/profile/LogoutConfirmDialog.tsx';
import { ProfileAvatar } from '../components/profile/ProfileAvatar.tsx';
import {
  FoundationLogo,
  LoadingState,
  PrimaryButton,
  SectionHeader,
} from '../components/ui/index.ts';

export interface ProfileScreenProps {
  authState: UseAuthenticatedProfileResult;
}

const SUPPORT_EMAIL = 'info@givelaurelsfoundation.com';
const SUPPORT_MAILTO =
  'mailto:info@givelaurelsfoundation.com?subject=App%20Support%20Enquiry';
const ACCOUNT_REQUEST_MAILTO =
  'mailto:info@givelaurelsfoundation.com?subject=Account%20Assistance%20Request';

/**
 * Complete Stage-12 User Profile, Account Settings & App Preferences Screen (/profile).
 * Integrates directly with the existing Firebase Authentication session,
 * supports verified self-service profile editing, real saved preferences,
 * verified email support actions, and confirmed session-invalidating logout.
 */
export const ProfileScreen: React.FC<ProfileScreenProps> = ({ authState }) => {
  const {
    authStatus,
    profile,
    authError,
    isSigningIn,
    signIn,
    updateDisplayName,
    sendPasswordReset,
    performLogout,
    clearAuthError,
  } = authState;

  const { preferences, setShowNotificationIndicator } = useAppPreferences();

  const editFormId = useId();
  const [revealEmail, setRevealEmail] = useState(false);

  // Edit profile state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [editSuccess, setEditSuccess] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const saveLockRef = useRef(false);

  // Password reset state (only for password-provider accounts)
  const [isSendingReset, setIsSendingReset] = useState(false);
  const [resetFeedback, setResetFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Logout dialog state
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setDraftName(profile.displayName ?? '');
    } else {
      setIsEditingProfile(false);
      setDraftName('');
      setEditError(null);
      setEditSuccess(null);
      setResetFeedback(null);
      setRevealEmail(false);
    }
  }, [profile]);

  const handleOpenEdit = () => {
    if (!profile) return;
    setDraftName(profile.displayName ?? '');
    setEditError(null);
    setEditSuccess(null);
    setIsEditingProfile(true);
  };

  const handleCancelEdit = () => {
    setIsEditingProfile(false);
    setEditError(null);
    setDraftName(profile?.displayName ?? '');
  };

  const handleSaveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saveLockRef.current || isSavingProfile || !profile) return;

    const trimmed = draftName.trim();
    if (trimmed.length < 2) {
      setEditError('Full name must be at least 2 characters.');
      return;
    }
    if (trimmed.length > 80) {
      setEditError('Full name must be 80 characters or fewer.');
      return;
    }

    saveLockRef.current = true;
    setIsSavingProfile(true);
    setEditError(null);
    setEditSuccess(null);

    try {
      const result = await updateDisplayName(trimmed);
      if (!result.ok) {
        setEditError(
          result.error ?? 'Could not update your profile. Please try again.',
        );
        return;
      }

      setIsEditingProfile(false);
      setEditSuccess('Your profile name has been updated.');
    } finally {
      setIsSavingProfile(false);
      saveLockRef.current = false;
    }
  };

  const handlePasswordReset = async () => {
    if (isSendingReset) return;
    setIsSendingReset(true);
    setResetFeedback(null);
    try {
      const result = await sendPasswordReset();
      if (result.ok) {
        setResetFeedback({
          type: 'success',
          text: 'A secure password reset link has been sent to your registered email address.',
        });
      } else {
        setResetFeedback({
          type: 'error',
          text:
            result.error ??
            'Could not send password reset email right now. Please try again.',
        });
      }
    } finally {
      setIsSendingReset(false);
    }
  };

  const handleConfirmLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    setLogoutError(null);

    try {
      const result = await performLogout();
      if (!result.ok) {
        setLogoutError(
          result.error ?? 'Unable to complete logout. Please try again.',
        );
        return;
      }
      setLogoutDialogOpen(false);
    } finally {
      setIsLoggingOut(false);
    }
  };

  const appVersion = packageJson.version;

  return (
    <div className="space-y-6 animate-screen-enter">
      {/* Loading Session State */}
      {authStatus === 'loading' && (
        <LoadingState
          variant="cards"
          count={3}
          label="Loading account profile"
        />
      )}

      {/* Unauthenticated / Signed-Out View */}
      {authStatus === 'unauthenticated' && (
        <section
          aria-label="Account sign in"
          className="rounded-[26px] bg-white border border-[#B7DFD1] p-5 shadow-[0_14px_32px_-16px_rgba(0,105,92,0.2)]"
        >
          <div className="flex items-center gap-3.5">
            <ProfileAvatar size="lg" />
            <div className="min-w-0">
              <h2 className="font-display text-[18px] font-bold text-[#172B27] leading-snug">
                Sign in to your account
              </h2>
              <p className="text-[13px] leading-relaxed text-[#667873] mt-0.5">
                Access your profile details, security settings, and saved
                account preferences.
              </p>
            </div>
          </div>

          {authError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-[16px] bg-[#FFF0F0] border border-[#FAD0D0] px-3.5 py-3 text-[12.5px] text-[#9E2A5E]"
            >
              <AlertCircle
                className="h-4 w-4 shrink-0 mt-0.5"
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <span className="flex-1">{authError}</span>
            </div>
          )}

          <div className="mt-5">
            <PrimaryButton
              fullWidth
              disabled={isSigningIn}
              onClick={() => {
                clearAuthError();
                void signIn();
              }}
              leftIcon={
                isSigningIn ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <LogIn className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
                )
              }
            >
              {isSigningIn ? 'Signing In...' : 'Sign In with Google'}
            </PrimaryButton>
          </div>
        </section>
      )}

      {/* Authenticated User Profile Sections */}
      {authStatus === 'authenticated' && profile && (
        <>
          {/* Profile Identity Header Card */}
          <section
            aria-label="Profile overview"
            className="rounded-[26px] bg-gradient-to-br from-[#E8F9F1] via-[#FFFDF6] to-[#FFFFFF] border border-[#B7DFD1] p-5 shadow-[0_14px_34px_-16px_rgba(0,105,92,0.22)]"
          >
            <div className="flex items-center gap-4">
              <ProfileAvatar
                size="lg"
                photoUrl={profile.photoURL}
                displayName={profile.displayName}
                className="ring-4 ring-white shadow-xs"
              />

              <div className="min-w-0 flex-1">
                <h2 className="font-display text-[19px] font-bold text-[#172B27] leading-snug truncate">
                  {profile.displayName ?? 'Authenticated User'}
                </h2>

                {profile.role && (
                  <span className="mt-1 inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#00695C] text-white font-display text-[11px] font-bold leading-none">
                    <UserCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span className="capitalize">{profile.role}</span>
                  </span>
                )}

                {profile.email && (
                  <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                    <p className="text-[12.5px] font-medium text-[#667873] truncate max-w-full">
                      {revealEmail
                        ? profile.email
                        : formatPrivacyEmail(profile.email)}
                    </p>
                    <button
                      type="button"
                      onClick={() => setRevealEmail((prev) => !prev)}
                      aria-label={
                        revealEmail
                          ? 'Hide full email address'
                          : 'Show full email address'
                      }
                      className="inline-flex items-center justify-center min-h-[30px] min-w-[30px] rounded-lg text-[#00695C] hover:bg-white/80 active:scale-95"
                    >
                      {revealEmail ? (
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                )}

                {profile.phoneNumber && (
                  <p className="text-[12.5px] font-medium text-[#667873] mt-0.5 tabular-nums">
                    {profile.phoneNumber}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Personal Information Section + Authorized Profile Editing */}
          <section aria-label="Personal information" className="space-y-3">
            <SectionHeader
              title="Personal Information"
              actionLabel={!isEditingProfile ? 'Edit Profile' : undefined}
              onAction={!isEditingProfile ? handleOpenEdit : undefined}
            />

            <div className="rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_10px_26px_-16px_rgba(0,105,92,0.14)] space-y-4">
              {editSuccess && (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex items-start gap-2.5 rounded-[16px] bg-[#E6F7F0] border border-[#BDE9D6] px-3.5 py-2.5 text-[12.5px] text-[#177853]"
                >
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 mt-0.5"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                  <span>{editSuccess}</span>
                </div>
              )}

              {isEditingProfile ? (
                <form
                  onSubmit={handleSaveProfile}
                  noValidate
                  className="space-y-3.5"
                >
                  <div>
                    <label
                      htmlFor={`${editFormId}-name`}
                      className="block font-display text-[12.5px] font-semibold text-[#172B27] mb-1.5"
                    >
                      Full Name{' '}
                      <span className="text-[#D94343]" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <input
                      id={`${editFormId}-name`}
                      type="text"
                      autoComplete="name"
                      required
                      value={draftName}
                      onChange={(e) => {
                        setDraftName(e.target.value);
                        if (editError) setEditError(null);
                      }}
                      placeholder="Enter your full name"
                      aria-invalid={Boolean(editError)}
                      className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-[16px] bg-[#F5FBF8] border text-[13.5px] text-[#172B27] placeholder:text-[#667873] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#E8F9F1] ${
                        editError
                          ? 'border-[#D6457A] focus:border-[#D6457A]'
                          : 'border-[#DDEBE5] focus:border-[#00695C]'
                      }`}
                    />
                    {editError && (
                      <p
                        role="alert"
                        className="mt-1 text-[12px] font-medium text-[#C93B3B]"
                      >
                        {editError}
                      </p>
                    )}
                  </div>

                  {profile.email && (
                    <div className="rounded-[16px] bg-[#F5FBF8] border border-[#DDEBE5] px-3.5 py-2.5">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667873]">
                        Email Address (Read-only)
                      </p>
                      <p className="text-[13px] font-medium text-[#172B27] mt-0.5 break-all">
                        {profile.email}
                      </p>
                    </div>
                  )}

                  <p className="text-[12px] leading-relaxed text-[#667873]">
                    Administrative, role, and examination fields are protected
                    and cannot be modified from this screen.
                  </p>

                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      disabled={isSavingProfile}
                      onClick={handleCancelEdit}
                      className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#F5FBF8] border border-[#DDEBE5] text-[#172B27] font-display text-[13.5px] font-semibold transition-colors hover:border-[#B7DFD1] active:scale-[0.98] disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={isSavingProfile}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[46px] px-4 py-2.5 rounded-2xl bg-gradient-to-br from-[#00695C] to-[#004D40] text-white font-display text-[13.5px] font-semibold shadow-[0_10px_20px_-8px_rgba(0,105,92,0.5)] transition-all hover:brightness-105 active:scale-[0.98] disabled:opacity-60"
                    >
                      {isSavingProfile ? (
                        <>
                          <Loader2
                            className="h-4 w-4 animate-spin"
                            aria-hidden="true"
                          />
                          <span>Saving...</span>
                        </>
                      ) : (
                        <span>Save Changes</span>
                      )}
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <dl className="divide-y divide-[#FFFDF6]">
                    <div className="pb-3 flex items-start justify-between gap-3">
                      <dt className="text-[12.5px] font-medium text-[#667873]">
                        Full Name
                      </dt>
                      <dd className="text-[13.5px] font-semibold text-[#172B27] text-right">
                        {profile.displayName ?? 'Not set'}
                      </dd>
                    </div>

                    {profile.email && (
                      <div className="py-3 flex items-start justify-between gap-3">
                        <dt className="text-[12.5px] font-medium text-[#667873] shrink-0">
                          Email Address
                        </dt>
                        <dd className="text-[13px] font-semibold text-[#172B27] text-right break-all">
                          {revealEmail
                            ? profile.email
                            : formatPrivacyEmail(profile.email)}
                        </dd>
                      </div>
                    )}

                    {profile.phoneNumber && (
                      <div className="py-3 flex items-start justify-between gap-3">
                        <dt className="text-[12.5px] font-medium text-[#667873] shrink-0">
                          Mobile Number
                        </dt>
                        <dd className="text-[13.5px] font-semibold text-[#172B27] text-right tabular-nums">
                          {profile.phoneNumber}
                        </dd>
                      </div>
                    )}

                    {profile.role && (
                      <div className="py-3 flex items-start justify-between gap-3">
                        <dt className="text-[12.5px] font-medium text-[#667873] shrink-0">
                          Account Role
                        </dt>
                        <dd className="text-[13.5px] font-semibold text-[#00695C] text-right capitalize">
                          {profile.role}
                        </dd>
                      </div>
                    )}

                    <div className="pt-3 flex items-start justify-between gap-3">
                      <dt className="text-[12.5px] font-medium text-[#667873] shrink-0">
                        Sign-In Method
                      </dt>
                      <dd className="text-[13px] font-semibold text-[#172B27] text-right">
                        {profile.primaryProviderLabel}
                      </dd>
                    </div>
                  </dl>

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={handleOpenEdit}
                      className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#E8F9F1] text-[#00695C] font-display text-[13.5px] font-bold transition-colors hover:bg-[#B7DFD1] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
                    >
                      <Pencil className="h-4 w-4 shrink-0" strokeWidth={2.1} aria-hidden="true" />
                      <span>Edit Profile</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </section>

          {/* Account Settings Section */}
          <section aria-label="Account settings" className="space-y-3">
            <SectionHeader
              title="Account Settings"
              subtitle="Session details, password access, and privacy"
            />

            <div className="rounded-[24px] bg-white border border-[#DDEBE5] divide-y divide-[#FFFDF6] overflow-hidden shadow-[0_10px_26px_-16px_rgba(0,105,92,0.14)]">
              {/* Change Password Row */}
              <div className="p-4">
                <div className="flex items-start gap-3">
                  <span className="h-10 w-10 rounded-2xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0">
                    <KeyRound className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-[14.5px] font-bold text-[#172B27]">
                      Change Password
                    </h3>
                    {profile.hasPasswordProvider && profile.email ? (
                      <>
                        <p className="text-[12.5px] leading-relaxed text-[#667873] mt-0.5">
                          Receive a secure password reset link at your verified
                          email address.
                        </p>
                        {resetFeedback && (
                          <p
                            role={
                              resetFeedback.type === 'error'
                                ? 'alert'
                                : 'status'
                            }
                            className={`mt-2 text-[12px] font-medium ${
                              resetFeedback.type === 'success'
                                ? 'text-[#177853]'
                                : 'text-[#C93B3B]'
                            }`}
                          >
                            {resetFeedback.text}
                          </p>
                        )}
                        <button
                          type="button"
                          disabled={isSendingReset}
                          onClick={() => void handlePasswordReset()}
                          className="mt-2.5 inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#E8F9F1] text-[#00695C] font-display text-[12.5px] font-bold transition-colors hover:bg-[#B7DFD1] active:scale-[0.98] disabled:opacity-60"
                        >
                          {isSendingReset && (
                            <Loader2
                              className="h-3.5 w-3.5 animate-spin"
                              aria-hidden="true"
                            />
                          )}
                          <span>
                            {isSendingReset
                              ? 'Sending Reset Link...'
                              : 'Send Password Reset Email'}
                          </span>
                        </button>
                      </>
                    ) : (
                      <p className="text-[12.5px] leading-relaxed text-[#667873] mt-0.5">
                        Your account signs in through{' '}
                        {profile.primaryProviderLabel}. Password management is
                        handled securely by your identity provider.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Account Security Row (Genuine Session Metadata Only) */}
              <div className="p-4">
                <div className="flex items-start gap-3">
                  <span className="h-10 w-10 rounded-2xl bg-[#E6F5F3] text-[#3B6FD8] flex items-center justify-center shrink-0">
                    <ShieldCheck className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-[14.5px] font-bold text-[#172B27]">
                      Account Security
                    </h3>
                    <dl className="mt-2 space-y-1.5 text-[12.5px]">
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-[#667873]">Email Verification</dt>
                        <dd className="font-semibold text-[#172B27]">
                          {profile.emailVerified ? 'Verified' : 'Not Verified'}
                        </dd>
                      </div>
                      {formatAuthTimestamp(profile.lastSignInAt) && (
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-[#667873]">Last Sign-In</dt>
                          <dd className="font-medium text-[#172B27] tabular-nums text-right">
                            {formatAuthTimestamp(profile.lastSignInAt)}
                          </dd>
                        </div>
                      )}
                      {formatAuthTimestamp(profile.createdAt) && (
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-[#667873]">Account Created</dt>
                          <dd className="font-medium text-[#172B27] tabular-nums text-right">
                            {formatAuthTimestamp(profile.createdAt)}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>
                </div>
              </div>

              {/* Privacy Row */}
              <div className="p-4">
                <div className="flex items-start gap-3">
                  <span className="h-10 w-10 rounded-2xl bg-[#FFF0F0] text-[#D94343] flex items-center justify-center shrink-0">
                    <Lock className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-[14.5px] font-bold text-[#172B27]">
                      Privacy &amp; Account Requests
                    </h3>
                    <p className="text-[12.5px] leading-relaxed text-[#667873] mt-0.5">
                      Your profile information is private to your signed-in
                      session. For privacy or account deletion assistance,
                      contact foundation support directly.
                    </p>
                    <a
                      href={ACCOUNT_REQUEST_MAILTO}
                      className="mt-2 inline-flex items-center gap-1.5 text-[12.5px] font-display font-bold text-[#00695C] hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Request Account Assistance</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* App Preferences Section (Real Saved Settings & Actual Installed Version) */}
      <section aria-label="App preferences" className="space-y-3">
        <SectionHeader
          title="App Preferences"
          subtitle="Notification indicator and application details"
        />

        <div className="rounded-[24px] bg-white border border-[#DDEBE5] divide-y divide-[#FFFDF6] overflow-hidden shadow-[0_10px_26px_-16px_rgba(0,105,92,0.14)]">
          {/* Working Persisted Notification Indicator Toggle */}
          <div className="p-4 flex items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <span className="h-10 w-10 rounded-2xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0">
                <BellRing className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-[14px] font-bold text-[#172B27]">
                  Header Notification Indicator
                </p>
                <p className="text-[12px] leading-snug text-[#667873] mt-0.5">
                  Show unread alert indicator on the top notification button.
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={preferences.showNotificationIndicator}
              aria-label="Toggle header notification indicator"
              onClick={() =>
                setShowNotificationIndicator(
                  !preferences.showNotificationIndicator,
                )
              }
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] ${
                preferences.showNotificationIndicator
                  ? 'bg-[#00695C]'
                  : 'bg-[#B7DFD1]'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform duration-200 ${
                  preferences.showNotificationIndicator
                    ? 'translate-x-6'
                    : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Language Info (Honest Default) */}
          <div className="p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="h-10 w-10 rounded-2xl bg-[#E6F5F3] text-[#3B6FD8] flex items-center justify-center shrink-0">
                <Globe className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-[14px] font-bold text-[#172B27]">
                  Language
                </p>
                <p className="text-[12px] text-[#667873]">
                  Application display language
                </p>
              </div>
            </div>
            <span className="text-[12.5px] font-semibold text-[#00695C] shrink-0">
              English
            </span>
          </div>

          {/* Appearance Info (Established Default Theme) */}
          <div className="p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="h-10 w-10 rounded-2xl bg-[#FFF0F0] text-[#D94343] flex items-center justify-center shrink-0">
                <Palette className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-[14px] font-bold text-[#172B27]">
                  Appearance
                </p>
                <p className="text-[12px] text-[#667873]">
                  Official foundation visual theme
                </p>
              </div>
            </div>
            <span className="text-[12.5px] font-semibold text-[#00695C] shrink-0">
              Pastel Lavender
            </span>
          </div>

          {/* App Information (Actual Installed Version) */}
          <div className="p-4">
            <div className="flex items-start gap-3">
              <span className="h-10 w-10 rounded-2xl bg-[#F5FBF8] border border-[#DDEBE5] text-[#00695C] flex items-center justify-center shrink-0">
                <Info className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[14px] font-bold text-[#172B27]">
                  App Information
                </p>
                <dl className="mt-2 space-y-1 text-[12.5px]">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#667873]">Application</dt>
                    <dd className="font-semibold text-[#172B27] text-right truncate">
                      {FOUNDATION_IDENTITY.organizationName}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#667873]">Installed Version</dt>
                    <dd className="font-semibold text-[#172B27] tabular-nums">
                      v{appVersion}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#667873]">Support</dt>
                    <dd className="font-medium text-[#00695C] text-right break-all">
                      {SUPPORT_EMAIL}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Help & Support Section */}
      <section aria-label="Help and support" className="space-y-3">
        <SectionHeader
          title="Help & Support"
          subtitle="Verified foundation assistance channels"
        />

        <div className="rounded-[24px] bg-white border border-[#DDEBE5] p-4 shadow-[0_10px_26px_-16px_rgba(0,105,92,0.14)] space-y-3">
          <div className="flex items-start gap-3">
            <span className="h-10 w-10 rounded-2xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0">
              <HelpCircle className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-[14.5px] font-bold text-[#172B27]">
                Contact Foundation Support
              </h3>
              <p className="text-[12.5px] leading-relaxed text-[#667873] mt-0.5">
                Reach Give Laurels Foundation of India for app support,
                account queries, or program assistance.
              </p>
            </div>
          </div>

          <a
            href={SUPPORT_MAILTO}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#E8F9F1] text-[#00695C] font-display text-[13.5px] font-bold transition-colors hover:bg-[#B7DFD1] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
          >
            <Mail className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
            <span>Email {SUPPORT_EMAIL}</span>
          </a>
        </div>
      </section>

      {/* Administrator-Only CSR Sponsorship Inquiries Panel */}
      <CsrAdminSubmissionsPanel
        isAuthenticated={authStatus === 'authenticated'}
      />

      {/* Restrained Logout Action (Authenticated Users Only) */}
      {authStatus === 'authenticated' && profile && (
        <section aria-label="Session sign out">
          <button
            type="button"
            onClick={() => {
              setLogoutError(null);
              setLogoutDialogOpen(true);
            }}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-2xl bg-white border border-[#FAD0D0] text-[#C93B3B] font-display text-[14px] font-bold shadow-[0_8px_20px_-14px_rgba(255,107,107,0.28)] transition-colors hover:bg-[#FFF0F0]/60 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94343]"
          >
            <LogOut className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
            <span>Logout</span>
          </button>
        </section>
      )}

      {/* Official Foundation Identity Card */}
      <section
        aria-label="Foundation identity"
        className="rounded-[24px] bg-white border border-[#DDEBE5] p-4 shadow-[0_10px_24px_-16px_rgba(0,105,92,0.14)]"
      >
        <div className="flex items-center gap-3.5">
          <FoundationLogo size="md" shape="circle" />
          <div className="min-w-0">
            <p className="font-display text-[14.5px] font-bold text-[#172B27] leading-snug">
              {FOUNDATION_IDENTITY.organizationName}
            </p>
            <p className="text-[12px] font-semibold text-[#172B27] mt-0.5 leading-snug">
              {FOUNDATION_IDENTITY.legalIdentity}
            </p>
            <p className="text-[11.5px] text-[#667873] mt-0.5 leading-snug">
              {FOUNDATION_IDENTITY.commitmentLine}
            </p>
            <p className="text-[12.5px] font-semibold text-[#00695C] mt-1">
              “{FOUNDATION_IDENTITY.tagline}”
            </p>
          </div>
        </div>
      </section>

      <LogoutConfirmDialog
        open={logoutDialogOpen}
        isLoggingOut={isLoggingOut}
        errorMessage={logoutError}
        onCancel={() => setLogoutDialogOpen(false)}
        onConfirm={() => void handleConfirmLogout()}
      />
    </div>
  );
};
