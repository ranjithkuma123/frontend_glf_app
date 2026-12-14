import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CalendarDays,
  Compass,
  Eye,
  FlaskConical,
  GraduationCap,
  HeartHandshake,
  Sparkles,
  Target,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import {
  FOUNDATION_IDENTITY,
  FOUNDATION_PROGRAMS,
} from '../data/foundation.ts';
import {
  IMPACT_FOCUS_AREAS,
  IMPACT_GALLERY_ITEMS,
  IMPACT_MILESTONES,
  IMPACT_SCREEN_COPY,
  IMPACT_STATISTICS,
  type ImpactFocusIconKey,
} from '../data/impact.ts';
import type { PastelAccent } from '../theme/tokens.ts';
import type { FoundationProgram, TabId } from '../types/foundation.ts';
import { ImpactGallerySection } from '../components/impact/ImpactGallerySection.tsx';
import { ImpactInitiativeCard } from '../components/impact/ImpactInitiativeCard.tsx';
import { ImpactMilestonesTimeline } from '../components/impact/ImpactMilestonesTimeline.tsx';
import { ImpactStatsSection } from '../components/impact/ImpactStatsSection.tsx';
import {
  FoundationLogo,
  SectionHeader,
} from '../components/ui/index.ts';

export interface ImpactScreenProps {
  onNavigate: (tab: TabId) => void;
  onOpenProgramDetail: (programId: string) => void;
  onOpenEventDetail: (eventId: string) => void;
}

const FOCUS_ICONS: Record<ImpactFocusIconKey, LucideIcon> = {
  education: BookOpen,
  skills: Wrench,
  women: Sparkles,
  talent: Compass,
  scholarships: Award,
  science: FlaskConical,
  teachers: GraduationCap,
  community: HeartHandshake,
};

const FOCUS_ACCENT_STYLES: Record<PastelAccent, string> = {
  violet: 'bg-[#E8F9F1] text-[#00695C]',
  pink: 'bg-[#FFF0F0] text-[#D94343]',
  blue: 'bg-[#E6F5F3] text-[#3B6FD8]',
  peach: 'bg-[#FFF0E3] text-[#D47A26]',
  mint: 'bg-[#E3F7EF] text-[#16834A]',
};

/**
 * Complete Stage-10 Foundation Impact Screen (/impact).
 * Communicates Give Laurels Foundation of India's mission, 8 focus areas,
 * active initiatives, mission & vision, and honest verified-only sections.
 */
