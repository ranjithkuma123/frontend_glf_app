import React, { useEffect, useRef, useState } from 'react';
import { Check, Share2 } from 'lucide-react';
import { RANGAVALLIKA_CONTENT } from '../../data/rangavallika.ts';

/**
 * Safe mobile share trigger using Web Share API when supported,
 * with a clean clipboard copy fallback and brief confirmation icon.
 */
export const ShareEventButton: React.FC = () => {
  const [sharedFeedback, setSharedFeedback] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleShare = async () => {
    const sharePayload = {
      title: `${RANGAVALLIKA_CONTENT.title} — ${RANGAVALLIKA_CONTENT.subtitle}`,
      text: RANGAVALLIKA_CONTENT.intro,
      url: RANGAVALLIKA_CONTENT.websiteUrl,
    };

    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share(sharePayload);
        return;
      }
      if (
        typeof navigator !== 'undefined' &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === 'function'
      ) {
        await navigator.clipboard.writeText(RANGAVALLIKA_CONTENT.websiteUrl);
        setSharedFeedback(true);
        timerRef.current = window.setTimeout(() => setSharedFeedback(false), 1800);
      }
    } catch {
      // User dismissed native share sheet or clipboard permission denied; fail silently.
    }
  };

  return (
    <button
      type="button"
      onClick={() => {
        void handleShare();
      }}
      aria-label={sharedFeedback ? 'Event link copied' : 'Share Rangavallika event'}
      className="min-h-[44px] min-w-[44px] rounded-full bg-white border border-[#DDEBE5] flex items-center justify-center text-[#172B27] shadow-[0_6px_18px_-10px_rgba(0,105,92,0.2)] transition-transform duration-150 hover:border-[#B7DFD1] hover:text-[#00695C] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] shrink-0"
    >
      {sharedFeedback ? (
        <Check className="h-[18px] w-[18px] text-[#00695C]" strokeWidth={2.4} aria-hidden="true" />
      ) : (
        <Share2 className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
      )}
    </button>
  );
};
