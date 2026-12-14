import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  RotateCw,
  ShieldCheck,
  User,
  UserPlus,
} from 'lucide-react';
import { GTST_AUTH_CONFIG } from '../../data/gtstAuth.ts';
import {
  formatAadhaarDisplay,
  formatDobAutoSlashes,
  requestGtstSignupOtp,
  sanitizeAadhaarDigits,
  sanitizeIndianMobileDigits,
  submitGtstCreateAccount,
  validateGtstSignupInput,
  validateIndianMobile,
  verifyGtstSignupOtp,
  type GtstCreateAccountOutcome,
  type GtstOtpSendOutcome,
  type GtstOtpVerifyOutcome,
  type GtstSignupValidationErrors,
} from '../../services/gtstAuthService.ts';

export interface GtstSignUpViewProps {
  onOpenStudentLogin: () => void;
}

/**
 * 100% In-App GTST+ Create Account (Sign Up) screen rendered inside the single
 * Capacitor Android WebView using the app's internal router.
 *
 * Implements:
 * - Official GTST+ logo, Create Account heading, and subtitle
 * - Full Name, auto-formatted DD/MM/YYYY Date of Birth (8–20 age check),
 *   masked 12-digit numeric Aadhaar Number, and +91 Mobile Number fields
 * - Real HTTPS SMS OTP send & verify flow (never simulated, never bypassed)
 * - Prominent "🔒 Verify Mobile First" gate disabling final submission until verified
 * - Prominent "⚠️ Your Date of Birth will be used as your password" notice
 * - "Already have an account? Login" navigation back into internal Student Login
 */
