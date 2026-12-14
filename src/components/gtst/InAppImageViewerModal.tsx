import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  RotateCw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

export interface InAppImageViewerModalProps {
  isOpen: boolean;
  imageUrl: string;
  title: string;
  alt: string;
  onClose: () => void;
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

/**
 * Full-screen in-app image viewer for official GTST+ graphic posters
 * (such as the Mock-2 Exam Timetable). Keeps viewing strictly inside the
 * Android app WebView with zoom controls, graceful error retry, and Android
 * hardware back-button support.
 */
export const InAppImageViewerModal: React.FC<InAppImageViewerModalProps> = ({
  isOpen,
  imageUrl,
  title,
  alt,
  onClose,
}) => {
  const [zoom, setZoom] = useState<number>(1);
  const [loadState, setLoadState] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    setZoom(1);
    setLoadState('loading');

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    const handleCordovaBack = (event: Event) => {
      event.preventDefault();
      onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('backbutton', handleCordovaBack);

    let capacitorHandle: { remove: () => void | Promise<void> } | null = null;
    const capApp = (window as CapacitorWindowLike).Capacitor?.Plugins?.App;
    if (capApp?.addListener) {
      const maybePromise = capApp.addListener('backButton', () => {
        onClose();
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
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('backbutton', handleCordovaBack);
      if (capacitorHandle) {
        void capacitorHandle.remove();
      }
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-inapp-modal-open="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex justify-center bg-[#172B27]/70 backdrop-blur-xs"
    >
      <div className="w-full max-w-[480px] h-[100dvh] flex flex-col bg-[#FFFDF6] shadow-2xl overflow-hidden">
        <header className="shrink-0 bg-white border-b border-[#DDEBE5] pt-[max(env(safe-area-inset-top),8px)] px-3 pb-2.5 flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <p className="font-display text-[14px] font-bold text-[#172B27] truncate">
              {title}
            </p>
            <p className="text-[11px] text-[#667873] truncate">
              In-App Official Graphic Viewer · {Math.round(zoom * 100)}%
            </p>
          </div>

          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
            disabled={zoom <= 1}
            aria-label="Zoom out"
            className="h-10 w-10 rounded-xl bg-[#F5FBF8] border border-[#DDEBE5] text-[#172B27] flex items-center justify-center shrink-0 disabled:opacity-40"
          >
            <ZoomOut className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.5).toFixed(1))))}
            disabled={zoom >= 2.5}
            aria-label="Zoom in"
            className="h-10 w-10 rounded-xl bg-[#F5FBF8] border border-[#DDEBE5] text-[#00695C] flex items-center justify-center shrink-0 disabled:opacity-40"
          >
            <ZoomIn className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close image viewer"
            className="h-10 w-10 rounded-xl bg-[#E8F9F1] text-[#004D40] flex items-center justify-center shrink-0"
          >
            <X className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        </header>

        <div className="flex-1 overflow-auto p-3 bg-[#FFFDF6] flex items-center justify-center">
          {loadState === 'error' ? (
            <div className="w-full rounded-[24px] bg-white border border-[#DDEBE5] p-5 text-center space-y-3">
              <span className="mx-auto h-12 w-12 rounded-2xl bg-[#FFF0F0] text-[#B32D2D] flex items-center justify-center">
                <AlertTriangle className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="font-display text-[16px] font-bold text-[#172B27]">
                Unable to Load Timetable Graphic
              </h2>
              <p className="text-[12.5px] text-[#667873] leading-relaxed">
                Check your internet connection and tap Retry to reload the official poster inside the app.
              </p>
              <button
                type="button"
                onClick={() => {
                  setLoadState('loading');
                  setRetryKey((k) => k + 1);
                }}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#00695C] text-white font-display text-[13px] font-bold"
              >
                <RotateCw className="h-4 w-4" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          ) : (
            <div className="w-full overflow-auto rounded-2xl bg-white border border-[#DDEBE5] p-2">
              {loadState === 'loading' && (
                <div className="h-64 rounded-xl bg-[#FFFDF6] animate-pulse flex items-center justify-center text-[12.5px] text-[#667873]">
                  Loading official graphic...
                </div>
              )}
              <img
                key={`${imageUrl}-${retryKey}`}
                src={imageUrl}
                alt={alt}
                referrerPolicy="no-referrer"
                onLoad={() => setLoadState('loaded')}
                onError={() => setLoadState('error')}
                style={{ width: `${Math.round(zoom * 100)}%` }}
                className={`max-w-none h-auto rounded-xl transition-[width] duration-150 ${
                  loadState === 'loaded' ? 'block' : 'hidden'
                }`}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
