import { GTST_AUTH_CONFIG } from '../data/gtstAuth.ts';
import {
  APPROVED_EXAM_PORTAL_DOMAINS,
  APPROVED_FOUNDATION_DOMAINS,
} from './inAppBrowserPolicy.ts';
import type {
  GtstOnlineExamState,
  GtstOnlineExamStatus,
  GtstRegistrationPaymentStatus,
  GtstStudentProfile,
} from './gtstDashboardService.ts';

export type ExamPortalEligibilityBlockCode =
  | 'unauthenticated'
  | 'registration_incomplete'
  | 'payment_unverified'
  | 'ineligible'
  | 'exam_completed';

export type ExamPortalEligibilityDecision =
  | {
      allowed: true;
      eligibilityLabel: string;
    }
  | {
      allowed: false;
      code: ExamPortalEligibilityBlockCode;
      eligibilityLabel: string;
      reason: string;
    };

export interface ExamPortalEligibilityInput {
  isAuthenticated: boolean;
  profile: GtstStudentProfile | null;
  registrationStatus: GtstRegistrationPaymentStatus | null;
  exam: GtstOnlineExamStatus;
  liveState: GtstOnlineExamState;
}

/**
 * Performs the mandatory 5-step pre-launch gate before requesting an exam
 * launch authorization or opening the GTST Main Exam Portal:
 * 1. Valid authenticated student session & registration ID
 * 2. Registration completion status
 * 3. Verified fee payment status (PAID / SUCCESS / EXEMPT)
 * 4. Student exam eligibility flag from backend
 * 5. Active/upcoming/check-in exam schedule window (blocks concluded exams)
 */
export function evaluateExamPortalEligibility({
  isAuthenticated,
  profile,
  registrationStatus,
  exam,
  liveState,
}: ExamPortalEligibilityInput): ExamPortalEligibilityDecision {
  if (!isAuthenticated || !profile?.registrationId?.trim()) {
    return {
      allowed: false,
      code: 'unauthenticated',
      eligibilityLabel: 'Authentication Required',
      reason:
        'Please sign in with your verified GTST+ student account before entering the exam portal.',
    };
  }

  if (registrationStatus && !registrationStatus.registrationComplete) {
    return {
      allowed: false,
      code: 'registration_incomplete',
      eligibilityLabel: 'Registration Incomplete',
      reason:
        'Your GTST+ registration is not marked complete yet. Complete registration before accessing the exam portal.',
    };
  }

  if (
    registrationStatus &&
    registrationStatus.paymentStatus !== 'paid' &&
    registrationStatus.paymentStatus !== 'exempt'
  ) {
    return {
      allowed: false,
      code: 'payment_unverified',
      eligibilityLabel: 'Payment Pending',
      reason:
        'Examination fee payment is not verified as PAID. Only candidates with confirmed payment can enter the GTST Main Exam Portal.',
    };
  }

  if (!exam.eligible) {
    return {
      allowed: false,
      code: 'ineligible',
      eligibilityLabel: 'Not Eligible',
      reason:
        exam.reason ||
        'Your account is currently not marked eligible for this scheduled GTST+ examination.',
    };
  }

  if (liveState === 'completed' || liveState === 'results_published') {
    return {
      allowed: false,
      code: 'exam_completed',
      eligibilityLabel: 'Exam Concluded',
      reason:
        exam.reason ||
        'This examination session has concluded. Check the Results tab once official scores are published.',
    };
  }

  return {
    allowed: true,
    eligibilityLabel:
      registrationStatus?.paymentStatus === 'paid'
        ? 'Eligible · Payment Verified'
        : 'Eligible for Examination',
  };
}

const FORBIDDEN_EXAM_PORTAL_HOSTS = [
  'github.com',
  'www.github.com',
  'raw.githubusercontent.com',
  'gist.github.com',
  'localhost',
  '127.0.0.1',
  '::1',
] as const;

const FORBIDDEN_URL_SECRET_PARAMS = [
  'jwt',
  'token',
  'access_token',
  'id_token',
  'password',
  'pass',
  'aadhaar',
  'aadhar',
  'dob',
  'otp',
  'secret',
  'service_role',
  'api_key',
  'apikey',
] as const;

