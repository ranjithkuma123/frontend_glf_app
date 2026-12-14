import React from 'react';
import {
  CalendarDays,
  CheckCircle2,
  GraduationCap,
  Tag,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react';
import {
  BEAUTICIAN_COURSE_FACTS,
  type BeauticianCourseFact,
} from '../../data/beautician.ts';
import type { PastelAccent } from '../../theme/tokens.ts';
import {
  BeauticianHeroBrushCupIllustration,
  BeauticianHeroSceneIllustration,
} from './BeauticianArtwork.tsx';

const FACT_ICONS: Record<BeauticianCourseFact['iconKey'], LucideIcon> = {
  duration: CalendarDays,
  fee: Tag,
  seats: Users,
  age: UserRound,
  qualification: GraduationCap,
};

const FACT_TONES: Record<
  PastelAccent,
  { cardBg: string; cardBorder: string; iconBg: string; iconColor: string; valueColor: string }
> = {
  violet: {
    cardBg: 'bg-[#F2FBF7]',
    cardBorder: 'border-[#B7DFD1]',
    iconBg: 'bg-[#CBE8DC]',
    iconColor: 'text-[#00695C]',
    valueColor: 'text-[#172B27]',
  },
  pink: {
    cardBg: 'bg-[#FFF0F7]',
    cardBorder: 'border-[#FAD0D0]',
    iconBg: 'bg-[#FFE8E8]',
    iconColor: 'text-[#E04F4F]',
    valueColor: 'text-[#E04F4F]',
  },
  blue: {
    cardBg: 'bg-[#EEF6FF]',
    cardBorder: 'border-[#C8E0FF]',
    iconBg: 'bg-[#DCEBFF]',
    iconColor: 'text-[#2563EB]',
    valueColor: 'text-[#172B27]',
  },
  peach: {
    cardBg: 'bg-[#FFF5EA]',
    cardBorder: 'border-[#F8D8B5]',
    iconBg: 'bg-[#FFE8CC]',
    iconColor: 'text-[#D97706]',
    valueColor: 'text-[#172B27]',
  },
  mint: {
    cardBg: 'bg-[#ECFBF3]',
    cardBorder: 'border-[#BDECCF]',
    iconBg: 'bg-[#D7F5E5]',
    iconColor: 'text-[#16A34A]',
    valueColor: 'text-[#172B27]',
  },
};

export interface BeauticianHeroCardProps {
  onRegisterClick: () => void;
  isOpeningRegistration: boolean;
}

/**
 * Mobile-first Free Beautician Training Course hero section featuring a rich
 * pink-purple illustrated salon banner and all five colourful course highlight cards.
 */
export const BeauticianHeroCard: React.FC<BeauticianHeroCardProps> = () => {
  return (
    <section
      aria-label="Free Beautician Training Course overview"
      className="space-y-3.5"
    >
      {/* Pink-Purple Illustrated Hero Banner */}
      <div className="gtst-card-enter relative overflow-hidden rounded-[26px] bg-gradient-to-r from-[#D94343] via-[#1D8275] to-[#FF6B6B] text-white px-4 pt-4 pb-3.5 sm:px-5 sm:pt-5 sm:pb-4 ring-1 ring-inset ring-white/25 shadow-[0_18px_38px_-16px_rgba(255,107,107,0.58)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -left-10 h-36 w-36 rounded-full bg-[#FDE047]/15 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 right-16 h-32 w-32 rounded-full bg-[#4DB6AC]/30 blur-2xl"
        />

        <div className="relative z-10 flex items-end justify-between gap-1">
          <div className="min-w-0 flex-1 pr-[124px] min-[390px]:pr-[140px] sm:pr-[164px]">
            <div className="flex items-end gap-2">
              <BeauticianHeroBrushCupIllustration className="w-[40px] h-[40px] sm:w-[48px] sm:h-[48px] shrink-0" />
              <div className="min-w-0">
                <p className="font-display italic text-[17px] sm:text-[19px] font-bold leading-none text-white/95">
                  Free
                </p>
                <h1 className="font-display text-[21px] min-[390px]:text-[23px] sm:text-[26px] font-extrabold leading-[1.08] tracking-[-0.02em] text-[#FFE87C] drop-shadow-[0_2px_8px_rgba(0,77,64,0.35)]">
                  Beautician
                </h1>
              </div>
            </div>
            <p className="font-display text-[17px] min-[390px]:text-[19px] sm:text-[21px] font-extrabold leading-tight text-white mt-0.5 drop-shadow-[0_2px_6px_rgba(0,77,64,0.3)]">
              Training Course
            </p>
            <p className="text-[11px] sm:text-[12px] font-semibold text-white/92 mt-1.5 tracking-[0.02em]">
              Learn • Practice • Get Skilled
            </p>
          </div>

          <div className="pointer-events-none absolute right-0 bottom-0 w-[144px] min-[390px]:w-[162px] sm:w-[190px] h-[106px] min-[390px]:h-[116px] sm:h-[132px] flex items-end justify-end">
            <BeauticianHeroSceneIllustration className="w-full h-full" />
          </div>
        </div>
      </div>

      {/* Prominent Colourful Course Highlights Cards (All 5 Official Details) */}
      <div
        aria-label="Key course information"
        className="grid grid-cols-2 gap-2.5"
      >
        {BEAUTICIAN_COURSE_FACTS.map((fact, index) => {
          const Icon = FACT_ICONS[fact.iconKey];
          const tone = FACT_TONES[fact.accent];
          const isFullWidthLast = index === BEAUTICIAN_COURSE_FACTS.length - 1;
          const displayLabel = fact.id === 'fee' ? 'Course Fee' : fact.label;

          return (
            <div
              key={fact.id}
              className={`gtst-card-enter rounded-[20px] border p-3.5 shadow-[0_10px_24px_-16px_rgba(0,105,92,0.16)] flex items-center gap-3 ${
                tone.cardBg
              } ${tone.cardBorder} ${isFullWidthLast ? 'col-span-2 justify-between' : ''}`}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <span
                  className={`h-10 w-10 rounded-full shrink-0 flex items-center justify-center ${tone.iconBg} ${tone.iconColor}`}
                  aria-hidden="true"
                >
                  <Icon className="h-[19px] w-[19px]" strokeWidth={2.2} />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-[11.5px] font-semibold text-[#5A726C] leading-tight">
                    {displayLabel}
                  </p>
                  <p
                    className={`font-display text-[14.5px] sm:text-[15.5px] font-extrabold leading-snug mt-0.5 tabular-nums ${tone.valueColor}`}
                  >
                    {fact.value}
                  </p>
                </div>
              </div>

              {isFullWidthLast && (
                <span
                  aria-hidden="true"
                  className="h-6 w-6 rounded-full bg-[#16A34A] text-white flex items-center justify-center shrink-0 shadow-xs"
                >
                  <CheckCircle2 className="h-4 w-4" />
                </span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
