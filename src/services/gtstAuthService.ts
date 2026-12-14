import { GTST_AUTH_CONFIG } from '../data/gtstAuth.ts';
import { resolveProductionHttpsAssetUrl } from '../data/isoCertifications.ts';
import { validateInAppBrowserUrl } from './inAppBrowserPolicy.ts';

export interface GtstLoginCredentials {
  aadhaar: string;
  password: string;
}

export interface GtstLoginValidationErrors {
  aadhaar?: string;
  password?: string;
}

export type GtstLoginOutcome =
  | {
      status: 'authenticated';
      message: string;
      dashboardUrl?: string;
      accessToken?: string;
      rawProfilePayload?: unknown;
    }
  | {
      status: 'invalid_credentials';
      errorMessage: string;
    }
  | {
      status: 'rate_limited';
      errorMessage: string;
    }
  | {
      status: 'backend_not_configured';
      errorMessage: string;
    }
  | {
      status: 'error';
      errorMessage: string;
    };

export interface SubmitGtstLoginOptions {
  loginApiUrl?: string;
  dashboardUrl?: string;
}

export interface GtstSignupFormInput {
  fullName: string;
  dob: string;
  aadhaar: string;
  mobile: string;
}

export interface GtstSignupValidationErrors {
  fullName?: string;
  dob?: string;
  aadhaar?: string;
  mobile?: string;
}

export type GtstOtpSendOutcome =
  | {
      status: 'sent';
      message: string;
      resendAfterSeconds: number;
    }
  | {
      status: 'rate_limited';
      errorMessage: string;
      retryAfterSeconds?: number;
    }
  | {
      status: 'backend_not_configured';
      errorMessage: string;
    }
  | {
      status: 'error';
      errorMessage: string;
    };

export type GtstOtpVerifyOutcome =
  | {
      status: 'verified';
      message: string;
      verificationToken?: string;
    }
  | {
      status: 'invalid_or_expired';
      errorMessage: string;
    }
  | {
      status: 'rate_limited';
      errorMessage: string;
    }
  | {
      status: 'backend_not_configured';
      errorMessage: string;
    }
  | {
      status: 'error';
      errorMessage: string;
    };

export type GtstCreateAccountOutcome =
  | {
      status: 'created';
      message: string;
      loginUrl?: string;
    }
  | {
      status: 'mobile_not_verified';
      errorMessage: string;
    }
  | {
      status: 'backend_not_configured';
      errorMessage: string;
    }
  | {
      status: 'error';
      errorMessage: string;
    };

/**
 * Strips all non-numeric characters (spaces, letters, punctuation) and caps
 * length to 12 digits for Aadhaar input handling.
 */
export function sanitizeAadhaarDigits(rawValue: string): string {
  return rawValue.replace(/\D/g, '').slice(0, 12);
}

/**
 * Formats an Aadhaar digit string into 4-4-4 groups.
 * When masked is true, conceals all leading digits except the final 4 digits
 * so full Aadhaar numbers remain protected from shoulder-surfing on mobile.
 */
export function formatAadhaarDisplay(
  digitsInput: string,
  masked: boolean,
): string {
  const digits = sanitizeAadhaarDigits(digitsInput);
  if (!digits) return '';

  const chars = digits.split('');
  if (masked && digits.length > 4) {
    for (let i = 0; i < digits.length - 4; i += 1) {
      chars[i] = '•';
    }
  }

  const grouped: string[] = [];
  for (let i = 0; i < chars.length; i += 4) {
    grouped.push(chars.slice(i, i + 4).join(''));
  }
  return grouped.join(' ');
}

/**
 * Automatically inserts DD/MM/YYYY date separators as the student types digits.
 * Caps input at 8 numeric digits (DDMMYYYY).
 */
export function formatDobAutoSlashes(rawValue: string): string {
  const digits = rawValue.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

/**
 * Parses a strict DD/MM/YYYY string and confirms it represents a real calendar
 * date (catching invalid days such as 31/02/2012 or 29/02/2011).
 */
export function parseStrictDob(
  dobStr: string,
): { day: number; month: number; year: number } | null {
  const trimmed = dobStr.trim();
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1900) {
    return null;
  }

  const candidate = new Date(Date.UTC(year, month - 1, day));
  if (
    candidate.getUTCFullYear() !== year ||
    candidate.getUTCMonth() !== month - 1 ||
    candidate.getUTCDate() !== day
  ) {
    return null;
  }

  return { day, month, year };
}

