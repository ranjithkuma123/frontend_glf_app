import React from 'react';
import {
  ArrowRight,
  CalendarDays,
  GraduationCap,
  Loader2,
  Tag,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react';
import {
  BEAUTICIAN_CONTENT,
  BEAUTICIAN_COURSE_FACTS,
  type BeauticianCourseFact,
} from '../../data/beautician.ts';
import { BeauticianCtaCharacterIllustration } from './BeauticianArtwork.tsx';

const CTA_FACT_ICONS: Record<BeauticianCourseFact['iconKey'], LucideIcon> = {
  duration: CalendarDays,
  fee: Tag,
  seats: Users,
  age: UserRound,
  qualification: GraduationCap,
};

export interface BeauticianRegistrationCtaProps {
  onRegisterClick: () => void;
  isOpeningRegistration: boolean;
}

/**
 * Prominent bottom registration CTA card featuring a friendly 2D beautician
 * character, all five official course summary details, and a vibrant pink-violet
 * REGISTER NOW button opening the Beautician registration portal in-app.
 */
export const BeauticianRegistrationCta: React.FC<
  BeauticianRegistrationCtaProps
> = ({ onRegisterClick, isOpeningRegistration }) => {
  return (
    <section
      aria-label="Course registration"
      className="gtst-card-enter relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#FFF0F8] via-[#F2FBF7] to-[#E8F9F1] border border-[#E8F9F1] p-4 sm:p-5 shadow-[0_18px_40px_-16px_rgba(255,107,107,0.26)]"
    >
      <div
        className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-[#FFE8E8]/80 blur-xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-14 -left-10 h-32 w-32 rounded-full bg-[#E8F9F1]/70 blur-xl"
        aria-hidden="true"
      />

      <div className="relative z-10 space-y-4">
        <div className="flex items-end gap-2.5">
          <BeauticianCtaCharacterIllustration className="w-[74px] h-[94px] sm:w-[92px] sm:h-[114px] shrink-0" />

          <div className="min-w-0 flex-1 space-y-1">
            <h2 className="font-display text-[17.5px] sm:text-[19.5px] font-extrabold leading-snug text-[#8F1257] [text-wrap:balance]">
              {BEAUTICIAN_CONTENT.ctaHeading}
            </h2>
            <p className="text-[12px] sm:text-[13px] leading-relaxed text-[#49635D]">
              {BEAUTICIAN_CONTENT.ctaSupportText}
            </p>
          </div>
        </div>

        {/* Course Summary Facts */}
        <dl className="rounded-[20px] bg-white/95 border border-[#DDEBE5] divide-y divide-[#F2FBF7] px-3.5 shadow-[0_8px_22px_-16px_rgba(255,107,107,0.2)]">
          {BEAUTICIAN_COURSE_FACTS.map((fact) => {
            const Icon = CTA_FACT_ICONS[fact.iconKey];
            return (
              <div
                key={fact.id}
                className="py-2.5 flex items-center justify-between gap-3 text-[12.5px] sm:text-[13px]"
              >
                <dt className="inline-flex items-center gap-2 text-[#49635D] font-semibold">
                  <Icon
                    className="h-3.5 w-3.5 text-[#D94343] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{fact.ctaLabel}</span>
                </dt>
                <dd
                  className={`font-display font-extrabold text-right tabular-nums ${
                    fact.id === 'fee' ? 'text-[#E04F4F]' : 'text-[#172B27]'
                  }`}
                >
                  {fact.ctaValue}
                </dd>
              </div>
            );
          })}
        </dl>

        {/* Primary Registration CTA Button */}
        <button
          type="button"
          onClick={onRegisterClick}
          disabled={isOpeningRegistration}
          className={`w-full inline-flex items-center justify-center gap-2 min-h-[50px] px-5 py-3 rounded-2xl font-display text-[14.5px] font-extrabold tracking-[0.02em] text-white bg-gradient-to-r from-[#FF6B6B] via-[#D94343] to-[#00695C] shadow-[0_12px_26px_-8px_rgba(255,107,107,0.58)] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94343] ${
            isOpeningRegistration
              ? 'opacity-75 pointer-events-none'
              : 'hover:brightness-105 active:scale-[0.98]'
          }`}
        >
          {isOpeningRegistration ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
              <span>Opening Registration...</span>
            </>
          ) : (
            <>
              <span>REGISTER NOW</span>
              <ArrowRight className="h-4.5 w-4.5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </section>
  );
};
