import React from 'react';
import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  GraduationCap,
  Heart,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  GTST_CONTENT,
  GTST_HERO_HIGHLIGHTS,
  GTST_SCHOLARSHIP_TIERS,
  GTST_TRUST_INDICATORS,
} from '../../data/gtst.ts';
import { ProgramImage } from '../programs/ProgramImage.tsx';

export interface GtstHeroCardProps {
  onRegisterClick: () => void;
  onCheckExamDateClick: () => void;
}

/**
 * Complete GTST+ Hero Section in the pastel lavender/violet/white design system.
 * Presents South India Level Exam positioning, headline, four highlights,
 * three-tier scholarship preview, girls' empowerment special prizes callout,
 * Register Now + Check Exam Date actions, trust indicators, and closing message.
 */
export const GtstHeroCard: React.FC<GtstHeroCardProps> = ({
  onRegisterClick,
  onCheckExamDateClick,
}) => {
  return (
    <section
      aria-label="GTST+ Global Talent Scholarship Test overview"
      className="relative overflow-hidden rounded-[26px] bg-white border border-[#B7DFD1] shadow-[0_18px_40px_-18px_rgba(0,105,92,0.28)]"
    >
      {/* Top Violet Gradient Banner */}
      <div
        className="relative overflow-hidden p-5 text-white"
        style={{
          background:
            'linear-gradient(142deg, #00695C 0%, #004D40 58%, #00796B 100%)',
        }}
      >
        <div
          className="pointer-events-none absolute -top-14 -right-12 h-44 w-44 rounded-full bg-white/10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-16 -left-10 h-36 w-36 rounded-full bg-[#E8F9F1]/14"
          aria-hidden="true"
        />

        <div className="relative z-10 space-y-4">
          {/* Exam Badges */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/18 backdrop-blur-xs border border-white/25 font-display text-[11px] font-bold tracking-wide text-white leading-none">
              <Trophy className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              <span>{GTST_CONTENT.levelLabel}</span>
            </span>

            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white text-[#004D40] font-display text-[11px] font-bold leading-none">
              <GraduationCap className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              <span>Classes 6–9</span>
            </span>
          </div>

          {/* Approved Education Visual Banner */}
          <div className="relative aspect-[16/9] w-full rounded-[18px] overflow-hidden bg-white/10 border border-white/20">
            <ProgramImage
              primarySrc={GTST_CONTENT.logoPath}
              fallbackSrc={GTST_CONTENT.fallbackHeroImage}
              alt={GTST_CONTENT.heroImageAlt}
              iconKey="gtst"
              accent="violet"
            />
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#172B27]/60 to-transparent"
              aria-hidden="true"
            />
            <p className="absolute bottom-2.5 left-3 right-3 font-display text-[12px] font-bold text-white tracking-wide truncate">
              {GTST_CONTENT.fullTitle}
            </p>
          </div>

          {/* Main Headline & Subtitle */}
          <div>
            <h1 className="font-display text-[23px] font-extrabold leading-[1.2] tracking-tight text-white">
              {GTST_CONTENT.heroHeadline}
            </h1>
            <p className="text-[13.5px] leading-relaxed text-[#E8F9F1] mt-1.5">
              {GTST_CONTENT.heroSubtitle}
            </p>
          </div>

          {/* Four Key Highlights */}
          <div className="grid grid-cols-2 gap-2">
            {GTST_HERO_HIGHLIGHTS.map((highlight) => (
              <div
                key={highlight}
                className="flex items-center gap-2 rounded-xl bg-white/14 border border-white/18 px-3 py-2"
              >
                <Sparkles
                  className="h-3.5 w-3.5 text-[#FFF0F0] shrink-0"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
                <span className="font-display text-[12px] font-semibold text-white leading-tight">
                  {highlight}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Lower Surface: Prominent Scholarships, Empowerment Callout, CTAs & Trust */}
      <div className="p-5 space-y-4">
        {/* Scholarship Amounts Preview */}
        <div className="grid grid-cols-1 gap-2.5">
          {GTST_SCHOLARSHIP_TIERS.map((tier, idx) => (
            <div
              key={tier.id}
              className={`rounded-[18px] px-3.5 py-3 border flex items-center justify-between gap-3 ${
                idx === 0
                  ? 'bg-[#F5FBF8] border-[#B7DFD1]'
                  : idx === 1
                    ? 'bg-[#F4F9FF] border-[#D6E8FF]'
                    : 'bg-[#FFF5FA] border-[#F8D6E7]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`h-9 w-9 rounded-xl shrink-0 flex items-center justify-center ${
                    idx === 0
                      ? 'bg-[#E8F9F1] text-[#00695C]'
                      : idx === 1
                        ? 'bg-[#E6F5F3] text-[#3B6FD8]'
                        : 'bg-[#FFF0F0] text-[#D94343]'
                  }`}
                  aria-hidden="true"
                >
                  <Award className="h-[18px] w-[18px]" strokeWidth={2.2} />
                </span>
                <p className="font-display text-[13px] font-bold text-[#172B27] leading-snug">
                  {tier.level}
                </p>
              </div>
              <p
                className={`font-display text-[15px] font-extrabold tabular-nums whitespace-nowrap shrink-0 ${
                  idx === 0
                    ? 'text-[#004D40]'
                    : idx === 1
                      ? 'text-[#2D60C8]'
                      : 'text-[#C93B3B]'
                }`}
              >
                {tier.amount}
              </p>
            </div>
          ))}
        </div>

        {/* Women's Empowerment Special Prizes Highlight */}
        <div className="rounded-[18px] bg-[#FFF0F0]/75 border border-[#FAD0D0] p-3.5 flex items-start gap-2.5">
          <span
            className="h-8 w-8 rounded-xl bg-white text-[#D94343] flex items-center justify-center shrink-0 shadow-xs"
            aria-hidden="true"
          >
            <Heart className="h-4 w-4" strokeWidth={2.2} />
          </span>
          <p className="text-[12.5px] font-semibold leading-snug text-[#8D2455]">
            {GTST_CONTENT.girlsEmpowermentHighlight}
          </p>
        </div>

        {/* Action Buttons: Register Now + Check Exam Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onRegisterClick}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-2xl font-display text-[14px] font-semibold text-white bg-gradient-to-br from-[#00695C] to-[#004D40] shadow-[0_10px_22px_-8px_rgba(0,105,92,0.52)] transition-all duration-150 hover:brightness-105 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
          >
            <span>Register Now</span>
            <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.3} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onCheckExamDateClick}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 rounded-2xl bg-white border-[1.5px] border-[#00695C] font-display text-[13.5px] font-semibold text-[#00695C] transition-colors hover:bg-[#F5FBF8] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
          >
            <Calendar className="h-4 w-4 shrink-0" strokeWidth={2.1} aria-hidden="true" />
            <span>Check Exam Date</span>
          </button>
        </div>

        {/* Trust Indicators */}
        <div className="rounded-[18px] bg-[#F5FBF8] border border-[#DDEBE5] p-3.5">
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {GTST_TRUST_INDICATORS.map((indicator, idx) => (
              <li
                key={indicator}
                className="flex items-center gap-2 text-[12px] font-semibold text-[#172B27]"
              >
                {idx === 3 ? (
                  <ShieldCheck
                    className="h-4 w-4 text-[#00695C] shrink-0"
                    strokeWidth={2.1}
                    aria-hidden="true"
                  />
                ) : (
                  <CheckCircle2
                    className="h-4 w-4 text-[#00695C] shrink-0"
                    strokeWidth={2.1}
                    aria-hidden="true"
                  />
                )}
                <span className="leading-snug">{indicator}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Closing Hero Message */}
        <div className="text-center pt-1">
          <p className="font-display text-[15px] font-extrabold text-[#004D40] leading-snug">
            {GTST_CONTENT.heroClosingLine1}{' '}
            <span className="text-[#172B27]">{GTST_CONTENT.heroClosingLine2}</span>
          </p>
        </div>
      </div>
    </section>
  );
};