/**
 * Computes exact student age in completed years relative to today's date.
 */
export function calculateAgeYears(
  dob: { day: number; month: number; year: number },
  today: Date = new Date(),
): number {
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1;
  const currentDay = today.getDate();

  let age = currentYear - dob.year;
  if (
    currentMonth < dob.month ||
    (currentMonth === dob.month && currentDay < dob.day)
  ) {
    age -= 1;
  }
  return age;
}

/**
 * Validates Date of Birth (DD/MM/YYYY), rejects invalid or future dates,
 * and enforces the GTST+ age eligibility window of 8–20 years.
 * Never echoes the date of birth inside returned error messages.
 */
export function validateStudentDob(
  dobStr: string,
  today: Date = new Date(),
): string | undefined {
  const trimmed = dobStr.trim();
  if (!trimmed) {
    return 'Please enter your Date of Birth (DD/MM/YYYY).';
  }

  const parsed = parseStrictDob(trimmed);
  if (!parsed) {
    return 'Please enter a valid Date of Birth in DD/MM/YYYY format.';
  }

  const dobDate = new Date(parsed.year, parsed.month - 1, parsed.day);
  const startOfToday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  if (dobDate.getTime() > startOfToday.getTime()) {
    return 'Date of Birth cannot be in the future.';
  }

  const age = calculateAgeYears(parsed, today);
  if (
    age < GTST_AUTH_CONFIG.minAgeYears ||
    age > GTST_AUTH_CONFIG.maxAgeYears
  ) {
    return `Student must be aged ${GTST_AUTH_CONFIG.minAgeYears}–${GTST_AUTH_CONFIG.maxAgeYears} years to register.`;
  }

  return undefined;
}

/**
 * Strips non-digit characters and limits to 10 digits for Indian mobile input.
 */
export function sanitizeIndianMobileDigits(rawValue: string): string {
  return rawValue.replace(/\D/g, '').slice(0, 10);
}

/**
 * Validates a 10-digit Indian mobile number (+91) without altering the submitted number.
 * Rejects alphabetic characters, invalid lengths, and non-Indian leading digits.
 */
export function validateIndianMobile(rawMobile: string): string | undefined {
  const trimmed = rawMobile.trim();
  if (!trimmed) {
    return 'Please enter your 10-digit mobile number.';
  }
  if (/[^0-9]/.test(trimmed)) {
    return 'Mobile number must contain digits only.';
  }
  if (trimmed.length !== 10) {
    return 'Please enter a valid 10-digit Indian mobile number.';
  }
  if (!/^[6-9]\d{9}$/.test(trimmed)) {
    return 'Indian mobile numbers must start with 6, 7, 8, or 9.';
  }
  return undefined;
}

/**
 * Validates Aadhaar Number (exactly 12 digits after stripping permitted spaces,
 * rejecting alphabetic characters) and Password (non-empty).
 * Never includes Aadhaar digits or password text in returned error strings.
 */
export function validateGtstLoginInput(
  rawAadhaar: string,
  password: string,
): GtstLoginValidationErrors {
  const errors: GtstLoginValidationErrors = {};

  if (/[a-zA-Z]/.test(rawAadhaar)) {
    errors.aadhaar = 'Aadhaar number must contain digits only.';
  } else {
    const digitsOnly = rawAadhaar.replace(/\s+/g, '');
    if (!digitsOnly) {
      errors.aadhaar = 'Please enter your 12-digit Aadhaar number.';
    } else if (!/^\d+$/.test(digitsOnly)) {
      errors.aadhaar = 'Aadhaar number must contain digits only.';
    } else if (digitsOnly.length !== 12) {
      errors.aadhaar = 'Aadhaar number must be exactly 12 digits.';
    }
  }

  if (!password || password.length === 0) {
    errors.password = 'Please enter your password.';
  }

  return errors;
}

/**
 * Validates all four Create Account registration fields (Full Name, Date of Birth,
 * Aadhaar Number, Mobile Number) without echoing sensitive values in error text.
 */
