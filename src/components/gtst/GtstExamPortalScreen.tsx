import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  Laptop,
  RotateCw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { GTST_AUTH_CONFIG } from '../../data/gtstAuth.ts';
import type { GtstStudentProfile } from '../../services/gtstDashboardService.ts';
import {
  detectCapacitorAndroidWebView,
  probeExamPortalPreflight,
  validateExamPortalLaunchUrl,
  type ExamPortalPreflightResult,
} from '../../services/gtstExamPortalHandoff.ts';

export interface GtstExamPortalLaunchContext {
  launchUrl: string;
  expectedOrigin: string;
  examTitle: string;
  handoffMode: 'single_use_ticket' | 'portal_session_login';
  /** Strictly in-memory single-use ticket (never placed in URLs or storage) */
  ticket?: string;
  expiresAt?: string;
}

export interface GtstExamPortalScreenProps {
  profile: GtstStudentProfile;
  launchContext: GtstExamPortalLaunchContext;
  onExitExamPortal: (reason: 'user_exit' | 'exam_completed') => void;
}

interface CapacitorAppPluginLike {
  addListener?: (
    eventName: 'backButton',
    listenerFunc: (data: { canGoBack?: boolean }) => void,
  ) => Promise<{ remove: () => Promise<void> }> | { remove: () => void };
}

interface CapacitorWindowLike extends Window {
  Capacitor?: {
    Plugins?: {
      App?: CapacitorAppPluginLike;
    };
  };
}

const PORTAL_LOAD_TIMEOUT_MS = 20000;

type PreflightPhase =
  | 'native_navigating'
  | 'checking'
  | 'embeddable'
  | 'blocked_by_frame_headers'
  | 'unreachable';

/**
 * Full-screen native-style GTST Main Exam Portal internal app screen.
 *
 * Strict in-app loading architecture (NEVER opens Chrome, Custom Tabs, or external browsers):
 * 1. On compiled Capacitor Android WebView: navigates top-level inside the SAME
 *    single Android WebView (`window.location.assign`) allowed by `capacitor.config.ts`
 *    `allowNavigation` and `MainActivity.java`. This completely avoids `<iframe>`
 *    blocking from `X-Frame-Options: DENY` and gives Camera/Mic/WebRTC/Fullscreen
 *    native top-level HTTPS origin access inside the app.
 * 2. In Web / Browser preview: runs server-side preflight (`/api/gtst/exam-portal/preflight`)
 *    to check live reachability and `X-Frame-Options` / CSP `frame-ancestors` BEFORE
 *    mounting any `<iframe>`. Never displays a blank grey broken-page icon.
 */
