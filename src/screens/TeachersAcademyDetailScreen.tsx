import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BellRing,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  Laptop,
  Layers,
  TrendingUp,
  Trophy,
  UserCheck,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react';
import {
  TEACHERS_ACADEMY_CONTENT,
  TEACHERS_BENEFITS,
  TEACHERS_LEARNING_AREAS,
  TEACHERS_PARTICIPANTS,
  type TeachersLearningArea,
} from '../data/teachersAcademy.ts';
import type { PastelAccent } from '../theme/tokens.ts';
import type { TabId } from '../types/foundation.ts';
import { FoundationOrganizerCard } from '../components/programs/FoundationOrganizerCard.tsx';
import {
  TeachersAboutBooksCapIllustration,
  TeachersAreaDevelopmentIllustration,
  TeachersAreaDigitalIllustration,
  TeachersAreaMentorshipIllustration,
  TeachersAreaPedagogyIllustration,
  TeachersEnrollmentCalendarMegaphoneIllustration,
  TeachersGrowBooksBulbIllustration,
  TeachersHeroSceneIllustration,
} from '../components/teachers/TeachersAcademyArtwork.tsx';

const AREA_ICONS: Record<TeachersLearningArea['iconKey'], LucideIcon> = {
  pedagogy: BookOpen,
  digital: Laptop,
  development: TrendingUp,
  leadership: Users,
};

const AREA_TONES: Record<
  PastelAccent,
  { iconBg: string; iconColor: string; checkColor: string; border: string }
> = {
  violet: {
    iconBg: 'bg-[#E8F9F1]',
    iconColor: 'text-[#00695C]',
    checkColor: 'text-[#00695C]',
    border: 'border-[#C5E6D9]',
  },
  pink: {
    iconBg: 'bg-[#FFF0F0]',
    iconColor: 'text-[#E04F4F]',
    checkColor: 'text-[#FF6B6B]',
    border: 'border-[#FAD0D0]',
  },
  blue: {
    iconBg: 'bg-[#E6F5F3]',
    iconColor: 'text-[#2563EB]',
    checkColor: 'text-[#2563EB]',
    border: 'border-[#C8E0FF]',
  },
  peach: {
    iconBg: 'bg-[#FFF0E3]',
    iconColor: 'text-[#D47A26]',
    checkColor: 'text-[#D47A26]',
    border: 'border-[#F8D8B5]',
  },
  mint: {
    iconBg: 'bg-[#E3F7EF]',
    iconColor: 'text-[#16834A]',
    checkColor: 'text-[#16834A]',
    border: 'border-[#BDECCF]',
  },
};

const getAreaIllustration = (
  iconKey: TeachersLearningArea['iconKey'],
): React.ReactNode => {
  if (iconKey === 'pedagogy') {
    return <TeachersAreaPedagogyIllustration className="w-[86px] h-[68px] sm:w-[98px] sm:h-[76px]" />;
  }
  if (iconKey === 'digital') {
    return <TeachersAreaDigitalIllustration className="w-[86px] h-[68px] sm:w-[98px] sm:h-[76px]" />;
  }
  if (iconKey === 'development') {
    return <TeachersAreaDevelopmentIllustration className="w-[86px] h-[68px] sm:w-[98px] sm:h-[76px]" />;
  }
  return <TeachersAreaMentorshipIllustration className="w-[86px] h-[68px] sm:w-[98px] sm:h-[76px]" />;
};

const PARTICIPANT_STYLES = [
  {
    cardBg: 'bg-[#EEF6FF]',
    cardBorder: 'border-[#C8E0FF]',
    iconBg: 'bg-[#DCEBFF]',
    iconColor: 'text-[#2563EB]',
    Icon: UserRound,
  },
  {
    cardBg: 'bg-[#FFF0F7]',
    cardBorder: 'border-[#FAD0D0]',
    iconBg: 'bg-[#FFE8E8]',
    iconColor: 'text-[#E04F4F]',
    Icon: UserCheck,
  },
  {
    cardBg: 'bg-[#FFF6EB]',
    cardBorder: 'border-[#F8DAB5]',
    iconBg: 'bg-[#FFE8CC]',
    iconColor: 'text-[#D97706]',
    Icon: Users,
  },
] as const;

