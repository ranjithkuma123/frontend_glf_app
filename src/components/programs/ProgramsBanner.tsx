import React from 'react';
import { BookOpenCheck } from 'lucide-react';

export interface ProgramsBannerProps {
  totalPrograms: number;
}

/**
 * Compact soft-violet introduction banner at the top of the Programs screen.
 * Designed to stay balanced and airy on 360px–430px viewports without feeling oversized.
 */
export const ProgramsBanner: React.FC<ProgramsBannerProps> = ({ totalPrograms }) => {
  return (
    <section
      aria-label="Programs introduction"
      className="relative overflow-hidden rounded-[24px] p-4 sm:p-5 text-white shadow-[0_16px_34px_-16px_rgba(0,105,92,0.52)]"
      style={{
        background:
          'linear-gradient(135deg, #004D40 0%, #00695C 52%, #00796B 100%)',
      }}
    >
      <div
        className="pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full bg-white/12"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-12 right-12 h-28 w-28 rounded-full bg-[#E8F9F1]/15"
        aria-hidden="true"
      />

      <div className="relative z-10 flex items-center gap-3.5">
        <div className="min-w-0 flex-1">
          <p className="text-[11.5px] font-semibold tracking-wide text-[#E8F9F1] tabular-nums">
            {totalPrograms} Verified Initiatives
          </p>
          <h2 className="font-display text-[18px] font-bold leading-snug text-white mt-0.5">
            Discover Our Programs
          </h2>
          <p className="text-[12.5px] leading-relaxed text-[#E8F9F1] mt-1.5">
            Explore opportunities that empower students, teachers and communities
            through education, skills and innovation.
          </p>
        </div>

        <div className="shrink-0 w-[84px] h-[94px] rounded-[18px] overflow-hidden border border-white/25 bg-white/15 shadow-[0_10px_22px_-10px_rgba(0,77,64,0.4)] relative">
          <img
            src="/src/assets/images/initiative_teacher_academy_1797140500386.jpg"
            alt="Education initiatives at Give Laurels Foundation"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#004D40]/55 via-transparent to-transparent" />
          <span
            className="absolute bottom-1.5 right-1.5 h-6 w-6 rounded-lg bg-white/90 text-[#00695C] flex items-center justify-center"
            aria-hidden="true"
          >
            <BookOpenCheck className="h-3.5 w-3.5" strokeWidth={2.2} />
          </span>
        </div>
      </div>
    </section>
  );
};
