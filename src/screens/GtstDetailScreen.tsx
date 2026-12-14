import React, { useRef, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpenCheck,
  Brain,
  Compass,
  Globe,
  GraduationCap,
  Laptop,
  Lightbulb,
  Rocket,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  Users,
  type LucideIcon,
} from 'lucide-react';
import {
  GTST_ELIGIBILITY_CARDS,
  GTST_EXAM_HIGHLIGHTS,
  GTST_WHY_CHOOSE_CARDS,
  type GtstEligibilityItem,
  type GtstExamHighlightItem,
  type GtstWhyChooseItem,
} from '../data/gtst.ts';
import { GTST_AUTH_CONFIG } from '../data/gtstAuth.ts';
import {
  createGtstStudentLoginRequest,
  type InAppBrowserRequest,
} from '../services/inAppBrowserPolicy.ts';
import type { PastelAccent } from '../theme/tokens.ts';
import type { TabId } from '../types/foundation.ts';
import { GtstCountdownCtaSection } from '../components/gtst/GtstCountdownCtaSection.tsx';
import { GtstFaqAccordion } from '../components/gtst/GtstFaqAccordion.tsx';
import { GtstHeroCard } from '../components/gtst/GtstHeroCard.tsx';
import { GtstRewardsSection } from '../components/gtst/GtstRewardsSection.tsx';
import { GtstStatesSection } from '../components/gtst/GtstStatesSection.tsx';
import { GtstSyllabusSection } from '../components/gtst/GtstSyllabusSection.tsx';
import { GtstTimelineCard } from '../components/gtst/GtstTimelineCard.tsx';
import { SectionHeader } from '../components/ui/index.ts';

const HIGHLIGHT_ICONS: Record<GtstExamHighlightItem['iconKey'], LucideIcon> = {
  online: Laptop,
  levels: Globe,
  concept: Lightbulb,
  analytical: Brain,
  competitive: Target,
};

const ELIGIBILITY_ICONS: Record<GtstEligibilityItem['iconKey'], LucideIcon> = {
  students: Users,
  ncert: BookOpenCheck,
  online: Laptop,
  awards: Award,
};

const WHY_CHOOSE_ICONS: Record<GtstWhyChooseItem['iconKey'], LucideIcon> = {
  confidence: ShieldCheck,
  spirit: Sparkles,
  excellence: GraduationCap,
  future: Rocket,
  scholarship: Trophy,
  insights: BarChart3,
};

const ACCENT_ICON_TONES: Record<PastelAccent, string> = {
  violet: 'bg-[#E8F9F1] text-[#00695C]',
  pink: 'bg-[#FFF0F0] text-[#D94343]',
  blue: 'bg-[#E6F5F3] text-[#3B6FD8]',
  peach: 'bg-[#FFF0E3] text-[#C96E1E]',
  mint: 'bg-[#E3F7EF] text-[#1E8A60]',
};

export interface GtstDetailScreenProps {
  onNavigate: (tab: TabId) => void;
  onOpenInAppBrowser: (request: InAppBrowserRequest) => void;
}

/**
 * Complete GTST+ 2026 Program Screen integrating all 9 official content sections
 * (Hero, Important Dates, Foundation & 5 South India States, Rewards & Recognition,
 * Exam Highlights, Class 6–9 Syllabus, Eligibility, Why Choose GTST+, Live Countdown
 * & Final CTA) plus preserved FAQs, with all registration and syllabus views opening
 * inside the embedded in-app browser.
 */
