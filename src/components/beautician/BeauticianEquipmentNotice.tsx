import React from 'react';
import { AlertTriangle, Sparkles } from 'lucide-react';
import { BEAUTICIAN_CONTENT } from '../../data/beautician.ts';
import { BeauticianEquipmentBagIllustration } from './BeauticianArtwork.tsx';

/**
 * Prominent, non-collapsible Important Notice informing all trainees that they
 * must bring their own basic beautician tools and personal practice materials.
 */
export const BeauticianEquipmentNotice: React.FC = () => {
  return (
    <section
      aria-label="Important equipment notice"
      role="note"
      className="gtst-card-enter rounded-[24px] bg-gradient-to-br from-[#FFF9EE] via-[#FFF4E0] to-[#FFECD2] border border-[#F3CE93] p-4 sm:p-5 shadow-[0_14px_32px_-18px_rgba(180,83,9,0.22)]"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex items-start gap-2.5">
            <span
              className="h-10 w-10 rounded-2xl bg-[#FDE4B8] text-[#B45309] shrink-0 flex items-center justify-center shadow-xs"
              aria-hidden="true"
            >
              <AlertTriangle className="h-5 w-5" strokeWidth={2.3} />
            </span>

            <div className="min-w-0 flex-1">
              <p className="font-display text-[10.5px] sm:text-[11px] font-extrabold tracking-[0.05em] text-[#B45309] leading-snug">
                {BEAUTICIAN_CONTENT.noticeLabel}
              </p>
              <h2 className="font-display text-[15.5px] sm:text-[16.5px] font-extrabold text-[#172B27] leading-snug mt-0.5">
                {BEAUTICIAN_CONTENT.noticeHeading}
              </h2>
            </div>
          </div>

          <p className="text-[12.5px] sm:text-[13px] leading-relaxed text-[#223C36]">
            {BEAUTICIAN_CONTENT.noticeBody}
          </p>

          <div className="rounded-2xl bg-[#FDE9C4] border border-[#F0C782] px-3 py-2 inline-flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#B45309] shrink-0" aria-hidden="true" />
            <p className="font-display text-[12.5px] sm:text-[13px] font-extrabold text-[#92400E] leading-snug">
              {BEAUTICIAN_CONTENT.noticeEmphasis}
            </p>
          </div>
        </div>

        <BeauticianEquipmentBagIllustration className="w-[78px] h-[68px] sm:w-[96px] sm:h-[82px] shrink-0 self-end" />
      </div>
    </section>
  );
};