export function validateGtstSignupInput(
  input: GtstSignupFormInput,
  today: Date = new Date(),
): GtstSignupValidationErrors {
  const errors: GtstSignupValidationErrors = {};

  const fullName = input.fullName.trim();
  if (!fullName) {
    errors.fullName = 'Please enter your full name as per Aadhaar.';
  } else if (fullName.length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  } else if (fullName.length > 120) {
    errors.fullName = 'Full name must be under 120 characters.';
  }

  const dobError = validateStudentDob(input.dob, today);
  if (dobError) {
    errors.dob = dobError;
  }

  const aadhaarErrors = validateGtstLoginInput(input.aadhaar, 'non-empty');
  if (aadhaarErrors.aadhaar) {
    errors.aadhaar = aadhaarErrors.aadhaar;
  }

  const mobileError = validateIndianMobile(input.mobile);
  if (mobileError) {
    errors.mobile = mobileError;
  }

  return errors;
}

/**
 * Submits GTST+ student credentials securely over HTTPS POST to the configured
 * existing authentication backend endpoint.
 *
 * Security guarantees:
 * - Strictly requires HTTPS (never submits over HTTP or localhost).
 * - Sends credentials only in the JSON POST body (never in URLs or logs).
 * - Uses credentials: 'include' to preserve website session cookies.
 * - Never fakes a successful login when no authentication API is configured.
 * - Validates any backend-returned dashboard URL against the in-app allowlist.
 */
export async function submitGtstStudentLogin(
  credentials: GtstLoginCredentials,
  options: SubmitGtstLoginOptions = {},
): Promise<GtstLoginOutcome> {
  const validationErrors = validateGtstLoginInput(
    credentials.aadhaar,
    credentials.password,
  );
  if (validationErrors.aadhaar || validationErrors.password) {
    return {
      status: 'error',
      errorMessage:
        validationErrors.aadhaar ??
        validationErrors.password ??
        'Please check your Aadhaar number and password.',
    };
  }

  const endpointCandidate =
    options.loginApiUrl !== undefined
      ? options.loginApiUrl
      : GTST_AUTH_CONFIG.loginApiUrl;
  const verifiedEndpoint = resolveProductionHttpsAssetUrl(endpointCandidate);

  if (!verifiedEndpoint) {
    return {
      status: 'backend_not_configured',
      errorMessage:
        'The GTST+ student authentication backend URL (VITE_GTST_LOGIN_API_URL) is not configured in this app build yet. Your credentials were not stored or transmitted. If you are a new student, tap Sign Up below to open Create Account.',
    };
  }

  const normalizedAadhaar = sanitizeAadhaarDigits(credentials.aadhaar);

  try {
    const response = await fetch(verifiedEndpoint, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        aadhaar: normalizedAadhaar,
        password: credentials.password,
      }),
    });

    if (response.status === 401 || response.status === 403) {
      return {
        status: 'invalid_credentials',
        errorMessage:
          'Invalid Aadhaar number or password. Remember your Date of Birth (DD/MM/YYYY) is your default password unless you set a custom password.',
      };
    }

    if (response.status === 429) {
      return {
        status: 'rate_limited',
        errorMessage:
          'Too many login attempts. Please wait a few minutes and try again.',
      };
    }

    if (!response.ok) {
      return {
        status: 'error',
        errorMessage: `Unable to sign in right now (server status ${response.status}). Please try again shortly.`,
      };
    }

    let resolvedDashboardUrl = resolveProductionHttpsAssetUrl(
      options.dashboardUrl !== undefined
        ? options.dashboardUrl
        : GTST_AUTH_CONFIG.dashboardUrl,
    );

    let accessToken: string | undefined;
    let rawProfilePayload: unknown;

    try {
      const data = (await response.json()) as {
        dashboardUrl?: unknown;
        redirectUrl?: unknown;
        accessToken?: unknown;
        token?: unknown;
        student?: unknown;
        profile?: unknown;
      };
      const candidateUrl =
        typeof data.dashboardUrl === 'string'
          ? data.dashboardUrl
          : typeof data.redirectUrl === 'string'
            ? data.redirectUrl
            : undefined;
      if (candidateUrl) {
        const decision = validateInAppBrowserUrl(candidateUrl);
        if (decision.status === 'approved') {
          resolvedDashboardUrl = decision.normalizedUrl;
        }
      }
      if (typeof data.accessToken === 'string' && data.accessToken.trim()) {
        accessToken = data.accessToken.trim();
      } else if (typeof data.token === 'string' && data.token.trim()) {
        accessToken = data.token.trim();
      }
      rawProfilePayload = data;
    } catch {
      // Non-JSON 2xx responses still count as confirmed authentication (cookie session)
    }

    return {
      status: 'authenticated',
      message: 'Login successful. Opening your GTST+ student dashboard...',
      dashboardUrl: resolvedDashboardUrl,
      accessToken,
      rawProfilePayload,
    };
  } catch {
    return {
      status: 'error',
      errorMessage:
        'Unable to reach the GTST+ authentication server. Please check your internet connection and try again.',
    };
  }
}