export const GtstDetailScreen: React.FC<GtstDetailScreenProps> = ({
  onNavigate,
  onOpenInAppBrowser,
}) => {
  const datesSectionRef = useRef<HTMLElement | null>(null);
  const [highlightDates, setHighlightDates] = useState(false);

  const handleCheckExamDate = () => {
    datesSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setHighlightDates(true);
    window.setTimeout(() => setHighlightDates(false), 1400);
  };

  const handleRegisterAction = () => {
    onOpenInAppBrowser(
      createGtstStudentLoginRequest(GTST_AUTH_CONFIG.studentLoginPortalUrl),
    );
  };

  return (
    <div className="space-y-6 animate-screen-enter">
      {/* 1. GTST+ Hero Section */}
      <GtstHeroCard
        onRegisterClick={handleRegisterAction}
        onCheckExamDateClick={handleCheckExamDate}
      />

      {/* 2. Important Dates Timeline */}
      <section
        ref={datesSectionRef}
        id="gtst-important-dates"
        aria-label="Important GTST+ 2026 dates"
        className="scroll-mt-20 space-y-3"
      >
        <div>
          <p className="font-display text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#00695C]">
            Mark Your Calendar
          </p>
          <h2 className="font-display text-[19px] font-bold text-[#172B27] mt-0.5 leading-snug">
            Important Dates
          </h2>
          <p className="text-[13px] text-[#667873] mt-0.5">
            Key milestones for GTST+ 2026 — don&apos;t miss a deadline.
          </p>
        </div>

        <div
          className={`rounded-[24px] transition-shadow duration-300 ${
            highlightDates
              ? 'ring-2 ring-[#26A69A] ring-offset-4 ring-offset-[#FFFDF6]'
              : ''
          }`}
        >
          <GtstTimelineCard />
        </div>
      </section>

      {/* 3. Foundation & 5 Participating South India States */}
      <GtstStatesSection />

      {/* 4. Rewards & Recognition (3 Scholarship Tiers + Tablets + Girls' Prizes) */}
      <GtstRewardsSection />

      {/* 5. Exam Highlights (5 Feature Cards) */}
      <section aria-label="Exam highlights" className="space-y-3">
        <div>
          <p className="font-display text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#00695C]">
            What Makes It Special
          </p>
          <h2 className="font-display text-[19px] font-bold text-[#172B27] mt-0.5 leading-snug">
            Exam Highlights
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {GTST_EXAM_HIGHLIGHTS.map((item) => {
            const Icon = HIGHLIGHT_ICONS[item.iconKey] ?? Compass;
            return (
              <article
                key={item.id}
                className="rounded-[22px] bg-white border border-[#DDEBE5] p-4 shadow-[0_10px_24px_-14px_rgba(0,105,92,0.14)] flex items-start gap-3.5"
              >
                <span
                  className={`h-10 w-10 rounded-2xl shrink-0 flex items-center justify-center ${ACCENT_ICON_TONES[item.accent]}`}
                  aria-hidden="true"
                >
                  <Icon className="h-[19px] w-[19px]" strokeWidth={2.1} />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-[14.5px] font-bold text-[#172B27] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-[12.5px] leading-relaxed text-[#667873] mt-0.5">
                    {item.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 6. Interactive Class 6–9 Syllabus Section */}
      <GtstSyllabusSection onOpenInAppBrowser={onOpenInAppBrowser} />

      {/* 7. Eligibility Section (4 Cards) */}
      <section aria-label="GTST+ eligibility" className="space-y-3">
        <div>
          <p className="font-display text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#00695C]">
            Who Can Apply
          </p>
          <h2 className="font-display text-[19px] font-bold text-[#172B27] mt-0.5 leading-snug">
            Eligibility
          </h2>
          <p className="text-[13px] text-[#667873] mt-0.5">
            Everything you need to know before you register.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {GTST_ELIGIBILITY_CARDS.map((card) => {
            const Icon = ELIGIBILITY_ICONS[card.iconKey];
            return (
              <article
                key={card.id}
                className="rounded-[22px] bg-white border border-[#DDEBE5] p-4 shadow-[0_10px_24px_-14px_rgba(0,105,92,0.14)]"
              >
                <span
                  className={`h-10 w-10 rounded-2xl flex items-center justify-center ${ACCENT_ICON_TONES[card.accent]}`}
                  aria-hidden="true"
                >
                  <Icon className="h-[19px] w-[19px]" strokeWidth={2.1} />
                </span>
                <h3 className="font-display text-[14.5px] font-bold text-[#172B27] mt-3 leading-snug">
                  {card.title}
                </h3>
                <p className="text-[12.5px] leading-relaxed text-[#667873] mt-1">
                  {card.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* 8. Why Choose GTST+ (6 Feature Cards) */}
      <section aria-label="Why choose GTST+" className="space-y-3">
        <div>
          <p className="font-display text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#00695C]">
            Why Choose Us
          </p>
          <h2 className="font-display text-[19px] font-bold text-[#172B27] mt-0.5 leading-snug">
            Why GTST+?
          </h2>
          <p className="text-[13px] leading-relaxed text-[#667873] mt-0.5">
            More Than an Exam — Building Confidence, Inspiring Excellence, and
            Shaping Future Success.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {GTST_WHY_CHOOSE_CARDS.map((card) => {
            const Icon = WHY_CHOOSE_ICONS[card.iconKey];
            return (
              <article
                key={card.id}
                className="rounded-[22px] bg-white border border-[#DDEBE5] p-4 shadow-[0_10px_24px_-14px_rgba(0,105,92,0.14)]"
              >
                <span
                  className={`h-10 w-10 rounded-2xl flex items-center justify-center ${ACCENT_ICON_TONES[card.accent]}`}
                  aria-hidden="true"
                >
                  <Icon className="h-[19px] w-[19px]" strokeWidth={2.1} />
                </span>
                <h3 className="font-display text-[14.5px] font-bold text-[#172B27] mt-3 leading-snug">
                  {card.title}
                </h3>
                <p className="text-[12.5px] leading-relaxed text-[#667873] mt-1">
                  {card.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* 9. Live Registration Countdown & Final CTA */}
      <div className="scroll-mt-20">
        <GtstCountdownCtaSection
          onSignupClick={handleRegisterAction}
          showRegistrationNotice={false}
          onOpenUpdates={onNavigate}
        />
      </div>

      {/* Preserved Expandable FAQs */}
      <section aria-label="Frequently asked questions">
        <SectionHeader
          title="Frequently Asked Questions"
          subtitle="Verified answers about GTST+ 2026"
          className="mb-3"
        />
        <GtstFaqAccordion />
      </section>
    </div>
  );
};
