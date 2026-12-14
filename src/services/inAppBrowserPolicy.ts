/**
 * Security policy and domain allowlist for the embedded in-app browser
 * serving GTST+, Beautician Training, and Rangavallika portals.
 *
 * Security guarantees:
 * - Strictly requires HTTPS (blocks http:, javascript:, data:, file:, blob:).
 * - Permits Give Laurels Foundation domains and legitimate subdomains, plus
 *   standard Indian payment/auth redirect hosts when explicitly needed.
 * - Flags unapproved external HTTPS hosts for explicit user confirmation
 *   instead of silently launching an external browser.
 */

export type InAppProgramId =
  | 'gtst-plus'
  | 'beautician-training'
  | 'rangavallika';

export interface InAppBrowserRequest {
  url: string;
  title: string;
  programId:
    | InAppProgramId
    | 'iso-certification'
    | 'gtst-resource'
    | 'gtst-exam-portal';
  /**
   * When set to 'gtst-student-login', opens the GTST+ Student Login view
   * directly inside the embedded browser modal, allowing in-app navigation to
   * Sign Up, Forgot Password, and Student Dashboard with full back-stack support.
   */
  initialView?: 'web' | 'gtst-student-login';
  /**
   * Enables camera, microphone, geolocation, and fullscreen iframe permissions
   * specifically for the official proctored GTST+ Online Exam portal.
   */
  enableExamProctoringPermissions?: boolean;
  /**
   * Protects active exam sessions against accidental Back/Close taps on Android
   * and browser history popstate without silently terminating an examination.
   */
  examSessionProtection?: boolean;
  /**
   * Optional short-lived, single-use launch ticket kept strictly in memory
   * (never placed in URLs, localStorage, or logs) and delivered exclusively via
   * origin-verified postMessage once the exam portal confirms readiness.
   */
  examLaunchHandoff?: {
    ticket: string;
    expiresAt?: string;
    registrationId: string;
    examTitle?: string;
    expectedOrigin: string;
  };
  /**
   * Invoked when the embedded exam portal closes cleanly or completes so the
   * Online Exam tab refreshes authoritative backend status immediately.
   */
  onSessionClose?: (reason: 'user_exit' | 'exam_completed') => void;
  /**
   * When true, surfaces an in-app Download/Save control in the modal top bar
   * for official PDFs (syllabus, study materials, hall ticket, certificate).
   */
  allowInAppDownload?: boolean;
  downloadFileName?: string;
}

/**
 * Canonical in-app browser request for every GTST+ Register Now CTA across the app.
 * Opens the GTST+ Student Login experience inside the embedded mobile browser.
 */
export function createGtstStudentLoginRequest(
  portalLoginUrl?: string,
): InAppBrowserRequest {
  return {
    url: portalLoginUrl ?? 'https://www.givelaurelsfoundation.com/login',
    title: 'GTST+ Student Login',
    programId: 'gtst-plus',
    initialView: 'gtst-student-login',
  };
}

export type InAppUrlDecision =
  | {
      status: 'approved';
      normalizedUrl: string;
      hostname: string;
      category: 'foundation' | 'auth_or_payment' | 'exam_portal';
    }
  | {
      status: 'unapproved_external';
      normalizedUrl: string;
      hostname: string;
      reason: string;
    }
  | {
      status: 'blocked_insecure';
      reason: string;
    };

export const IN_APP_BROWSER_PROGRAM_IDS: readonly InAppProgramId[] = [
  'gtst-plus',
  'beautician-training',
  'rangavallika',
] as const;

/**
 * Primary verified foundation domains permitted inside the embedded browser.
 * Matches exact root domain and legitimate subdomains (e.g. www.beautician.*,
 * rangoli.*, gtst.*).
 */
export const APPROVED_FOUNDATION_DOMAINS: readonly string[] = [
  'givelaurelsfoundation.com',
] as const;

/**
 * Verified GTST+ online examination portal domain permitted strictly in-app
 * without launching Chrome or an external browser.
 */