/**
 * Requests an SMS OTP from the existing verified HTTPS backend OTP endpoint.
 * Never simulates OTP delivery or invents an OTP code when unconfigured.
 */
export async function requestGtstSignupOtp(
  mobile: string,
  options: { sendOtpApiUrl?: string } = {},
): Promise<GtstOtpSendOutcome> {
  const mobileError = validateIndianMobile(mobile);
  if (mobileError) {
    return { status: 'error', errorMessage: mobileError };
  }

  const endpointCandidate =
    options.sendOtpApiUrl !== undefined
      ? options.sendOtpApiUrl
      : GTST_AUTH_CONFIG.sendOtpApiUrl;
  const verifiedEndpoint = resolveProductionHttpsAssetUrl(endpointCandidate);

  if (!verifiedEndpoint) {
    return {
      status: 'backend_not_configured',
      errorMessage:
        'The GTST+ SMS OTP backend endpoint (VITE_GTST_SEND_OTP_API_URL) is not configured in this build yet. No SMS was sent and OTP verification cannot be bypassed.',
    };
  }

  try {
    const response = await fetch(verifiedEndpoint, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        countryCode: GTST_AUTH_CONFIG.mobileCountryCode,
        mobile: mobile.trim(),
      }),
    });

    if (response.status === 429) {
      let retryAfterSeconds: number | undefined;
      const retryHeader = response.headers.get('Retry-After');
      if (retryHeader && /^\d+$/.test(retryHeader.trim())) {
        retryAfterSeconds = Number(retryHeader.trim());
      }
      return {
        status: 'rate_limited',
        errorMessage:
          'Too many OTP requests. Please wait before requesting another SMS OTP.',
        retryAfterSeconds,
      };
    }

    if (!response.ok) {
      return {
        status: 'error',
        errorMessage: `Unable to send OTP right now (server status ${response.status}). Please try again.`,
      };
    }

    let resendAfterSeconds = 60;
    try {
      const data = (await response.json()) as {
        resendAfterSeconds?: unknown;
        expiresInSeconds?: unknown;
      };
      if (
        typeof data.resendAfterSeconds === 'number' &&
        data.resendAfterSeconds > 0
      ) {
        resendAfterSeconds = Math.floor(data.resendAfterSeconds);
      }
    } catch {
      // Default cooldown applies if backend does not specify a custom value
    }

    return {
      status: 'sent',
      message: 'OTP sent via SMS. Please enter the verification code below.',
      resendAfterSeconds,
    };
  } catch {
    return {
      status: 'error',
      errorMessage:
        'Network error while requesting OTP. Please check your connection and try again.',
    };
  }
}

/**
 * Verifies the user-entered SMS OTP against the existing verified HTTPS backend.
 * Never bypasses backend OTP verification or accepts hardcoded OTP values.
 */