export interface TeachersAcademyDetailScreenProps {
  onNavigate: (tab: TabId) => void;
  onBackToPrograms: () => void;
}

/**
 * Complete Stage-7 Screen A: Teachers Academy Program Detail Screen (/programs/teachers-academy).
 * Uses verified program information only and shows an honest neutral status block when
 * no external registration portal URL is currently configured.
 */
export const TeachersAcademyDetailScreen: React.FC<
  TeachersAcademyDetailScreenProps
> = ({ onNavigate, onBackToPrograms }) => {
  const hasRegistrationUrl = Boolean(TEACHERS_ACADEMY_CONTENT.registrationUrl);
  const hasLearnMoreUrl = Boolean(TEACHERS_ACADEMY_CONTENT.learnMoreUrl);

  return (
    <div className="space-y-5 pb-2 animate-screen-enter">
      {/* 1. Royal-Purple Illustrated Hero Banner */}
      <section
        aria-label="Teachers Academy overview"
        className="gtst-card-enter relative overflow-hidden rounded-[26px] bg-gradient-to-r from-[#004D40] via-[#00695C] to-[#00796B] text-white px-4 pt-4 pb-4 sm:px-5 sm:pt-5 sm:pb-5 ring-1 ring-inset ring-white/25 shadow-[0_18px_40px_-16px_rgba(0,105,92,0.58)]"
      >
        <div
          className="pointer-events-none absolute -top-12 -right-10 h-40 w-40 rounded-full bg-[#4DB6AC]/30 blur-2xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-16 -left-10 h-36 w-36 rounded-full bg-[#38BDF8]/20 blur-2xl"
          aria-hidden="true"
        />

        <div className="relative z-10 pr-[132px] min-[390px]:pr-[148px] sm:pr-[176px]">
          <GraduationCap
            className="h-6 w-6 text-[#FFE66D] mb-1"
            strokeWidth={2.2}
            aria-hidden="true"
          />
          <h1 className="font-display text-[22px] min-[390px]:text-[24px] sm:text-[26px] font-black leading-[1.06] tracking-[-0.02em] text-white drop-shadow-[0_2px_8px_rgba(0,77,64,0.3)]">
            Teachers
            <span className="block text-[#FFE66D]">Academy</span>
          </h1>
          <span className="mt-2 inline-block rounded-full bg-white/95 px-2.5 py-0.5 font-display text-[10.5px] sm:text-[11px] font-extrabold text-[#004D40] shadow-xs">
            {TEACHERS_ACADEMY_CONTENT.subtitle}
          </span>
          <p className="text-[11.5px] sm:text-[12.5px] leading-relaxed text-[#E8F9F1] mt-2">
            {TEACHERS_ACADEMY_CONTENT.intro}
          </p>
        </div>

        <div className="pointer-events-none absolute right-0 bottom-0 w-[148px] min-[390px]:w-[166px] sm:w-[196px] h-[118px] min-[390px]:h-[130px] sm:h-[146px] flex items-end justify-end">
          <TeachersHeroSceneIllustration className="w-full h-full" />
        </div>
      </section>

      {/* 2. About the Program */}
      <section aria-label="About Teachers Academy">
        <div className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.18)] flex items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <span
              aria-hidden="true"
              className="h-10 w-10 rounded-[14px] bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0 mt-0.5"
            >
              <BookOpen className="h-5 w-5" strokeWidth={2.2} />
            </span>
            <div className="min-w-0 flex-1 space-y-1">
              <h2 className="font-display text-[15.5px] sm:text-[16.5px] font-extrabold text-[#172B27]">
                {TEACHERS_ACADEMY_CONTENT.aboutHeading}
              </h2>
              <p className="text-[12.5px] sm:text-[13px] leading-relaxed text-[#223C36]">
                {TEACHERS_ACADEMY_CONTENT.aboutBody}
              </p>
            </div>
          </div>

          <TeachersAboutBooksCapIllustration className="w-[74px] h-[60px] sm:w-[88px] sm:h-[70px] shrink-0" />
        </div>
      </section>

      {/* 3. Key Learning Areas */}
      <section aria-label="Key learning areas" className="space-y-3">
        <div className="flex items-start gap-2.5">
          <span
            aria-hidden="true"
            className="h-9 w-9 rounded-2xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0 mt-0.5"
          >
            <Layers className="h-4.5 w-4.5" strokeWidth={2.2} />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-[17px] sm:text-[17.5px] font-extrabold text-[#172B27] leading-tight">
              Key Learning Areas
            </h2>
            <p className="text-[12px] text-[#667873] mt-0.5">
              Core focus domains for educator development.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {TEACHERS_LEARNING_AREAS.map((area) => {
            const Icon = AREA_ICONS[area.iconKey];
            const tone = AREA_TONES[area.accent];

            return (
              <article
                key={area.id}
                className={`gtst-card-enter rounded-[24px] bg-white border p-4 shadow-[0_12px_30px_-18px_rgba(0,105,92,0.18)] flex items-center justify-between gap-2.5 ${tone.border}`}
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <span
                    className={`h-10 w-10 rounded-full shrink-0 flex items-center justify-center mt-0.5 ${tone.iconBg} ${tone.iconColor}`}
                    aria-hidden="true"
                  >
                    <Icon className="h-5 w-5" strokeWidth={2.2} />
                  </span>
                  <div className="min-w-0 flex-1 space-y-2">
                    <h3 className="font-display text-[15px] font-extrabold text-[#172B27] leading-snug">
                      {area.title}
                    </h3>
                    <ul className="space-y-1.5">
                      {area.points.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2 text-[12px] sm:text-[12.5px] leading-snug text-[#223C36] font-medium"
                        >
                          <CheckCircle2
                            className={`h-4 w-4 shrink-0 mt-0.5 ${tone.checkColor}`}
                            strokeWidth={2.3}
                            aria-hidden="true"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {getAreaIllustration(area.iconKey)}
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Who Can Participate? */}
      <section aria-label="Who can participate" className="space-y-3">
        <div className="flex items-start gap-2.5">
          <span
            aria-hidden="true"
            className="h-9 w-9 rounded-2xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0 mt-0.5"
          >
            <Users className="h-4.5 w-4.5" strokeWidth={2.2} />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-[17px] sm:text-[17.5px] font-extrabold text-[#172B27] leading-tight">
              Who Can Participate?
            </h2>
            <p className="text-[12px] text-[#667873] mt-0.5">
              Open to current and aspiring educators.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5">
          {TEACHERS_PARTICIPANTS.map((item, idx) => {
            const style = PARTICIPANT_STYLES[idx % PARTICIPANT_STYLES.length];
            const Icon = style.Icon;
            const isFullWidthLast = idx === TEACHERS_PARTICIPANTS.length - 1;
            return (
              <div
                key={item}
                className={`gtst-card-enter rounded-[20px] border p-3.5 flex items-center gap-3 shadow-[0_10px_24px_-16px_rgba(0,105,92,0.16)] ${
                  style.cardBg
                } ${style.cardBorder} ${isFullWidthLast ? 'min-[360px]:col-span-2' : ''}`}
              >
                <span
                  className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${style.iconBg} ${style.iconColor}`}
                  aria-hidden="true"
                >
                  <Icon className="h-5 w-5" strokeWidth={2.2} />
                </span>
                <span className="font-display text-[13px] font-extrabold text-[#172B27] leading-snug">
                  {item}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Program Benefits: Grow as an Educator */}
      <section aria-label="Program benefits" className="space-y-3">
        <div className="flex items-start gap-2.5">
          <span
            aria-hidden="true"
            className="h-9 w-9 rounded-2xl bg-[#FFF3DC] text-[#D97706] flex items-center justify-center shrink-0 mt-0.5"
          >
            <Trophy className="h-4.5 w-4.5" strokeWidth={2.2} />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-[17px] sm:text-[17.5px] font-extrabold text-[#172B27] leading-tight">
              Grow as an Educator
            </h2>
            <p className="text-[12px] text-[#667873] mt-0.5">
              How Teachers Academy supports classroom excellence.
            </p>
          </div>
        </div>

        <div className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.18)] flex items-center justify-between gap-2.5">
          <ul className="min-w-0 flex-1 space-y-2.5">
            {TEACHERS_BENEFITS.map((benefit, index) => {
              const isPink = index % 2 === 1;
              return (
                <li
                  key={benefit}
                  className="flex items-start gap-2.5 text-[12.5px] sm:text-[13px] font-semibold text-[#172B27] leading-snug"
                >
                  <CheckCircle2
                    className={`h-4.5 w-4.5 shrink-0 mt-0.5 ${
                      isPink ? 'text-[#FF6B6B]' : 'text-[#00695C]'
                    }`}
                    strokeWidth={2.3}
                    aria-hidden="true"
                  />
                  <span>{benefit}</span>
                </li>
              );
            })}
          </ul>

          <TeachersGrowBooksBulbIllustration className="w-[82px] h-[72px] sm:w-[98px] sm:h-[84px] shrink-0" />
        </div>
      </section>

      {/* 6. Enrollment & Updates */}
      <section
        aria-label="Program enrollment information"
        className="gtst-card-enter rounded-[26px] bg-white border border-[#B7DFD1] p-4 sm:p-5 shadow-[0_16px_36px_-18px_rgba(0,105,92,0.22)] space-y-3.5"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="h-9 w-9 rounded-[12px] bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <CalendarDays className="h-5 w-5" strokeWidth={2.2} />
            </span>
            <h2 className="font-display text-[16px] font-extrabold text-[#172B27] truncate">
              Enrollment & Updates
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8FAEE] border border-[#BDECCF] px-2.5 py-0.5 font-display text-[11px] font-extrabold text-[#15803D] shrink-0">
            <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" aria-hidden="true" />
            <span>{TEACHERS_ACADEMY_CONTENT.statusLabel}</span>
          </span>
        </div>

        {hasRegistrationUrl ? (
          <div className="space-y-2.5">
            <a
              href={TEACHERS_ACADEMY_CONTENT.registrationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-full font-display text-[14px] font-extrabold text-white bg-gradient-to-r from-[#00695C] via-[#00695C] to-[#004D40] shadow-[0_10px_22px_-8px_rgba(0,105,92,0.52)] transition-all duration-150 hover:brightness-105 active:scale-[0.98]"
            >
              <span>Explore / Register</span>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
            </a>
            {hasLearnMoreUrl && (
              <a
                href={TEACHERS_ACADEMY_CONTENT.learnMoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-full bg-white border-[1.5px] border-[#00695C] font-display text-[13.5px] font-extrabold text-[#00695C] transition-colors hover:bg-[#F5FBF8] active:scale-[0.98]"
              >
                <span>Learn More</span>
                <ExternalLink className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              </a>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-[18px] bg-[#F2FBF7] border border-[#D6ECE3] p-3.5 flex items-center gap-3">
              <TeachersEnrollmentCalendarMegaphoneIllustration className="w-[54px] h-[48px] sm:w-[62px] sm:h-[54px] shrink-0" />
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-[12.5px] font-semibold leading-relaxed text-[#172B27]">
                  Online registration links for upcoming Teachers Academy workshops
                  and mentorship sessions are not currently published in the app.
                </p>
                <p className="text-[11.5px] leading-relaxed text-[#5A726C]">
                  Official batch schedules and registration notices will appear in the
                  Updates section as soon as announced by the foundation.
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => onNavigate('updates')}
                className="w-full min-h-[48px] px-5 py-3 rounded-full bg-gradient-to-r from-[#00695C] via-[#00695C] to-[#004D40] text-white font-display text-[13.5px] font-extrabold inline-flex items-center justify-center gap-2 shadow-[0_12px_24px_-10px_rgba(0,105,92,0.62)] hover:brightness-105 active:scale-[0.98] transition-all"
              >
                <BellRing className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Check Official Updates</span>
              </button>

              <button
                type="button"
                onClick={onBackToPrograms}
                className="w-full min-h-[46px] px-5 py-2.5 rounded-full bg-white border-[1.5px] border-[#00695C] text-[#004D40] font-display text-[13.5px] font-extrabold inline-flex items-center justify-center gap-2 hover:bg-[#F5FBF8] active:scale-[0.98] transition-all"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Back to All Programs</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 7. Foundation Identity (Official Untouched Logo) */}
      <FoundationOrganizerCard />
    </div>
  );
};
