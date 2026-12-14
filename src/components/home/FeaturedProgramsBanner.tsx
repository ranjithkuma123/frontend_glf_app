import React, { useId } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';

export interface FeaturedProgramsBannerProps {
  totalPrograms: number;
  onViewAll: () => void;
}

const PROGRAMS_BANNER_ASSETS = {
  bookWatermark: '/assets/home/watermark-programs.png',
} as const;

/**
 * Full-width Deep Teal & Amber banner introducing "Our Programs" on the Home screen.
 */
export const FeaturedProgramsBanner: React.FC<FeaturedProgramsBannerProps> = ({
  totalPrograms,
  onViewAll,
}) => {
  const uid = useId().replace(/:/g, '');

  return (
    <div className="relative overflow-hidden rounded-[24px] bg-[linear-gradient(135deg,#004D40_0%,#00695C_52%,#00796B_100%)] p-5 text-white ring-1 ring-inset ring-white/20 shadow-[0_18px_38px_-14px_rgba(0,77,64,0.44)]">
      {/* Soft Teal Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute -top-10 -right-8 z-[1] h-36 w-36 rounded-full bg-[#26A69A]/30 blur-2xl"
      />

      {/* Subtle translucent open-book watermark */}
      <img
        src={PROGRAMS_BANNER_ASSETS.bookWatermark}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="pointer-events-none select-none absolute right-2 -top-2 z-[2] w-[96px] h-auto object-contain opacity-[0.12] brightness-200"
      />

      {/* Mint & Amber Decorative Curved Waves */}
      <svg
        aria-hidden="true"
        viewBox="0 0 460 110"
        preserveAspectRatio="none"
        className="pointer-events-none select-none absolute inset-x-0 bottom-0 z-[3] h-[70px] w-full"
      >
        <defs>
          <linearGradient id={`pb-mint-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#00897B" stopOpacity="0.55" />
            <stop offset="55%" stopColor="#26A69A" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#E8F9F1" stopOpacity="0.35" />
          </linearGradient>
          <linearGradient id={`pb-amber-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFC107" stopOpacity="0.92" />
            <stop offset="60%" stopColor="#FFB300" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#FF6B6B" stopOpacity="0.68" />
          </linearGradient>
        </defs>
        <path
          d="M175 110 C 245 78, 310 58, 385 70 C 420 76, 442 58, 460 44 L 460 110 Z"
          fill={`url(#pb-mint-${uid})`}
        />
        <path
          d="M275 110 C 330 80, 392 84, 460 50 L 460 110 Z"
          fill={`url(#pb-amber-${uid})`}
        />
        <path
          d="M282 108 C 334 82, 395 86, 460 54"
          stroke="#FFFFFF"
          strokeOpacity="0.45"
          strokeWidth="1.5"
          fill="none"
        />
      </svg>

      {/* Foreground Circular Open-Book Icon, Heading & Pill View All Button */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span
            aria-hidden="true"
            className="h-11 w-11 rounded-full bg-white/16 border border-white/28 backdrop-blur-xs text-[#FFC107] flex items-center justify-center shrink-0 shadow-[0_8px_18px_-8px_rgba(0,45,38,0.42)]"
          >
            <BookOpen className="h-5 w-5" strokeWidth={2.1} />
          </span>
          <div className="min-w-0">
            <p className="text-[11.5px] font-semibold text-[#E8F9F1]/95 tabular-nums">
              {totalPrograms} {totalPrograms === 1 ? 'Initiative' : 'Initiatives'} · Give Laurels Foundation
            </p>
            <h2 className="font-display text-[20px] font-extrabold leading-tight tracking-[-0.02em] text-white mt-0.5">
              Our Programs
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full bg-[#FFC107] text-[#004D40] font-display text-[12.5px] font-extrabold whitespace-nowrap shrink-0 shadow-[0_10px_20px_-8px_rgba(0,45,38,0.4)] transition-all duration-150 hover:bg-[#FFD54F] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <span>View All</span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
        </button>
      </div>

      <p className="relative z-10 mt-3 text-[12.5px] sm:text-[13px] leading-[1.55] text-[#E8F9F1]/95 max-w-[38ch]">
        Explore our key initiatives for education, scholarships, skill
        development, and community empowerment.
      </p>
    </div>
  );
};
