import React, { useState } from 'react';
import { ArrowRight, Calendar, Sparkles } from 'lucide-react';
import {
  formatUpdateDate,
  type FoundationUpdateRecord,
} from '../../data/updates.ts';

export interface FeaturedAnnouncementCardProps {
  update: FoundationUpdateRecord;
  onReadMore: (updateId: string) => void;
}

/**
 * Highlighted soft-violet card rendered only when a verified featured
 * announcement exists in actual application data.
 */
export const FeaturedAnnouncementCard: React.FC<
  FeaturedAnnouncementCardProps
> = ({ update, onReadMore }) => {
  const [imageFailed, setImageFailed] = useState(false);
  const formattedDate = formatUpdateDate(update.publishedAt);
  const showImage = Boolean(update.imageUrl) && !imageFailed;

  return (
    <article className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#E8F9F1] via-[#FFFDF6] to-[#FFFFFF] border border-[#B7DFD1] p-4 sm:p-5 shadow-[0_14px_34px_-16px_rgba(0,105,92,0.24)]">
      {showImage && (
        <div className="mb-3.5 aspect-[16/9] w-full rounded-[16px] overflow-hidden bg-white border border-[#DDEBE5]">
          <img
            src={update.imageUrl}
            alt={update.imageAlt ?? update.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#00695C] text-white font-display text-[11px] font-bold leading-none">
          <Sparkles className="h-3 w-3 shrink-0" strokeWidth={2.2} aria-hidden="true" />
          <span>{update.category}</span>
        </span>
        {formattedDate && (
          <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#667873] tabular-nums">
            <Calendar className="h-3.5 w-3.5 text-[#00695C]" aria-hidden="true" />
            <span>{formattedDate}</span>
          </span>
        )}
      </div>

      <h3 className="font-display text-[18px] font-bold text-[#172B27] leading-snug mt-3">
        {update.title}
      </h3>
      <p className="text-[13.5px] leading-relaxed text-[#667873] mt-1.5">
        {update.summary}
      </p>

      <div className="mt-4">
        <button
          type="button"
          onClick={() => onReadMore(update.id)}
          className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-2xl bg-gradient-to-br from-[#00695C] to-[#004D40] text-white font-display text-[13.5px] font-semibold whitespace-nowrap shadow-[0_10px_20px_-8px_rgba(0,105,92,0.5)] transition-all duration-150 hover:brightness-105 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
        >
          <span>Read More</span>
          <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
};
