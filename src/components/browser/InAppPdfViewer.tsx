import React, { useEffect, useRef, useState } from 'react';
import { RotateCw, ZoomIn, ZoomOut } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface InAppPdfViewerProps {
  url: string;
  title: string;
  reloadNonce?: number;
  compact?: boolean;
  onLoaded?: () => void;
  onError?: (message: string) => void;
}

/**
 * High-DPI in-app PDF renderer powered by pdfjs-dist.
 *
 * Renders actual PDF pages directly onto HTML canvas elements so official PDFs
 * display reliably inside desktop browsers, nested preview frames, mobile browsers,
 * and Android Capacitor WebViews (which lack a native browser PDF plugin).
 */
export const InAppPdfViewer: React.FC<InAppPdfViewerProps> = ({
  url,
  title,
  reloadNonce = 0,
  compact = false,
  onLoaded,
  onError,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pagesHostRef = useRef<HTMLDivElement | null>(null);
  const onLoadedRef = useRef(onLoaded);
  const onErrorRef = useRef(onError);
  onLoadedRef.current = onLoaded;
  onErrorRef.current = onError;

  const [zoom, setZoom] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [isRendering, setIsRendering] = useState(true);
  const [renderError, setRenderError] = useState<string | null>(null);

  useEffect(() => {
    setZoom(1);
  }, [url]);

  useEffect(() => {
    let cancelled = false;
    let loadingTask: pdfjsLib.PDFDocumentLoadingTask | null = null;
    let loadedDoc: pdfjsLib.PDFDocumentProxy | null = null;

    const renderPdf = async () => {
      setIsRendering(true);
      setRenderError(null);

      try {
        const isLocalAsset = url.startsWith('/');
        const response = await fetch(url, {
          credentials: isLocalAsset ? 'same-origin' : 'include',
        });
        if (!response.ok) {
          throw new Error(`Could not load PDF file (HTTP ${response.status}).`);
        }

        const buffer = await response.arrayBuffer();
        if (cancelled) return;

        loadingTask = pdfjsLib.getDocument({
          data: new Uint8Array(buffer),
        });
        const pdfDoc = await loadingTask.promise;
        loadedDoc = pdfDoc;
        if (cancelled) {
          void pdfDoc.cleanup();
          return;
        }

        setPageCount(pdfDoc.numPages);

        const host = pagesHostRef.current;
        const containerWidth = containerRef.current?.clientWidth ?? 420;
        if (!host) return;

        host.innerHTML = '';

        const targetCssWidth = Math.max(
          240,
          Math.floor((containerWidth - (compact ? 16 : 32)) * zoom),
        );
        const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

        const pagesToRender = compact ? 1 : pdfDoc.numPages;

        for (let pageNum = 1; pageNum <= pagesToRender; pageNum += 1) {
          const page = await pdfDoc.getPage(pageNum);
          if (cancelled) return;

          const baseViewport = page.getViewport({ scale: 1 });
          const cssScale = targetCssWidth / baseViewport.width;
          const renderViewport = page.getViewport({ scale: cssScale * dpr });

          const pageWrapper = document.createElement('div');
          pageWrapper.className =
            'mx-auto rounded-2xl overflow-hidden bg-white border border-[#DDEBE5] shadow-[0_10px_28px_-14px_rgba(0,77,64,0.22)]';
          pageWrapper.style.width = `${Math.round(baseViewport.width * cssScale)}px`;

          const canvas = document.createElement('canvas');
          canvas.width = Math.ceil(renderViewport.width);
          canvas.height = Math.ceil(renderViewport.height);
          canvas.style.width = `${Math.round(baseViewport.width * cssScale)}px`;
          canvas.style.height = `${Math.round(baseViewport.height * cssScale)}px`;
          canvas.style.display = 'block';
          canvas.setAttribute('aria-label', `${title} — Page ${pageNum}`);

          const ctx = canvas.getContext('2d');
          if (ctx) {
            await page.render({
              canvasContext: ctx,
              viewport: renderViewport,
              canvas,
            }).promise;
          }

          if (cancelled) return;
          pageWrapper.appendChild(canvas);
          host.appendChild(pageWrapper);
        }

        setIsRendering(false);
        onLoadedRef.current?.();
      } catch (err) {
        if (cancelled) return;
        const msg =
          err instanceof Error && err.message
            ? err.message
            : 'Unable to render this PDF document inside the app.';
        setIsRendering(false);
        setRenderError(msg);
        onErrorRef.current?.(msg);
      }
    };

    void renderPdf();

    return () => {
      cancelled = true;
      if (loadingTask) {
        void loadingTask.destroy().catch(() => {});
      }
      if (loadedDoc) {
        void loadedDoc.cleanup().catch(() => {});
      }
    };
  }, [compact, reloadNonce, title, url, zoom]);

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(0.75, Number((prev - 0.25).toFixed(2))));
  };

  const handleZoomReset = () => {
    setZoom(1);
  };

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(2.25, Number((prev + 0.25).toFixed(2))));
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${
        compact ? 'min-h-[260px]' : 'h-full flex flex-col'
      } bg-[#FFFDF6]`}
    >
      {!compact && (
        <div className="shrink-0 bg-white/95 border-b border-[#DDEBE5] px-3.5 py-2 flex items-center justify-between gap-2">
          <span className="font-display text-[11.5px] font-bold text-[#004D40] tabular-nums">
            {pageCount > 0
              ? `${pageCount} ${pageCount === 1 ? 'Page' : 'Pages'} · Official PDF`
              : 'Official PDF Document'}
          </span>

          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={zoom <= 0.75}
              aria-label="Zoom out PDF"
              className="h-8 w-8 rounded-lg bg-[#F5FBF8] border border-[#DDEBE5] text-[#172B27] flex items-center justify-center transition-colors hover:border-[#B7DFD1] hover:text-[#00695C] disabled:opacity-40"
            >
              <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleZoomReset}
              aria-label="Reset PDF zoom"
              className="h-8 px-2.5 rounded-lg bg-[#E8F9F1] text-[#004D40] font-display text-[11px] font-bold tabular-nums"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={handleZoomIn}
              disabled={zoom >= 2.25}
              aria-label="Zoom in PDF"
              className="h-8 w-8 rounded-lg bg-[#F5FBF8] border border-[#DDEBE5] text-[#172B27] flex items-center justify-center transition-colors hover:border-[#B7DFD1] hover:text-[#00695C] disabled:opacity-40"
            >
              <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <div
        className={
          compact
            ? 'p-2 overflow-hidden'
            : 'flex-1 min-h-0 overflow-auto p-4 space-y-4'
        }
      >
        {isRendering && (
          <div
            aria-live="polite"
            className="flex flex-col items-center justify-center gap-2.5 py-12 text-center"
          >
            <span className="h-10 w-10 rounded-2xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center">
              <RotateCw className="h-4.5 w-4.5 animate-spin" aria-hidden="true" />
            </span>
            <p className="font-display text-[13px] font-bold text-[#172B27]">
              Rendering {title}...
            </p>
          </div>
        )}

        {renderError && !isRendering && (
          <div
            role="alert"
            className="rounded-2xl bg-white border border-[#FAD0D0] p-4 text-center text-[12.5px] text-[#172B27]"
          >
            {renderError}
          </div>
        )}

        <div
          ref={pagesHostRef}
          className={isRendering ? 'hidden' : 'space-y-4'}
        />
      </div>
    </div>
  );
};
