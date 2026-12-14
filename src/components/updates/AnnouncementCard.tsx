import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Check,
  GraduationCap,
  Megaphone,
  Sparkles,
} from 'lucide-react';
import {
  formatUpdateDate,
  type FoundationUpdateRecord,
  type UpdateCategory,
} from '../../data/updates.ts';

function getCategoryBadgeClasses(category: UpdateCategory): string {
  switch (category) {
    case 'General Announcement':
    case 'Foundation News':
      return 'bg-gradient-to-r from-[#FF6B6B] to-[#E85555] text-white';
    case 'Programs':
    case 'Education':
      return 'bg-gradient-to-r from-[#06B6D4] to-[#2563EB] text-white';
    case 'Events':
      return 'bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] text-[#003B31]';
    case 'Examinations':
      return 'bg-gradient-to-r from-[#00695C] to-[#004D40] text-white';
    case 'Scholarships':
      return 'bg-gradient-to-r from-[#00897B] to-[#00897B] text-white';
  }
}

export interface AnnouncementCardProps {
  update: FoundationUpdateRecord;
  isRead?: boolean;
  onMarkRead?: (updateId: string) => void;
  onReadMore: (updateId: string) => void;
}

/**
 * Image-first horizontal announcement card for published foundation updates.
 * Supports category-coded gradient badges, optional read/unread state,
 * verified publication date, thumbnail, and Read More navigation.
 */
export const AnnouncementCard: React.FC<AnnouncementCardProps> = ({
  update,
  isRead = false,
  onMarkRead,
  onReadMore,
}) => {
  const [thumbFailed, setThumbFailed] = useState(false);
  const formattedDate = formatUpdateDate(update.publishedAt);
  const badgeClasses = getCategoryBadgeClasses(update.category);
  const showThumb = Boolean(update.imageUrl) && !thumbFailed;

  const handleOpen = () => {
    onMarkRead?.(update.id);
    onReadMore(update.id);
  };

  return (
    <article
      className={`rounded-[22px] bg-white border p-3.5 sm:p-4 shadow-[0_12px_28px_-14px_rgba(0,105,92,0.16)] transition-all duration-150 hover:border-[#B7DFD1] ${
        update.important ? 'border-[#26A69A]' : 'border-[#DDEBE5]'
      }`}
    >
      <div className="flex flex-col min-[360px]:flex-row items-stretch gap-3 sm:gap-4">
        <div className="min-w-0 flex-1 flex flex-col justify-between">
          <div>
            {/* Category & Data-Driven Notice Tags */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-display text-[10.5px] font-bold leading-none ${badgeClasses}`}
              >
                {update.category === 'Events' ? (
                  <Calendar className="h-3 w-3 shrink-0" strokeWidth={2.3} aria-hidden="true" />
                ) : update.category === 'Programs' ||
                  update.category === 'Education' ? (
                  <GraduationCap className="h-3 w-3 shrink-0" strokeWidth={2.3} aria-hidden="true" />
                ) : (
                  <Megaphone className="h-3 w-3 shrink-0" strokeWidth={2.3} aria-hidden="true" />
                )}
                <span>{update.category}</span>
              </span>

              {update.important && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E8F9F1] text-[#004D40] font-display text-[10.5px] font-bold leading-none">
                  <AlertCircle className="h-3 w-3 shrink-0" strokeWidth={2.3} aria-hidden="true" />
                  <span>Important Notice</span>
                </span>
              )}

              {update.isNew && !isRead && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#FFF0F0] text-[#E85555] font-display text-[10px] font-extrabold leading-none">
                  <Sparkles className="h-2.5 w-2.5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
                  <span>New</span>
                </span>
              )}
            </div>

            <h3 className="font-display text-[15.5px] sm:text-[16.5px] font-extrabold text-[#003B31] leading-snug mt-2">
              {update.title}
            </h3>

            <p className="text-[12px] sm:text-[12.5px] leading-relaxed text-[#49635D] mt-1 line-clamp-2">
              {update.summary}
            </p>
          </div>

          <div className="mt-3 pt-1 flex flex-wrap items-center justify-between gap-2">
            {formattedDate ? (
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#172B27] tabular-nums">
                <Calendar className="h-3.5 w-3.5 text-[#00695C] shrink-0" aria-hidden="true" />
                <span>{formattedDate}</span>
              </span>
            ) : (
              <span className="text-[11.5px] font-semibold text-[#667873]">
                Official Notice
              </span>
            )}

            <div className="flex items-center gap-2">
              {onMarkRead && !isRead && (
                <button
                  type="button"
                  onClick={() => onMarkRead(update.id)}
                  aria-label={`Mark ${update.title} as read`}
                  className="inline-flex items-center gap-1 min-h-[34px] px-2.5 py-1 rounded-full bg-[#F2FBF7] text-[#00695C] text-[11px] font-bold hover:bg-[#E8F9F1] active:scale-[0.97]"
                >
                  <Check className="h-3 w-3" strokeWidth={2.4} aria-hidden="true" />
                  <span>Read</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleOpen}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-full bg-white border-[1.5px] border-[#00695C] text-[#004D40] font-display text-[11.5px] font-bold whitespace-nowrap transition-colors hover:bg-[#F5FBF8] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
              >
                <span>Read More</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2.3} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {showThumb && (
          <div className="w-full h-[132px] min-[360px]:w-[116px] min-[360px]:h-auto sm:w-[140px] rounded-[18px] min-[360px]:rounded-l-[24px] min-[360px]:rounded-r-[16px] overflow-hidden bg-[#F5FBF8] border border-[#DDEBE5] shrink-0">
            <img
              src={update.imageUrl}
              alt={update.imageAlt ?? update.title}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setThumbFailed(true)}
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </div>
    </article>
  );
};
