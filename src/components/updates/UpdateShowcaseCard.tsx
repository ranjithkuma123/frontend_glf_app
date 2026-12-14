import React from 'react';
import {
  ArrowRight,
  BarChart3,
  Calendar,
  FlaskConical,
  GraduationCap,
  Palette,
  Sparkles,
  Tag,
  type LucideIcon,
} from 'lucide-react';
import { GTST_AUTH_CONFIG } from '../../data/gtstAuth.ts';
import {
  createGtstStudentLoginRequest,
  type InAppBrowserRequest,
} from '../../services/inAppBrowserPolicy.ts';
import type { FoundationProgram } from '../../types/foundation.ts';
import { ProgramImage } from '../programs/ProgramImage.tsx';

export interface UpdateShowcaseCardProps {
  program: FoundationProgram;
  onViewDetails: (program: FoundationProgram) => void;
  onOpenInAppBrowser: (request: InAppBrowserRequest) => void;
}

interface CardVisualConfig {
  badgeLabel: string;
  badgeClasses: string;
  BadgeIcon: LucideIcon;
  metaText: string;
  metaIsDate: boolean;
  ctaLabel: string;
  ctaStyle: 'primary' | 'outline';
  mediaBackdrop: string;
}

function getProgramUpdateVisualConfig(
  program: FoundationProgram,
): CardVisualConfig {
  switch (program.id) {
    case 'gtst-plus': {
      const opens = program.details.find((d) =>
        d.label.toLowerCase().includes('opens'),
      )?.value;
      const closes = program.details.find((d) =>
        d.label.toLowerCase().includes('closes'),
      )?.value;
      const dateSpan =
        opens && closes ? `${opens} – ${closes}` : 'Main Exam: 20 Dec 2026';

      return {
        badgeLabel: 'New',
        badgeClasses:
          'bg-gradient-to-r from-[#FF6B6B] to-[#E85555] text-white shadow-[0_6px_14px_-4px_rgba(255,107,107,0.52)]',
        BadgeIcon: Sparkles,
        metaText: dateSpan,
        metaIsDate: true,
        ctaLabel: 'Register Now',
        ctaStyle: 'primary',
        mediaBackdrop: 'from-[#E8F9F1] via-[#E8F9F1] to-[#FFF0F0]',
      };
    }

    case 'beautician-training': {
      const seats = program.details.find((d) =>
        d.label.toLowerCase().includes('seats'),
      )?.value;
      const duration = program.details.find((d) =>
        d.label.toLowerCase().includes('duration'),
      )?.value;
      const meta = [duration, seats ? `${seats} Seats` : undefined, 'FREE']
        .filter(Boolean)
        .join(' · ');

      return {
        badgeLabel: 'Program Update',
        badgeClasses:
          'bg-gradient-to-r from-[#10B981] to-[#06B6D4] text-white shadow-[0_6px_14px_-4px_rgba(6,182,212,0.45)]',
        BadgeIcon: GraduationCap,
        metaText: meta || program.statusLabel,
        metaIsDate: false,
        ctaLabel: 'View Details',
        ctaStyle: 'outline',
        mediaBackdrop: 'from-[#FFF1F7] via-[#FFF0F0] to-[#E8F9F1]',
      };
    }

    case 'rangavallika':
      return {
        badgeLabel: 'Event Announcement',
        badgeClasses:
          'bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] text-[#003B31] shadow-[0_6px_14px_-4px_rgba(245,158,11,0.45)]',
        BadgeIcon: Calendar,
        metaText: `${program.statusLabel} · All Ages`,
        metaIsDate: true,
        ctaLabel: 'View Event',
        ctaStyle: 'outline',
        mediaBackdrop: 'from-[#FFF7E6] via-[#FFF0F0] to-[#E8F9F1]',
      };

    case 'teachers-academy':
      return {
        badgeLabel: 'Program Update',
        badgeClasses:
          'bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white shadow-[0_6px_14px_-4px_rgba(37,99,235,0.45)]',
        BadgeIcon: BarChart3,
        metaText: 'Workshops & Mentorship',
        metaIsDate: false,
        ctaLabel: 'View Details',
        ctaStyle: 'outline',
        mediaBackdrop: 'from-[#E6F5F3] via-[#E8F9F1] to-[#F5FBF8]',
      };

    case 'science-project-program':
      return {
        badgeLabel: 'Student Innovation',
        badgeClasses:
          'bg-gradient-to-r from-[#06B6D4] to-[#2563EB] text-white shadow-[0_6px_14px_-4px_rgba(6,182,212,0.45)]',
        BadgeIcon: FlaskConical,
        metaText: 'Classes 6–10 · STEM Exhibit',
        metaIsDate: false,
        ctaLabel: 'View Details',
        ctaStyle: 'outline',
        mediaBackdrop: 'from-[#E6F5F3] via-[#FFFDF6] to-[#E8F9F1]',
      };

    default:
      return {
        badgeLabel: 'Program Update',
        badgeClasses:
          'bg-gradient-to-r from-[#00897B] to-[#00695C] text-white shadow-[0_6px_14px_-4px_rgba(0,105,92,0.45)]',
        BadgeIcon: Palette,
        metaText: program.focusArea,
        metaIsDate: false,
        ctaLabel: 'View Details',
        ctaStyle: 'outline',
        mediaBackdrop: 'from-[#FFF0F0] via-[#FFFDF6] to-[#E8F9F1]',
      };
  }
}