export type ExamPortalUrlValidation =
  | {
      valid: true;
      normalizedUrl: string;
      origin: string;
      hostname: string;
    }
  | {
      valid: false;
      reason: string;
    };

function isPrivateIpv4Host(hostname: string): boolean {
  return (
    /^10(\.\d{1,3}){3}$/.test(hostname) ||
    /^192\.168(\.\d{1,3}){2}$/.test(hostname) ||
    /^172\.(1[6-9]|2\d|3[01])(\.\d{1,3}){2}$/.test(hostname) ||
    /^169\.254(\.\d{1,3}){2}$/.test(hostname)
  );
}

function hostMatchesAllowedDomain(hostname: string, domain: string): boolean {
  const host = hostname.toLowerCase();
  const target = domain.toLowerCase();
  return host === target || host.endsWith(`.${target}`);
}

/**
 * Strictly validates the deployed GTST Main Exam Portal URL before loading it
 * inside the app WebView:
 * - Enforces HTTPS only
 * - Blocks GitHub repository URLs (never opens github.com as exam portal)
 * - Blocks localhost, loopback, and private RFC1918/link-local hosts
 * - Blocks sensitive credentials/PII/JWTs in URL query or hash parameters
 * - Restricts destination to verified exam portal or foundation HTTPS hosts
 */
