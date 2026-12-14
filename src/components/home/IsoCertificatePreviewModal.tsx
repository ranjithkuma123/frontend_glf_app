import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  FileText,
  Info,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  ISO_CERTIFICATIONS_COPY,
  type IsoCertificationRecord,
} from '../../data/isoCertifications.ts';
import { InAppPdfViewer } from '../browser/InAppPdfViewer.tsx';

interface CapacitorAppPluginLike {
  addListener?: (
    eventName: 'backButton',
    listenerFunc: () => void,
  ) => Promise<{ remove: () => Promise<void> }> | { remove: () => void };
}

interface CapacitorWindowLike extends Window {
  Capacitor?: {
    Plugins?: {
      App?: CapacitorAppPluginLike;
    };
  };
}

export interface IsoCertificatePreviewModalProps {
  certificate: IsoCertificationRecord | null;
  onClose: () => void;
  onOpenPdf: (certificate: IsoCertificationRecord) => void;
}

/**
 * Full-screen mobile-friendly in-app certificate preview modal.
 * Supports Android/Capacitor hardware back button, browser back history, Escape key,
 * proportional uncropped certificate preview (when hosted/bundled), and direct
 * in-app PDF launching without redirecting to Chrome.
 */
export const IsoCertificatePreviewModal: React.FC<
  IsoCertificatePreviewModalProps