export async function verifyGtstSignupOtp(
  mobile: string,
  otp: string,
  options: { verifyOtpApiUrl?: string } = {},
): Promise<GtstOtpVerifyOutcome> {
  const mobileError = validateIndianMobile(mobile);
  if (mobileError) {
    return { status: 'error', errorMessage: mobileError };
  }

  const cleanedOtp = otp.trim();
  if (!/^\d{4,8}$/.test(cleanedOtp)) {
    return {
      status: 'error',
      errorMessage: 'Please enter the numeric OTP received via SMS.',
    };
  }

  const endpointCandidate =
    options.verifyOtpApiUrl !== undefined
      ? options.verifyOtpApiUrl
      : GTST_AUTH_CONFIG.verifyOtpApiUrl;
  const verifiedEndpoint = resolveProductionHttpsAssetUrl(endpointCandidate);

  if (!verifiedEndpoint) {
    return {
      status: 'backend_not_configured',
      errorMessage:
        'The GTST+ OTP verification backend endpoint (VITE_GTST_VERIFY_OTP_API_URL) is not configured in this build yet. Mobile verification cannot be completed without backend confirmation.',
    };
  }

  try {
    const response = await fetch(verifiedEndpoint, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        countryCode: GTST_AUTH_CONFIG.mobileCountryCode,
        mobile: mobile.trim(),
        otp: cleanedOtp,
      }),
    });

    if (response.status === 400 || response.status === 401 || response.status === 422) {
      return {
        status: 'invalid_or_expired',
        errorMessage:
          'Invalid or expired OTP. Please check the code or request a new OTP.',
      };
    }

    if (response.status === 429) {
      return {
        status: 'rate_limited',
        errorMessage:
          'Too many OTP verification attempts. Please request a fresh OTP after waiting.',
      };
    }

    if (!response.ok) {
      return {
        status: 'error',
        errorMessage: `Unable to verify OTP right now (server status ${response.status}). Please try again.`,
      };
    }

    let verificationToken: string | undefined;
    try {
      const data = (await response.json()) as { verificationToken?: unknown };
      if (typeof data.verificationToken === 'string') {
        verificationToken = data.verificationToken;
      }
    } catch {
      // Cookie/session-based verification without body token is supported
    }

    return {
      status: 'verified',
      message: 'Mobile number verified successfully.',
      verificationToken,
    };
  } catch {
    return {
      status: 'error',
      errorMessage:
        'Network error while verifying OTP. Please check your connection and retry.',
    };
  }
}

/**
 * Submits the GTST+ Create Account registration payload over HTTPS POST after
 * backend mobile OTP verification has been confirmed.
 * Never creates a fake successful account or bypasses mobile verification.
 */
export async function submitGtstCreateAccount(
  payload: GtstSignupFormInput & {
    mobileVerified: boolean;
    verificationToken?: string;
  },
  options: { signupApiUrl?: string; today?: Date } = {},
): Promise<GtstCreateAccountOutcome> {
  if (!payload.mobileVerified) {
    return {
      status: 'mobile_not_verified',
      errorMessage:
        'Please verify your mobile number via OTP before creating your account.',
    };
  }

  const validationErrors = validateGtstSignupInput(payload, options.today);
  const firstError =
    validationErrors.fullName ??
    validationErrors.dob ??
    validationErrors.aadhaar ??
    validationErrors.mobile;
  if (firstError) {
    return { status: 'error', errorMessage: firstError };
  }

  const endpointCandidate =
    options.signupApiUrl !== undefined
      ? options.signupApiUrl
      : GTST_AUTH_CONFIG.signupApiUrl;
  const verifiedEndpoint = resolveProductionHttpsAssetUrl(endpointCandidate);

  if (!verifiedEndpoint) {
    return {
      status: 'backend_not_configured',
      errorMessage:
        'The GTST+ account creation backend endpoint (VITE_GTST_SIGNUP_API_URL) is not configured in this build yet. Your details were not stored or submitted.',
    };
  }

  try {
    const response = await fetch(verifiedEndpoint, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        fullName: payload.fullName.trim(),
        dob: payload.dob.trim(),
        aadhaar: sanitizeAadhaarDigits(payload.aadhaar),
        countryCode: GTST_AUTH_CONFIG.mobileCountryCode,
        mobile: payload.mobile.trim(),
        verificationToken: payload.verificationToken,
      }),
    });

    if (!response.ok) {
      return {
        status: 'error',
        errorMessage: `Unable to create account right now (server status ${response.status}). Please review your details and try again.`,
      };
    }

    return {
      status: 'created',
      message:
        'Account created successfully! You can now sign in on the Student Login page using your Aadhaar number and Date of Birth (DD/MM/YYYY) as your default password.',
      loginUrl: GTST_AUTH_CONFIG.loginUrl,
    };
  } catch {
    return {
      status: 'error',
      errorMessage:
        'Network error while creating your account. Please check your internet connection and retry.',
    };
  }
}

/* -------------------------------------------------------------------------- */
/*  GTST+ Forgot Password Flow (Step 1: Details, Step 2: OTP, Step 3: Reset)  */
/* -------------------------------------------------------------------------- */

export interface GtstForgotDetailsErrors {
  aadhaar?: string;
  mobile?: string;
}

export interface GtstResetPasswordErrors {
  newPassword?: string;
  confirmPassword?: string;
}