export const GtstSignUpView: React.FC<GtstSignUpViewProps> = ({
  onOpenStudentLogin,
}) => {
  const [logoSrc, setLogoSrc] = useState<string>(GTST_AUTH_CONFIG.logoUrl);

  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('');
  const [aadhaarDigits, setAadhaarDigits] = useState('');
  const [isAadhaarFocused, setIsAadhaarFocused] = useState(false);
  const [revealAadhaar, setRevealAadhaar] = useState(false);
  const [mobile, setMobile] = useState('');

  const [errors, setErrors] = useState<GtstSignupValidationErrors>({});

  // OTP state — strictly driven by confirmed backend responses
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [otpSendOutcome, setOtpSendOutcome] =
    useState<GtstOtpSendOutcome | null>(null);
  const [otpCode, setOtpCode] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [otpVerifyOutcome, setOtpVerifyOutcome] =
    useState<GtstOtpVerifyOutcome | null>(null);
  const [isMobileVerified, setIsMobileVerified] = useState(false);
  const [verificationToken, setVerificationToken] = useState<
    string | undefined
  >(undefined);

  // Account creation state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createOutcome, setCreateOutcome] =
    useState<GtstCreateAccountOutcome | null>(null);

  // Clear all sensitive PII & OTP state from memory on unmount
  useEffect(() => {
    return () => {
      setFullName('');
      setDob('');
      setAadhaarDigits('');
      setMobile('');
      setOtpCode('');
      setVerificationToken(undefined);
    };
  }, []);

  // Resend OTP cooldown countdown timer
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

  const clearFieldError = (field: keyof GtstSignupValidationErrors) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleFullNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFullName(event.target.value);
    setCreateOutcome(null);
    clearFieldError('fullName');
  };

  const handleDobChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatDobAutoSlashes(event.target.value);
    setDob(formatted);
    setCreateOutcome(null);
    clearFieldError('dob');
  };

  const handleAadhaarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = event.target.value;
    const hadLetters = /[a-zA-Z]/.test(rawValue);
    const cleaned = sanitizeAadhaarDigits(rawValue);

    setAadhaarDigits(cleaned);
    setCreateOutcome(null);

    if (hadLetters) {
      setErrors((prev) => ({
        ...prev,
        aadhaar: 'Aadhaar number must contain digits only.',
      }));
    } else {
      clearFieldError('aadhaar');
    }
  };

  const handleMobileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = sanitizeIndianMobileDigits(event.target.value);
    setMobile(cleaned);
    setCreateOutcome(null);
    clearFieldError('mobile');

    // Editing mobile number invalidates any prior OTP send or verification
    if (isMobileVerified || otpSendOutcome || otpVerifyOutcome) {
      setIsMobileVerified(false);
      setVerificationToken(undefined);
      setOtpSendOutcome(null);
      setOtpVerifyOutcome(null);
      setOtpCode('');
      setResendCooldown(0);
    }
  };

  const handleSendOtp = async () => {
    if (isSendingOtp || resendCooldown > 0) return;

    const mobileError = validateIndianMobile(mobile);
    if (mobileError) {
      setErrors((prev) => ({ ...prev, mobile: mobileError }));
      setOtpSendOutcome(null);
      return;
    }

    clearFieldError('mobile');
    setOtpSendOutcome(null);
    setOtpVerifyOutcome(null);
    setIsMobileVerified(false);
    setVerificationToken(undefined);
    setIsSendingOtp(true);

    try {
      const result = await requestGtstSignupOtp(mobile);
      setOtpSendOutcome(result);

      if (result.status === 'sent') {
        setResendCooldown(result.resendAfterSeconds);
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

  const handleVerifyOtp = async () => {
    if (isVerifyingOtp) return;

    setOtpVerifyOutcome(null);
    setIsVerifyingOtp(true);

    try {
      const result = await verifyGtstSignupOtp(mobile, otpCode);
      setOtpVerifyOutcome(result);

      if (result.status === 'verified') {
        setIsMobileVerified(true);
        setVerificationToken(result.verificationToken);
        setOtpCode('');
      }
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleCreateAccount = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (isSubmitting || !isMobileVerified) return;

    const validationErrors = validateGtstSignupInput({
      fullName,
      dob,
      aadhaar: aadhaarDigits,
      mobile,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setCreateOutcome(null);
      return;
    }

    setErrors({});
    setCreateOutcome(null);
    setIsSubmitting(true);

    try {
      const result = await submitGtstCreateAccount({
        fullName,
        dob,
        aadhaar: aadhaarDigits,
        mobile,
        mobileVerified: isMobileVerified,
        verificationToken,
      });
      setCreateOutcome(result);

      if (result.status === 'created') {
        setAadhaarDigits('');
        setDob('');
        setVerificationToken(undefined);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const shouldMaskAadhaar =
    !isAadhaarFocused && !revealAadhaar && aadhaarDigits.length > 4;
  const formattedAadhaarValue = formatAadhaarDisplay(
    aadhaarDigits,
    shouldMaskAadhaar,
  );

  const inputBaseClass =
    'w-full min-h-[48px] rounded-2xl bg-[#F5FBF8] border px-3.5 py-3 text-[14.5px] text-[#172B27] placeholder:text-[#667873] transition-colors duration-150 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00695C]/25';

  const getBorderClass = (field: keyof GtstSignupValidationErrors) =>
    errors[field]
      ? 'border-[#D94343] bg-[#FFF0F0]/35 focus:border-[#D94343]'
      : 'border-[#DDEBE5] focus:border-[#00695C]';

  return (
    <div className="w-full space-y-4 pb-4">
        <section
          aria-label="GTST+ Create Account"
          className="rounded-[26px] bg-white border border-[#DDEBE5] p-5 sm:p-6 shadow-[0_16px_38px_-18px_rgba(0,105,92,0.24)]"
        >
          {/* GTST+ Branding Header */}
          <div className="flex flex-col items-center text-center">
            <div className="rounded-[20px] bg-[#F5FBF8] border border-[#DDEBE5] px-5 py-3.5 shadow-[0_8px_20px_-14px_rgba(0,105,92,0.22)]">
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
                className="h-14 sm:h-16 w-auto max-w-[200px] object-contain mx-auto"
              />
            </div>

            <span className="mt-3.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#E8F9F1] text-[#004D40] font-display text-[11px] font-bold leading-none">
              <UserPlus className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              <span>GTST+ Student Registration</span>
            </span>

            <h1 className="mt-3 font-display text-[22px] font-extrabold leading-tight text-[#172B27]">
              {GTST_AUTH_CONFIG.signupHeading}
            </h1>
            <p className="mt-1 text-[13px] leading-relaxed text-[#667873]">
              {GTST_AUTH_CONFIG.signupSubtitle}
            </p>
          </div>

          <form
            onSubmit={(e) => void handleCreateAccount(e)}
            noValidate
            className="mt-5 space-y-4"
          >
            {/* 1. Full Name */}
            <div>
              <label
                htmlFor="gtst-signup-fullname"
                className="block font-display text-[13px] font-bold text-[#172B27] mb-1.5"
              >
                {GTST_AUTH_CONFIG.fullNameLabel}{' '}
                <span className="text-[#D94343]">*</span>
              </label>
              <div className="relative flex items-center">
                <User
                  className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#667873]"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <input
                  id="gtst-signup-fullname"
                  name="fullName"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder={GTST_AUTH_CONFIG.fullNamePlaceholder}
                  value={fullName}
                  onFocus={(e) => handleFieldFocus(e)}
                  onChange={handleFullNameChange}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={
                    errors.fullName ? 'gtst-signup-fullname-error' : undefined
                  }
                  className={`${inputBaseClass} pl-10 ${getBorderClass('fullName')}`}
                />
              </div>
              {errors.fullName && (
                <p
                  id="gtst-signup-fullname-error"
                  role="alert"
                  className="mt-1.5 text-[12px] font-medium text-[#B32D2D]"
                >
                  {errors.fullName}
                </p>
              )}
            </div>

            {/* 2. Date of Birth (DD/MM/YYYY auto-slashes, 8–20 years) */}
            <div>
              <label
                htmlFor="gtst-signup-dob"
                className="block font-display text-[13px] font-bold text-[#172B27] mb-1.5"
              >
                {GTST_AUTH_CONFIG.dobLabel}{' '}
                <span className="text-[#D94343]">*</span>
              </label>
              <div className="relative flex items-center">
                <Calendar
                  className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#667873]"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <input
                  id="gtst-signup-dob"
                  name="dob"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={10}
                  required
                  placeholder={GTST_AUTH_CONFIG.dobPlaceholder}
                  value={dob}
                  onFocus={(e) => handleFieldFocus(e)}
                  onChange={handleDobChange}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.dob)}
                  aria-describedby={
                    errors.dob ? 'gtst-signup-dob-error' : 'gtst-signup-dob-hint'
                  }
                  className={`${inputBaseClass} pl-10 font-semibold tracking-wide tabular-nums placeholder:font-normal placeholder:tracking-normal ${getBorderClass('dob')}`}
                />
              </div>
              {errors.dob ? (
                <p
                  id="gtst-signup-dob-error"
                  role="alert"
                  className="mt-1.5 text-[12px] font-medium text-[#B32D2D]"
                >
                  {errors.dob}
                </p>
              ) : (
                <p
                  id="gtst-signup-dob-hint"
                  className="mt-1 text-[11.5px] font-medium text-[#667873]"
                >
                  {GTST_AUTH_CONFIG.dobAgeRequirement}
                </p>
              )}
            </div>

            {/* 3. Aadhaar Number (12 digits, numeric, masked) */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="gtst-signup-aadhaar"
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
                  id="gtst-signup-aadhaar"
                  name="aadhaar"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9 ]*"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  maxLength={14}
                  required
                  placeholder={GTST_AUTH_CONFIG.signupAadhaarPlaceholder}
                  value={formattedAadhaarValue}
                  onFocus={(e) => handleFieldFocus(e, true)}
                  onBlur={() => setIsAadhaarFocused(false)}
                  onChange={handleAadhaarChange}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.aadhaar)}
                  aria-describedby={
                    errors.aadhaar ? 'gtst-signup-aadhaar-error' : undefined
                  }
                  className={`${inputBaseClass} pr-12 font-semibold tracking-wider tabular-nums placeholder:font-normal placeholder:tracking-normal ${getBorderClass('aadhaar')}`}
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

              {errors.aadhaar && (
                <p
                  id="gtst-signup-aadhaar-error"
                  role="alert"
                  className="mt-1.5 text-[12px] font-medium text-[#B32D2D]"
                >
                  {errors.aadhaar}
                </p>
              )}
            </div>

            {/* 4. Mobile Number (+91) & Send OTP */}
            <div className="space-y-2.5">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="gtst-signup-mobile"
                    className="font-display text-[13px] font-bold text-[#172B27]"
                  >
                    {GTST_AUTH_CONFIG.mobileLabel}{' '}
                    <span className="text-[#D94343]">*</span>
                  </label>
                  {isMobileVerified && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#E8F9F1] text-[#004D40] font-display text-[11px] font-bold">
                      <CheckCircle2 className="h-3 w-3 shrink-0" strokeWidth={2.3} aria-hidden="true" />
                      <span>Verified</span>
                    </span>
                  )}
                </div>

                <div className="flex items-stretch gap-2">
                  <span
                    aria-label="India country code +91"
                    className="inline-flex items-center justify-center gap-1 min-h-[48px] px-3 rounded-2xl bg-[#E8F9F1] border border-[#B7DFD1] font-display text-[13.5px] font-bold text-[#004D40] whitespace-nowrap shrink-0"
                  >
                    <span aria-hidden="true">{GTST_AUTH_CONFIG.mobileCountryFlag}</span>
                    <span>{GTST_AUTH_CONFIG.mobileCountryCode}</span>
                  </span>

                  <input
                    id="gtst-signup-mobile"
                    name="mobile"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    maxLength={10}
                    required
                    placeholder={GTST_AUTH_CONFIG.mobilePlaceholder}
                    value={mobile}
                    onFocus={(e) => handleFieldFocus(e)}
                    onChange={handleMobileChange}
                    disabled={isSubmitting || isSendingOtp}
                    aria-invalid={Boolean(errors.mobile)}
                    aria-describedby={
                      errors.mobile
                        ? 'gtst-signup-mobile-error'
                        : 'gtst-signup-mobile-hint'
                    }
                    className={`${inputBaseClass} font-semibold tracking-wide tabular-nums placeholder:font-normal placeholder:tracking-normal ${getBorderClass('mobile')}`}
                  />
                </div>

                {errors.mobile && (
                  <p
                    id="gtst-signup-mobile-error"
                    role="alert"
                    className="mt-1.5 text-[12px] font-medium text-[#B32D2D]"
                  >
                    {errors.mobile}
                  </p>
                )}
              </div>

              {/* Prominent Send OTP Button */}
              <button
                type="button"
                onClick={() => void handleSendOtp()}
                disabled={isSendingOtp || resendCooldown > 0 || isMobileVerified}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#E8F9F1] border border-[#B7DFD1] text-[#004D40] font-display text-[13.5px] font-extrabold transition-all duration-150 hover:bg-[#C5E6D9] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
              >
                {isSendingOtp ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                    <span>Sending OTP...</span>
                  </>
                ) : isMobileVerified ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                    <span>Mobile Number Verified</span>
                  </>
                ) : resendCooldown > 0 ? (
                  <>
                    <RotateCw className="h-4 w-4 shrink-0" strokeWidth={2.1} aria-hidden="true" />
                    <span>Resend OTP in {resendCooldown}s</span>
                  </>
                ) : (
                  <span>{GTST_AUTH_CONFIG.sendOtpButtonLabel}</span>
                )}
              </button>

              <p
                id="gtst-signup-mobile-hint"
                className="text-[11.5px] text-[#667873] text-center"
              >
                {GTST_AUTH_CONFIG.sendOtpSupportText}
              </p>

              {/* OTP Send Error or Unconfigured Backend Feedback */}
              {otpSendOutcome && otpSendOutcome.status !== 'sent' && (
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
                    {otpSendOutcome.errorMessage}
                  </p>
                </div>
              )}

              {/* Live OTP Verification Box (Shown ONLY after backend confirms OTP sent) */}
              {otpSendOutcome?.status === 'sent' && !isMobileVerified && (
                <div className="rounded-2xl bg-[#F5FBF8] border border-[#B7DFD1] p-3.5 space-y-2.5">
                  <p className="font-display text-[12.5px] font-bold text-[#004D40]">
                    {otpSendOutcome.message}
                  </p>
                  <div className="flex items-stretch gap-2">
                    <input
                      id="gtst-signup-otp"
                      name="otp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={8}
                      placeholder="Enter SMS OTP"
                      value={otpCode}
                      onFocus={(e) => handleFieldFocus(e)}
                      onChange={(e) =>
                        setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 8))
                      }
                      disabled={isVerifyingOtp}
                      aria-label="Enter SMS verification OTP"
                      className="flex-1 min-h-[46px] rounded-xl bg-white border border-[#DDEBE5] px-3.5 py-2 text-[15px] font-bold tracking-[0.2em] text-[#172B27] tabular-nums focus:border-[#00695C] focus:outline-none focus:ring-2 focus:ring-[#00695C]/25"
                    />
                    <button
                      type="button"
                      onClick={() => void handleVerifyOtp()}
                      disabled={isVerifyingOtp || otpCode.length < 4}
                      className="min-h-[46px] px-4 py-2 rounded-xl bg-[#00695C] text-white font-display text-[13px] font-bold hover:bg-[#004D40] active:scale-[0.98] disabled:opacity-55"
                    >
                      {isVerifyingOtp ? 'Verifying...' : 'Verify OTP'}
                    </button>
                  </div>

                  {otpVerifyOutcome &&
                    otpVerifyOutcome.status !== 'verified' && (
                      <p
                        role="alert"
                        className="text-[12px] font-medium text-[#B32D2D]"
                      >
                        {otpVerifyOutcome.errorMessage}
                      </p>
                    )}
                </div>
              )}
            </div>

            {/* Mobile Verification Requirement Gate Notice */}
            <div
              role="status"
              className={`rounded-2xl border p-3.5 flex items-start gap-2.5 ${
                isMobileVerified
                  ? 'bg-[#E8F9F1] border-[#B7DFD1]'
                  : 'bg-[#F5FBF8] border-[#B7DFD1]'
              }`}
            >
              <ShieldCheck
                className="h-4.5 w-4.5 text-[#004D40] shrink-0 mt-0.5"
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="font-display text-[13px] font-extrabold text-[#172B27] leading-snug">
                  {isMobileVerified
                    ? 'Mobile Verified — Ready to Create Account'
                    : GTST_AUTH_CONFIG.verifyMobileNotice}
                </p>
                <p className="text-[12px] leading-relaxed text-[#667873] mt-0.5">
                  {isMobileVerified
                    ? 'Your mobile number has been confirmed via OTP. Review your details and tap Create Account below.'
                    : GTST_AUTH_CONFIG.verifyMobileDescription}
                </p>
              </div>
            </div>

            {/* Highly Visible Default Password Notice (Strict Pink/Lavender Palette — Zero Yellow/Gold) */}
            <div className="rounded-2xl bg-[#FFF0F0]/70 border border-[#FAD0D0] p-3.5 space-y-1">
              <p className="font-display text-[13px] font-extrabold text-[#B32D2D] leading-snug">
                {GTST_AUTH_CONFIG.defaultPasswordNotice}
              </p>
              <p className="text-[11.5px] leading-relaxed text-[#172B27]">
                {GTST_AUTH_CONFIG.passwordSecurityRecommendation}
              </p>
            </div>

            {/* Account Creation Result Feedback */}
            {createOutcome?.status === 'created' && (
              <div
                role="status"
                className="rounded-2xl bg-[#E8F9F1] border border-[#B7DFD1] p-3.5 space-y-2.5"
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="h-4.5 w-4.5 text-[#004D40] shrink-0 mt-0.5"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                  <p className="text-[12.5px] font-semibold leading-relaxed text-[#172B27]">
                    {createOutcome.message}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenStudentLogin}
                  className="w-full inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[#00695C] text-white font-display text-[13px] font-bold hover:bg-[#004D40]"
                >
                  <span>Continue to Student Login</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                </button>
              </div>
            )}

            {createOutcome && createOutcome.status !== 'created' && (
              <div
                role="alert"
                className="rounded-2xl bg-[#FFF0F0]/65 border border-[#FAD0D0] p-3.5 flex items-start gap-2.5"
              >
                <AlertCircle
                  className="h-4 w-4 text-[#B32D2D] shrink-0 mt-0.5"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
                <p className="text-[12.5px] leading-relaxed text-[#172B27]">
                  {createOutcome.errorMessage}
                </p>
              </div>
            )}

            {/* Final Account Creation Button (Disabled until Mobile OTP Verification Succeeds) */}
            <button
              type="submit"
              disabled={!isMobileVerified || isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[50px] px-5 py-3 rounded-2xl bg-gradient-to-br from-[#00695C] to-[#004D40] text-white font-display text-[14.5px] font-bold shadow-[0_12px_24px_-8px_rgba(0,105,92,0.52)] transition-all duration-150 hover:brightness-105 active:scale-[0.98] disabled:opacity-55 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                  <span>Creating Account...</span>
                </>
              ) : !isMobileVerified ? (
                <>
                  <Lock className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                  <span>{GTST_AUTH_CONFIG.verifyMobileNotice}</span>
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                  <span>{GTST_AUTH_CONFIG.createAccountButtonLabel}</span>
                </>
              )}
            </button>
          </form>

          {/* Already Have an Account -> Login Link */}
          <div className="mt-5 pt-4 border-t border-[#DDEBE5] text-center">
            <p className="text-[13px] text-[#667873]">
              {GTST_AUTH_CONFIG.alreadyHaveAccountPrompt}{' '}
              <button
                type="button"
                onClick={onOpenStudentLogin}
                className="font-display font-extrabold text-[#00695C] hover:text-[#004D40] underline decoration-[#B7DFD1] underline-offset-2 px-1 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
              >
                {GTST_AUTH_CONFIG.alreadyHaveAccountLinkLabel}
              </button>
            </p>
          </div>
        </section>

        <p className="text-center text-[11.5px] leading-relaxed text-[#667873] px-2">
          100% in-app HTTPS registration. Aadhaar numbers, dates of birth, and
          OTP codes are never logged or stored locally.
        </p>
    </div>
  );
};
