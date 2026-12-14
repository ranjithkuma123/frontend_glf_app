import React from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  FlaskConical,
  Lightbulb,
  Mail,
  Pencil,
  Phone,
  Search,
  Trophy,
  Users,
  type LucideIcon,
} from 'lucide-react';
import {
  SCIENCE_HIGHLIGHTS,
  SCIENCE_PROJECT_CONTENT,
  SCIENCE_RECOGNITION,
  type ScienceHighlightCard,
} from '../data/scienceProject.ts';
import { FoundationOrganizerCard } from '../components/programs/FoundationOrganizerCard.tsx';
import { ProgramImage } from '../components/programs/ProgramImage.tsx';
import {
  ScienceAboutMicroscopeIllustration,
  ScienceEligibilityStudentsIllustration,
  ScienceEmailLaptopIllustration,
  ScienceHeroAmbientDoodles,
  ScienceStageCreateIllustration,
  ScienceStageExploreIllustration,
  ScienceStageInnovateIllustration,
  ScienceStageShowcaseIllustration,
} from '../components/science/ScienceProjectArtwork.tsx';

interface StageVisualConfig {
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  badgeBg: string;
  checkBg: string;
  cardTint: string;
  illustration: React.ReactNode;
}

const STAGE_CONFIG: Record<ScienceHighlightCard['iconKey'], StageVisualConfig> = {
  explore: {
    icon: Search,
    iconBg: 'bg-[#E3F1FF]',
    iconColor: 'text-[#2563EB]',
    badgeBg: 'bg-gradient-to-r from-[#2563EB] to-[#3B82F6]',
    checkBg: 'bg-[#2563EB]',
    cardTint: 'from-white via-white to-[#F4F9FF]',
    illustration: <ScienceStageExploreIllustration className="w-[104px] h-[86px]" />,
  },
  innovate: {
    icon: Lightbulb,
    iconBg: 'bg-[#E8F9F1]',
    iconColor: 'text-[#00695C]',
    badgeBg: 'bg-gradient-to-r from-[#00695C] to-[#00796B]',
    checkBg: 'bg-[#00695C]',
    cardTint: 'from-white via-white to-[#F2FBF7]',
    illustration: <ScienceStageInnovateIllustration className="w-[104px] h-[86px]" />,
  },
  create: {
    icon: Pencil,
    iconBg: 'bg-[#FFF0F0]',
    iconColor: 'text-[#E11D74]',
    badgeBg: 'bg-gradient-to-r from-[#FF6B6B] to-[#E11D74]',
    checkBg: 'bg-[#FF6B6B]',
    cardTint: 'from-white via-white to-[#FFF5FA]',
    illustration: <ScienceStageCreateIllustration className="w-[104px] h-[86px]" />,
  },
  showcase: {
    icon: Trophy,
    iconBg: 'bg-[#E8F9F1]',
    iconColor: 'text-[#00695C]',
    badgeBg: 'bg-gradient-to-r from-[#00695C] to-[#004D40]',
    checkBg: 'bg-[#00695C]',
    cardTint: 'from-white via-white to-[#F2FBF7]',
    illustration: <ScienceStageShowcaseIllustration className="w-[108px] h-[86px]" />,
  },
};

/**
 * Science Project Program Details Screen (/programs/science-project-program).
 * Preserves 100% of verified program content, Classes 6–10 eligibility, recognition points,
 * official laboratory image, mailto: registration/enquiry actions, and untouched FoundationOrganizerCard.
 */