export type GtstForgotOtpSendOutcome =
  | {
      status: 'sent';
      message: string;
      resendAfterSeconds: number;
    }
  | {
      status: 'mismatch';
      errorMessage: string;
    }
  | {
      status: 'rate_limited';
      errorMessage: string;
      retryAfterSeconds?: number;
    }
  | {
      status: 'backend_not_configured';
      errorMessage: string;
    }
  | {
      status: 'error';
      errorMessage: string;
    };

export type GtstForgotOtpVerifyOutcome =
  | {
      status: 'verified';
      message: string;
      resetToken?: string;
    }
  | {
      status: 'expired';
      errorMessage: string;
    }
  | {
      status: 'invalid_otp';
      errorMessage: string;
    }
  | {
      status: 'rate_limited';
      errorMessage: string;
    }
  | {
      status: 'backend_not_configured';
      errorMessage: string;
    }
  | {
      status: 'error';
      errorMessage: string;
    };

export type GtstPasswordResetOutcome =
  | {
      status: 'reset_success';
      message: string;
    }
  | {
      status: 'otp_not_verified';
      errorMessage: string;
    }
  | {
      status: 'backend_not_configured';
      errorMessage: string;
    }
  | {
      status: 'error';
      errorMessage: string;
    };

/**
 * Masks an Indian 10-digit mobile number for Step 2 display (e.g. "+91 ••••• ••942")
 * so full phone numbers are never unnecessarily exposed on screen.
 */
export function maskIndianMobileDisplay(rawMobile: string): string {
  const digits = sanitizeIndianMobileDigits(rawMobile);
  if (digits.length < 4) {
    return `${GTST_AUTH_CONFIG.mobileCountryCode} ••••• •••••`;
  }
  const lastThree = digits.slice(-3);
  return `${GTST_AUTH_CONFIG.mobileCountryCode} ••••• ••${lastThree}`;
}

/**
 * Validates Step 1 Forgot Password inputs (12-digit Aadhaar + 10-digit Indian mobile).
 */
export function validateGtstForgotDetails(
  rawAadhaar: string,
  rawMobile: string,
): GtstForgotDetailsErrors {
  const errors: GtstForgotDetailsErrors = {};

  const aadhaarErrors = validateGtstLoginInput(rawAadhaar, 'non-empty');
  if (aadhaarErrors.aadhaar) {
    errors.aadhaar = aadhaarErrors.aadhaar;
  }

  const mobileError = validateIndianMobile(rawMobile);
  if (mobileError) {
    errors.mobile = mobileError;
  }

  return errors;
}

/**
 * Validates Step 3 New Password & Confirm New Password inputs against a strong
 * student password policy without echoing password characters in errors.
 */
export function validateGtstResetPasswords(
  newPassword: string,
  confirmPassword: string,
): GtstResetPasswordErrors {
  const errors: GtstResetPasswordErrors = {};

  if (!newPassword || newPassword.length === 0) {
    errors.newPassword = 'Please enter a new password.';
  } else if (newPassword.length < 8) {
    errors.newPassword = 'Password must be at least 8 characters long.';
  } else if (newPassword.length > 128) {
    errors.newPassword = 'Password must be under 128 characters.';
  } else if (!/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
    errors.newPassword =
      'Password must include at least one letter and one number.';
  }

  if (!confirmPassword || confirmPassword.length === 0) {
    errors.confirmPassword = 'Please confirm your new password.';
  } else if (newPassword !== confirmPassword) {
    errors.confirmPassword = 'New password and confirm password do not match.';
  }

  return errors;
}

/**
 * Step 1: Verifies Aadhaar + registered mobile match via the existing HTTPS
 * backend and dispatches an SMS OTP.
 *
 * Privacy & security guarantees:
 * - On 400/401/404 mismatch, returns a generic privacy-conscious error that
 *   NEVER reveals whether a given Aadhaar number has an account.
 * - Never fakes OTP delivery when backend endpoint is unconfigured.
 * - Never logs Aadhaar or mobile numbers or places them in URLs.
 */