export function validateExamPortalLaunchUrl(
  rawUrl: string,
  configuredPortalUrl: string = GTST_AUTH_CONFIG.onlineExamPortalUrl,
): ExamPortalUrlValidation {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return {
      valid: false,
      reason: 'No deployed GTST Main Exam Portal URL is configured.',
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      reason: 'The configured exam portal URL is invalid.',
    };
  }

  if (parsed.protocol !== 'https:') {
    return {
      valid: false,
      reason:
        'Only secure HTTPS exam portal URLs are allowed inside the mobile app.',
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (
    !hostname ||
    hostname.endsWith('.local') ||
    isPrivateIpv4Host(hostname) ||
    FORBIDDEN_EXAM_PORTAL_HOSTS.some((blocked) =>
      hostMatchesAllowedDomain(hostname, blocked),
    )
  ) {
    return {
      valid: false,
      reason:
        'Source repository links and local network addresses cannot be opened as the GTST Exam Portal.',
    };
  }

  // Ensure no permanent JWTs, passwords, Aadhaar, DOB, OTPs, or keys appear in URL params
  const searchKeys = Array.from(parsed.searchParams.keys()).map((k) =>
    k.toLowerCase(),
  );
  const hashLower = parsed.hash.toLowerCase();
  const leakedParam = FORBIDDEN_URL_SECRET_PARAMS.find(
    (param) =>
      searchKeys.includes(param) ||
      hashLower.includes(`${param}=`),
  );
  if (leakedParam) {
    return {
      valid: false,
      reason:
        'Exam launch URL was rejected because sensitive credentials must never be passed in URL parameters.',
    };
  }

  const allowedHosts = new Set<string>([
    ...APPROVED_EXAM_PORTAL_DOMAINS,
    ...APPROVED_FOUNDATION_DOMAINS,
  ]);
  try {
    const configuredHost = new URL(configuredPortalUrl).hostname.toLowerCase();
    if (
      configuredHost &&
      !FORBIDDEN_EXAM_PORTAL_HOSTS.some((blocked) =>
        hostMatchesAllowedDomain(configuredHost, blocked),
      ) &&
      !isPrivateIpv4Host(configuredHost)
    ) {
      allowedHosts.add(configuredHost);
    }
  } catch {
    // Ignore invalid override; fall back to verified allowlist
  }

  const isApproved = Array.from(allowedHosts).some((domain) =>
    hostMatchesAllowedDomain(hostname, domain),
  );
  if (!isApproved) {
    return {
      valid: false,
      reason: `Unverified exam portal host (${hostname}) is not in the approved GTST+ domain allowlist.`,
    };
  }

  return {
    valid: true,
    normalizedUrl: parsed.toString(),
    origin: parsed.origin,
    hostname,
  };
}

/**
 * Verifies exact HTTPS origin equality for cross-window postMessage handoffs
 * and Android WebView permission grants.
 */
export function verifyExamPortalOrigin(
  candidateOrigin: string,
  expectedPortalUrl: string,
): boolean {
  const check = validateExamPortalLaunchUrl(expectedPortalUrl);
  if (!check.valid) return false;
  return candidateOrigin === check.origin;
}

export type ExamLaunchAuthorizationOutcome =
  | {
      status: 'authorized';
      launchUrl: string;
      expectedOrigin: string;
      handoffMode: 'single_use_ticket' | 'portal_session_login';
      ticket?: string;
      expiresAt?: string;
      notice?: string;
    }
  | {
      status: 'unauthorized';
      message: string;
    }
  | {
      status: 'ineligible';
      message: string;
    }
  | {
      status: 'error';
      message: string;
    };

export interface RequestExamLaunchAuthorizationInput {
  profile: GtstStudentProfile;
  exam: GtstOnlineExamStatus;
  accessToken?: string;
  isPreviewMode?: boolean;
  ticketEndpointUrl?: string;
  fetchImpl?: typeof fetch;
}

/**
 * Requests a short-lived, single-use exam launch authorization ticket from the
 * backend before navigating the in-app WebView to the GTST Main Exam Portal.
 *
 * Security guarantees:
 * - Never sends passwords, Aadhaar, DOB, or OTPs in URLs.
 * - Never stores launch tickets in localStorage or sessionStorage.
 * - Rejects unverified or non-HTTPS launch URLs returned by any endpoint.
 * - When VITE_GTST_EXAM_LAUNCH_TICKET_API_URL is not yet deployed, opens the
 *   verified deployed exam portal URL directly inside the in-app WebView so the
 *   exam portal's own authentication remains intact without bypassing security.
 */
export async function requestGtstExamLaunchAuthorization({
  profile,
  exam,
  accessToken,
  isPreviewMode = false,
  ticketEndpointUrl = GTST_AUTH_CONFIG.examLaunchTicketApiUrl,
  fetchImpl = fetch,
}: RequestExamLaunchAuthorizationInput): Promise<ExamLaunchAuthorizationOutcome> {
  const fallbackPortalUrl =
    exam.portalUrl ?? GTST_AUTH_CONFIG.onlineExamPortalUrl;
  const fallbackValidation = validateExamPortalLaunchUrl(fallbackPortalUrl);

  if (!fallbackValidation.valid) {
    return {
      status: 'error',
      message: fallbackValidation.reason,
    };
  }

  // If no backend launch-ticket exchange endpoint is configured yet, do not
  // fabricate a fake ticket or bypass exam portal auth; open the real deployed
  // portal HTTPS origin inside the app WebView so its own auth gates apply.
  if (!ticketEndpointUrl || isPreviewMode) {
    return {
      status: 'authorized',
      launchUrl: fallbackValidation.normalizedUrl,
      expectedOrigin: fallbackValidation.origin,
      handoffMode: 'portal_session_login',
      notice: isPreviewMode
        ? 'Opening verified GTST Main Exam Portal inside the app WebView (single-use ticket exchange activates when live backend endpoints are configured).'
        : 'Opening verified GTST Main Exam Portal inside the app. Single-use ticket SSO activates once VITE_GTST_EXAM_LAUNCH_TICKET_API_URL is deployed.',
    };
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  try {
    const response = await fetchImpl(ticketEndpointUrl, {
      method: 'POST',
      credentials: 'include',
      headers,
      body: JSON.stringify({
        registrationId: profile.registrationId,
        studentClass: profile.studentClass,
        examTitle: exam.examTitle,
        handoffChannel: 'in_app_webview_postmessage',
      }),
    });

    if (response.status === 401) {
      return {
        status: 'unauthorized',
        message: 'Your session has expired. Please log in again to enter the exam.',
      };
    }

    const payload = (await response.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;

    if (
      response.status === 402 ||
      response.status === 403 ||
      response.status === 409 ||
      payload.eligible === false
    ) {
      const serverReason =
        typeof payload.message === 'string' && payload.message.trim()
          ? payload.message.trim()
          : 'You are not currently eligible to enter the GTST Main Exam Portal.';
      return {
        status: 'ineligible',
        message: serverReason,
      };
    }

    if (!response.ok) {
      return {
        status: 'error',
        message:
          typeof payload.message === 'string' && payload.message.trim()
            ? payload.message.trim()
            : `Exam authorization service returned status ${response.status}. Please retry.`,
      };
    }

    const returnedUrl =
      typeof payload.launchUrl === 'string' && payload.launchUrl.trim()
        ? payload.launchUrl.trim()
        : fallbackValidation.normalizedUrl;
    const urlCheck = validateExamPortalLaunchUrl(returnedUrl);
    if (!urlCheck.valid) {
      return {
        status: 'error',
        message: urlCheck.reason,
      };
    }

    const ticket =
      typeof payload.ticket === 'string' && payload.ticket.trim().length >= 16
        ? payload.ticket.trim()
        : undefined;
    const expiresAt =
      typeof payload.expiresAt === 'string' ? payload.expiresAt : undefined;

    return {
      status: 'authorized',
      launchUrl: urlCheck.normalizedUrl,
      expectedOrigin: urlCheck.origin,
      handoffMode: ticket ? 'single_use_ticket' : 'portal_session_login',
      ticket,
      expiresAt,
    };
  } catch {
    return {
      status: 'error',
      message:
        'Unable to reach the exam launch authorization server. Check your internet connection and retry.',
    };
  }
}

interface CapacitorRuntimeWindow extends Window {
  Capacitor?: {
    isNativePlatform?: () => boolean;
    getPlatform?: () => string;
  };
}

/**
 * Returns true when running inside a compiled Capacitor Android WebView.
 * In native Capacitor Android, the exam portal navigates top-level inside the
 * existing Android WebView (allowed by capacitor.config.ts allowNavigation and
 * MainActivity.java) so X-Frame-Options: DENY never blocks exam rendering and
 * Camera/Mic/WebRTC/Fullscreen run natively at top-level HTTPS origin.
 */
export function detectCapacitorAndroidWebView(
  winOverride?: CapacitorRuntimeWindow | null,
): boolean {
  const win =
    winOverride !== undefined
      ? winOverride
      : typeof window !== 'undefined'
        ? (window as CapacitorRuntimeWindow)
        : null;
  if (!win?.Capacitor) return false;
  try {
    if (typeof win.Capacitor.isNativePlatform === 'function') {
      if (!win.Capacitor.isNativePlatform()) return false;
      if (typeof win.Capacitor.getPlatform === 'function') {
        return win.Capacitor.getPlatform() === 'android';
      }
      return true;
    }
    if (typeof win.Capacitor.getPlatform === 'function') {
      return win.Capacitor.getPlatform() === 'android';
    }
  } catch {
    return false;
  }
  return false;
}

export interface IframeFramingPolicyEvaluation {
  iframeAllowed: boolean;
  diagnosticCode: string;
  reason?: string;
}

/**
 * Evaluates X-Frame-Options and CSP frame-ancestors response headers to detect
 * before mounting an iframe whether the browser will block framing with a blank
 * grey broken-page screen.
 */
export function parseIframeFramingHeaders(
  xFrameOptions: string | null | undefined,
  cspHeaderOrFrameAncestors: string | null | undefined,
  appOrigin?: string,
): IframeFramingPolicyEvaluation {
  const xfo = (xFrameOptions ?? '').trim().toUpperCase();
  if (xfo === 'DENY' || xfo === 'SAMEORIGIN') {
    return {
      iframeAllowed: false,
      diagnosticCode: `XFO_${xfo}`,
      reason: `The exam portal server sends X-Frame-Options: ${xfo}, which prevents rendering inside a web iframe.`,
    };
  }

  const rawCsp = (cspHeaderOrFrameAncestors ?? '').trim();
  if (rawCsp) {
    const match = rawCsp.match(/frame-ancestors\s+([^;]+)/i);
    const directive = (match ? match[1] : rawCsp).trim();
    const tokens = directive.split(/\s+/).filter(Boolean);
    const lowerTokens = tokens.map((t) => t.toLowerCase());
    if (lowerTokens.includes("'none'")) {
      return {
        iframeAllowed: false,
        diagnosticCode: 'CSP_FRAME_ANCESTORS_NONE',
        reason:
          "The exam portal server sets Content-Security-Policy frame-ancestors 'none', blocking web iframe embedding.",
      };
    }
    if (
      lowerTokens.length === 1 &&
      lowerTokens[0] === "'self'" &&
      appOrigin
    ) {
      return {
        iframeAllowed: false,
        diagnosticCode: 'CSP_FRAME_ANCESTORS_SELF',
        reason:
          "The exam portal server restricts Content-Security-Policy frame-ancestors to 'self', blocking cross-origin web iframe embedding.",
      };
    }
  }

  return {
    iframeAllowed: true,
    diagnosticCode: 'OK',
  };
}

export type ExamPortalPreflightResult =
  | {
      status: 'embeddable';
      host: string;
      statusCode: number;
    }
  | {
      status: 'blocked_by_frame_headers';
      host: string;
      statusCode: number | null;
      diagnosticCode: string;
      xFrameOptions: string | null;
      frameAncestors: string | null;
      reason: string;
    }
  | {
      status: 'unreachable';
      host: string;
      statusCode: number | null;
      diagnosticCode: string;
      xFrameOptions: string | null;
      reason: string;
    };

/**
 * Probes exam portal reachability and framing headers via our server-side
 * preflight route BEFORE mounting an iframe so the UI never displays a blank
 * grey broken-page icon when X-Frame-Options: DENY or a server outage occurs.
 */
export async function probeExamPortalPreflight(
  launchUrl: string,
  options?: {
    appOrigin?: string;
    preflightEndpoint?: string;
    fetchImpl?: typeof fetch;
  },
): Promise<ExamPortalPreflightResult> {
  const urlCheck = validateExamPortalLaunchUrl(launchUrl);
  if (!urlCheck.valid) {
    return {
      status: 'unreachable',
      host: 'unknown',
      statusCode: null,
      diagnosticCode: 'INVALID_LAUNCH_URL',
      xFrameOptions: null,
      reason: urlCheck.reason,
    };
  }

  const fetchImpl = options?.fetchImpl ?? fetch;
  const endpointBase =
    options?.preflightEndpoint ?? '/api/gtst/exam-portal/preflight';
  const probeUrl = `${endpointBase}?url=${encodeURIComponent(urlCheck.normalizedUrl)}`;

  try {
    const res = await fetchImpl(probeUrl, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) {
      return {
        status: 'unreachable',
        host: urlCheck.hostname,
        statusCode: res.status,
        diagnosticCode: `PREFLIGHT_HTTP_${res.status}`,
        xFrameOptions: null,
        reason: `Exam portal diagnostics check failed with status ${res.status}.`,
      };
    }

    const body = (await res.json()) as {
      reachable?: boolean;
      statusCode?: number | null;
      host?: string;
      iframeEmbeddable?: boolean;
      xFrameOptions?: string | null;
      frameAncestors?: string | null;
      diagnosticCode?: string;
      reason?: string;
    };

    const host = body.host || urlCheck.hostname;
    const statusCode =
      typeof body.statusCode === 'number' ? body.statusCode : null;
    const xFrameOptions = body.xFrameOptions ?? null;
    const frameAncestors = body.frameAncestors ?? null;

    const framingCheck = parseIframeFramingHeaders(
      xFrameOptions,
      frameAncestors,
      options?.appOrigin,
    );

    if (body.reachable && body.iframeEmbeddable && framingCheck.iframeAllowed) {
      return {
        status: 'embeddable',
        host,
        statusCode: statusCode ?? 200,
      };
    }

    if (!framingCheck.iframeAllowed || body.diagnosticCode?.includes('XFO_') || body.diagnosticCode?.includes('CSP_')) {
      return {
        status: 'blocked_by_frame_headers',
        host,
        statusCode,
        diagnosticCode: body.diagnosticCode || framingCheck.diagnosticCode,
        xFrameOptions,
        frameAncestors,
        reason:
          body.reason ||
          framingCheck.reason ||
          `The exam portal (${host}) blocks iframe embedding.`,
      };
    }

    return {
      status: 'unreachable',
      host,
      statusCode,
      diagnosticCode: body.diagnosticCode || 'UPSTREAM_UNREACHABLE',
      xFrameOptions,
      reason:
        body.reason ||
        `Unable to connect to the GTST Main Exam Portal (${host}).`,
    };
  } catch {
    return {
      status: 'unreachable',
      host: urlCheck.hostname,
      statusCode: null,
      diagnosticCode: 'PREFLIGHT_NETWORK_ERROR',
      xFrameOptions: null,
      reason:
        'Could not complete the exam portal readiness check. Verify your internet connection and tap Retry.',
    };
  }
}