export const ScienceProjectDetailScreen: React.FC = () => {
  return (
    <div className="space-y-4 pb-2 animate-screen-enter">
      {/* 1. Premium Purple Hero Banner */}
      <section
        aria-label="Science Project Program overview"
        className="relative overflow-hidden rounded-[26px] text-white shadow-[0_18px_38px_-14px_rgba(0,105,92,0.52)]"
        style={{
          background:
            'linear-gradient(135deg, #004D40 0%, #00695C 52%, #00796B 100%)',
        }}
      >
        {/* Right-side real laboratory photo seamlessly blended with soft gradient mask */}
        <div className="absolute inset-y-0 right-0 w-[56%] sm:w-[54%] overflow-hidden">
          <ProgramImage
            primarySrc={SCIENCE_PROJECT_CONTENT.imagePath}
            fallbackSrc={SCIENCE_PROJECT_CONTENT.imagePath}
            alt={SCIENCE_PROJECT_CONTENT.imageAlt}
            iconKey="science"
            accent="violet"
            className="w-full h-full object-cover object-center"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, #1B9C8A 0%, rgba(0,105,92,0.88) 16%, rgba(0,105,92,0.34) 38%, rgba(0,105,92,0.08) 72%, rgba(0,105,92,0.28) 100%)',
            }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#004D40]/55 to-transparent"
            aria-hidden="true"
          />
        </div>

        {/* Floating ambient science doodles */}
        <ScienceHeroAmbientDoodles className="absolute top-1 left-[26%] w-[142px] h-[94px] opacity-90" />

        {/* Left typography block */}
        <div className="relative z-10 max-w-[58%] sm:max-w-[54%] p-4 sm:p-5 min-h-[214px] flex flex-col justify-between">
          <div>
            <h2 className="font-display text-[23px] sm:text-[26px] font-extrabold tracking-tight leading-[1.06] drop-shadow-[0_2px_8px_rgba(0,77,64,0.35)]">
              <span className="block text-white">Science</span>
              <span className="block text-white">Project</span>
              <span className="block text-[#FFE66D]">Program</span>
            </h2>

            <div className="mt-2.5 inline-flex items-center px-3 py-1 rounded-full bg-white text-[#004D40] font-display text-[10.5px] sm:text-[11.5px] font-extrabold tracking-[0.01em] shadow-[0_6px_16px_-6px_rgba(0,77,64,0.45)]">
              {SCIENCE_PROJECT_CONTENT.subtitle}
            </div>
          </div>

          <p className="mt-2.5 text-[11.5px] sm:text-[12.5px] leading-[1.45] text-[#E8F9F1] font-medium drop-shadow-[0_1px_4px_rgba(0,77,64,0.38)]">
            {SCIENCE_PROJECT_CONTENT.intro}
          </p>
        </div>
      </section>

      {/* 2. About the Program Card */}
      <section
        aria-label="About Science Project Program"
        className="rounded-[24px] bg-white border border-[#DDEBE5] p-4 shadow-[0_10px_26px_-14px_rgba(0,105,92,0.16)]"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5">
              <span
                className="h-9 w-9 rounded-xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <BookOpen className="h-[18px] w-[18px]" strokeWidth={2.2} />
              </span>
              <h2 className="font-display text-[16px] font-extrabold text-[#172B27] tracking-tight">
                {SCIENCE_PROJECT_CONTENT.aboutHeading}
              </h2>
            </div>

            <p className="mt-2.5 text-[12.5px] sm:text-[13px] leading-[1.52] text-[#2B4640] font-medium">
              {SCIENCE_PROJECT_CONTENT.aboutBody}
            </p>
          </div>

          <ScienceAboutMicroscopeIllustration className="w-[96px] h-[86px] sm:w-[110px] sm:h-[96px]" />
        </div>
      </section>

      {/* 3. Program Highlights (01 Explore, 02 Innovate, 03 Create, 04 Showcase) */}
      <section aria-label="Program highlights" className="space-y-3">
        <div className="flex items-center gap-2.5 px-0.5">
          <span
            className="h-9 w-9 rounded-full bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0 shadow-[0_4px_12px_-4px_rgba(0,105,92,0.28)]"
            aria-hidden="true"
          >
            <FlaskConical className="h-[18px] w-[18px]" strokeWidth={2.2} />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-[16px] font-extrabold text-[#172B27] tracking-tight leading-tight">
              Program Highlights
            </h2>
            <p className="text-[12px] text-[#526B65] font-medium mt-0.5">
              Four stages of student scientific inquiry.
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          {SCIENCE_HIGHLIGHTS.map((card, index) => {
            const stage = STAGE_CONFIG[card.iconKey];
            const Icon = stage.icon;
            const stageNum = String(index + 1).padStart(2, '0');

            return (
              <article
                key={card.id}
                className={`rounded-[22px] bg-gradient-to-r ${stage.cardTint} border border-[#DDEBE5] p-3.5 shadow-[0_10px_24px_-14px_rgba(0,105,92,0.16)] transition-transform duration-150 hover:-translate-y-0.5`}
              >
                <div className="flex items-center gap-3">
                  {/* Left circular stage icon */}
                  <span
                    className={`h-11 w-11 rounded-full shrink-0 flex items-center justify-center ${stage.iconBg} ${stage.iconColor}`}
                    aria-hidden="true"
                  >
                    <Icon className="h-[20px] w-[20px]" strokeWidth={2.2} />
                  </span>

                  {/* Center badge, title & preserved bullet points */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[10.5px] font-extrabold text-white tabular-nums ${stage.badgeBg}`}
                      >
                        {stageNum}
                      </span>
                      <h3 className="font-display text-[15px] font-extrabold text-[#172B27] tracking-tight truncate">
                        {card.title}
                      </h3>
                    </div>

                    <ul className="mt-2 space-y-1">
                      {card.points.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-1.5 text-[12px] leading-[1.42] text-[#2B4640] font-medium"
                        >
                          <span
                            className={`mt-[3px] h-3.5 w-3.5 rounded-full shrink-0 flex items-center justify-center text-white ${stage.checkBg}`}
                            aria-hidden="true"
                          >
                            <Check className="h-2.5 w-2.5" strokeWidth={3} />
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Right 2D cartoon illustration */}
                  <div className="shrink-0">{stage.illustration}</div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Eligibility & Recognition (2-column responsive grid matching reference) */}
      <section
        aria-label="Program eligibility and recognition"
        className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3"
      >
        {/* Left: Eligibility Card */}
        <article className="rounded-[22px] bg-white border border-[#DDEBE5] p-3.5 shadow-[0_10px_24px_-14px_rgba(0,105,92,0.16)] flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span
                className="h-8 w-8 rounded-full bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <Users className="h-4 w-4" strokeWidth={2.2} />
              </span>
              <h2 className="font-display text-[15px] font-extrabold text-[#172B27] tracking-tight">
                Eligibility
              </h2>
            </div>

            <p className="mt-2.5 text-[11.5px] font-medium text-[#526B65]">
              Eligible Participants
            </p>
            <p className="mt-0.5 font-display text-[13px] font-extrabold text-[#172B27] leading-snug">
              {SCIENCE_PROJECT_CONTENT.eligibilityText}
            </p>
          </div>

          <div className="mt-2 flex justify-center">
            <ScienceEligibilityStudentsIllustration className="w-[136px] h-[88px]" />
          </div>
        </article>

        {/* Right: Recognition Card */}
        <article className="rounded-[22px] bg-white border border-[#DDEBE5] p-3.5 shadow-[0_10px_24px_-14px_rgba(0,105,92,0.16)] flex flex-col">
          <div className="flex items-center gap-2">
            <span
              className="h-8 w-8 rounded-full bg-[#FFF2DC] text-[#D97706] flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <Trophy className="h-4 w-4" strokeWidth={2.2} />
            </span>
            <h2 className="font-display text-[15px] font-extrabold text-[#172B27] tracking-tight">
              Recognition
            </h2>
          </div>

          <p className="mt-1.5 text-[11.5px] leading-[1.38] text-[#526B65] font-medium">
            Includes evaluation, and participant acknowledgement.
          </p>

          <ul className="mt-3 space-y-2">
            {SCIENCE_RECOGNITION.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-[11.5px] leading-[1.38] text-[#172B27] font-semibold"
              >
                <span
                  className="mt-0.5 h-4 w-4 rounded-full bg-[#FFF0F0] text-[#E11D74] shrink-0 flex items-center justify-center"
                  aria-hidden="true"
                >
                  <Check className="h-2.5 w-2.5" strokeWidth={3} />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </article>
      </section>

      {/* 5. Registration & Contact CTA Card */}
      <section
        aria-label="Registration and foundation contact"
        className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-white via-[#FFFDF6] to-[#F2FBF7] border border-[#B7DFD1] p-4 shadow-[0_16px_36px_-16px_rgba(0,105,92,0.24)]"
      >
        {/* Top badges row */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#00695C] to-[#00796B] text-white font-display text-[10.5px] font-extrabold tracking-[0.04em] shadow-[0_6px_14px_-6px_rgba(0,105,92,0.5)]">
            <Mail className="h-3 w-3" strokeWidth={2.3} aria-hidden="true" />
            <span>EMAIL REGISTRATION</span>
          </span>

          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FFF2F2] border border-[#FFD6D6] text-[#C81E68] font-display text-[11px] font-bold">
            <Calendar className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
            <span>{SCIENCE_PROJECT_CONTENT.statusLabel}</span>
          </span>
        </div>

        {/* Illustration + Heading & Email + Stacked Buttons */}
        <div className="mt-3.5 flex items-center gap-3">
          <div className="hidden min-[360px]:block shrink-0">
            <ScienceEmailLaptopIllustration className="w-[114px] h-[98px]" />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="font-display text-[16.5px] sm:text-[18px] font-extrabold leading-tight text-[#172B27] tracking-tight">
              Register or Enquire via Email
            </h2>
            <p className="mt-1 text-[12px] leading-[1.45] text-[#49635D] font-medium">
              Reach Give Laurels Foundation directly at{' '}
              <span className="font-bold text-[#00695C] break-all">
                {SCIENCE_PROJECT_CONTENT.contactEmail}
              </span>{' '}
              using your email app.
            </p>

            <div className="mt-3 space-y-2">
              <a
                href={SCIENCE_PROJECT_CONTENT.registerMailtoHref}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full font-display text-[13.5px] font-bold text-white bg-gradient-to-r from-[#00695C] via-[#00695C] to-[#00796B] shadow-[0_10px_22px_-8px_rgba(0,105,92,0.55)] transition-all duration-150 hover:brightness-105 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
              >
                <Mail className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                <span>Register / Enquire</span>
              </a>

              <a
                href={SCIENCE_PROJECT_CONTENT.contactMailtoHref}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-full bg-white border-[1.5px] border-[#00695C] font-display text-[13px] font-bold text-[#004D40] transition-colors hover:bg-[#F2FBF7] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
              >
                <Phone className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                <span>Contact Foundation</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Official Foundation Identity (untouched logo) */}
      <FoundationOrganizerCard />
    </div>
  );
};
