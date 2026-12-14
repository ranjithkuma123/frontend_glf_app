import React from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  FlaskConical,
  GraduationCap,
  Heart,
  Info,
  Mail,
  Palette,
  Sparkles,
  Star,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { GTST_AUTH_CONFIG } from '../../data/gtstAuth.ts';
import {
  createGtstStudentLoginRequest,
  isInAppBrowserProgram,
  type InAppBrowserRequest,
} from '../../services/inAppBrowserPolicy.ts';
import type { FoundationProgram, ProgramDetailItem } from '../../types/foundation.ts';
import { ProgramImage } from '../programs/ProgramImage.tsx';
import { EventCardIllustration } from './EventCardIllustrations.tsx';

export type EventLifecycleStatus = 'upcoming' | 'ongoing' | 'completed';

export interface EventDiscoveryCardProps {
  program: FoundationProgram;
  index?: number;
  onViewDetails: (program: FoundationProgram) => void;
  onOpenInAppBrowser: (request: InAppBrowserRequest) => void;
}

/**
 * Derives the display lifecycle bucket strictly from verified program status.
 */
export function getEventLifecycleStatus(
  program: FoundationProgram,
): EventLifecycleStatus {
  if (program.status === 'active') return 'ongoing';
  return 'upcoming';
}

function getDetailIcon(label: string): LucideIcon {
  const lower = label.toLowerCase();
  if (
    lower.includes('date') ||
    lower.includes('exam') ||
    lower.includes('opens') ||
    lower.includes('closes')
  ) {
    return Calendar;
  }
  if (lower.includes('duration') || lower.includes('time')) return Clock;
  if (
    lower.includes('qualification') ||
    lower.includes('eligibility') ||
    lower.includes('learning')
  ) {
    return GraduationCap;
  }
  if (
    lower.includes('open for') ||
    lower.includes('seats') ||
    lower.includes('age')
  ) {
    return Users;
  }
  if (
    lower.includes('reward') ||
    lower.includes('recognition') ||
    lower.includes('fee') ||
    lower.includes('scholarship')
  ) {
    return Award;
  }
  if (
    lower.includes('theme') ||
    lower.includes('focus') ||
    lower.includes('goal') ||
    lower.includes('format')
  ) {
    return Sparkles;
  }
  return Info;
}

function getDetailIconAccent(label: string): {
  iconColor: string;
  chipBg: string;
} {
  const lower = label.toLowerCase();
  if (
    lower.includes('date') ||
    lower.includes('exam') ||
    lower.includes('opens') ||
    lower.includes('closes')
  ) {
    return { iconColor: 'text-[#E09100]', chipBg: 'bg-[#FFF8E1]' };
  }
  if (lower.includes('duration') || lower.includes('time')) {
    return { iconColor: 'text-[#E83E8C]', chipBg: 'bg-[#FFF0F5]' };
  }
  if (
    lower.includes('qualification') ||
    lower.includes('eligibility') ||
    lower.includes('learning')
  ) {
    return { iconColor: 'text-[#00695C]', chipBg: 'bg-[#E8F5F1]' };
  }
  if (
    lower.includes('open for') ||
    lower.includes('seats') ||
    lower.includes('age')
  ) {
    return { iconColor: 'text-[#10A37F]', chipBg: 'bg-[#E8F5F1]' };
  }
  if (
    lower.includes('reward') ||
    lower.includes('recognition') ||
    lower.includes('fee') ||
    lower.includes('scholarship')
  ) {
    return { iconColor: 'text-[#D97706]', chipBg: 'bg-[#FFF8E1]' };
  }
  return { iconColor: 'text-[#008577]', chipBg: 'bg-[#E8F5F1]' };
}

