import React, { useEffect, useRef, useState } from 'react';
import { Check, Share2 } from 'lucide-react';

export interface ShareProgramButtonProps {
  title: string;
  text: string;
  url?: string;
  ariaLabel?: string;
}

/**
 * Reusable safe mobile share action using Web Share API when supported,
 * with a clean clipboard fallback and brief check confirmation.
 */
export const ShareProgramButton: React.FC<ShareProgramButtonProps> = ({
  title,
  text,
  url,
  ariaLabel = 'Share program details',
}) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleShare = async () => {
    const targetUrl =
      url ?? (typeof window !== 'undefined' ? window.location.href : '');
    const shareText = targetUrl ? `${title} — ${text} (${targetUrl})` : `${title} — ${text}`;

    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title,
          text,
          ...(targetUrl ? { url: targetUrl } : {}),
        });
        return;
      }
      if (
        typeof navigator !== 'undefined' &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === 'function'
      ) {
        await navigator.clipboard.writeText(shareText);
        setCopied(true);
        timerRef.current = window.setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      // User dismissed share sheet or clipboard unavailable; ignore cleanly.
    }
  };

  return (
    <button
      type="button"
      onClick={() => {
        void handleShare();
      }}
      aria-label={copied ? 'Program details copied' : ariaLabel}
      className="min-h-[44px] min-w-[44px] rounded-full bg-white border border-[#DDEBE5] flex items-center justify-center text-[#172B27] shadow-[0_6px_18px_-10px_rgba(0,105,92,0.2)] transition-transform duration-150 hover:border-[#B7DFD1] hover:text-[#00695C] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] shrink-0"
    >
      {copied ? (
        <Check className="h-[18px] w-[18px] text-[#00695C]" strokeWidth={2.4} aria-hidden="true" />
      ) : (
        <Share2 className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
      )}
    </button>
  );
};