export async function requestGtstForgotPasswordOtp(
  input: { aadhaar: string; mobile: string },
  options: { forgotOtpSendApiUrl?: string } = {},
): Promise<GtstForgotOtpSendOutcome> {
  const errors = validateGtstForgotDetails(input.aadhaar, input.mobile);
  const firstError = errors.aadhaar ?? errors.mobile;
  if (firstError) {
    return { status: 'error', errorMessage: firstError };
  }

  const endpointCandidate =
    options.forgotOtpSendApiUrl !== undefined
      ? options.forgotOtpSendApiUrl
      : GTST_AUTH_CONFIG.forgotOtpSendApiUrl;
  const verifiedEndpoint = resolveProductionHttpsAssetUrl(endpointCandidate);

  if (!verifiedEndpoint) {
    return {
      status: 'backend_not_configured',
      errorMessage:
        'The GTST+ Forgot Password OTP backend endpoint (VITE_GTST_FORGOT_OTP_SEND_API_URL) is not configured in this app build yet. No OTP was sent and your details were not stored.',
    };
  }

  try {
    const response = await fetch(verifiedEndpoint, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        aadhaar: sanitizeAadhaarDigits(input.aadhaar),
        countryCode: GTST_AUTH_CONFIG.mobileCountryCode,
        mobile: input.mobile.trim(),
      }),
    });

    if (
      response.status === 400 ||
      response.status === 401 ||
      response.status === 404
    ) {
      return {
        status: 'mismatch',
        errorMessage:
          'We could not verify those details. Please check your Aadhaar number and registered mobile number and try again.',
      };
    }

    if (response.status === 429) {
      let retryAfterSeconds: number | undefined;
      const retryHeader = response.headers.get('Retry-After');
      if (retryHeader && /^\d+$/.test(retryHeader.trim())) {
        retryAfterSeconds = Number(retryHeader.trim());
      }
      return {
        status: 'rate_limited',
        errorMessage:
          'Too many OTP requests. Please wait before requesting another OTP.',
        retryAfterSeconds,
      };
    }

    if (!response.ok) {
      return {
        status: 'error',
        errorMessage: `Unable to send OTP right now (server status ${response.status}). Please try again shortly.`,
      };
    }

    let resendAfterSeconds = 60;
    try {
      const data = (await response.json()) as { resendAfterSeconds?: unknown };
      if (
        typeof data.resendAfterSeconds === 'number' &&
        data.resendAfterSeconds > 0
      ) {
        resendAfterSeconds = Math.floor(data.resendAfterSeconds);
      }
    } catch {
      // Fall back to default cooldown if server omits resendAfterSeconds
    }

    return {
      status: 'sent',
      message:
        'OTP sent successfully to your registered mobile number. Enter the code below to continue.',
      resendAfterSeconds,
    };
  } catch {
    return {
      status: 'error',
      errorMessage:
        'Network error while sending OTP. Please check your internet connection and try again.',
    };
  }
}

/**
 * Step 2: Verifies the Forgot Password OTP strictly on the HTTPS backend.
 * Never accepts frontend-only OTP verification.
 */
