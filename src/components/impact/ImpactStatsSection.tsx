import React from 'react';
import {
  Award,
  BookOpen,
  Compass,
  FlaskConical,
  GraduationCap,
  HeartHandshake,
  Sparkles,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { MISSION_PILLARS } from '../../data/foundation.ts';
import type {
  ImpactFocusIconKey,
  ImpactStatRecord,
} from '../../data/impact.ts';
import type { PastelAccent } from '../../theme/tokens.ts';
import { SectionHeader } from '../ui/index.ts';

const ICON_MAP: Record<ImpactFocusIconKey, LucideIcon> = {
  education: BookOpen,
  skills: Wrench,
  women: Sparkles,
  talent: Compass,
  scholarships: Award,
  science: FlaskConical,
  teachers: GraduationCap,
  community: HeartHandshake,
};

const ACCENT_SURFACE: Record<PastelAccent, string> = {
  violet: 'bg-[#E8F9F1] text-[#00695C]',
  pink: 'bg-[#FFF0F0] text-[#D94343]',
  blue: 'bg-[#E6F5F3] text-[#3B6FD8]',
  peach: 'bg-[#FFF0E3] text-[#D47A26]',
  mint: 'bg-[#E3F7EF] text-[#16834A]',
};

export interface ImpactStatsSectionProps {
  stats: readonly ImpactStatRecord[];
}

/**
 * Displays compact statistic cards ONLY when verified statistics exist.
 * When no verified metrics are published yet, omits numeric cards entirely and
 * presents a clean, mission-focused commitment card grounded in official pillars.
 */
export const ImpactStatsSection: React.FC<ImpactStatsSectionProps> = ({
  stats,
}) => {
  if (stats.length > 0) {
    return (
      <section aria-label="Verified impact statistics" className="space-y-3">
        <SectionHeader
          title="Impact at a Glance"
          subtitle="Verified outcomes across Give Laurels Foundation programs"
        />
        <div className="grid grid-cols-2 gap-3">
          {stats.map((stat) => {
            const Icon = ICON_MAP[stat.iconKey];
            return (
              <div
                key={stat.id}
                className="rounded-[22px] bg-white border border-[#DDEBE5] p-4 shadow-[0_10px_24px_-14px_rgba(0,105,92,0.14)]"
              >
                <span
                  className={`h-10 w-10 rounded-2xl inline-flex items-center justify-center ${ACCENT_SURFACE[stat.accent]}`}
                >
                  <Icon className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                </span>
                <p className="font-display text-[22px] font-bold text-[#172B27] mt-3 leading-none tabular-nums">
                  {stat.value}
                </p>
                <p className="text-[12.5px] font-medium text-[#667873] mt-1.5 leading-snug">
                  {stat.label}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Mission-driven purpose"
      className="rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_10px_26px_-16px_rgba(0,105,92,0.14)]"
    >
      <div className="flex items-start gap-3">
        <span className="h-10 w-10 rounded-2xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0">
          <HeartHandshake className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3 className="font-display text-[15.5px] font-bold text-[#172B27] leading-snug">
            Purpose-Driven Social Commitment
          </h3>
          <p className="text-[13px] leading-relaxed text-[#667873] mt-1">
            Give Laurels Foundation of India — A Section 8 Company &amp;
            Non-Profitable Organization - ISO Certified. Committed to Education,
            Skill Development, Youth Empowerment and Community Welfare.
          </p>
        </div>
      </div>

      <div className="mt-4 pt-3.5 border-t border-[#FFFDF6] grid grid-cols-1 gap-2">
        {MISSION_PILLARS.map((pillar, index) => (
          <div
            key={pillar.id}
            className="flex items-center gap-2.5 rounded-2xl bg-[#F5FBF8] border border-[#F2FBF7] px-3 py-2.5"
          >
            <span className="h-6 w-6 rounded-lg bg-[#E8F9F1] text-[#00695C] font-display text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="text-[13px] font-semibold text-[#172B27]">
              {pillar.title}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};
