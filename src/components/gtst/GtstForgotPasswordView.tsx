import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  RotateCw,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { GTST_AUTH_CONFIG } from '../../data/gtstAuth.ts';
import {
  formatAadhaarDisplay,
  maskIndianMobileDisplay,
  requestGtstForgotPasswordOtp,
  sanitizeAadhaarDigits,
  sanitizeIndianMobileDigits,
  submitGtstPasswordReset,
  validateGtstForgotDetails,
  validateGtstResetPasswords,
  verifyGtstForgotPasswordOtp,
  type GtstForgotDetailsErrors,
  type GtstForgotOtpSendOutcome,
  type GtstForgotOtpVerifyOutcome,
  type GtstPasswordResetOutcome,
  type GtstResetPasswordErrors,
} from '../../services/gtstAuthService.ts';

export type ForgotPasswordScreenId =
  | 'forgot-password'
  | 'forgot-verify-otp'
  | 'forgot-reset-password'
  | 'forgot-success';

export interface GtstForgotPasswordViewProps {
  currentScreen: ForgotPasswordScreenId;
  onChangeScreen: (screen: ForgotPasswordScreenId) => void;
  onBackToLogin: () => void;
}

/**
 * 100% In-App 3-Step GTST+ Forgot Password & OTP Verification Flow rendered
 * as internal application screens inside the single Capacitor Android WebView.
 *
 * Route-synchronized internal screens:
 * - /gtst/forgot-password                (Step 1: Enter Details)
 * - /gtst/forgot-password/verify-otp     (Step 2: Verify OTP)
 * - /gtst/forgot-password/reset-password (Step 3: Reset Password)
 * - /gtst/forgot-password/success        (Password Reset Successful)
 *
 * Strict guarantees:
 * - Never opens Chrome, Custom Tabs, external browsers, window.open, or external URLs.
 * - Guards internal step routes so OTP verification cannot be bypassed.
 * - Clears Aadhaar, mobile, OTP, reset tokens, and passwords from memory after
 *   completion or unmount.
 */