export const GtstExamPortalScreen: React.FC<GtstExamPortalScreenProps> = ({
  profile,
  launchContext,
  onExitExamPortal,
}) => {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const pendingTicketRef = useRef<string | undefined>(launchContext.ticket);
  const nativeRedirectIssuedRef = useRef(false);

  const isNativeAndroidWebView = useMemo(
    () => detectCapacitorAndroidWebView(),
    [],
  );

  const [reloadNonce, setReloadNonce] = useState(0);
  const [preflightPhase, setPreflightPhase] = useState<PreflightPhase>(() =>
    isNativeAndroidWebView ? 'native_navigating' : 'checking',
  );
  const [preflightResult, setPreflightResult] =
    useState<ExamPortalPreflightResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  );
  const [isExamActive, setIsExamActive] = useState(false);
  const [isExamCompleted, setIsExamCompleted] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [handoffDelivered, setHandoffDelivered] = useState(false);

  const urlValidation = validateExamPortalLaunchUrl(launchContext.launchUrl);
  const safeLaunchUrl = urlValidation.valid ? urlValidation.normalizedUrl : null;
  const safeOrigin = urlValidation.valid ? urlValidation.origin : null;

  // Clear any in-memory ticket on unmount
  useEffect(() => {
    pendingTicketRef.current = launchContext.ticket;
    return () => {
      pendingTicketRef.current = undefined;
    };
  }, [launchContext.ticket]);

  // Network reconnection observer (preserves server-saved progress)
  useEffect(() => {
    const handleOffline = () => {
      setIsOffline(true);
      setIsLoading(false);
    };
    const handleOnline = () => {
      setIsOffline(false);
      if (loadError || preflightPhase === 'unreachable') {
        setLoadError(null);
        setIsLoading(true);
        setReloadNonce((n) => n + 1);
      }
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, [loadError, preflightPhase]);

  // Native Capacitor Android WebView: navigate top-level inside the existing single WebView
  useEffect(() => {
    if (!isNativeAndroidWebView || !safeLaunchUrl || isOffline) return;
    if (nativeRedirectIssuedRef.current) return;

    nativeRedirectIssuedRef.current = true;
    setPreflightPhase('native_navigating');
    setIsLoading(true);
    setLoadError(null);

    try {
      // Stays strictly inside the existing Capacitor Android WebView
      // (permitted by capacitor.config.ts allowNavigation + MainActivity.java)
      window.location.assign(safeLaunchUrl);
    } catch {
      nativeRedirectIssuedRef.current = false;
      setIsLoading(false);
      setLoadError(
        'Could not transition the in-app Android WebView to the exam portal. Tap Retry Inside App.',
      );
    }
  }, [isNativeAndroidWebView, isOffline, reloadNonce, safeLaunchUrl]);

  // Web / Browser preview: run server-side reachability + framing preflight BEFORE mounting iframe
  useEffect(() => {
    if (isNativeAndroidWebView || !safeLaunchUrl || isOffline) return;

    let cancelled = false;
    setPreflightPhase('checking');
    setPreflightResult(null);
    setLoadError(null);
    setIsLoading(true);

    const runPreflight = async () => {
      const result = await probeExamPortalPreflight(safeLaunchUrl, {
        appOrigin:
          typeof window !== 'undefined' ? window.location.origin : undefined,
      });

      if (cancelled) return;

      setPreflightResult(result);

      if (result.status === 'embeddable') {
        setPreflightPhase('embeddable');
        setIsLoading(true);
        return;
      }

      setPreflightPhase(result.status);
      setIsLoading(false);

      // Sanitized technical log (never logs student PII, credentials, or tokens)
      console.warn('[GTST Exam Portal] Preflight blocked iframe mount:', {
        host: result.host,
        status: result.status,
        diagnosticCode: result.diagnosticCode,
        statusCode: result.statusCode,
        xFrameOptions: result.xFrameOptions,
      });
    };

    void runPreflight();

    return () => {
      cancelled = true;
    };
  }, [isNativeAndroidWebView, isOffline, reloadNonce, safeLaunchUrl]);

  // Timeout recovery only when the verified embeddable iframe is actively loading
  useEffect(() => {
    if (
      isNativeAndroidWebView ||
      preflightPhase !== 'embeddable' ||
      !safeLaunchUrl ||
      !isLoading ||
      isOffline
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      setIsLoading(false);
      setLoadError(
        'The GTST Main Exam Portal did not respond in time. Verify that the exam server is online and tap Retry Inside App.',
      );
    }, PORTAL_LOAD_TIMEOUT_MS);

    return () => window.clearTimeout(timer);
  }, [
    isLoading,
    isNativeAndroidWebView,
    isOffline,
    preflightPhase,
    reloadNonce,
    safeLaunchUrl,
  ]);

  const exitPortalCleanly = useCallback(
    (reason: 'user_exit' | 'exam_completed') => {
      pendingTicketRef.current = undefined;
      setShowExitConfirm(false);
      onExitExamPortal(reason);
    },
    [onExitExamPortal],
  );

  // Origin-verified postMessage bridge for single-use launch ticket & exam lifecycle
  useEffect(() => {
    if (!safeOrigin || preflightPhase !== 'embeddable') return;

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== safeOrigin) return;
      if (
        iframeRef.current?.contentWindow &&
        event.source !== iframeRef.current.contentWindow
      ) {
        return;
      }

      const payload = event.data as Record<string, unknown> | null;
      if (!payload || typeof payload !== 'object') return;

      const msgType = typeof payload.type === 'string' ? payload.type : '';

      if (msgType === 'gtst:handoff-ready' && pendingTicketRef.current) {
        const singleUseTicket = pendingTicketRef.current;
        // Consume immediately in memory to prevent replay
        pendingTicketRef.current = undefined;
        iframeRef.current?.contentWindow?.postMessage(
          {
            type: 'gtst:launch-ticket',
            ticket: singleUseTicket,
            expiresAt: launchContext.expiresAt,
            registrationId: profile.registrationId,
            studentClass: profile.studentClass,
            examTitle: launchContext.examTitle,
          },
          safeOrigin,
        );
        setHandoffDelivered(true);
      } else if (msgType === 'gtst:exam-started') {
        setIsExamActive(true);
        setIsExamCompleted(false);
      } else if (msgType === 'gtst:exam-completed') {
        setIsExamActive(false);
        setIsExamCompleted(true);
      } else if (msgType === 'gtst:return-dashboard') {
        exitPortalCleanly(isExamCompleted ? 'exam_completed' : 'user_exit');
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [
    exitPortalCleanly,
    isExamCompleted,
    launchContext.examTitle,
    launchContext.expiresAt,
    preflightPhase,
    profile.registrationId,
    profile.studentClass,
    safeOrigin,
  ]);

  const isInDiagnosticErrorState =
    preflightPhase === 'blocked_by_frame_headers' ||
    preflightPhase === 'unreachable' ||
    Boolean(loadError) ||
    !safeLaunchUrl;

  const requestSafeExit = useCallback(() => {
    if (isExamCompleted || isInDiagnosticErrorState) {
      exitPortalCleanly(isExamCompleted ? 'exam_completed' : 'user_exit');
      return;
    }
    setShowExitConfirm(true);
  }, [exitPortalCleanly, isExamCompleted, isInDiagnosticErrorState]);

  // Android hardware back button & browser popstate guard (never silently kills exam)
  useEffect(() => {
    window.history.pushState(
      { gtstExamPortalGuard: true },
      '',
      window.location.href,
    );

    const handlePopState = () => {
      if (isExamCompleted || isInDiagnosticErrorState) {
        exitPortalCleanly(isExamCompleted ? 'exam_completed' : 'user_exit');
        return;
      }
      window.history.pushState(
        { gtstExamPortalGuard: true },
        '',
        window.location.href,
      );
      setShowExitConfirm(true);
    };

    const handleCordovaBack = (event: Event) => {
      event.preventDefault();
      requestSafeExit();
    };

    window.addEventListener('popstate', handlePopState);
    document.addEventListener('backbutton', handleCordovaBack);

    let capacitorHandle: { remove: () => void | Promise<void> } | null = null;
    const capApp = (window as CapacitorWindowLike).Capacitor?.Plugins?.App;
    if (capApp?.addListener) {
      const maybePromise = capApp.addListener('backButton', () => {
        requestSafeExit();
      });
      if (maybePromise && 'then' in maybePromise) {
        void maybePromise.then((handle) => {
          capacitorHandle = handle;
        });
      } else if (maybePromise) {
        capacitorHandle = maybePromise;
      }
    }

    return () => {
      window.removeEventListener('popstate', handlePopState);
      document.removeEventListener('backbutton', handleCordovaBack);
      if (capacitorHandle) {
        void capacitorHandle.remove();
      }
    };
  }, [
    exitPortalCleanly,
    isExamCompleted,
    isInDiagnosticErrorState,
    requestSafeExit,
  ]);

  const handleRetryConnection = () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setIsOffline(true);
      return;
    }
    nativeRedirectIssuedRef.current = false;
    setIsOffline(false);
    setLoadError(null);
    setIsLoading(true);
    setReloadNonce((n) => n + 1);
  };

  const statusLabel = isOffline
    ? 'Reconnecting'
    : preflightPhase === 'blocked_by_frame_headers'
      ? 'Frame Restricted'
      : preflightPhase === 'unreachable'
        ? 'Server Offline'
        : isExamCompleted
          ? 'Exam Completed'
          : isExamActive
            ? 'Exam Active'
            : handoffDelivered
              ? 'Session Verified'
              : 'Exam Mode';

  const statusBadgeTone =
    isOffline ||
    preflightPhase === 'blocked_by_frame_headers' ||
    preflightPhase === 'unreachable'
      ? 'bg-[#FFF0F0] text-[#B32D2D]'
      : 'bg-[#E8F9F1] text-[#004D40]';

  return (
    <div
      data-inapp-modal-open="true"
      className="fixed inset-0 z-40 flex justify-center bg-[#FFFDF6]"
    >
      <div className="w-full max-w-[540px] h-[100dvh] flex flex-col bg-white overflow-hidden shadow-[0_20px_60px_-20px_rgba(0,77,64,0.28)]">
        {/* Compact Native App Exam Top Bar (Zero browser URL/address chrome) */}
        <header className="shrink-0 bg-white border-b border-[#DDEBE5] pt-[max(env(safe-area-inset-top),8px)] px-3 pb-2.5">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={requestSafeExit}
              aria-label="Return to Online Exam tab"
              className="h-10 w-10 rounded-xl bg-[#F5FBF8] border border-[#DDEBE5] text-[#172B27] flex items-center justify-center shrink-0 transition-colors hover:border-[#B7DFD1] hover:text-[#00695C] active:scale-95 focus-visible:outline-2 focus-visible:outline-[#00695C]"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={2.3} aria-hidden="true" />
            </button>

            <div className="h-9 w-9 rounded-xl bg-[#E8F9F1] text-[#004D40] flex items-center justify-center shrink-0">
              <Laptop className="h-4.5 w-4.5" strokeWidth={2.2} aria-hidden="true" />
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="font-display text-[13.5px] font-extrabold text-[#172B27] truncate leading-tight">
                {launchContext.examTitle || 'GTST Main Exam Portal'}
              </h1>
              <p className="text-[11px] font-semibold text-[#667873] truncate mt-0.5 tabular-nums">
                {profile.registrationId}
                {profile.studentClass ? ` · ${profile.studentClass}` : ''}
              </p>
            </div>

            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl font-display text-[11px] font-bold shrink-0 ${statusBadgeTone}`}
            >
              {isOffline ? (
                <WifiOff className="h-3 w-3 shrink-0" aria-hidden="true" />
              ) : (
                <Wifi className="h-3 w-3 shrink-0" aria-hidden="true" />
              )}
              <span>{statusLabel}</span>
            </span>
          </div>
        </header>

        {/* Non-destructive Reconnection Strip when Offline */}
        {isOffline && (
          <div
            role="status"
            className="shrink-0 bg-[#FFF0F0] border-b border-[#FAD0D0] px-3.5 py-2 flex items-center justify-between gap-2"
          >
            <p className="text-[11.5px] font-semibold text-[#172B27] leading-snug">
              Network interrupted. Saved answers remain safe on the exam server.
            </p>
            <button
              type="button"
              onClick={handleRetryConnection}
              className="px-2.5 py-1 rounded-lg bg-[#00695C] text-white font-display text-[11px] font-bold shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {/* Full-Height Native Exam Surface */}
        <main className="relative flex-1 min-h-0 bg-[#F5FBF8] overflow-y-auto pb-[env(safe-area-inset-bottom)]">
          {!safeLaunchUrl ? (
            <div className="min-h-full flex items-center justify-center p-5">
              <div className="w-full rounded-[24px] bg-white border border-[#FAD0D0] p-5 text-center space-y-3 shadow-[0_14px_34px_-16px_rgba(0,105,92,0.18)]">
                <span className="mx-auto h-12 w-12 rounded-2xl bg-[#FFF0F0] text-[#B32D2D] flex items-center justify-center">
                  <AlertTriangle className="h-6 w-6" aria-hidden="true" />
                </span>
                <h2 className="font-display text-[17px] font-bold text-[#172B27]">
                  Exam Portal Configuration Blocked
                </h2>
                <p className="text-[13px] leading-relaxed text-[#667873]">
                  {urlValidation.valid === false
                    ? urlValidation.reason
                    : 'A verified HTTPS exam portal address is required.'}
                </p>
                <button
                  type="button"
                  onClick={() => exitPortalCleanly('user_exit')}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#00695C] text-white font-display text-[13.5px] font-bold"
                >
                  Return to Online Exam Tab
                </button>
              </div>
            </div>
          ) : preflightPhase === 'native_navigating' && !loadError ? (
            <div
              aria-live="polite"
              className="min-h-full flex flex-col items-center justify-center gap-3.5 p-6 text-center"
            >
              <span className="h-13 w-13 rounded-2xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shadow-xs">
                <RotateCw className="h-5 w-5 animate-spin" aria-hidden="true" />
              </span>
              <div className="space-y-1.5 max-w-[320px]">
                <p className="font-display text-[15.5px] font-extrabold text-[#172B27]">
                  Opening GTST Main Exam Portal
                </p>
                <p className="text-[12.5px] leading-relaxed text-[#667873]">
                  Loading the live exam environment directly inside the Android
                  app WebView...
                </p>
              </div>
            </div>
          ) : preflightPhase === 'checking' ? (
            <div
              aria-live="polite"
              className="min-h-full flex flex-col items-center justify-center gap-3.5 p-6 text-center"
            >
              <span className="h-13 w-13 rounded-2xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shadow-xs">
                <RotateCw className="h-5 w-5 animate-spin" aria-hidden="true" />
              </span>
              <div className="space-y-1.5 max-w-[320px]">
                <p className="font-display text-[15px] font-extrabold text-[#172B27]">
                  Verifying Exam Portal Connection
                </p>
                <p className="text-[12.5px] leading-relaxed text-[#667873]">
                  Checking live server reachability and security headers before
                  opening the exam screen...
                </p>
              </div>
            </div>
          ) : preflightPhase === 'blocked_by_frame_headers' ||
            preflightPhase === 'unreachable' ? (
            <div className="min-h-full flex items-center justify-center p-5">
              <div className="w-full rounded-[24px] bg-white border border-[#DDEBE5] p-5 space-y-4 shadow-[0_14px_34px_-16px_rgba(0,105,92,0.18)]">
                <div className="flex flex-col items-center text-center space-y-2.5">
                  <span className="h-12 w-12 rounded-2xl bg-[#FFF0F0] text-[#B32D2D] flex items-center justify-center">
                    <ShieldAlert className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h2 className="font-display text-[17px] font-extrabold text-[#172B27] leading-snug">
                    {preflightPhase === 'blocked_by_frame_headers'
                      ? 'Exam Portal Blocked From Web Frame Embedding'
                      : 'Unable to Connect to Exam Portal'}
                  </h2>
                  <p className="text-[12.5px] leading-relaxed text-[#667873]">
                    {preflightResult && preflightResult.status !== 'embeddable'
                      ? preflightResult.reason
                      : 'The GTST Main Exam Portal could not be loaded inside this preview frame.'}
                  </p>
                </div>

                {/* Sanitized Technical Diagnostics (Zero PII / Credentials) */}
                {preflightResult && preflightResult.status !== 'embeddable' && (
                  <div className="rounded-2xl bg-[#F5FBF8] border border-[#DDEBE5] p-3.5 space-y-2 text-[11.5px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#667873]">
                        Exam Host
                      </span>
                      <span className="font-mono font-semibold text-[#172B27] truncate">
                        {preflightResult.host}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#667873]">
                        Diagnostic Code
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-[#FFF0F0] text-[#B32D2D] font-mono text-[10.5px] font-bold">
                        {preflightResult.diagnosticCode}
                      </span>
                    </div>
                    {preflightResult.xFrameOptions && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#667873]">
                          Server Header
                        </span>
                        <span className="font-mono font-semibold text-[#004D40]">
                          X-Frame-Options: {preflightResult.xFrameOptions}
                        </span>
                      </div>
                    )}
                    {preflightResult.statusCode !== null && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#667873]">
                          HTTP Status
                        </span>
                        <span className="font-mono font-semibold text-[#172B27]">
                          {preflightResult.statusCode}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Android Native WebView vs Web Preview Guidance */}
                <div className="rounded-2xl bg-[#FFFDF6] border border-[#B7DFD1] p-3.5 flex items-start gap-2.5">
                  <span className="h-8 w-8 rounded-xl bg-[#E8F9F1] text-[#004D40] flex items-center justify-center shrink-0 mt-0.5">
                    <Smartphone className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="space-y-1 text-[11.5px] leading-relaxed text-[#172B27]">
                    <p className="font-display font-bold text-[#004D40]">
                      How This Works in the Android App
                    </p>
                    <p className="text-[#667873]">
                      On the Android APK, this screen opens the exam portal
                      directly at top-level inside the same Android WebView
                      (without an iframe and without launching Chrome), so{' '}
                      <span className="font-mono text-[#172B27]">
                        X-Frame-Options: DENY
                      </span>{' '}
                      does not block camera, mic, or exam rendering. To also
                      render inside a web preview frame, update{' '}
                      <span className="font-mono text-[#172B27]">
                        deploy/nginx/gtst.conf
                      </span>{' '}
                      to use origin-scoped{' '}
                      <span className="font-mono text-[#172B27]">
                        Content-Security-Policy: frame-ancestors
                      </span>
                      .
                    </p>
                  </div>
                </div>

                <p className="text-[11.5px] text-center text-[#667873]">
                  Helpline: {GTST_AUTH_CONFIG.supportPhoneDisplay} ·{' '}
                  {GTST_AUTH_CONFIG.supportEmail}
                </p>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => exitPortalCleanly('user_exit')}
                    className="min-h-[46px] px-3 py-2.5 rounded-2xl bg-[#F5FBF8] border border-[#DDEBE5] font-display text-[13px] font-bold text-[#172B27] active:scale-[0.98]"
                  >
                    Back to Online Exam
                  </button>
                  <button
                    type="button"
                    onClick={handleRetryConnection}
                    className="min-h-[46px] px-3 py-2.5 rounded-2xl bg-gradient-to-br from-[#00695C] to-[#004D40] font-display text-[13px] font-bold text-white active:scale-[0.98]"
                  >
                    Retry Inside App
                  </button>
                </div>
              </div>
            </div>
          ) : loadError ? (
            <div className="min-h-full flex items-center justify-center p-5">
              <div className="w-full rounded-[24px] bg-white border border-[#DDEBE5] p-5 text-center space-y-3.5 shadow-[0_14px_34px_-16px_rgba(0,105,92,0.18)]">
                <span className="mx-auto h-12 w-12 rounded-2xl bg-[#FFF0F0] text-[#B32D2D] flex items-center justify-center">
                  <AlertTriangle className="h-6 w-6" aria-hidden="true" />
                </span>
                <h2 className="font-display text-[17px] font-bold text-[#172B27]">
                  Exam Portal Temporarily Unavailable
                </h2>
                <p className="text-[13px] leading-relaxed text-[#667873]">
                  {loadError}
                </p>
                <p className="text-[11.5px] text-[#667873]">
                  Helpline: {GTST_AUTH_CONFIG.supportPhoneDisplay} ·{' '}
                  {GTST_AUTH_CONFIG.supportEmail}
                </p>
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => exitPortalCleanly('user_exit')}
                    className="min-h-[46px] px-3 py-2.5 rounded-2xl bg-[#F5FBF8] border border-[#DDEBE5] font-display text-[13px] font-bold text-[#172B27]"
                  >
                    Back to Online Exam
                  </button>
                  <button
                    type="button"
                    onClick={handleRetryConnection}
                    className="min-h-[46px] px-3 py-2.5 rounded-2xl bg-gradient-to-br from-[#00695C] to-[#004D40] font-display text-[13px] font-bold text-white"
                  >
                    Retry Inside App
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="relative h-full w-full">
              {isLoading && (
                <div
                  aria-live="polite"
                  className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#F5FBF8]"
                >
                  <span className="h-12 w-12 rounded-2xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shadow-xs">
                    <RotateCw className="h-5 w-5 animate-spin" aria-hidden="true" />
                  </span>
                  <div className="text-center px-6 space-y-1">
                    <p className="font-display text-[14.5px] font-extrabold text-[#172B27]">
                      Preparing Your Examination Environment
                    </p>
                    <p className="text-[12px] text-[#667873]">
                      Loading GTST Main Exam Portal inside the app...
                    </p>
                  </div>
                </div>
              )}

              <iframe
                key={`${safeLaunchUrl}-${reloadNonce}`}
                ref={iframeRef}
                src={safeLaunchUrl}
                title={launchContext.examTitle || 'GTST Main Exam Portal'}
                referrerPolicy="strict-origin-when-cross-origin"
                sandbox="allow-scripts allow-same-origin allow-forms allow-modals"
                allow="camera; microphone; geolocation; fullscreen; autoplay; display-capture; clipboard-write"
                allowFullScreen
                onLoad={() => {
                  setIsLoading(false);
                  setLoadError(null);
                }}
                onError={() => {
                  setIsLoading(false);
                  setLoadError(
                    'Unable to load the GTST Main Exam Portal right now. Check your network connection and tap Retry Inside App.',
                  );
                }}
                className="h-full w-full border-0 bg-white"
              />
            </div>
          )}

          {/* Exam-Safe Exit Confirmation Dialog (Hardware Back / Back Button) */}
          {showExitConfirm && (
            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="gtst-exam-exit-title"
              className="absolute inset-0 z-30 flex items-center justify-center p-5 bg-[#172B27]/60 backdrop-blur-xs"
            >
              <div className="w-full max-w-[360px] rounded-[24px] bg-white border border-[#B7DFD1] p-5 shadow-[0_20px_50px_-14px_rgba(0,77,64,0.45)] space-y-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="h-10 w-10 rounded-xl bg-[#E8F9F1] text-[#004D40] flex items-center justify-center shrink-0">
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2
                    id="gtst-exam-exit-title"
                    className="font-display text-[16px] font-extrabold text-[#172B27]"
                  >
                    {isExamActive
                      ? 'Active Examination in Progress'
                      : 'Return to Online Exam Tab?'}
                  </h2>
                </div>
                <p className="text-[12.5px] leading-relaxed text-[#667873]">
                  {isExamActive
                    ? 'Your examination is currently active. Leaving now will not submit your test, and proctoring policies may flag leaving the exam screen.'
                    : 'Returning to the Student Dashboard will close the exam screen without submitting your exam. Your backend exam status will refresh automatically.'}
                </p>
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowExitConfirm(false)}
                    className="min-h-[46px] px-3 py-2.5 rounded-2xl bg-gradient-to-br from-[#00695C] to-[#004D40] font-display text-[13px] font-bold text-white active:scale-[0.98]"
                  >
                    Stay in Exam
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      exitPortalCleanly(
                        isExamCompleted ? 'exam_completed' : 'user_exit',
                      )
                    }
                    className="min-h-[46px] px-3 py-2.5 rounded-2xl bg-[#F5FBF8] border border-[#DDEBE5] font-display text-[13px] font-bold text-[#172B27] active:scale-[0.98]"
                  >
                    Return Safely
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
