import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Download,
  Lock,
  RotateCw,
  ShieldAlert,
  ShieldCheck,
  WifiOff,
  X,
} from 'lucide-react';
import {
  isBundledLocalPdfAsset,
  validateInAppBrowserUrl,
  type InAppBrowserRequest,
  type InAppUrlDecision,
} from '../../services/inAppBrowserPolicy.ts';
import { InAppPdfViewer } from './InAppPdfViewer.tsx';

export interface InAppBrowserModalProps {
  request: InAppBrowserRequest | null;
  onClose: () => void;
}

interface EmbeddedBrowserEntry {
  kind: 'web';
  url: string;
  title: string;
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

const LOAD_TIMEOUT_MS = 18000;

/**
 * Full-screen embedded in-app browser & GTST Main Exam Portal WebView host.
 *
 * Security & navigation guarantees:
 * - Keeps students strictly inside the mobile app (never launches Chrome,
 *   Custom Tabs, or external browser activities).
 * - Enforces HTTPS-only + verified domain allowlist.
 * - Protects GTST exam sessions against accidental Android Back/Close presses
 *   without silently terminating or auto-submitting an active examination.
 * - Delivers optional single-use exam launch tickets strictly in memory via
 *   origin-verified postMessage (never in URLs, localStorage, or console logs).
 * - Refreshes Online Exam tab backend status automatically on return.
 */
export const InAppBrowserModal: React.FC<InAppBrowserModalProps> = ({
  request,
  onClose,
}) => {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const historyDepthRef = useRef(0);
  const closingFromPopstateRef = useRef(false);
  const pendingHandoffRef = useRef<
    NonNullable<InAppBrowserRequest['examLaunchHandoff']> | null
  >(null);

  const [historyStack, setHistoryStack] = useState<EmbeddedBrowserEntry[]>([]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  );
  const [pendingUnapproved, setPendingUnapproved] = useState<{
    url: string;
    title: string;
    hostname: string;
    reason: string;
  } | null>(null);
  const [blockedReason, setBlockedReason] = useState<string | null>(null);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  // Exam session safety state (never terminates or auto-submits silently)
  const [isExamActive, setIsExamActive] = useState(false);
  const [isExamCompleted, setIsExamCompleted] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const initialValidation: InAppUrlDecision | null = useMemo(
    () => (request ? validateInAppBrowserUrl(request.url) : null),
    [request],
  );

  // Reset browsing stack & in-memory handoff whenever a new request opens
  useEffect(() => {
    if (!request) {
      pendingHandoffRef.current = null;
      setHistoryStack([]);
      setHistoryIndex(0);
      setIsLoading(false);
      setLoadError(null);
      setPendingUnapproved(null);
      setBlockedReason(null);
      setIsExamActive(false);
      setIsExamCompleted(false);
      setShowExitConfirm(false);
      return;
    }

    pendingHandoffRef.current = request.examLaunchHandoff ?? null;
    setPendingUnapproved(null);
    setBlockedReason(null);
    setDownloadNotice(null);
    setIsDownloading(false);
    setIsExamActive(false);
    setIsExamCompleted(false);
    setShowExitConfirm(false);

    if (!initialValidation) return;

    if (initialValidation.status === 'approved') {
      setHistoryStack([
        {
          kind: 'web',
          url: initialValidation.normalizedUrl,
          title: request.title,
        },
      ]);
      setHistoryIndex(0);
      setIsLoading(true);
      setLoadError(null);
      setReloadNonce((n) => n + 1);
    } else if (initialValidation.status === 'blocked_insecure') {
      setHistoryStack([]);
      setHistoryIndex(0);
      setIsLoading(false);
      setLoadError(null);
      setBlockedReason(initialValidation.reason);
    } else {
      setHistoryStack([]);
      setHistoryIndex(0);
      setIsLoading(false);
      setLoadError(null);
      setPendingUnapproved({
        url: initialValidation.normalizedUrl,
        title: request.title,
        hostname: initialValidation.hostname,
        reason: initialValidation.reason,
      });
    }
  }, [initialValidation, request]);

  const activeEntry = historyStack[historyIndex] ?? null;
  const activeUrl = activeEntry ? activeEntry.url : null;
  const activeTitle = activeEntry?.title ?? request?.title ?? 'In-App Browser';
  const isExamPortalSession = request?.programId === 'gtst-exam-portal';
  const isProtectedExam = Boolean(
    request?.examSessionProtection &&
      !blockedReason &&
      !pendingUnapproved &&
      !loadError &&
      !isOffline &&
      !isExamCompleted,
  );

  const isInlinePdfDocument = Boolean(
    activeUrl &&
      (isBundledLocalPdfAsset(activeUrl) ||
        (request?.programId === 'iso-certification' &&
          activeUrl.toLowerCase().includes('.pdf'))),
  );

  const activeOriginDisplay = useMemo(() => {
    if (activeUrl) {
      if (isBundledLocalPdfAsset(activeUrl)) {
        return 'Give Laurels Foundation · Official PDF';
      }
      try {
        return new URL(activeUrl).hostname;
      } catch {
        return '';
      }
    }
    if (pendingUnapproved) return pendingUnapproved.hostname;
    return '';
  }, [activeUrl, pendingUnapproved]);

  const expectedPortalOrigin = useMemo(() => {
    if (request?.examLaunchHandoff?.expectedOrigin) {
      return request.examLaunchHandoff.expectedOrigin;
    }
    if (activeUrl) {
      try {
        return new URL(activeUrl).origin;
      } catch {
        return null;
      }
    }
    return null;
  }, [activeUrl, request?.examLaunchHandoff?.expectedOrigin]);

  // Monitor network connectivity while embedded browser is open
  useEffect(() => {
    if (!request) return;

    const handleOffline = () => {
      setIsOffline(true);
      setIsLoading(false);
    };
    const handleOnline = () => {
      setIsOffline(false);
      if (activeUrl) {
        setLoadError(null);
        setIsLoading(true);
        setReloadNonce((n) => n + 1);
      }
    };

    setIsOffline(typeof navigator !== 'undefined' ? !navigator.onLine : false);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, [activeUrl, request]);

  // Load timeout guard so stalled or blocked loads show a clear in-app recovery screen
  useEffect(() => {
    if (!request || !activeUrl || !isLoading || isOffline) return;

    const timer = window.setTimeout(() => {
      setIsLoading(false);
      setLoadError(
        isExamPortalSession
          ? 'The GTST Main Exam Portal is taking longer than expected to respond or is currently unavailable. Check your internet connection and tap Retry Loading.'
          : 'This page is taking longer than expected to respond. Check your internet connection and tap Reload to try again.',
      );
    }, LOAD_TIMEOUT_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [activeUrl, isExamPortalSession, isLoading, isOffline, reloadNonce, request]);

  const finalizeClose = useCallback(
    (reason: 'user_exit' | 'exam_completed' = 'user_exit') => {
      pendingHandoffRef.current = null;
      setShowExitConfirm(false);

      const notifyClose = request?.onSessionClose;
      const depthToUnwind = historyDepthRef.current;
      historyDepthRef.current = 0;

      if (depthToUnwind > 0 && !closingFromPopstateRef.current) {
        closingFromPopstateRef.current = true;
        window.history.go(-depthToUnwind);
        onClose();
        notifyClose?.(reason);
        return;
      }

      closingFromPopstateRef.current = false;
      onClose();
      notifyClose?.(reason);
    },
    [onClose, request?.onSessionClose],
  );

  // Origin-pinned postMessage channel for single-use exam launch ticket & lifecycle events
  useEffect(() => {
    if (!request || !isExamPortalSession || !expectedPortalOrigin) return;

    const handlePortalMessage = (event: MessageEvent) => {
      if (event.origin !== expectedPortalOrigin) return;
      if (
        iframeRef.current?.contentWindow &&
        event.source !== iframeRef.current.contentWindow
      ) {
        return;
      }

      const payload = event.data as Record<string, unknown> | null;
      if (!payload || typeof payload !== 'object') return;

      const msgType = typeof payload.type === 'string' ? payload.type : '';

      if (msgType === 'gtst:handoff-ready' && pendingHandoffRef.current) {
        const handoff = pendingHandoffRef.current;
        // Consume immediately in memory to prevent ticket replay
        pendingHandoffRef.current = null;
        iframeRef.current?.contentWindow?.postMessage(
          {
            type: 'gtst:launch-ticket',
            ticket: handoff.ticket,
            expiresAt: handoff.expiresAt,
            registrationId: handoff.registrationId,
            examTitle: handoff.examTitle,
          },
          handoff.expectedOrigin,
        );
      } else if (msgType === 'gtst:exam-started') {
        setIsExamActive(true);
        setIsExamCompleted(false);
      } else if (msgType === 'gtst:exam-completed') {
        setIsExamActive(false);
        setIsExamCompleted(true);
      } else if (msgType === 'gtst:return-dashboard') {
        finalizeClose(isExamCompleted ? 'exam_completed' : 'user_exit');
      }
    };

    window.addEventListener('message', handlePortalMessage);
    return () => {
      window.removeEventListener('message', handlePortalMessage);
    };
  }, [expectedPortalOrigin, finalizeClose, isExamCompleted, isExamPortalSession, request]);

  const requestCloseOrConfirm = useCallback(() => {
    if (isProtectedExam) {
      setShowExitConfirm(true);
      return;
    }
    finalizeClose(isExamCompleted ? 'exam_completed' : 'user_exit');
  }, [finalizeClose, isExamCompleted, isProtectedExam]);

  const canGoBackInStack = historyIndex > 0;
  const canGoForwardInStack =
    historyStack.length > 0 && historyIndex < historyStack.length - 1;

  const pushStackEntry = useCallback(
    (entry: EmbeddedBrowserEntry) => {
      setPendingUnapproved(null);
      setBlockedReason(null);
      setLoadError(null);
      setHistoryStack((prev) => {
        const sliced = prev.slice(0, historyIndex + 1);
        return [...sliced, entry];
      });
      setHistoryIndex((idx) => idx + 1);
      setIsLoading(entry.kind === 'web');
      if (entry.kind === 'web') {
        setReloadNonce((n) => n + 1);
      }

      window.history.pushState(
        { glfInAppBrowserStep: true },
        '',
        window.location.href,
      );
      historyDepthRef.current += 1;
    },
    [historyIndex],
  );

  const handleBackNavigation = useCallback(() => {
    if (showExitConfirm) {
      setShowExitConfirm(false);
      return;
    }

    if (pendingUnapproved || blockedReason) {
      setPendingUnapproved(null);
      setBlockedReason(null);
      if (historyStack.length === 0) {
        finalizeClose('user_exit');
      }
      return;
    }

    if (historyIndex > 0) {
      const nextIndex = Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIndex);
      setLoadError(null);
      setIsLoading(true);

      if (historyDepthRef.current > 1) {
        historyDepthRef.current -= 1;
      }
      return;
    }

    requestCloseOrConfirm();
  }, [
    blockedReason,
    finalizeClose,
    historyIndex,
    historyStack,
    pendingUnapproved,
    requestCloseOrConfirm,
    showExitConfirm,
  ]);

  const handleForwardNavigation = useCallback(() => {
    if (historyIndex < historyStack.length - 1) {
      const nextIndex = Math.min(historyStack.length - 1, historyIndex + 1);
      const targetEntry = historyStack[nextIndex];
      setHistoryIndex(nextIndex);
      setLoadError(null);
      setIsLoading(targetEntry?.kind === 'web');
      return;
    }

    try {
      iframeRef.current?.contentWindow?.history.forward();
    } catch {
      // Cross-origin iframe history cannot be directly inspected
    }
  }, [historyIndex, historyStack]);

  const handleReload = useCallback(() => {
    if (!activeUrl) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setIsOffline(true);
      setIsLoading(false);
      return;
    }
    setIsOffline(false);
    setLoadError(null);
    setIsLoading(true);
    setReloadNonce((n) => n + 1);
  }, [activeUrl]);

  const handleInAppDownload = useCallback(async () => {
    if (!activeUrl || isDownloading) return;
    setIsDownloading(true);
    setDownloadNotice(null);
    try {
      const response = await fetch(activeUrl, {
        credentials: isBundledLocalPdfAsset(activeUrl)
          ? 'same-origin'
          : 'include',
      });
      if (!response.ok) {
        setDownloadNotice(
          `File download unavailable right now (status ${response.status}). You can continue viewing it in-app.`,
        );
        return;
      }
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download =
        request?.downloadFileName ||
        activeUrl.split('/').pop()?.split('?')[0] ||
        'gtst-document.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
      setDownloadNotice('Download started inside your device downloads folder.');
    } catch {
      setDownloadNotice(
        'Direct download was restricted by the file server. The document remains open for viewing inside this app.',
      );
    } finally {
      setIsDownloading(false);
    }
  }, [activeUrl, isDownloading, request?.downloadFileName]);

  // Keep refs fresh for popstate / native back listeners without re-pushing state
  const historyIndexRef = useRef(historyIndex);
  historyIndexRef.current = historyIndex;
  const historyStackRef = useRef(historyStack);
  historyStackRef.current = historyStack;
  const isProtectedExamRef = useRef(isProtectedExam);
  isProtectedExamRef.current = isProtectedExam;

  // Synchronize with browser history & Android hardware back button (Web + Capacitor)
  useEffect(() => {
    if (!request) return;

    if (historyDepthRef.current === 0) {
      window.history.pushState(
        { glfInAppBrowser: true, programId: request.programId },
        '',
        window.location.href,
      );
      historyDepthRef.current = 1;
      closingFromPopstateRef.current = false;
    }

    const handlePopState = () => {
      if (closingFromPopstateRef.current) {
        closingFromPopstateRef.current = false;
        return;
      }

      if (historyIndexRef.current > 0) {
        const nextIndex = Math.max(0, historyIndexRef.current - 1);
        const targetEntry = historyStackRef.current[nextIndex];
        historyDepthRef.current = Math.max(1, historyDepthRef.current - 1);
        setHistoryIndex(nextIndex);
        setLoadError(null);
        setIsLoading(targetEntry?.kind === 'web');
        return;
      }

      // Never silently destroy a protected exam session on browser/Android Back
      if (isProtectedExamRef.current) {
        window.history.pushState(
          { glfInAppBrowser: true, programId: request.programId },
          '',
          window.location.href,
        );
        historyDepthRef.current = 1;
        setShowExitConfirm(true);
        return;
      }

      if (historyDepthRef.current > 0) {
        historyDepthRef.current = 0;
        closingFromPopstateRef.current = true;
        const notifyClose = request.onSessionClose;
        onClose();
        notifyClose?.(isExamCompleted ? 'exam_completed' : 'user_exit');
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        requestCloseOrConfirm();
      }
    };

    const handleNativeBackButton = (event: Event) => {
      event.preventDefault();
      handleBackNavigation();
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('backbutton', handleNativeBackButton);

    let capacitorHandle: { remove: () => void | Promise<void> } | null = null;
    const capApp = (window as CapacitorWindowLike).Capacitor?.Plugins?.App;
    if (capApp?.addListener) {
      const maybePromise = capApp.addListener('backButton', () => {
        handleBackNavigation();
      });
      if (maybePromise && 'then' in maybePromise) {
        void maybePromise.then((handle) => {
          capacitorHandle = handle;
        });
      } else if (maybePromise) {
        capacitorHandle = maybePromise;
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('backbutton', handleNativeBackButton);
      if (capacitorHandle) {
        void capacitorHandle.remove();
      }
      document.body.style.overflow = previousOverflow;
    };
  }, [
    handleBackNavigation,
    isExamCompleted,
    onClose,
    request,
    requestCloseOrConfirm,
  ]);

  const handleConfirmUnapproved = () => {
    if (!pendingUnapproved) return;
    if (historyStack.length === 0) {
      setHistoryStack([
        {
          kind: 'web',
          url: pendingUnapproved.url,
          title: pendingUnapproved.title,
        },
      ]);
      setHistoryIndex(0);
      setPendingUnapproved(null);
      setLoadError(null);
      setIsLoading(true);
      setReloadNonce((n) => n + 1);
    } else {
      pushStackEntry({
        kind: 'web',
        url: pendingUnapproved.url,
        title: pendingUnapproved.title,
      });
    }
  };

  if (!request) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-inapp-modal-open="true"
      aria-label={`${activeTitle} in-app browser`}
      className="fixed inset-0 z-50 flex justify-center bg-[#172B27]/45 backdrop-blur-xs"
    >
      <div
        className={`w-full ${
          isExamPortalSession ? 'max-w-[540px]' : 'max-w-[480px]'
        } h-[100dvh] flex flex-col bg-[#FFFDF6] shadow-[0_24px_70px_-18px_rgba(0,77,64,0.45)] overflow-hidden`}
      >
        {/* Safe-area-aware Embedded Browser Top Navigation Bar */}
        <header className="shrink-0 bg-white border-b border-[#DDEBE5] pt-[max(env(safe-area-inset-top),8px)] px-3 pb-2.5 shadow-[0_6px_18px_-14px_rgba(0,105,92,0.22)]">
          <div className="flex items-center gap-1.5">
            {/* Back Button (steps back in stack or triggers safe exit check for exams) */}
            <button
              type="button"
              onClick={handleBackNavigation}
              aria-label={
                canGoBackInStack
                  ? 'Go back to previous page'
                  : 'Return to Student Dashboard'
              }
              className="h-10 w-10 rounded-xl bg-[#F5FBF8] border border-[#DDEBE5] text-[#172B27] flex items-center justify-center shrink-0 transition-colors hover:border-[#B7DFD1] hover:text-[#00695C] active:scale-95 focus-visible:outline-2 focus-visible:outline-[#00695C]"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
            </button>

            {/* Forward Button (hidden during focused exam portal sessions) */}
            {!isExamPortalSession && (
              <button
                type="button"
                onClick={handleForwardNavigation}
                disabled={!canGoForwardInStack}
                aria-label="Go forward"
                className="h-10 w-9 rounded-xl bg-[#F5FBF8] border border-[#DDEBE5] text-[#172B27] flex items-center justify-center shrink-0 transition-colors hover:border-[#B7DFD1] hover:text-[#00695C] active:scale-95 disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-[#00695C]"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
              </button>
            )}

            {/* Page Title & Verified HTTPS Origin */}
            <div className="min-w-0 flex-1 px-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <p className="font-display text-[13.5px] font-bold text-[#172B27] truncate leading-tight">
                  {activeTitle}
                </p>
                {isExamPortalSession && (
                  <span className="px-1.5 py-0.5 rounded-md bg-[#E8F9F1] text-[#004D40] font-display text-[10px] font-bold shrink-0">
                    {isExamCompleted
                      ? 'Completed'
                      : isExamActive
                        ? 'Exam Active'
                        : 'In-App'}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1 mt-0.5 text-[11px] font-medium text-[#667873]">
                <Lock
                  className="h-3 w-3 text-[#00695C] shrink-0"
                  strokeWidth={2.4}
                  aria-hidden="true"
                />
                <span className="truncate">
                  {activeOriginDisplay || 'Secure In-App Portal'}
                </span>
              </div>
            </div>

            {/* Optional In-App Download Button for Official PDFs */}
            {request.allowInAppDownload && activeUrl && (
              <button
                type="button"
                onClick={() => void handleInAppDownload()}
                disabled={isDownloading}
                aria-label="Download document in-app"
                className="h-10 w-10 rounded-xl bg-[#F5FBF8] border border-[#DDEBE5] text-[#004D40] flex items-center justify-center shrink-0 transition-colors hover:bg-[#E8F9F1] active:scale-95 disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-[#00695C]"
              >
                <Download className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
              </button>
            )}

            {/* Reload Button */}
            <button
              type="button"
              onClick={handleReload}
              disabled={!activeUrl}
              aria-label="Reload page"
              className="h-10 w-10 rounded-xl bg-[#F5FBF8] border border-[#DDEBE5] text-[#00695C] flex items-center justify-center shrink-0 transition-colors hover:bg-[#E8F9F1] active:scale-95 disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-[#00695C]"
            >
              <RotateCw
                className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
                strokeWidth={2.2}
                aria-hidden="true"
              />
            </button>

            {/* Close Browser Button */}
            <button
              type="button"
              onClick={requestCloseOrConfirm}
              aria-label="Close embedded browser and return to app"
              className="h-10 w-10 rounded-xl bg-[#E8F9F1] text-[#004D40] flex items-center justify-center shrink-0 transition-colors hover:bg-[#B7DFD1] active:scale-95 focus-visible:outline-2 focus-visible:outline-[#00695C]"
            >
              <X className="h-[18px] w-[18px]" strokeWidth={2.3} aria-hidden="true" />
            </button>
          </div>
          {downloadNotice && (
            <p
              role="status"
              className="mt-2 rounded-xl bg-[#F5FBF8] border border-[#DDEBE5] px-3 py-1.5 text-[11.5px] text-[#004D40] font-medium"
            >
              {downloadNotice}
            </p>
          )}
        </header>

        {/* Top Loading Progress Bar */}
        <div className="h-1 w-full bg-[#E8F9F1] shrink-0 overflow-hidden">
          {isLoading && (
            <div
              role="progressbar"
              aria-label="Loading portal page"
              className="h-full w-2/5 bg-gradient-to-r from-[#00695C] via-[#26A69A] to-[#004D40] rounded-full animate-pulse"
            />
          )}
        </div>

        {/* Main Embedded Content Area */}
        <div className="relative flex-1 min-h-0 bg-white pb-[env(safe-area-inset-bottom)]">
          {/* Blocked Insecure URL Screen */}
          {blockedReason && (
            <div className="h-full flex items-center justify-center p-6 bg-[#FFFDF6]">
              <div className="w-full rounded-[24px] bg-white border border-[#FAD0D0] p-5 text-center shadow-[0_14px_34px_-16px_rgba(0,105,92,0.18)] space-y-3">
                <span className="mx-auto h-12 w-12 rounded-2xl bg-[#FFF0F0] text-[#D94343] flex items-center justify-center">
                  <ShieldAlert className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
                </span>
                <h2 className="font-display text-[17px] font-bold text-[#172B27]">
                  Link Blocked for Security
                </h2>
                <p className="text-[13px] leading-relaxed text-[#667873]">
                  {blockedReason}
                </p>
                <button
                  type="button"
                  onClick={handleBackNavigation}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#00695C] text-white font-display text-[13.5px] font-semibold active:scale-[0.98]"
                >
                  {historyStack.length > 0 ? 'Go Back' : 'Return to App'}
                </button>
              </div>
            </div>
          )}

          {/* Unapproved External Domain Confirmation Screen */}
          {!blockedReason && pendingUnapproved && (
            <div className="h-full flex items-center justify-center p-6 bg-[#FFFDF6]">
              <div className="w-full rounded-[24px] bg-white border border-[#B7DFD1] p-5 text-center shadow-[0_14px_34px_-16px_rgba(0,105,92,0.18)] space-y-3.5">
                <span className="mx-auto h-12 w-12 rounded-2xl bg-[#FFF0F0] text-[#D94343] flex items-center justify-center">
                  <AlertTriangle className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
                </span>
                <h2 className="font-display text-[17px] font-bold text-[#172B27]">
                  External Website Notice
                </h2>
                <p className="text-[13px] leading-relaxed text-[#667873]">
                  {pendingUnapproved.reason}
                </p>
                <div className="rounded-xl bg-[#F5FBF8] border border-[#DDEBE5] px-3 py-2 text-[12px] font-medium text-[#172B27] break-all">
                  {pendingUnapproved.hostname}
                </div>
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleBackNavigation}
                    className="min-h-[46px] px-3 py-2.5 rounded-2xl bg-[#F5FBF8] border border-[#DDEBE5] font-display text-[13px] font-semibold text-[#172B27] active:scale-[0.98]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmUnapproved}
                    className="min-h-[46px] px-3 py-2.5 rounded-2xl bg-gradient-to-br from-[#00695C] to-[#004D40] font-display text-[13px] font-semibold text-white active:scale-[0.98]"
                  >
                    Continue In-App
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Offline State Screen */}
          {!blockedReason && !pendingUnapproved && activeUrl && isOffline && (
            <div className="h-full flex items-center justify-center p-6 bg-[#FFFDF6]">
              <div className="w-full rounded-[24px] bg-white border border-[#DDEBE5] p-5 text-center shadow-[0_14px_34px_-16px_rgba(0,105,92,0.18)] space-y-3.5">
                <span className="mx-auto h-12 w-12 rounded-2xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center">
                  <WifiOff className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
                </span>
                <h2 className="font-display text-[17px] font-bold text-[#172B27]">
                  No Internet Connection
                </h2>
                <p className="text-[13px] leading-relaxed text-[#667873]">
                  Please check your mobile data or Wi-Fi connection and tap Reload
                  to reconnect to {activeTitle}. Your saved answers remain safe on the server.
                </p>
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => finalizeClose('user_exit')}
                    className="min-h-[46px] px-3 py-2.5 rounded-2xl bg-[#F5FBF8] border border-[#DDEBE5] font-display text-[13px] font-semibold text-[#172B27]"
                  >
                    Back to Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={handleReload}
                    className="min-h-[46px] px-3 py-2.5 rounded-2xl bg-[#00695C] font-display text-[13px] font-semibold text-white"
                  >
                    Reload
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Load Error Screen */}
          {!blockedReason &&
            !pendingUnapproved &&
            activeUrl &&
            !isOffline &&
            loadError && (
              <div className="h-full flex items-center justify-center p-6 bg-[#FFFDF6]">
                <div className="w-full rounded-[24px] bg-white border border-[#DDEBE5] p-5 text-center shadow-[0_14px_34px_-16px_rgba(0,105,92,0.18)] space-y-3.5">
                  <span className="mx-auto h-12 w-12 rounded-2xl bg-[#FFF0F0] text-[#D94343] flex items-center justify-center">
                    <AlertTriangle className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <h2 className="font-display text-[17px] font-bold text-[#172B27]">
                    Unable to Load Portal
                  </h2>
                  <p className="text-[13px] leading-relaxed text-[#667873]">
                    {loadError}
                  </p>
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => finalizeClose('user_exit')}
                      className="min-h-[46px] px-3 py-2.5 rounded-2xl bg-[#F5FBF8] border border-[#DDEBE5] font-display text-[13px] font-semibold text-[#172B27]"
                    >
                      Back to Dashboard
                    </button>
                    <button
                      type="button"
                      onClick={handleReload}
                      className="min-h-[46px] px-3 py-2.5 rounded-2xl bg-[#00695C] font-display text-[13px] font-semibold text-white"
                    >
                      Retry Loading
                    </button>
                  </div>
                </div>
              </div>
            )}

          {/* Embedded Secure Portal Frame / Official In-App PDF Viewer */}
          {!blockedReason &&
            !pendingUnapproved &&
            activeUrl &&
            !isOffline &&
            !loadError &&
            (isInlinePdfDocument ? (
              <InAppPdfViewer
                key={`${activeUrl}-${reloadNonce}`}
                url={activeUrl}
                title={activeTitle}
                reloadNonce={reloadNonce}
                onLoaded={() => {
                  setIsLoading(false);
                  setLoadError(null);
                }}
                onError={(message) => {
                  setIsLoading(false);
                  setLoadError(message);
                }}
              />
            ) : (
              <>
                {isLoading && (
                  <div
                    aria-live="polite"
                    className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#F5FBF8]/92 backdrop-blur-[1px]"
                  >
                    <span className="h-11 w-11 rounded-2xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shadow-xs">
                      <RotateCw className="h-5 w-5 animate-spin" strokeWidth={2.2} aria-hidden="true" />
                    </span>
                    <div className="text-center px-6">
                      <p className="font-display text-[14px] font-bold text-[#172B27]">
                        Opening {activeTitle}
                      </p>
                      <p className="text-[12px] text-[#667873] mt-0.5 truncate max-w-[280px]">
                        {activeOriginDisplay}
                      </p>
                    </div>
                  </div>
                )}

                <iframe
                  key={`${activeUrl}-${reloadNonce}`}
                  ref={iframeRef}
                  src={activeUrl}
                  title={activeTitle}
                  referrerPolicy="strict-origin-when-cross-origin"
                  sandbox="allow-scripts allow-same-origin allow-forms allow-modals"
                  allow={
                    request.enableExamProctoringPermissions
                      ? 'camera; microphone; geolocation; fullscreen; autoplay; clipboard-write'
                      : 'clipboard-write'
                  }
                  allowFullScreen={Boolean(request.enableExamProctoringPermissions)}
                  onLoad={() => {
                    setIsLoading(false);
                    setLoadError(null);
                  }}
                  onError={() => {
                    setIsLoading(false);
                    setLoadError(
                      'The exam portal could not be loaded right now. Check your connection and tap Retry Loading.',
                    );
                  }}
                  className="h-full w-full border-0 bg-white"
                />
              </>
            ))}

          {/* Safe Exam Exit Confirmation Dialog (Protects against accidental Android Back/Close) */}
          {showExitConfirm && (
            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="exam-exit-confirm-title"
              className="absolute inset-0 z-30 flex items-center justify-center p-5 bg-[#172B27]/60 backdrop-blur-xs"
            >
              <div className="w-full max-w-[360px] rounded-[24px] bg-white border border-[#B7DFD1] p-5 shadow-[0_20px_50px_-14px_rgba(0,77,64,0.45)] space-y-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="h-10 w-10 rounded-xl bg-[#E8F9F1] text-[#004D40] flex items-center justify-center shrink-0">
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2
                    id="exam-exit-confirm-title"
                    className="font-display text-[16px] font-extrabold text-[#172B27]"
                  >
                    {isExamActive
                      ? 'Active Examination in Progress'
                      : 'Return to Student Dashboard?'}
                  </h2>
                </div>
                <p className="text-[12.5px] leading-relaxed text-[#667873]">
                  {isExamActive
                    ? 'Your examination session is currently active. Leaving now will not auto-submit your exam, and proctoring rules may log navigation away from the test.'
                    : 'Your exam portal session is open inside the app. Leaving now will not submit your examination, and your dashboard status will refresh upon return.'}
                </p>
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowExitConfirm(false)}
                    className="min-h-[46px] px-3 py-2.5 rounded-2xl bg-gradient-to-br from-[#00695C] to-[#004D40] font-display text-[13px] font-bold text-white active:scale-[0.98]"
                  >
                    Stay in Portal
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      finalizeClose(
                        isExamCompleted ? 'exam_completed' : 'user_exit',
                      )
                    }
                    className="min-h-[46px] px-3 py-2.5 rounded-2xl bg-[#F5FBF8] border border-[#DDEBE5] font-display text-[13px] font-bold text-[#172B27] active:scale-[0.98]"
                  >
                    Return to Dashboard
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