/**
 * Horizontal image-first update card matching the Give Laurels Foundation
 * Updates reference layout. Displays strictly verified initiative details
 * and connects directly to real registration portals and detail screens.
 */
export const UpdateShowcaseCard: React.FC<UpdateShowcaseCardProps> = ({
  program,
  onViewDetails,
  onOpenInAppBrowser,
}) => {
  const config = getProgramUpdateVisualConfig(program);
  const { BadgeIcon } = config;
  const isBeautician = program.id === 'beautician-training';

  const displayTitle =
    program.id === 'gtst-plus'
      ? `${program.name} – ${program.statusLabel}`
      : program.name;

  const handleActionClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (program.id === 'gtst-plus') {
      onOpenInAppBrowser(
        createGtstStudentLoginRequest(GTST_AUTH_CONFIG.studentLoginPortalUrl),
      );
      return;
    }
    onViewDetails(program);
  };

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onViewDetails(program)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onViewDetails(program);
        }
      }}
      aria-label={`Open ${displayTitle}`}
      className="group relative overflow-hidden rounded-[22px] bg-white border border-[#DDEBE5] p-3.5 sm:p-4 shadow-[0_12px_28px_-14px_rgba(0,105,92,0.16)] transition-all duration-200 hover:border-[#B7DFD1] hover:shadow-[0_16px_34px_-14px_rgba(0,105,92,0.22)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
    >
      <div className="flex flex-col min-[360px]:flex-row items-stretch gap-3 sm:gap-4">
        {/* Left Content Column */}
        <div className="min-w-0 flex-1 flex flex-col justify-between">
          <div>
            {/* Colourful Category / Status Pill */}
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-display text-[10.5px] sm:text-[11px] font-bold leading-none ${config.badgeClasses}`}
            >
              <BadgeIcon className="h-3 w-3 shrink-0" strokeWidth={2.4} aria-hidden="true" />
              <span>{config.badgeLabel}</span>
            </span>

            <h3 className="font-display text-[15.5px] sm:text-[17px] font-extrabold leading-[1.2] tracking-[-0.02em] text-[#003B31] mt-2">
              {displayTitle}
            </h3>

            <p className="text-[11.5px] sm:text-[12.5px] leading-[1.45] text-[#49635D] mt-1 line-clamp-2">
              {program.summary}
            </p>
          </div>

          {/* Bottom Verified Metadata + Action CTA */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-[11.5px] font-bold text-[#172B27] min-w-0">
              {config.metaIsDate ? (
                <Calendar
                  className="h-3.5 w-3.5 text-[#00695C] shrink-0"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
              ) : (
                <Tag
                  className="h-3.5 w-3.5 text-[#00695C] shrink-0"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
              )}
              <span className="truncate">{config.metaText}</span>
            </span>

            <button
              type="button"
              onClick={handleActionClick}
              className={
                config.ctaStyle === 'primary'
                  ? 'inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#00695C] via-[#00796B] to-[#00897B] text-white font-display text-[11.5px] sm:text-[12px] font-bold whitespace-nowrap shadow-[0_8px_18px_-6px_rgba(0,105,92,0.55)] transition-all duration-150 hover:brightness-105 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]'
                  : 'inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-full bg-white border-[1.5px] border-[#00695C] text-[#004D40] font-display text-[11.5px] sm:text-[12px] font-bold whitespace-nowrap transition-all duration-150 hover:bg-[#F5FBF8] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]'
              }
            >
              <span>{config.ctaLabel}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Right Curved Visual Window using Verified Foundation Photography */}
        <div
          className={`relative w-full h-[142px] min-[360px]:w-[126px] min-[360px]:h-auto sm:w-[154px] shrink-0 rounded-[18px] min-[360px]:rounded-l-[28px] min-[360px]:rounded-r-[16px] overflow-hidden border border-[#DDEBE5] bg-gradient-to-br ${config.mediaBackdrop}`}
        >
          <ProgramImage
            primarySrc={program.imagePath}
            fallbackSrc={program.fallbackImagePath}
            alt={program.imageAlt}
            iconKey={program.iconKey}
            accent={program.accent}
            className={`transition-transform duration-300 group-hover:scale-[1.04] ${
              isBeautician ? 'object-top' : ''
            }`}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/40 rounded-[inherit]"
          />
        </div>
      </div>
    </article>
  );
};