export const ImpactScreen: React.FC<ImpactScreenProps> = ({
  onNavigate,
  onOpenProgramDetail,
  onOpenEventDetail,
}) => {
  const handleViewInitiative = (program: FoundationProgram) => {
    if (program.id === 'rangavallika') {
      onOpenEventDetail('rangavallika');
      return;
    }
    onOpenProgramDetail(program.id);
  };

  return (
    <div className="space-y-6 animate-screen-enter">
      {/* Compact Introductory Copy */}
      <section aria-label="Impact introduction" className="px-0.5">
        <p className="text-[13.5px] leading-relaxed text-[#667873]">
          {IMPACT_SCREEN_COPY.intro}
        </p>
      </section>

      {/* Impact Overview Hero Card */}
      <section
        aria-label="Creating positive change"
        className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#E8F9F1] via-[#FFFDF6] to-[#FFFFFF] border border-[#B7DFD1] p-5 shadow-[0_14px_32px_-16px_rgba(0,105,92,0.24)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-[#00695C]/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 right-8 h-24 w-24 rounded-full bg-[#FFF0F0]/60"
        />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/85 border border-[#B7DFD1] text-[#00695C] font-display text-[11px] font-bold">
            <Sparkles className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
            <span>Give Laurels Foundation</span>
          </div>

          <h2 className="font-display text-[20px] font-bold text-[#172B27] leading-snug mt-3">
            {IMPACT_SCREEN_COPY.overviewHeading}
          </h2>
          <p className="text-[13.5px] leading-relaxed text-[#172B27]/80 mt-2">
            {IMPACT_SCREEN_COPY.overviewDescription}
          </p>
        </div>
      </section>

      {/* Verified Statistics (or Mission-Focused Commitment Card when none exist) */}
      <ImpactStatsSection stats={IMPACT_STATISTICS} />

      {/* Our Focus Areas (8 Cards) */}
      <section aria-label="Our focus areas" className="space-y-3">
        <SectionHeader
          title="Our Focus Areas"
          count={IMPACT_FOCUS_AREAS.length}
          subtitle="Core pillars guiding our educational and community initiatives"
        />

        <div className="grid grid-cols-2 gap-3">
          {IMPACT_FOCUS_AREAS.map((area) => {
            const Icon = FOCUS_ICONS[area.iconKey];
            return (
              <article
                key={area.id}
                className="rounded-[22px] bg-white border border-[#DDEBE5] p-3.5 sm:p-4 shadow-[0_10px_24px_-16px_rgba(0,105,92,0.14)] flex flex-col"
              >
                <span
                  className={`h-10 w-10 rounded-2xl flex items-center justify-center shrink-0 ${FOCUS_ACCENT_STYLES[area.accent]}`}
                >
                  <Icon className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                </span>
                <h3 className="font-display text-[14px] font-bold text-[#172B27] mt-3 leading-snug">
                  {area.title}
                </h3>
                <p className="text-[12px] leading-relaxed text-[#667873] mt-1">
                  {area.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Our Initiatives (Reuses existing FOUNDATION_PROGRAMS directly) */}
      <section aria-label="Our initiatives" className="space-y-3">
        <SectionHeader
          title="Our Initiatives"
          count={FOUNDATION_PROGRAMS.length}
          subtitle="Active programs and cultural events making a difference"
        />

        <div className="space-y-3.5">
          {FOUNDATION_PROGRAMS.map((program) => (
            <ImpactInitiativeCard
              key={program.id}
              program={program}
              onViewDetails={handleViewInitiative}
            />
          ))}
        </div>
      </section>

      {/* Verified Milestones Timeline (Omitted cleanly when no verified records exist) */}
      <ImpactMilestonesTimeline milestones={IMPACT_MILESTONES} />

      {/* Documentary Photo Gallery (Omitted cleanly when no genuine photos exist) */}
      <ImpactGallerySection items={IMPACT_GALLERY_ITEMS} />

      {/* Foundation Mission & Vision */}
      <section aria-label="Foundation mission and vision" className="space-y-3">
        <SectionHeader
          title="Mission & Vision"
          subtitle="The guiding purpose of Give Laurels Foundation of India"
        />

        <div className="rounded-[24px] bg-white border border-[#DDEBE5] p-5 shadow-[0_10px_28px_-16px_rgba(0,105,92,0.14)] space-y-4">
          <div className="flex items-start gap-3.5">
            <span className="h-10 w-10 rounded-2xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0">
              <Target className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-[15.5px] font-bold text-[#172B27]">
                {IMPACT_SCREEN_COPY.missionHeading}
              </h3>
              <p className="text-[13.5px] leading-relaxed text-[#667873] mt-1">
                {IMPACT_SCREEN_COPY.missionStatement}
              </p>
            </div>
          </div>

          <div className="border-t border-[#FFFDF6] pt-4 flex items-start gap-3.5">
            <span className="h-10 w-10 rounded-2xl bg-[#E6F5F3] text-[#3B6FD8] flex items-center justify-center shrink-0">
              <Eye className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-[15.5px] font-bold text-[#172B27]">
                {IMPACT_SCREEN_COPY.visionHeading}
              </h3>
              <p className="text-[13.5px] leading-relaxed text-[#667873] mt-1">
                {IMPACT_SCREEN_COPY.visionStatement}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final Call to Action Card */}
      <section
        aria-label="Be part of the change"
        className="rounded-[26px] bg-gradient-to-br from-[#00695C] to-[#004D40] p-5 text-white shadow-[0_16px_34px_-14px_rgba(0,105,92,0.48)]"
      >
        <h2 className="font-display text-[19px] font-bold leading-snug text-white">
          {IMPACT_SCREEN_COPY.ctaHeading}
        </h2>
        <p className="text-[13.5px] leading-relaxed text-[#E8F9F1] mt-1.5">
          {IMPACT_SCREEN_COPY.ctaDescription}
        </p>

        <div className="mt-4 space-y-2.5">
          <button
            type="button"
            onClick={() => onNavigate('programs')}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 rounded-2xl bg-white text-[#004D40] font-display text-[14px] font-bold shadow-[0_8px_20px_-8px_rgba(0,77,64,0.28)] transition-all duration-150 hover:bg-[#F5FBF8] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <GraduationCap className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
            <span>Explore Programs</span>
            <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('events')}
              className="inline-flex items-center justify-center gap-1.5 min-h-[46px] px-3 py-2.5 rounded-2xl bg-white/15 border border-white/25 text-white font-display text-[13px] font-semibold transition-colors hover:bg-white/20 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <CalendarDays className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span className="truncate">Explore Events</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('csr')}
              className="inline-flex items-center justify-center gap-1.5 min-h-[46px] px-3 py-2.5 rounded-2xl bg-white/15 border border-white/25 text-white font-display text-[13px] font-semibold transition-colors hover:bg-white/20 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Building2 className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span className="truncate">CSR Sponsorship</span>
            </button>
          </div>
        </div>
      </section>

      {/* Official Foundation Identity Card */}
      <section
        aria-label="Foundation identity"
        className="rounded-[24px] bg-white border border-[#DDEBE5] p-4 shadow-[0_10px_24px_-16px_rgba(0,105,92,0.14)]"
      >
        <div className="flex items-center gap-3.5">
          <FoundationLogo size="md" shape="circle" />
          <div className="min-w-0">
            <p className="font-display text-[14.5px] font-bold text-[#172B27] leading-snug">
              {FOUNDATION_IDENTITY.organizationName}
            </p>
            <p className="text-[12px] font-semibold text-[#172B27] mt-0.5 leading-snug">
              {FOUNDATION_IDENTITY.legalIdentity}
            </p>
            <p className="text-[11.5px] text-[#667873] mt-0.5 leading-snug">
              {FOUNDATION_IDENTITY.commitmentLine}
            </p>
            <p className="text-[12.5px] font-semibold text-[#00695C] mt-1">
              “{FOUNDATION_IDENTITY.tagline}”
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
