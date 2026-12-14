import React from 'react';
import { MapPin } from 'lucide-react';
import {
  GTST_CONTENT,
  GTST_PARTICIPATING_STATES,
} from '../../data/gtst.ts';
import type { PastelAccent } from '../../theme/tokens.ts';
import { FoundationLogo } from '../ui/index.ts';

const STATE_ACCENT_STYLES: Record<
  PastelAccent,
  { badgeBg: string; badgeText: string; border: string }
> = {
  violet: {
    badgeBg: 'bg-[#E8F9F1]',
    badgeText: 'text-[#00695C]',
    border: 'border-[#B7DFD1]',
  },
  pink: {
    badgeBg: 'bg-[#FFF0F0]',
    badgeText: 'text-[#D94343]',
    border: 'border-[#FAD0D0]',
  },
  blue: {
    badgeBg: 'bg-[#E6F5F3]',
    badgeText: 'text-[#3B6FD8]',
    border: 'border-[#CFE2FF]',
  },
  mint: {
    badgeBg: 'bg-[#E3F7EF]',
    badgeText: 'text-[#1E8A60]',
    border: 'border-[#C4ECDC]',
  },
  peach: {
    badgeBg: 'bg-[#FFF0E3]',
    badgeText: 'text-[#C96E1E]',
    border: 'border-[#F7DCBF]',
  },
};

/**
 * Foundation identity & five participating South India states with native scripts.
 */
export const GtstStatesSection: React.FC = () => {
  return (
    <section
      aria-label="Foundation and participating South India states"
      className="rounded-[26px] bg-white border border-[#DDEBE5] p-5 shadow-[0_12px_30px_-16px_rgba(0,105,92,0.16)] space-y-4"
    >
      {/* Foundation Identity Header */}
      <div className="flex items-center gap-3.5 pb-3.5 border-b border-[#FFFDF6]">
        <FoundationLogo size="md" shape="circle" />
        <div className="min-w-0">
          <p className="font-display text-[15px] font-extrabold tracking-[0.04em] text-[#172B27] leading-tight">
            GIVE LAURELS
          </p>
          <p className="font-display text-[11.5px] font-bold tracking-[0.06em] text-[#00695C] mt-0.5">
            FOUNDATION OF INDIA
          </p>
          <p className="text-[12px] text-[#667873] mt-1">
            {GTST_CONTENT.levelLabel} · 5 Participating States
          </p>
        </div>
      </div>

      {/* 5 Participating States Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        {GTST_PARTICIPATING_STATES.map((state, index) => {
          const tone = STATE_ACCENT_STYLES[state.accent];
          const isLastOdd = index === GTST_PARTICIPATING_STATES.length - 1;

          return (
            <div
              key={state.id}
              className={`rounded-[18px] bg-[#F5FBF8] border ${tone.border} p-3.5 ${
                isLastOdd ? 'col-span-2' : ''
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`h-7 w-7 rounded-lg shrink-0 flex items-center justify-center ${tone.badgeBg} ${tone.badgeText}`}
                  aria-hidden="true"
                >
                  <MapPin className="h-3.5 w-3.5" strokeWidth={2.2} />
                </span>
                <p className="font-display text-[12px] font-extrabold tracking-[0.03em] text-[#172B27] leading-tight">
                  {state.uppercaseName}
                </p>
              </div>
              <p
                className={`mt-2 text-[16px] font-bold leading-snug ${tone.badgeText}`}
              >
                {state.nativeName}
              </p>
              <p className="text-[11px] font-medium text-[#667873] mt-0.5">
                {state.name}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};
