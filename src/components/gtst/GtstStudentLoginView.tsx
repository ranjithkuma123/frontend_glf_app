import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  HelpCircle,
  IdCard,
  Info,
  Loader2,
  Lock,
  Monitor,
  ShieldCheck,
} from 'lucide-react';
import { GTST_AUTH_CONFIG } from '../../data/gtstAuth.ts';
import {
  formatAadhaarDisplay,
  sanitizeAadhaarDigits,
  submitGtstStudentLogin,
  validateGtstLoginInput,
  type GtstLoginOutcome,
  type GtstLoginValidationErrors,
} from '../../services/gtstAuthService.ts';
import { GtstLoginHero } from './GtstLoginHero.tsx';

export interface GtstStudentLoginViewProps {
  onOpenSignUp: () => void;
  onOpenForgotPassword: () => void;
  onLoginSuccess: (payload: {
    accessToken?: string;
    rawProfilePayload?: unknown;
  }) => void;
  sessionNotice?: string | null;
  onDismissSessionNotice?: () => void;
  onOpenDashboardPreview?: () => void;
}

/**
 * 100% In-App GTST+ Student Login screen rendered inside the single Capacitor
 * Android WebView using the app's internal router.
 *
 * Implements:
 * - Official GTST+ hero section with student illustrations, laurels, and official logo
 * - White rounded login card with conditional logout notice
 * - 12-digit numeric Aadhaar input with automatic masking & privacy protection
 * - Password input with show/hide eye icon and DOB default-password guidance panel
 * - Full-width purple gradient Login button & Student Dashboard Preview button
 * - Internal Forgot Password navigation (/gtst/forgot-password)
 * - Internal Sign Up navigation (/gtst/signup)
 * - Automatic internal navigation to Student Dashboard on confirmed HTTP 2xx login
 */