export const GtstForgotPasswordView: React.FC<GtstForgotPasswordViewProps> = ({
  currentScreen,
  onChangeScreen,
  onBackToLogin,
}) => {
  const [logoSrc, setLogoSrc] = useState<string>(GTST_AUTH_CONFIG.logoUrl);

  // Step 1 state
  const [aadhaarDigits, setAadhaarDigits] = useState('');
  const [isAadhaarFocused, setIsAadhaarFocused] = useState(false);
  const [revealAadhaar, setRevealAadhaar] = useState(false);
  const [mobile, setMobile] = useState('');
  const [detailsErrors, setDetailsErrors] = useState<GtstForgotDetailsErrors>(
    {},
  );
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [otpSendOutcome, setOtpSendOutcome] =
    useState<GtstForgotOtpSendOutcome | null>(null);
  const [otpDispatched, setOtpDispatched] = useState(false);

  // Step 2 state
  const [otpCode, setOtpCode] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [otpVerifyOutcome, setOtpVerifyOutcome] =
    useState<GtstForgotOtpVerifyOutcome | null>(null);
  const [otpVerified, setOtpVerified] = useState(false);
  const [resetToken, setResetToken] = useState<string | undefined>(undefined);

  // Step 3 state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<GtstResetPasswordErrors>(
    {},
  );
  const [isResetting, setIsResetting] = useState(false);
  const [resetOutcome, setResetOutcome] =
    useState<GtstPasswordResetOutcome | null>(null);

  // Clear all sensitive PII, OTPs, reset token, and passwords on unmount
  useEffect(() => {
    return () => {
      setAadhaarDigits('');
      setMobile('');
      setOtpCode('');
      setResetToken(undefined);
      setNewPassword('');
      setConfirmPassword('');
    };
  }, []);

  // Guard deep-linked internal routes so steps cannot be skipped out of order
  useEffect(() => {
    if (currentScreen === 'forgot-verify-otp' && !otpDispatched) {
      onChangeScreen('forgot-password');
    } else if (currentScreen === 'forgot-reset-password' && !otpVerified) {
      onChangeScreen(otpDispatched ? 'forgot-verify-otp' : 'forgot-password');
    } else if (
      currentScreen === 'forgot-success' &&
      resetOutcome?.status !== 'reset_success'
    ) {
      onChangeScreen('forgot-password');
    }
  }, [
    currentScreen,
    onChangeScreen,
    otpDispatched,
    otpVerified,
    resetOutcome?.status,
  ]);

  // Backend-driven Resend OTP cooldown countdown
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const handleFieldFocus = (
    event: React.FocusEvent<HTMLInputElement>,
    isAadhaarField = false,
  ) => {
    if (isAadhaarField) {
      setIsAadhaarFocused(true);
    }
    const target = event.currentTarget;
    window.setTimeout(() => {
      if (typeof target.scrollIntoView === 'function') {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 150);
  };

  const handleAadhaarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    const hadLetters = /[a-zA-Z]/.test(raw);
    const cleaned = sanitizeAadhaarDigits(raw);
    setAadhaarDigits(cleaned);
    setOtpSendOutcome(null);

    if (hadLetters) {
      setDetailsErrors((prev) => ({
        ...prev,
        aadhaar: 'Aadhaar number must contain digits only.',
      }));
    } else if (detailsErrors.aadhaar) {
      setDetailsErrors((prev) => {
        const next = { ...prev };
        delete next.aadhaar;
        return next;
      });
    }
  };

  const handleMobileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = sanitizeIndianMobileDigits(event.target.value);
    setMobile(cleaned);
    setOtpSendOutcome(null);

    if (detailsErrors.mobile) {
      setDetailsErrors((prev) => {
        const next = { ...prev };
        delete next.mobile;
        return next;
      });
    }
  };

  const dispatchOtp = async (isResend: boolean) => {
    if (isSendingOtp || (isResend && resendCooldown > 0)) return;

    const errors = validateGtstForgotDetails(aadhaarDigits, mobile);
    if (errors.aadhaar || errors.mobile) {
      setDetailsErrors(errors);
      setOtpSendOutcome(null);
      return;
    }

    setDetailsErrors({});
    setOtpSendOutcome(null);
    setOtpVerifyOutcome(null);
    setIsSendingOtp(true);

    try {
      const result = await requestGtstForgotPasswordOtp({
        aadhaar: aadhaarDigits,
        mobile,
      });
      setOtpSendOutcome(result);

      if (result.status === 'sent') {
        setOtpDispatched(true);
        setResendCooldown(result.resendAfterSeconds);
        setOtpCode('');
        onChangeScreen('forgot-verify-otp');
      } else if (
        result.status === 'rate_limited' &&
        result.retryAfterSeconds
      ) {
        setResendCooldown(result.retryAfterSeconds);
      }
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleStep1Submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void dispatchOtp(false);
  };

  const handleStep2Submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isVerifyingOtp) return;

    setOtpVerifyOutcome(null);
    setIsVerifyingOtp(true);

    try {
      const result = await verifyGtstForgotPasswordOtp({
        aadhaar: aadhaarDigits,
        mobile,
        otp: otpCode,
      });
      setOtpVerifyOutcome(result);

      if (result.status === 'verified') {
        setOtpVerified(true);
        setResetToken(result.resetToken);
        setOtpCode('');
        onChangeScreen('forgot-reset-password');
      }
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleEditDetails = () => {
    setOtpCode('');
    setOtpVerifyOutcome(null);
    setOtpVerified(false);
    setResetToken(undefined);
    setResetOutcome(null);
    onChangeScreen('forgot-password');
  };

  const handleStep3Submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isResetting) return;

    const errors = validateGtstResetPasswords(newPassword, confirmPassword);
    if (errors.newPassword || errors.confirmPassword) {
      setPasswordErrors(errors);
      setResetOutcome(null);
      return;
    }

    setPasswordErrors({});
    setResetOutcome(null);
    setIsResetting(true);

    try {
      const result = await submitGtstPasswordReset({
        aadhaar: aadhaarDigits,
        mobile,
        newPassword,
        confirmPassword,
        otpVerified,
        resetToken,
      });
      setResetOutcome(result);

      if (result.status === 'reset_success') {
        // Immediately purge sensitive fields from React memory
        setAadhaarDigits('');
        setMobile('');
        setOtpCode('');
        setNewPassword('');
        setConfirmPassword('');
        setResetToken(undefined);
        setOtpVerified(false);
        setOtpDispatched(false);
        onChangeScreen('forgot-success');
      }
    } finally {
      setIsResetting(false);
    }
  };

  const activeNumericStep =
    currentScreen === 'forgot-password'
      ? 1
      : currentScreen === 'forgot-verify-otp'
        ? 2
        : currentScreen === 'forgot-reset-password'
          ? 3
          : 4;

  const shouldMaskAadhaar =
    !isAadhaarFocused && !revealAadhaar && aadhaarDigits.length > 4;
  const formattedAadhaarValue = formatAadhaarDisplay(
    aadhaarDigits,
    shouldMaskAadhaar,
  );
  const maskedMobile = maskIndianMobileDisplay(mobile);

  const inputBaseClass =
    'w-full min-h-[48px] rounded-2xl bg-[#F5FBF8] border px-3.5 py-3 text-[14.5px] text-[#172B27] placeholder:text-[#667873] transition-colors duration-150 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00695C]/25';

  return (
    <div className="w-full space-y-4 pb-4">
      <section
        aria-label="GTST+ Forgot Password"
        className="rounded-[26px] bg-white border border-[#DDEBE5] p-5 sm:p-6 shadow-[0_16px_38px_-18px_rgba(0,105,92,0.24)]"
      >
        {/* GTST+ Branding Header */}
        <div className="flex flex-col items-center text-center">
          <div className="rounded-[20px] bg-[#F5FBF8] border border-[#DDEBE5] px-5 py-3 shadow-[0_8px_20px_-14px_rgba(0,105,92,0.22)]">
            <img
              src={logoSrc}
              alt="GTST+ Global Talent Scholarship Test logo"
              loading="eager"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => {
                if (logoSrc !== GTST_AUTH_CONFIG.fallbackLogoPath) {
                  setLogoSrc(GTST_AUTH_CONFIG.fallbackLogoPath);
                }
              }}
              className="h-12 sm:h-14 w-auto max-w-[180px] object-contain mx-auto"
            />
          </div>

          <h1 className="mt-3.5 font-display text-[21px] font-extrabold leading-tight text-[#172B27]">
            {currentScreen === 'forgot-success'
              ? GTST_AUTH_CONFIG.forgotSuccessHeading
              : GTST_AUTH_CONFIG.forgotHeading}
          </h1>
          <p className="mt-1 text-[13px] leading-relaxed text-[#667873]">
            {currentScreen === 'forgot-password'
              ? GTST_AUTH_CONFIG.forgotSubtitle
              : currentScreen === 'forgot-verify-otp'
                ? `Enter the SMS OTP sent to ${maskedMobile}`
                : currentScreen === 'forgot-reset-password'
                  ? 'Create a strong new password for your GTST+ account.'
                  : 'Your GTST+ student account password has been updated.'}
          </p>
        </div>

        {/* 3-Step Progress Indicator */}
        <nav
          aria-label="Password recovery progress"
          className="mt-5 rounded-2xl bg-[#F5FBF8] border border-[#DDEBE5] p-3"
        >
          <ol className="grid grid-cols-3 gap-2">
            {GTST_AUTH_CONFIG.forgotStepLabels.map((label, idx) => {
              const stepNumber = (idx + 1) as 1 | 2 | 3;
              const isCompleted = activeNumericStep > stepNumber;
              const isActive = activeNumericStep === stepNumber;

              return (
                <li
                  key={label}
                  aria-current={isActive ? 'step' : undefined}
                  className="flex flex-col items-center text-center gap-1.5"
                >
                  <span
                    className={`h-8 w-8 rounded-xl flex items-center justify-center font-display text-[12.5px] font-extrabold transition-all ${
                      isCompleted
                        ? 'bg-[#00695C] text-white'
                        : isActive
                          ? 'bg-[#004D40] text-white ring-4 ring-[#E8F9F1]'
                          : 'bg-white border border-[#DDEBE5] text-[#667873]'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
                    ) : (
                      stepNumber
                    )}
                  </span>
                  <span
                    className={`font-display text-[11px] leading-tight ${
                      isActive || isCompleted
                        ? 'font-bold text-[#172B27]'
                        : 'font-medium text-[#667873]'
                    }`}
                  >
                    {label}
                  </span>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* STEP 1: ENTER DETAILS */}
        {currentScreen === 'forgot-password' && (
          <form
            onSubmit={handleStep1Submit}
            noValidate
            className="mt-5 space-y-4"
          >
            {/* Aadhaar Number */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="gtst-forgot-aadhaar"
                  className="font-display text-[13px] font-bold text-[#172B27]"
                >
                  {GTST_AUTH_CONFIG.aadhaarLabel}{' '}
                  <span className="text-[#D94343]">*</span>
                </label>
                {aadhaarDigits.length > 0 && (
                  <span className="text-[11px] font-semibold text-[#667873] tabular-nums">
                    {aadhaarDigits.length}/12 digits
                  </span>
                )}
              </div>

              <div className="relative flex items-center">
                <input
                  id="gtst-forgot-aadhaar"
                  name="aadhaar"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9 ]*"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  maxLength={14}
                  required
                  placeholder={GTST_AUTH_CONFIG.forgotAadhaarPlaceholder}
                  value={formattedAadhaarValue}
                  onFocus={(e) => handleFieldFocus(e, true)}
                  onBlur={() => setIsAadhaarFocused(false)}
                  onChange={handleAadhaarChange}
                  disabled={isSendingOtp}
                  aria-invalid={Boolean(detailsErrors.aadhaar)}
                  aria-describedby={
                    detailsErrors.aadhaar
                      ? 'gtst-forgot-aadhaar-error'
                      : undefined
                  }
                  className={`${inputBaseClass} pr-12 font-semibold tracking-wider tabular-nums placeholder:font-normal placeholder:tracking-normal ${
                    detailsErrors.aadhaar
                      ? 'border-[#D94343] bg-[#FFF0F0]/35 focus:border-[#D94343]'
                      : 'border-[#DDEBE5] focus:border-[#00695C]'
                  }`}
                />

                {aadhaarDigits.length > 4 && (
                  <button
                    type="button"
                    onClick={() => setRevealAadhaar((prev) => !prev)}
                    aria-label={
                      revealAadhaar
                        ? 'Mask Aadhaar number'
                        : 'Show Aadhaar number'
                    }
                    className="absolute right-1.5 h-10 w-10 rounded-xl flex items-center justify-center text-[#667873] hover:text-[#00695C] active:scale-95 focus-visible:outline-2 focus-visible:outline-[#00695C]"
                  >
                    {revealAadhaar ? (
                      <EyeOff className="h-4 w-4" strokeWidth={2.1} aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" strokeWidth={2.1} aria-hidden="true" />
                    )}
                  </button>
                )}
              </div>

              {detailsErrors.aadhaar && (
                <p
                  id="gtst-forgot-aadhaar-error"
                  role="alert"
                  className="mt-1.5 text-[12px] font-medium text-[#B32D2D]"
                >
                  {detailsErrors.aadhaar}
                </p>
              )}
            </div>

            {/* Registered Mobile Number */}
            <div>
              <label
                htmlFor="gtst-forgot-mobile"
                className="block font-display text-[13px] font-bold text-[#172B27] mb-1.5"
              >
                {GTST_AUTH_CONFIG.forgotMobileLabel}{' '}
                <span className="text-[#D94343]">*</span>
              </label>

              <div className="flex items-stretch gap-2">
                <span
                  aria-label="India country code +91"
                  className="inline-flex items-center justify-center gap-1 min-h-[48px] px-3 rounded-2xl bg-[#E8F9F1] border border-[#B7DFD1] font-display text-[13.5px] font-bold text-[#004D40] whitespace-nowrap shrink-0"
                >
                  <span aria-hidden="true">{GTST_AUTH_CONFIG.mobileCountryFlag}</span>
                  <span>{GTST_AUTH_CONFIG.mobileCountryCode}</span>
                </span>

                <input
                  id="gtst-forgot-mobile"
                  name="mobile"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={10}
                  required
                  placeholder={GTST_AUTH_CONFIG.forgotMobilePlaceholder}
                  value={mobile}
                  onFocus={(e) => handleFieldFocus(e)}
                  onChange={handleMobileChange}
                  disabled={isSendingOtp}
                  aria-invalid={Boolean(detailsErrors.mobile)}
                  aria-describedby={
                    detailsErrors.mobile
                      ? 'gtst-forgot-mobile-error'
                      : 'gtst-forgot-mobile-helper'
                  }
                  className={`${inputBaseClass} font-semibold tracking-wide tabular-nums placeholder:font-normal placeholder:tracking-normal ${
                    detailsErrors.mobile
                      ? 'border-[#D94343] bg-[#FFF0F0]/35 focus:border-[#D94343]'
                      : 'border-[#DDEBE5] focus:border-[#00695C]'
                  }`}
                />
              </div>

              {detailsErrors.mobile ? (
                <p
                  id="gtst-forgot-mobile-error"
                  role="alert"
                  className="mt-1.5 text-[12px] font-medium text-[#B32D2D]"
                >
                  {detailsErrors.mobile}
                </p>
              ) : (
                <p
                  id="gtst-forgot-mobile-helper"
                  className="mt-1.5 text-[11.5px] font-medium text-[#667873]"
                >
                  {GTST_AUTH_CONFIG.forgotMobileHelper}
                </p>
              )}
            </div>

            {/* Error / Mismatch / Unconfigured Feedback (Strictly In-App, Zero External Redirects) */}
            {otpSendOutcome && otpSendOutcome.status !== 'sent' && (
              <div
                role="alert"
                className="rounded-2xl bg-[#FFF0F0]/65 border border-[#FAD0D0] p-3.5 space-y-2"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle
                    className="h-4 w-4 text-[#B32D2D] shrink-0 mt-0.5"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                  <p className="text-[12px] leading-relaxed text-[#172B27]">
                    {otpSendOutcome.errorMessage}
                  </p>
                </div>

                {otpSendOutcome.status === 'backend_not_configured' && (
                  <p className="text-[11.5px] leading-relaxed text-[#667873] pl-6">
                    Support: {GTST_AUTH_CONFIG.supportEmail} ·{' '}
                    {GTST_AUTH_CONFIG.supportPhoneDisplay}
                  </p>
                )}
              </div>
            )}

            {/* Primary Send OTP Button */}
            <button
              type="submit"
              disabled={isSendingOtp}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[50px] px-5 py-3 rounded-2xl bg-gradient-to-br from-[#00695C] to-[#004D40] text-white font-display text-[14.5px] font-bold shadow-[0_12px_24px_-8px_rgba(0,105,92,0.52)] transition-all duration-150 hover:brightness-105 active:scale-[0.98] disabled:opacity-65 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
            >
              {isSendingOtp ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                  <span>Sending OTP...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                  <span>{GTST_AUTH_CONFIG.forgotSendOtpButtonLabel}</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* STEP 2: VERIFY OTP */}
        {currentScreen === 'forgot-verify-otp' && (
          <form
            onSubmit={(e) => void handleStep2Submit(e)}
            noValidate
            className="mt-5 space-y-4"
          >
            {/* Masked Mobile Summary */}
            <div className="rounded-2xl bg-[#E8F9F1] border border-[#B7DFD1] p-3.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#004D40]">
                  OTP Sent To
                </p>
                <p className="font-display text-[14.5px] font-extrabold text-[#172B27] mt-0.5 tabular-nums">
                  {maskedMobile}
                </p>
              </div>
              <button
                type="button"
                onClick={handleEditDetails}
                className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-[#B7DFD1] font-display text-[12px] font-bold text-[#004D40] hover:bg-[#F5FBF8] shrink-0"
              >
                <ArrowLeft className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                <span>Edit Details</span>
              </button>
            </div>

            {otpSendOutcome?.status === 'sent' && (
              <p
                role="status"
                className="text-[12px] font-medium text-[#004D40] leading-relaxed"
              >
                {otpSendOutcome.message}
              </p>
            )}

            {/* OTP Code Input */}
            <div>
              <label
                htmlFor="gtst-forgot-otp"
                className="block font-display text-[13px] font-bold text-[#172B27] mb-1.5"
              >
                One-Time Password (OTP) <span className="text-[#D94343]">*</span>
              </label>
              <input
                id="gtst-forgot-otp"
                name="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={8}
                required
                placeholder="Enter SMS OTP"
                value={otpCode}
                onFocus={(e) => handleFieldFocus(e)}
                onChange={(e) => {
                  setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 8));
                  setOtpVerifyOutcome(null);
                }}
                disabled={isVerifyingOtp}
                className={`${inputBaseClass} text-center font-display text-[18px] font-extrabold tracking-[0.28em] tabular-nums border-[#DDEBE5] focus:border-[#00695C]`}
              />
            </div>

            {/* Verify Error */}
            {otpVerifyOutcome && otpVerifyOutcome.status !== 'verified' && (
              <div
                role="alert"
                className="rounded-2xl bg-[#FFF0F0]/65 border border-[#FAD0D0] p-3.5 flex items-start gap-2.5"
              >
                <AlertCircle
                  className="h-4 w-4 text-[#B32D2D] shrink-0 mt-0.5"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
                <p className="text-[12px] leading-relaxed text-[#172B27]">
                  {otpVerifyOutcome.errorMessage}
                </p>
              </div>
            )}

            {/* Verify OTP Primary Button */}
            <button
              type="submit"
              disabled={isVerifyingOtp || otpCode.length < 4}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[50px] px-5 py-3 rounded-2xl bg-gradient-to-br from-[#00695C] to-[#004D40] text-white font-display text-[14.5px] font-bold shadow-[0_12px_24px_-8px_rgba(0,105,92,0.52)] transition-all duration-150 hover:brightness-105 active:scale-[0.98] disabled:opacity-55 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
            >
              {isVerifyingOtp ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                  <span>Verifying OTP...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                  <span>{GTST_AUTH_CONFIG.forgotVerifyOtpButtonLabel}</span>
                </>
              )}
            </button>

            {/* Resend OTP with Backend Cooldown */}
            <div className="flex items-center justify-center">
              <button
                type="button"
                onClick={() => void dispatchOtp(true)}
                disabled={isSendingOtp || resendCooldown > 0}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[#F5FBF8] border border-[#DDEBE5] font-display text-[12.5px] font-bold text-[#004D40] hover:bg-[#E8F9F1] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <RotateCw
                  className={`h-3.5 w-3.5 shrink-0 ${isSendingOtp ? 'animate-spin' : ''}`}
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
                <span>
                  {resendCooldown > 0
                    ? `Resend OTP in ${resendCooldown}s`
                    : 'Resend OTP'}
                </span>
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: RESET PASSWORD */}
        {currentScreen === 'forgot-reset-password' && (
          <form
            onSubmit={(e) => void handleStep3Submit(e)}
            noValidate
            className="mt-5 space-y-4"
          >
            {/* New Password */}
            <div>
              <label
                htmlFor="gtst-reset-new-password"
                className="block font-display text-[13px] font-bold text-[#172B27] mb-1.5"
              >
                New Password <span className="text-[#D94343]">*</span>
              </label>

              <div className="relative flex items-center">
                <input
                  id="gtst-reset-new-password"
                  name="newPassword"
                  type={showNewPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  placeholder="Enter your new password"
                  value={newPassword}
                  onFocus={(e) => handleFieldFocus(e)}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    setResetOutcome(null);
                    if (passwordErrors.newPassword) {
                      setPasswordErrors((prev) => {
                        const next = { ...prev };
                        delete next.newPassword;
                        return next;
                      });
                    }
                  }}
                  disabled={isResetting}
                  aria-invalid={Boolean(passwordErrors.newPassword)}
                  aria-describedby={
                    passwordErrors.newPassword
                      ? 'gtst-reset-new-password-error'
                      : 'gtst-reset-policy-hint'
                  }
                  className={`${inputBaseClass} pr-12 ${
                    passwordErrors.newPassword
                      ? 'border-[#D94343] bg-[#FFF0F0]/35 focus:border-[#D94343]'
                      : 'border-[#DDEBE5] focus:border-[#00695C]'
                  }`}
                />

                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  aria-label={
                    showNewPassword
                      ? 'Hide new password'
                      : 'Show new password'
                  }
                  className="absolute right-1.5 h-10 w-10 rounded-xl flex items-center justify-center text-[#667873] hover:text-[#00695C] active:scale-95"
                >
                  {showNewPassword ? (
                    <EyeOff className="h-4.5 w-4.5" strokeWidth={2.1} aria-hidden="true" />
                  ) : (
                    <Eye className="h-4.5 w-4.5" strokeWidth={2.1} aria-hidden="true" />
                  )}
                </button>
              </div>

              {passwordErrors.newPassword ? (
                <p
                  id="gtst-reset-new-password-error"
                  role="alert"
                  className="mt-1.5 text-[12px] font-medium text-[#B32D2D]"
                >
                  {passwordErrors.newPassword}
                </p>
              ) : (
                <p
                  id="gtst-reset-policy-hint"
                  className="mt-1 text-[11.5px] text-[#667873]"
                >
                  Use at least 8 characters with letters and numbers.
                </p>
              )}
            </div>

            {/* Confirm New Password */}
            <div>
              <label
                htmlFor="gtst-reset-confirm-password"
                className="block font-display text-[13px] font-bold text-[#172B27] mb-1.5"
              >
                Confirm New Password <span className="text-[#D94343]">*</span>
              </label>

              <div className="relative flex items-center">
                <input
                  id="gtst-reset-confirm-password"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  placeholder="Re-enter your new password"
                  value={confirmPassword}
                  onFocus={(e) => handleFieldFocus(e)}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setResetOutcome(null);
                    if (passwordErrors.confirmPassword) {
                      setPasswordErrors((prev) => {
                        const next = { ...prev };
                        delete next.confirmPassword;
                        return next;
                      });
                    }
                  }}
                  disabled={isResetting}
                  aria-invalid={Boolean(passwordErrors.confirmPassword)}
                  aria-describedby={
                    passwordErrors.confirmPassword
                      ? 'gtst-reset-confirm-password-error'
                      : undefined
                  }
                  className={`${inputBaseClass} pr-12 ${
                    passwordErrors.confirmPassword
                      ? 'border-[#D94343] bg-[#FFF0F0]/35 focus:border-[#D94343]'
                      : 'border-[#DDEBE5] focus:border-[#00695C]'
                  }`}
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword
                      ? 'Hide confirm password'
                      : 'Show confirm password'
                  }
                  className="absolute right-1.5 h-10 w-10 rounded-xl flex items-center justify-center text-[#667873] hover:text-[#00695C] active:scale-95"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4.5 w-4.5" strokeWidth={2.1} aria-hidden="true" />
                  ) : (
                    <Eye className="h-4.5 w-4.5" strokeWidth={2.1} aria-hidden="true" />
                  )}
                </button>
              </div>

              {passwordErrors.confirmPassword && (
                <p
                  id="gtst-reset-confirm-password-error"
                  role="alert"
                  className="mt-1.5 text-[12px] font-medium text-[#B32D2D]"
                >
                  {passwordErrors.confirmPassword}
                </p>
              )}
            </div>

            {/* Reset Error Feedback */}
            {resetOutcome && resetOutcome.status !== 'reset_success' && (
              <div
                role="alert"
                className="rounded-2xl bg-[#FFF0F0]/65 border border-[#FAD0D0] p-3.5 flex items-start gap-2.5"
              >
                <AlertCircle
                  className="h-4 w-4 text-[#B32D2D] shrink-0 mt-0.5"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
                <p className="text-[12px] leading-relaxed text-[#172B27]">
                  {resetOutcome.errorMessage}
                </p>
              </div>
            )}

            {/* Reset Password Primary Button */}
            <button
              type="submit"
              disabled={isResetting}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[50px] px-5 py-3 rounded-2xl bg-gradient-to-br from-[#00695C] to-[#004D40] text-white font-display text-[14.5px] font-bold shadow-[0_12px_24px_-8px_rgba(0,105,92,0.52)] transition-all duration-150 hover:brightness-105 active:scale-[0.98] disabled:opacity-65 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
            >
              {isResetting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                  <span>Resetting Password...</span>
                </>
              ) : (
                <>
                  <KeyRound className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                  <span>{GTST_AUTH_CONFIG.forgotResetButtonLabel}</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* SUCCESS SCREEN (Shown ONLY after confirmed backend HTTP 2xx reset) */}
        {currentScreen === 'forgot-success' && (
          <div className="mt-5 space-y-4 text-center">
            <div className="rounded-2xl bg-[#E8F9F1] border border-[#B7DFD1] p-4 flex flex-col items-center gap-2.5">
              <span className="h-12 w-12 rounded-2xl bg-[#00695C] text-white flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
              </span>
              <p className="font-display text-[16px] font-extrabold text-[#172B27]">
                {GTST_AUTH_CONFIG.forgotSuccessHeading}
              </p>
              <p className="text-[12.5px] leading-relaxed text-[#667873]">
                {resetOutcome?.status === 'reset_success'
                  ? resetOutcome.message
                  : 'Your password has been updated. You can now log in with your new password.'}
              </p>
            </div>

            <button
              type="button"
              onClick={onBackToLogin}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[50px] px-5 py-3 rounded-2xl bg-gradient-to-br from-[#00695C] to-[#004D40] text-white font-display text-[14.5px] font-bold shadow-[0_12px_24px_-8px_rgba(0,105,92,0.52)] transition-all duration-150 hover:brightness-105 active:scale-[0.98]"
            >
              <Lock className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              <span>{GTST_AUTH_CONFIG.forgotBackToLoginLabel}</span>
            </button>
          </div>
        )}

        {/* Back to Student Login Footer (Steps 1–3) */}
        {currentScreen !== 'forgot-success' && (
          <div className="mt-5 pt-4 border-t border-[#DDEBE5] text-center">
            <button
              type="button"
              onClick={onBackToLogin}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 font-display text-[13px] font-bold text-[#00695C] hover:text-[#004D40] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              <span>{GTST_AUTH_CONFIG.forgotBackToLoginLabel}</span>
            </button>
          </div>
        )}
      </section>

      <p className="text-center text-[11.5px] leading-relaxed text-[#667873] px-2">
        100% in-app HTTPS recovery. Aadhaar numbers, OTP codes, and passwords
        are never logged or stored locally.
      </p>
    </div>
  );
};