> = ({ certificate, onClose, onOpenPdf }) => {
  const historyPushedRef = useRef(false);
  const closingFromPopstateRef = useRef(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [sealFailed, setSealFailed] = useState(false);
  const [pdfNotice, setPdfNotice] = useState<string | null>(null);

  useEffect(() => {
    setImageFailed(false);
    setSealFailed(false);
    setPdfNotice(null);
  }, [certificate]);

  const closeCleanly = useCallback(() => {
    if (historyPushedRef.current && !closingFromPopstateRef.current) {
      historyPushedRef.current = false;
      window.history.back();
      return;
    }
    historyPushedRef.current = false;
    closingFromPopstateRef.current = false;
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!certificate) return;

    if (!historyPushedRef.current) {
      window.history.pushState(
        { glfIsoPreview: true, certId: certificate.id },
        '',
        window.location.href,
      );
      historyPushedRef.current = true;
    }

    const handlePopState = () => {
      if (historyPushedRef.current) {
        historyPushedRef.current = false;
        closingFromPopstateRef.current = true;
        onClose();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeCleanly();
      }
    };

    const handleNativeBack = (event: Event) => {
      event.preventDefault();
      closeCleanly();
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('backbutton', handleNativeBack);

    let capacitorHandle: { remove: () => void | Promise<void> } | null = null;
    const capApp = (window as CapacitorWindowLike).Capacitor?.Plugins?.App;
    if (capApp?.addListener) {
      const maybePromise = capApp.addListener('backButton', () => {
        closeCleanly();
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
      document.removeEventListener('backbutton', handleNativeBack);
      if (capacitorHandle) {
        void capacitorHandle.remove();
      }
      document.body.style.overflow = previousOverflow;
    };
  }, [certificate, closeCleanly, onClose]);

  if (!certificate) return null;

  const hasLivePreview = Boolean(certificate.imageUrl) && !imageFailed;
  const hasLiveSeal = Boolean(certificate.sealUrl) && !sealFailed;

  const handleViewPdf = () => {
    if (!certificate.pdfUrl) {
      setPdfNotice(
        `The official PDF document (${certificate.expectedPdfFilename}) is not yet attached or configured at a production HTTPS URL.`,
      );
      return;
    }
    setPdfNotice(null);
    // Avoid asynchronous window.history.back() popstate racing with the newly opened PDF viewer
    historyPushedRef.current = false;
    onOpenPdf(certificate);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-inapp-modal-open="true"
      aria-label={`${certificate.heading} preview`}
      className="fixed inset-0 z-50 flex justify-center bg-[#172B27]/50 backdrop-blur-xs"
    >
      <div className="w-full max-w-[480px] h-[100dvh] flex flex-col bg-[#FFFDF6] shadow-[0_24px_70px_-18px_rgba(0,77,64,0.45)] overflow-hidden">
        {/* Safe-area Top Bar */}
        <header className="shrink-0 bg-white border-b border-[#DDEBE5] pt-[max(env(safe-area-inset-top),8px)] px-3 pb-2.5 flex items-center gap-2">
          <button
            type="button"
            onClick={closeCleanly}
            aria-label="Back to Home"
            className="h-10 w-10 rounded-xl bg-[#F5FBF8] border border-[#DDEBE5] text-[#172B27] flex items-center justify-center shrink-0 transition-colors hover:text-[#00695C] active:scale-95 focus-visible:outline-2 focus-visible:outline-[#00695C]"
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
          </button>

          <div className="min-w-0 flex-1">
            <p className="font-display text-[14px] font-bold text-[#172B27] truncate">
              {certificate.heading}
            </p>
            <p className="text-[11px] font-medium text-[#667873] truncate">
              {certificate.title}
            </p>
          </div>

          <button
            type="button"
            onClick={closeCleanly}
            aria-label="Close certificate preview"
            className="h-10 w-10 rounded-xl bg-[#E8F9F1] text-[#004D40] flex items-center justify-center shrink-0 transition-colors hover:bg-[#B7DFD1] active:scale-95 focus-visible:outline-2 focus-visible:outline-[#00695C]"
          >
            <X className="h-[18px] w-[18px]" strokeWidth={2.3} aria-hidden="true" />
          </button>
        </header>

        {/* Scrollable Preview Body */}
        <div className="flex-1 overflow-y-auto p-4 pb-[max(env(safe-area-inset-bottom),20px)] space-y-4">
          <div className="rounded-[24px] bg-white border border-[#DDEBE5] p-4 shadow-[0_12px_28px_-16px_rgba(0,105,92,0.16)]">
            {hasLivePreview ? (
              <div className="rounded-[18px] bg-[#F5FBF8] border border-[#DDEBE5] p-2 overflow-hidden">
                <img
                  src={certificate.imageUrl}
                  alt={`${certificate.heading} — ${certificate.title}`}
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="w-full h-auto max-h-[360px] object-contain mx-auto rounded-xl"
                />
              </div>
            ) : certificate.pdfUrl ? (
              <div className="rounded-[18px] bg-[#F5FBF8] border border-[#DDEBE5] overflow-hidden h-[380px] sm:h-[440px]">
                <InAppPdfViewer
                  url={certificate.pdfUrl}
                  title={certificate.heading}
                />
              </div>
            ) : (
              <div className="rounded-[18px] bg-[#F5FBF8] border border-[#DDEBE5] p-5 text-center space-y-2.5">
                <span className="mx-auto h-12 w-12 rounded-2xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center">
                  <ShieldCheck className="h-6 w-6" strokeWidth={2.1} aria-hidden="true" />
                </span>
                <p className="font-display text-[11px] font-extrabold tracking-[0.08em] text-[#00695C]">
                  {certificate.categoryLabel}
                </p>
                <h3 className="font-display text-[17px] font-extrabold text-[#172B27]">
                  {certificate.heading}
                </h3>
                <p className="text-[12.5px] font-medium text-[#667873]">
                  {certificate.title}
                </p>
              </div>
            )}

            <div className="mt-3.5 flex items-center justify-between gap-2 flex-wrap">
              <span className="inline-flex items-center px-3 py-1 rounded-xl bg-[#E8F9F1] text-[#004D40] font-display text-[11.5px] font-bold">
                {certificate.certifiedLabel}
              </span>
              {hasLiveSeal && (
                <img
                  src={certificate.sealUrl}
                  alt={`${certificate.standardCode} certification seal`}
                  referrerPolicy="no-referrer"
                  onError={() => setSealFailed(true)}
                  className="h-10 w-auto object-contain"
                />
              )}
            </div>

            <dl className="mt-3.5 rounded-[18px] bg-[#F5FBF8] border border-[#DDEBE5] divide-y divide-[#DDEBE5] px-3.5">
              <div className="py-2.5 flex items-center justify-between gap-3 text-[12.5px]">
                <dt className="text-[#667873] font-medium">Certification</dt>
                <dd className="font-display font-bold text-[#172B27] tabular-nums">
                  {certificate.standardCode}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-3 text-[12.5px]">
                <dt className="text-[#667873] font-medium">Certificate No</dt>
                <dd className="font-display font-bold text-[#172B27] text-right break-all tabular-nums">
                  {certificate.certificateNumber}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-3 text-[12.5px]">
                <dt className="text-[#667873] font-medium">Issue Date</dt>
                <dd className="font-display font-bold text-[#172B27] tabular-nums">
                  {certificate.issueDate}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-3 text-[12.5px]">
                <dt className="text-[#667873] font-medium">Valid Until</dt>
                <dd className="font-display font-bold text-[#172B27] tabular-nums">
                  {certificate.validUntil}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={handleViewPdf}
              className="mt-4 w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 rounded-2xl bg-[#00695C] text-white font-display text-[13.5px] font-bold shadow-[0_10px_22px_-8px_rgba(0,105,92,0.5)] transition-all duration-150 hover:bg-[#004D40] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
            >
              <FileText className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              <span>{ISO_CERTIFICATIONS_COPY.viewPdfLabel}</span>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
            </button>

            {pdfNotice && (
              <div
                role="status"
                className="mt-3 rounded-2xl bg-[#F5FBF8] border border-[#DDEBE5] p-3 flex items-start gap-2.5 text-left"
              >
                <Info
                  className="h-4 w-4 text-[#00695C] shrink-0 mt-0.5"
                  strokeWidth={2.1}
                  aria-hidden="true"
                />
                <p className="text-[12px] leading-relaxed text-[#172B27]">
                  {pdfNotice}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