export const GtstStudentLoginView: React.FC<GtstStudentLoginViewProps> = ({
  onOpenSignUp,
  onOpenForgotPassword,
  onLoginSuccess,
  sessionNotice,
  onDismissSessionNotice,
  onOpenDashboardPreview,
}) => {
  const [aadhaarDigits, setAadhaarDigits] = useState('');
  const [isAadhaarFocused, setIsAadhaarFocused] = useState(false);
  const [revealAadhaar, setRevealAadhaar] = useState(false);

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [errors, setErrors] = useState<GtstLoginValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [outcome, setOutcome] = useState<GtstLoginOutcome | null>(null);

  // Clear sensitive credential state from memory on unmount
  useEffect(() => {
    return () => {
      setAadhaarDigits('');
      setPassword('');
    };
  }, []);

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
    const rawValue = event.target.value;
    const hadLetters = /[a-zA-Z]/.test(rawValue);
    const cleanedDigits = sanitizeAadhaarDigits(rawValue);

    setAadhaarDigits(cleanedDigits);
    setOutcome(null);

    if (hadLetters) {
      setErrors((prev) => ({
        ...prev,
        aadhaar: 'Aadhaar number must contain digits only.',
      }));
    } else if (errors.aadhaar) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.aadhaar;
        return next;
      });
    }
  };

  const handlePasswordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(event.target.value);
    setOutcome(null);

    if (errors.password) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.password;
        return next;
      });
    }
  };

  const handleForgotPasswordClick = () => {
    onOpenForgotPassword();
  };

  const handleSignUpClick = () => {
    onOpenSignUp();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validateGtstLoginInput(aadhaarDigits, password);
    if (validationErrors.aadhaar || validationErrors.password) {
      setErrors(validationErrors);
      setOutcome(null);
      return;
    }

    setErrors({});
    setOutcome(null);
    setIsSubmitting(true);

    try {
      const result = await submitGtstStudentLogin({
        aadhaar: aadhaarDigits,
        password,
      });
      setOutcome(result);

      if (result.status === 'authenticated') {
        setPassword('');
        setAadhaarDigits('');
        onDismissSessionNotice?.();
        onLoginSuccess({
          accessToken: result.accessToken,
          rawProfilePayload: result.rawProfilePayload,
        });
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

  const isLogoutConfirmation = Boolean(
    sessionNotice && /logged out/i.test(sessionNotice),
  );

  return (
    <div className="relative -mx-4 sm:-mx-5 -mt-4 bg-[#F2FBF7] pb-6">
      {/* Full-bleed GTST+ Hero Section with Cartoon Student Illustrations */}
      <GtstLoginHero />

      {/* Main White Rounded Login Card overlapping the hero wave */}
      <div className="relative z-20 -mt-4 sm:-mt-5 px-3 sm:px-5">
        <section
          aria-label="GTST+ Student Login"
          className="rounded-[26px] bg-white border border-[#F2FBF7] px-4 py-4 sm:px-6 sm:py-6 shadow-[0_20px_48px_-18px_rgba(0,105,92,0.22),0_4px_12px_-4px_rgba(0,77,64,0.06)]"
        >
          {/* Logout / Session Notice — displayed ONLY when sessionNotice is active */}
          {sessionNotice && (
            <div
              role="status"
              className={`mb-3.5 rounded-2xl border px-3.5 py-2 flex items-center gap-2.5 ${
                isLogoutConfirmation
                  ? 'bg-[#DCF7E6] border-[#9CE0B6] text-[#14532D]'
                  : 'bg-[#E8F9F1] border-[#E8F9F1] text-[#003B31]'
              }`}
            >
              {isLogoutConfirmation ? (
                <ShieldCheck
                  className="h-[18px] w-[18px] text-[#15803D] shrink-0"
                  strokeWidth={2.3}
                  aria-hidden="true"
                />
              ) : (
                <Info
                  className="h-[18px] w-[18px] text-[#004D40] shrink-0"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
              )}
              <p className="text-[12.5px] sm:text-[13px] font-bold leading-snug">
                {sessionNotice}
              </p>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-3.5 sm:space-y-4">
            {/* Aadhaar Number Field */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <label
                  htmlFor="gtst-aadhaar-input"
                  className="inline-flex items-center gap-2 font-display text-[13.5px] font-bold text-[#003B31]"
                >
                  <span
                    className="h-7 w-7 rounded-full bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <IdCard className="h-4 w-4" strokeWidth={2.1} />
                  </span>
                  <span>
                    {GTST_AUTH_CONFIG.aadhaarLabel}{' '}
                    <span className="text-[#D94343]">*</span>
                  </span>
                </label>

                {aadhaarDigits.length > 0 && (
                  <span className="text-[11.5px] font-semibold text-[#667873] tabular-nums">
                    {aadhaarDigits.length}/12 digits
                  </span>
                )}
              </div>

              <div className="relative flex items-center">
                <input
                  id="gtst-aadhaar-input"
                  name="aadhaar"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9 ]*"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  maxLength={14}
                  required
                  placeholder={GTST_AUTH_CONFIG.aadhaarPlaceholder}
                  value={formattedAadhaarValue}
                  onFocus={(e) => handleFieldFocus(e, true)}
                  onBlur={() => setIsAadhaarFocused(false)}
                  onChange={handleAadhaarChange}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.aadhaar)}
                  aria-describedby={
                    errors.aadhaar ? 'gtst-aadhaar-error' : 'gtst-aadhaar-hint'
                  }
                  className={`w-full min-h-[50px] rounded-2xl bg-[#F2FBF7] border pl-4 pr-12 py-3 text-[15px] font-semibold tracking-wider text-[#003B31] placeholder:font-normal placeholder:tracking-normal placeholder:text-[#667873] tabular-nums shadow-[inset_0_1px_2px_rgba(0,105,92,0.05)] transition-colors duration-150 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00695C]/25 ${
                    errors.aadhaar
                      ? 'border-[#D94343] bg-[#FFF1F5] focus:border-[#D94343]'
                      : 'border-[#E8F9F1] focus:border-[#00695C]'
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
                    className="absolute right-1.5 min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#667873] hover:text-[#00695C] active:scale-95 focus-visible:outline-2 focus-visible:outline-[#00695C]"
                  >
                    {revealAadhaar ? (
                      <EyeOff className="h-[18px] w-[18px]" strokeWidth={2.1} aria-hidden="true" />
                    ) : (
                      <Eye className="h-[18px] w-[18px]" strokeWidth={2.1} aria-hidden="true" />
                    )}
                  </button>
                )}
              </div>

              {errors.aadhaar ? (
                <p
                  id="gtst-aadhaar-error"
                  role="alert"
                  className="mt-1.5 text-[12px] font-medium text-[#BE123C]"
                >
                  {errors.aadhaar}
                </p>
              ) : (
                <p
                  id="gtst-aadhaar-hint"
                  className="mt-1.5 text-[11.5px] leading-snug text-[#307F74]"
                >
                  Enter your 12-digit Aadhaar number (digits only; automatically masked for privacy).
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                <label
                  htmlFor="gtst-password-input"
                  className="inline-flex items-center gap-2 font-display text-[13.5px] font-bold text-[#003B31]"
                >
                  <span
                    className="h-7 w-7 rounded-full bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <Lock className="h-3.5 w-3.5" strokeWidth={2.2} />
                  </span>
                  <span>
                    {GTST_AUTH_CONFIG.passwordLabel}{' '}
                    <span className="text-[#D94343]">*</span>
                  </span>
                </label>

                <span className="text-[11.5px] font-medium text-[#225A52]">
                  {GTST_AUTH_CONFIG.passwordSupportText}
                </span>
              </div>

              <div className="relative flex items-center">
                <input
                  id="gtst-password-input"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  placeholder={GTST_AUTH_CONFIG.passwordPlaceholder}
                  value={password}
                  onFocus={(e) => handleFieldFocus(e)}
                  onChange={handlePasswordChange}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password
                      ? 'gtst-password-error'
                      : 'gtst-default-password-guidance'
                  }
                  className={`w-full min-h-[50px] rounded-2xl bg-[#F2FBF7] border pl-4 pr-12 py-3 text-[15px] text-[#003B31] placeholder:text-[#667873] shadow-[inset_0_1px_2px_rgba(0,105,92,0.05)] transition-colors duration-150 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00695C]/25 ${
                    errors.password
                      ? 'border-[#D94343] bg-[#FFF1F5] focus:border-[#D94343]'
                      : 'border-[#E8F9F1] focus:border-[#00695C]'
                  }`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute right-1.5 min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#307F74] hover:text-[#00695C] active:scale-95 focus-visible:outline-2 focus-visible:outline-[#00695C]"
                >
                  {showPassword ? (
                    <Eye className="h-[19px] w-[19px]" strokeWidth={2.1} aria-hidden="true" />
                  ) : (
                    <EyeOff className="h-[19px] w-[19px]" strokeWidth={2.1} aria-hidden="true" />
                  )}
                </button>
              </div>

              {errors.password && (
                <p
                  id="gtst-password-error"
                  role="alert"
                  className="mt-1.5 text-[12px] font-medium text-[#BE123C]"
                >
                  {errors.password}
                </p>
              )}

              {/* Highlighted Default Password Guidance Panel */}
              <div
                id="gtst-default-password-guidance"
                className="mt-3 rounded-2xl bg-[#E8F9F1] border border-[#B7DFD1] px-3.5 py-3 flex items-start gap-2.5"
              >
                <ShieldCheck
                  className="h-5 w-5 text-[#1B9C8A] shrink-0 mt-0.5"
                  strokeWidth={2.1}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="font-display text-[12.5px] font-bold text-[#003B31] leading-snug">
                    {GTST_AUTH_CONFIG.defaultPasswordGuidance}.
                  </p>
                  <p className="text-[11.5px] text-[#25625A] mt-0.5 leading-snug">
                    {GTST_AUTH_CONFIG.passwordSecurityRecommendation}
                  </p>
                </div>
              </div>
            </div>

            {/* Forgot Password Action Row */}
            <div className="flex items-center justify-end -mt-1">
              <button
                type="button"
                onClick={handleForgotPasswordClick}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-1 font-display text-[13px] font-bold text-[#00695C] hover:text-[#004D40] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] whitespace-nowrap"
              >
                <HelpCircle className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                <span>{GTST_AUTH_CONFIG.forgotPasswordLabel}</span>
              </button>
            </div>

            {/* Authenticated Status Banner */}
            {outcome?.status === 'authenticated' && (
              <div
                role="status"
                className="rounded-2xl bg-[#DCF7E6] border border-[#9CE0B6] p-3.5 flex items-start gap-2.5"
              >
                <CheckCircle2
                  className="h-4 w-4 text-[#15803D] shrink-0 mt-0.5"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
                <p className="text-[12.5px] font-semibold leading-relaxed text-[#14532D]">
                  {outcome.message}
                </p>
              </div>
            )}

            {/* Honest Authentication Error / Unconfigured Backend Banner */}
            {outcome && outcome.status !== 'authenticated' && (
              <div
                role="alert"
                className="rounded-2xl bg-[#FFF1F5] border border-[#FBCFE0] p-3.5 flex items-start gap-2.5"
              >
                <AlertCircle
                  className="h-4 w-4 text-[#BE123C] shrink-0 mt-0.5"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
                <p className="text-[12.5px] leading-relaxed text-[#003B31]">
                  {outcome.errorMessage}
                </p>
              </div>
            )}

            {/* Primary Login Button (Full-width Purple Gradient) */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="relative w-full overflow-hidden inline-flex items-center justify-center gap-2 min-h-[52px] px-6 py-3 rounded-full bg-gradient-to-r from-[#00796B] via-[#00695C] to-[#10907F] text-white font-display text-[16px] font-bold tracking-[0.01em] shadow-[0_14px_28px_-10px_rgba(0,105,92,0.65)] transition-all duration-150 hover:brightness-105 active:scale-[0.98] disabled:opacity-65 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-4 top-0 h-1/2 rounded-full bg-gradient-to-b from-white/25 to-transparent"
              />
              {isSubmitting ? (
                <>
                  <Loader2 className="relative h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                  <span className="relative">Signing In...</span>
                </>
              ) : (
                <>
                  <Lock className="relative h-[18px] w-[18px] shrink-0" strokeWidth={2.3} aria-hidden="true" />
                  <span className="relative">{GTST_AUTH_CONFIG.loginButtonLabel}</span>
                </>
              )}
            </button>

            {/* Secondary Button: Open Student Dashboard Preview */}
            {onOpenDashboardPreview && (
              <button
                type="button"
                onClick={onOpenDashboardPreview}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-full bg-[#F2FBF7] border-[1.5px] border-[#B7DFD1] text-[#1B9C8A] font-display text-[14px] font-bold shadow-[0_6px_16px_-10px_rgba(0,105,92,0.3)] transition-colors duration-150 hover:bg-[#E8F9F1] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
              >
                <Monitor className="h-[17px] w-[17px] shrink-0" strokeWidth={2.2} aria-hidden="true" />
                <span>Open Student Dashboard Preview</span>
              </button>
            )}
          </form>

          {/* Sign-Up Link Row with Flanking Hairlines */}
          <div className="mt-5 flex items-center justify-center gap-3">
            <span
              aria-hidden="true"
              className="h-px flex-1 bg-gradient-to-r from-transparent to-[#F2FBF7]"
            />
            <p className="text-[13px] font-medium text-[#1C4A44] whitespace-nowrap">
              {GTST_AUTH_CONFIG.signupPrompt}{' '}
              <button
                type="button"
                onClick={handleSignUpClick}
                className="inline-flex items-center gap-0.5 min-h-[36px] font-display font-extrabold text-[#00695C] hover:text-[#004D40] underline decoration-[#B7DFD1] underline-offset-2 px-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
              >
                <span>{GTST_AUTH_CONFIG.signupLinkLabel}</span>
                <ChevronRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2.6} aria-hidden="true" />
              </button>
            </p>
            <span
              aria-hidden="true"
              className="h-px flex-1 bg-gradient-to-l from-transparent to-[#F2FBF7]"
            />
          </div>

          {/* Security Information Strip */}
          <div className="mt-4 rounded-2xl bg-[#F2FBF7] border border-[#CBE8DC] px-3.5 py-2.5 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 text-[#172B27]">
            <div className="inline-flex items-center gap-1.5 text-[11.5px] font-medium whitespace-nowrap">
              <Lock
                className="h-3.5 w-3.5 text-[#00695C] shrink-0"
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <span>100% in-app HTTPS session.</span>
            </div>

            <span
              aria-hidden="true"
              className="hidden sm:block h-4 w-px bg-[#E8F9F1] shrink-0"
            />

            <div className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-center sm:text-left leading-snug">
              <ShieldCheck
                className="h-4 w-4 text-[#00695C] shrink-0"
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <span>
                Your Aadhaar number and password are never stored locally or logged.
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Subtle Bottom Purple Wave Accent framing the Bottom Navigation */}
      <svg
        viewBox="0 0 440 72"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none relative z-10 -mt-3 h-[56px] sm:h-[68px] w-full"
      >
        <defs>
          <linearGradient id="gtst-login-bottom-wave" x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0%" stopColor="#26A69A" stopOpacity="0.48" />
            <stop offset="50%" stopColor="#B7DFD1" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#00796B" stopOpacity="0.58" />
          </linearGradient>
        </defs>
        <path
          d="M0 24C64 46 138 56 218 42C298 28 366 6 440 20V72H0V24Z"
          fill="url(#gtst-login-bottom-wave)"
        />
        <path
          d="M0 44C82 28 164 56 254 50C330 44 388 26 440 36V72H0V44Z"
          fill="#00897B"
          fillOpacity="0.22"
        />
      </svg>
    </div>
  );
};