function getCategoryStyle(program: FoundationProgram): {
  Icon: LucideIcon;
  iconColor: string;
  labelColor: string;
  titleColor: string;
} {
  switch (program.iconKey) {
    case 'gtst':
      return {
        Icon: Star,
        iconColor: 'text-[#FFC107] fill-[#FFC107]',
        labelColor: 'text-[#00695C]',
        titleColor: 'text-[#00695C]',
      };
    case 'beautician':
      return {
        Icon: Heart,
        iconColor: 'text-[#E83E8C] fill-[#E83E8C]',
        labelColor: 'text-[#C2185B]',
        titleColor: 'text-[#C2185B]',
      };
    case 'rangavallika':
      return {
        Icon: Star,
        iconColor: 'text-[#F59E0B] fill-[#F59E0B]',
        labelColor: 'text-[#D97706]',
        titleColor: 'text-[#D95D00]',
      };
    case 'teachers':
      return {
        Icon: BarChart3,
        iconColor: 'text-[#008577]',
        labelColor: 'text-[#00695C]',
        titleColor: 'text-[#00695C]',
      };
    case 'science':
      return {
        Icon: FlaskConical,
        iconColor: 'text-[#10A37F]',
        labelColor: 'text-[#008577]',
        titleColor: 'text-[#00695C]',
      };
    case 'fashion':
      return {
        Icon: Palette,
        iconColor: 'text-[#E83E8C]',
        labelColor: 'text-[#C2185B]',
        titleColor: 'text-[#C2185B]',
      };
  }
}

/**
 * Selects up to 4 verified key details from the real record so every card
 * renders a balanced, scannable 2-column lavender grid without inventing fields.
 */
function selectDisplayDetails(
  program: FoundationProgram,
): readonly ProgramDetailItem[] {
  if (program.id === 'gtst-plus') {
    const preferredLabels = [
      'Main Exam',
      'Registration Closes',
      'Mock Exam 1',
      'Registration Opens',
    ];
    const picked = preferredLabels
      .map((label) => program.details.find((item) => item.label === label))
      .filter((item): item is ProgramDetailItem => Boolean(item));
    return picked.length > 0 ? picked : program.details.slice(0, 4);
  }

  if (program.id === 'beautician-training') {
    const preferredLabels = ['Age', 'Qualification', 'Duration', 'Seats'];
    const picked = preferredLabels
      .map((label) => program.details.find((item) => item.label === label))
      .filter((item): item is ProgramDetailItem => Boolean(item));
    return picked.length > 0 ? picked : program.details.slice(0, 4);
  }

  return program.details.slice(0, 4);
}

/**
 * Image-first Event Discovery Card designed for the Give Laurels Foundation
 * Events & Activities grid. Renders only verified details and connects directly
 * to genuine registration destinations and internal detail screens.
 */