export const APPROVED_EXAM_PORTAL_DOMAINS: readonly string[] = [
  '13.235.49.247.sslip.io',
] as const;

/**
 * Legitimate authentication and payment redirect domains permitted during
 * portal registration/login/checkout flows without exposing app secrets.
 */
export const APPROVED_FLOW_REDIRECT_DOMAINS: readonly string[] = [
  'accounts.google.com',
  'checkout.razorpay.com',
  'api.razorpay.com',
  'payments.cashfree.com',
  'secure.payu.in',
  'payu.in',
  'supabase.co',
] as const;

function hostnameMatchesDomain(hostname: string, domain: string): boolean {
  const lowerHost = hostname.toLowerCase();
  const lowerDomain = domain.toLowerCase();
  return lowerHost === lowerDomain || lowerHost.endsWith(`.${lowerDomain}`);
}

/**
 * Returns true only for the three designated programs that must open inside
 * the embedded in-app browser (GTST+, Beautician Training, Rangavallika).
 */
export function isInAppBrowserProgram(
  programId: string,
): programId is InAppProgramId {
  return (IN_APP_BROWSER_PROGRAM_IDS as readonly string[]).includes(programId);
}

/**
 * Validates any candidate URL before loading it in the embedded browser.
 * Enforces HTTPS-only, rejects local/file/script schemes, and classifies
 * approved foundation/flow domains vs. unapproved external domains.
 */
const SAFE_BUNDLED_PDF_PATH_REGEX = /^\/assets\/[a-zA-Z0-9/_-]+\.pdf$/i;

export function isBundledLocalPdfAsset(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  return (
    SAFE_BUNDLED_PDF_PATH_REGEX.test(trimmed) &&
    !trimmed.includes('..') &&
    !trimmed.includes('//')
  );
}

export function validateInAppBrowserUrl(rawUrl: string): InAppUrlDecision {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return {
      status: 'blocked_insecure',
      reason: 'No destination URL was provided.',
    };
  }

  // Permit strictly validated bundled first-party PDF documents inside the app
  if (isBundledLocalPdfAsset(trimmed)) {
    return {
      status: 'approved',
      normalizedUrl: trimmed,
      hostname: 'Give Laurels Foundation · Official PDF',
      category: 'foundation',
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      status: 'blocked_insecure',
      reason: 'The destination link is not a valid web address.',
    };
  }

  if (parsed.protocol !== 'https:') {
    return {
      status: 'blocked_insecure',
      reason:
        'Only secure HTTPS websites are permitted inside the Give Laurels Foundation app.',
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (
    !hostname ||
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '::1' ||
    hostname.endsWith('.local')
  ) {
    return {
      status: 'blocked_insecure',
      reason: 'Local or private network addresses cannot be opened in-app.',
    };
  }

  if (
    APPROVED_FOUNDATION_DOMAINS.some((domain) =>
      hostnameMatchesDomain(hostname, domain),
    )
  ) {
    return {
      status: 'approved',
      normalizedUrl: parsed.toString(),
      hostname,
      category: 'foundation',
    };
  }

  if (
    APPROVED_EXAM_PORTAL_DOMAINS.some((domain) =>
      hostnameMatchesDomain(hostname, domain),
    )
  ) {
    return {
      status: 'approved',
      normalizedUrl: parsed.toString(),
      hostname,
      category: 'exam_portal',
    };
  }

  if (
    APPROVED_FLOW_REDIRECT_DOMAINS.some((domain) =>
      hostnameMatchesDomain(hostname, domain),
    )
  ) {
    return {
      status: 'approved',
      normalizedUrl: parsed.toString(),
      hostname,
      category: 'auth_or_payment',
    };
  }

  return {
    status: 'unapproved_external',
    normalizedUrl: parsed.toString(),
    hostname,
    reason: `This link points to an external domain (${hostname}) outside the verified Give Laurels Foundation portals.`,
  };
}