export async function verifyGtstForgotPasswordOtp(
  input: { aadhaar: string; mobile: string; otp: string },
  options: { forgotOtpVerifyApiUrl?: string } = {},
): Promise<GtstForgotOtpVerifyOutcome> {
  const detailsErrors = validateGtstForgotDetails(input.aadhaar, input.mobile);
  const firstDetailError = detailsErrors.aadhaar ?? detailsErrors.mobile;
  if (firstDetailError) {
    return { status: 'error', errorMessage: firstDetailError };
  }

  const cleanedOtp = input.otp.trim();
  if (!/^\d{4,8}$/.test(cleanedOtp)) {
    return {
      status: 'invalid_otp',
      errorMessage: 'Please enter the numeric OTP sent to your mobile number.',
    };
  }

  const endpointCandidate =
    options.forgotOtpVerifyApiUrl !== undefined
      ? options.forgotOtpVerifyApiUrl
      : GTST_AUTH_CONFIG.forgotOtpVerifyApiUrl;
  const verifiedEndpoint = resolveProductionHttpsAssetUrl(endpointCandidate);

  if (!verifiedEndpoint) {
    return {
      status: 'backend_not_configured',
      errorMessage:
        'The GTST+ Forgot Password OTP verification endpoint (VITE_GTST_FORGOT_OTP_VERIFY_API_URL) is not configured in this build yet.',
    };
  }

  try {
    const response = await fetch(verifiedEndpoint, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        aadhaar: sanitizeAadhaarDigits(input.aadhaar),
        countryCode: GTST_AUTH_CONFIG.mobileCountryCode,
        mobile: input.mobile.trim(),
        otp: cleanedOtp,
      }),
    });

    if (response.status === 410) {
      return {
        status: 'expired',
        errorMessage:
          'This OTP has expired. Please tap Resend OTP to receive a new code.',
      };
    }

    if (
      response.status === 400 ||
      response.status === 401 ||
      response.status === 422
    ) {
      let isExpired = false;
      try {
        const body = (await response.json()) as {
          code?: unknown;
          expired?: unknown;
          message?: unknown;
        };
        if (
          body.expired === true ||
          body.code === 'OTP_EXPIRED' ||
          (typeof body.message === 'string' &&
            /expired/i.test(body.message))
        ) {
          isExpired = true;
        }
      } catch {
        // Ignore non-JSON error body
      }

      if (isExpired) {
        return {
          status: 'expired',
          errorMessage:
            'This OTP has expired. Please tap Resend OTP to receive a new code.',
        };
      }

      return {
        status: 'invalid_otp',
        errorMessage:
          'Incorrect OTP. Please double-check the SMS code and try again.',
      };
    }

    if (response.status === 429) {
      return {
        status: 'rate_limited',
        errorMessage:
          'Too many failed OTP attempts. Please wait and request a new OTP.',
      };
    }

    if (!response.ok) {
      return {
        status: 'error',
        errorMessage: `Unable to verify OTP right now (server status ${response.status}). Please try again.`,
      };
    }

    let resetToken: string | undefined;
    try {
      const data = (await response.json()) as { resetToken?: unknown };
      if (typeof data.resetToken === 'string') {
        resetToken = data.resetToken;
      }
    } catch {
      // Session-cookie-backed verification without body token is supported
    }

    return {
      status: 'verified',
      message: 'OTP verified. You can now set a new password.',
      resetToken,
    };
  } catch {
    return {
      status: 'error',
      errorMessage:
        'Network error while verifying OTP. Please check your connection and try again.',
    };
  }
}

/**
 * Step 3: Submits the new password over HTTPS POST only after server-side OTP
 * verification has succeeded. Password hashing occurs exclusively on the backend.
 */
export async function submitGtstPasswordReset(
  input: {
    aadhaar: string;
    mobile: string;
    newPassword: string;
    confirmPassword: string;
    otpVerified: boolean;
    resetToken?: string;
  },
  options: { resetPasswordApiUrl?: string } = {},
): Promise<GtstPasswordResetOutcome> {
  if (!input.otpVerified) {
    return {
      status: 'otp_not_verified',
      errorMessage:
        'Server-side OTP verification is required before resetting your password.',
    };
  }

  const pwErrors = validateGtstResetPasswords(
    input.newPassword,
    input.confirmPassword,
  );
  const firstPwError = pwErrors.newPassword ?? pwErrors.confirmPassword;
  if (firstPwError) {
    return { status: 'error', errorMessage: firstPwError };
  }

  const endpointCandidate =
    options.resetPasswordApiUrl !== undefined
      ? options.resetPasswordApiUrl
      : GTST_AUTH_CONFIG.resetPasswordApiUrl;
  const verifiedEndpoint = resolveProductionHttpsAssetUrl(endpointCandidate);

  if (!verifiedEndpoint) {
    return {
      status: 'backend_not_configured',
      errorMessage:
        'The GTST+ password reset endpoint (VITE_GTST_RESET_PASSWORD_API_URL) is not configured in this build yet. Your password was not changed.',
    };
  }

  try {
    const response = await fetch(verifiedEndpoint, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        aadhaar: sanitizeAadhaarDigits(input.aadhaar),
        countryCode: GTST_AUTH_CONFIG.mobileCountryCode,
        mobile: input.mobile.trim(),
        newPassword: input.newPassword,
        resetToken: input.resetToken,
      }),
    });

    if (response.status === 401 || response.status === 403) {
      return {
        status: 'otp_not_verified',
        errorMessage:
          'Your OTP verification session has expired. Please restart OTP verification.',
      };
    }

    if (!response.ok) {
      return {
        status: 'error',
        errorMessage: `Unable to reset password right now (server status ${response.status}). Please try again.`,
      };
    }

    return {
      status: 'reset_success',
      message:
        'Your GTST+ password has been updated. Sign in with your Aadhaar number and new password.',
    };
  } catch {
    return {
      status: 'error',
      errorMessage:
        'Network error while resetting password. Please check your connection and retry.',
    };
  }
}