export const EventDiscoveryCard: React.FC<EventDiscoveryCardProps> = ({
  program,
  index = 0,
  onViewDetails,
  onOpenInAppBrowser,
}) => {
  const isBeautician = program.id === 'beautician-training';
  const hasActiveRegistration = program.registrationAvailable !== false;
  const displayDetails = selectDisplayDetails(program);
  const {
    Icon: CategoryIcon,
    iconColor,
    labelColor,
    titleColor,
  } = getCategoryStyle(program);

  const renderStatusPill = () => {
    if (program.status === 'active') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gradient-to-r from-[#FF6B6B] to-[#E85555] text-white font-display text-[10px] sm:text-[10.5px] font-bold tracking-[0.01em] shadow-[0_6px_14px_-3px_rgba(255,107,107,0.55)]">
          <span
            className="h-1.5 w-1.5 rounded-full bg-[#FFC107] shadow-[0_0_0_2px_rgba(255,255,255,0.35)]"
            aria-hidden="true"
          />
          <span>Ongoing</span>
        </span>
      );
    }

    if (program.status === 'registration_open') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-[#00695C] via-[#008577] to-[#10A37F] text-white font-display text-[10px] sm:text-[10.5px] font-bold tracking-[0.01em] shadow-[0_6px_14px_-3px_rgba(0,105,92,0.55)]">
          <CheckCircle2 className="h-3 w-3 shrink-0 text-[#FFC107]" strokeWidth={2.5} aria-hidden="true" />
          <span>Registration Open</span>
        </span>
      );
    }

    if (program.status === 'upcoming') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-[#00695C] to-[#004D40] text-white font-display text-[10px] sm:text-[10.5px] font-bold tracking-[0.01em] shadow-[0_6px_14px_-3px_rgba(0,105,92,0.55)]">
          <Clock className="h-3 w-3 shrink-0 text-[#FFC107]" strokeWidth={2.4} aria-hidden="true" />
          <span>Upcoming</span>
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm text-[#173C38] border border-[#B7DFD1] font-display text-[10px] sm:text-[10.5px] font-bold tracking-[0.01em] shadow-[0_4px_12px_rgba(0,77,64,0.18)]">
        <Sparkles className="h-3 w-3 shrink-0 text-[#008577]" strokeWidth={2.4} aria-hidden="true" />
        <span>{program.statusLabel}</span>
      </span>
    );
  };

  const primaryBtnClasses =
    'w-full inline-flex items-center justify-center gap-1.5 min-h-[38px] sm:min-h-[42px] px-3 py-1.5 rounded-full font-display text-[11.5px] sm:text-[12px] font-bold text-white whitespace-nowrap bg-gradient-to-r from-[#00695C] via-[#008577] to-[#10A37F] shadow-[0_8px_18px_-6px_rgba(0,105,92,0.54)] transition-all duration-150 hover:brightness-105 hover:-translate-y-px active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]';

  const secondaryBtnClasses =
    'w-full inline-flex items-center justify-center gap-1 min-h-[38px] sm:min-h-[42px] px-3 py-1.5 rounded-full bg-white border-[1.5px] border-[#00695C] font-display text-[11.5px] sm:text-[12px] font-bold text-[#173C38] whitespace-nowrap transition-all duration-150 hover:bg-[#E8F5F1] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]';

  const renderPrimaryAction = () => {
    const label = program.registrationAction.label ?? 'Register Now';

    if (program.id === 'gtst-plus') {
      return (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenInAppBrowser(
              createGtstStudentLoginRequest(GTST_AUTH_CONFIG.studentLoginPortalUrl),
            );
          }}
          className={primaryBtnClasses}
        >
          <span>{label}</span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
        </button>
      );
    }

    if (program.registrationAction.type === 'external_url') {
      const targetUrl = program.registrationAction.url;
      if (isInAppBrowserProgram(program.id)) {
        const targetProgramId = program.id;
        return (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenInAppBrowser({
                url: targetUrl,
                title: `${program.name} Registration`,
                programId: targetProgramId,
              });
            }}
            className={primaryBtnClasses}
          >
            <span>{label}</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
          </button>
        );
      }

      return (
        <a
          href={targetUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className={primaryBtnClasses}
        >
          <span>{label}</span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
        </a>
      );
    }

    if (program.registrationAction.type === 'mailto') {
      const mailtoHref = `mailto:${program.registrationAction.email}?subject=${encodeURIComponent(
        program.registrationAction.subject,
      )}`;
      return (
        <a
          href={mailtoHref}
          onClick={(e) => e.stopPropagation()}
          className={primaryBtnClasses}
        >
          <Mail className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
          <span>{label}</span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
        </a>
      );
    }

    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onViewDetails(program);
        }}
        className={primaryBtnClasses}
      >
        <span>View Details</span>
        <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
      </button>
    );
  };

  return (
    <article
      style={{ animationDelay: `${Math.min(index, 5) * 45}ms` }}
      className="event-card-enter h-full flex flex-col justify-between overflow-hidden rounded-[22px] bg-white border border-[#D8EAE3] p-2.5 sm:p-3.5 shadow-[0_14px_30px_-14px_rgba(0,105,92,0.16)] transition-all duration-200 hover:border-[#B7DFD1] hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-14px_rgba(0,105,92,0.24)]"
    >
      {/* Clickable Visual & Info Region */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onViewDetails(program)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onViewDetails(program);
          }
        }}
        aria-label={`View details for ${program.name}`}
        className="group flex-1 flex flex-col cursor-pointer rounded-[16px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
      >
        {/* Top Event Photography with Overlaid Status Pill */}
        <div className="relative aspect-[16/10] w-full rounded-[15px] overflow-hidden border border-[#DDEBE5] bg-[#E8F5F1]">
          <ProgramImage
            primarySrc={program.imagePath}
            fallbackSrc={program.fallbackImagePath}
            alt={program.imageAlt}
            iconKey={program.iconKey}
            accent={program.accent}
            className={`transition-transform duration-300 group-hover:scale-[1.03] ${
              isBeautician ? 'object-top' : ''
            }`}
          />

          {/* Subtle top vignette for legible status badges */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#173C38]/30 via-[#173C38]/10 to-transparent"
          />

          {/* Optional Top-Left FREE Pill for Free Courses */}
          {program.highlightBadge === 'FREE' && (
            <span className="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-full bg-white/95 backdrop-blur-sm text-[#E83E8C] border border-[#F9C6DA] font-display text-[9.5px] sm:text-[10px] font-extrabold tracking-wide shadow-sm">
              FREE
            </span>
          )}

          {/* Top-Right Status Badge */}
          <div className="absolute top-2 right-2 z-10">{renderStatusPill()}</div>
        </div>

        {/* Category Icon & Label + Title paired with Animated 2D Event Illustration */}
        <div className="mt-2.5 sm:mt-3">
          <div className="flex items-center gap-1 min-w-0">
            <CategoryIcon
              className={`h-3 w-3 shrink-0 ${iconColor}`}
              strokeWidth={2.3}
              aria-hidden="true"
            />
            <span
              className={`font-display text-[10px] sm:text-[11px] font-bold tracking-[0.01em] leading-tight truncate ${labelColor}`}
            >
              {program.category}
            </span>
          </div>

          <div className="mt-1 flex items-center justify-between gap-1.5">
            <h3
              className={`min-w-0 flex-1 font-display text-[13.5px] sm:text-[15.5px] font-extrabold leading-[1.18] tracking-[-0.02em] ${titleColor}`}
            >
              {program.name}
            </h3>

            {/* Supplementary 2D Animated Vector Illustration Badge */}
            <EventCardIllustration
              iconKey={program.iconKey}
              className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 drop-shadow-[0_6px_12px_rgba(0,105,92,0.14)]"
            />
          </div>

          {program.subtitle && (
            <p className="text-[11px] sm:text-[12px] font-semibold text-[#173C38] mt-1 leading-snug line-clamp-1">
              {program.subtitle}
            </p>
          )}

          <p className="text-[11px] sm:text-[11.5px] leading-[1.45] text-[#526B65] mt-1 line-clamp-2">
            {program.summary}
          </p>
        </div>

        {/* Compact Mint-Trimmed Verified Info Tiles */}
        {displayDetails.length > 0 && (
          <dl className="mt-2.5 pt-0.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2 content-start">
            {displayDetails.map((detail, idx) => {
              const DetailIcon = getDetailIcon(detail.label);
              const { iconColor: detailIconColor, chipBg } = getDetailIconAccent(
                detail.label,
              );
              const spanFullRow =
                displayDetails.length === 3 && idx === displayDetails.length - 1;

              return (
                <div
                  key={detail.label}
                  className={`rounded-[11px] bg-[#F6FBF9] border border-[#DDEBE5] px-2 py-1.5 sm:px-2.5 sm:py-2 flex items-center gap-1.5 ${
                    spanFullRow ? 'sm:col-span-2' : ''
                  }`}
                >
                  <span
                    className={`h-5 w-5 rounded-[7px] ${chipBg} flex items-center justify-center shrink-0`}
                    aria-hidden="true"
                  >
                    <DetailIcon
                      className={`h-3 w-3 ${detailIconColor}`}
                      strokeWidth={2.2}
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <dt className="text-[9px] sm:text-[9.5px] font-medium text-[#667873] leading-tight truncate">
                      {detail.label}
                    </dt>
                    <dd className="font-display text-[10.5px] sm:text-[11px] font-extrabold text-[#173C38] leading-snug mt-0.5 break-words">
                      {detail.value}
                    </dd>
                  </div>
                </div>
              );
            })}
          </dl>
        )}
      </div>

      {/* Equal-Height Aligned Action Buttons */}
      <div
        className={`mt-3 flex flex-col gap-1.5 ${
          hasActiveRegistration ? 'sm:grid sm:grid-cols-2 sm:gap-2' : ''
        }`}
      >
        {renderPrimaryAction()}

        {hasActiveRegistration && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails(program);
            }}
            className={secondaryBtnClasses}
          >
            <span>View Details</span>
          </button>
        )}
      </div>
    </article>
  );
};
