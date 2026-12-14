import React, { useId } from 'react';
import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  Info,
  Mail,
  Sparkles,
  SquarePen,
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
import {
  BeauticianPhotoCornerKit,
  GtstPhotoCornerBooks,
} from './icons/index.ts';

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
  if (lower.includes('duration')) return Clock;
  if (lower.includes('qualification') || lower.includes('eligibility')) {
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
    lower.includes('approach') ||
    lower.includes('learning')
  ) {
    return Sparkles;
  }
  return Info;
}

function findDetailValue(
  details: readonly ProgramDetailItem[],
  matchText: string,
): string | undefined {
  const lowerMatch = matchText.toLowerCase();
  return details.find((item) =>
    item.label.toLowerCase().includes(lowerMatch),
  )?.value;
}

export interface FeaturedProgramCardProps {
  program: FoundationProgram;
  /** Optional dynamic seat count when provided by backend enrollment state */
  remainingSeats?: number;
  onViewMore: (program: FoundationProgram) => void;
  onOpenInAppBrowser: (request: InAppBrowserRequest) => void;
}

/**
 * Multi-colour Featured Program Card engineered for both 2-column mobile grid
 * (min-[375px]:grid-cols-2) and tablet layouts:
 * - Rounded real program photo with frosted top-left status pill (violet check
 *   for GTST+, Emerald #10B981 check for Active Beautician) & Rose-Pink FREE pill
 * - Circular white-rimmed animated 2D cartoon medallion overlapping photo corner
 * - Refined category label, bold title, violet subtitle, and concise summary
 * - Compact scannable lavender info strip with Amber (#F59E0B) scholarship
 *   highlight (GTST+) and Pink (#FF6B6B) eligibility highlight (Beautician)
 * - Responsive Register Now & View More actions + sweeping bottom accent curve
 */
export const FeaturedProgramCard: React.FC<FeaturedProgramCardProps> = ({
  program,
  remainingSeats,
  onViewMore,
  onOpenInAppBrowser,
}) => {
  const uid = useId().replace(/:/g, '');
  const isGtst = program.id === 'gtst-plus';
  const isBeautician = program.id === 'beautician-training';

  const gtstCloses = isGtst
    ? findDetailValue(program.details, 'closes')
    : undefined;
  const gtstMainExam = isGtst
    ? findDetailValue(program.details, 'main exam')
    : undefined;

  const beauticianAge = isBeautician
    ? findDetailValue(program.details, 'age')
    : undefined;
  const beauticianQual = isBeautician
    ? findDetailValue(program.details, 'qualification')
    : undefined;
  const beauticianDuration = isBeautician
    ? findDetailValue(program.details, 'duration')
    : undefined;
  const beauticianSeats = isBeautician
    ? findDetailValue(program.details, 'seats')
    : undefined;

  const metaItems: readonly ProgramDetailItem[] = isGtst
    ? [
        ...(gtstCloses ? [{ label: 'Closes', value: gtstCloses }] : []),
        ...(gtstMainExam ? [{ label: 'Exam', value: gtstMainExam }] : []),
      ]
    : isBeautician
      ? [
          ...(beauticianDuration
            ? [{ label: 'Duration', value: beauticianDuration }]
            : []),
          typeof remainingSeats === 'number'
            ? {
                label: 'Seats Left',
                value: remainingSeats > 0 ? `${remainingSeats} Left` : 'Batch Full',
              }
            : {
                label: 'Seats',
                value: `${beauticianSeats ?? '25'} Seats`,
              },
        ]
      : program.details.slice(0, 2);

  const hasActiveRegistration = program.registrationAvailable !== false;
  const primaryLabel = program.registrationAction.label ?? 'Register Now';

  const renderRegisterButton = () => {
    const primaryClasses =
      'w-full inline-flex items-center justify-center gap-1 min-h-[38px] sm:min-h-[42px] px-2.5 py-1.5 rounded-[12px] font-display text-[11.5px] sm:text-[12px] font-bold text-white whitespace-nowrap bg-gradient-to-r from-[#00796B] via-[#00695C] to-[#004D40] shadow-[0_8px_18px_-6px_rgba(0,105,92,0.48)] transition-all duration-150 hover:brightness-105 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]';

    if (program.id === 'gtst-plus') {
      return (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenInAppBrowser(
              createGtstStudentLoginRequest(
                GTST_AUTH_CONFIG.studentLoginPortalUrl,
              ),
            );
          }}
          className={primaryClasses}
        >
          <SquarePen className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
          <span>{primaryLabel}</span>
          <ArrowRight className="h-3 w-3 shrink-0" strokeWidth={2.4} aria-hidden="true" />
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
            className={primaryClasses}
          >
            <SquarePen className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
            <span>{primaryLabel}</span>
            <ArrowRight className="h-3 w-3 shrink-0" strokeWidth={2.4} aria-hidden="true" />
          </button>
        );
      }

      return (
        <a
          href={targetUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className={primaryClasses}
        >
          <SquarePen className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
          <span>{primaryLabel}</span>
          <ArrowRight className="h-3 w-3 shrink-0" strokeWidth={2.4} aria-hidden="true" />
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
          className={primaryClasses}
        >
          <Mail className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
          <span>{primaryLabel}</span>
          <ArrowRight className="h-3 w-3 shrink-0" strokeWidth={2.4} aria-hidden="true" />
        </a>
      );
    }

    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onViewMore(program);
        }}
        className={primaryClasses}
      >
        <SquarePen className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
        <span>{primaryLabel}</span>
        <ArrowRight className="h-3 w-3 shrink-0" strokeWidth={2.4} aria-hidden="true" />
      </button>
    );
  };

  return (
    <article className="relative h-full flex flex-col justify-between overflow-hidden rounded-[22px] bg-white border border-[#DDEBE5] p-2.5 sm:p-3.5 shadow-[0_14px_30px_-14px_rgba(0,105,92,0.16)] transition-all duration-200 hover:border-[#B7DFD1] hover:shadow-[0_18px_36px_-14px_rgba(0,105,92,0.22)]">
      {/* Subtle Bottom-Right Multi-Colour Accent Wave matching Reference */}
      <svg
        aria-hidden="true"
        viewBox="0 0 220 34"
        preserveAspectRatio="none"
        className="pointer-events-none select-none absolute inset-x-0 bottom-0 h-6 w-full"
      >
        <defs>
          <linearGradient id={`card-wave-${uid}`} x1="0" y1="0" x2="1" y2="0">
            {isBeautician ? (
              <>
                <stop offset="0%" stopColor="#FF6B6B" stopOpacity="0.16" />
                <stop offset="52%" stopColor="#F59E0B" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.72" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#E8F9F1" stopOpacity="0.2" />
                <stop offset="52%" stopColor="#26A69A" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#00897B" stopOpacity="0.7" />
              </>
            )}
          </linearGradient>
        </defs>
        <path
          d="M52 34 C 102 30, 146 24, 184 12 C 198 7, 210 4, 220 3 L 220 34 Z"
          fill={`url(#card-wave-${uid})`}
        />
      </svg>

      {/* Clickable Visual & Content Area */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onViewMore(program)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onViewMore(program);
          }
        }}
        aria-label={`View details for ${program.name}`}
        className="relative z-10 group flex-1 flex flex-col cursor-pointer rounded-[16px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
      >
        {/* Rounded Program Photography Header with Overlaid Badges & Circular Cartoon Medallion */}
        <div className="relative">
          <div className="relative aspect-[16/10] w-full rounded-[15px] overflow-hidden border border-[#DDEBE5] bg-[#F5FBF8]">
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

            {/* Top-Left Frosted White Status Pill */}
            <span
              className={`absolute top-2 left-2 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 backdrop-blur-sm text-[9.5px] sm:text-[10.5px] font-bold leading-tight shadow-[0_4px_12px_rgba(0,77,64,0.18)] border ${
                isBeautician
                  ? 'border-[#10B981]/25 text-[#172B27]'
                  : 'border-[#B7DFD1] text-[#004D40]'
              }`}
            >
              <CheckCircle2
                className={`h-3 w-3 shrink-0 ${
                  isBeautician ? 'text-[#10B981]' : 'text-[#00695C]'
                }`}
                strokeWidth={2.5}
                aria-hidden="true"
              />
              <span className="truncate max-w-[110px] sm:max-w-none">
                {program.statusLabel}
              </span>
            </span>

            {/* Top-Right Glossy Rose-Pink/Magenta FREE Pill for Beautician Training */}
            {program.highlightBadge === 'FREE' && (
              <span className="absolute top-2 right-2 z-10 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#FF6B6B] to-[#E85555] text-white font-display text-[9.5px] sm:text-[10.5px] font-extrabold tracking-wide shadow-[0_6px_14px_-3px_rgba(255,107,107,0.62)]">
                FREE
              </span>
            )}
          </div>

          {/* Overlapping Bottom-Right Circular White-Rimmed 2D Cartoon Medallion */}
          {isGtst && (
            <div className="pointer-events-none select-none absolute -bottom-4 right-1.5 z-20 h-[48px] w-[48px] sm:h-[56px] sm:w-[56px] rounded-full bg-gradient-to-br from-[#F2FBF7] via-[#E8F9F1] to-[#FFF0F0] ring-[2.5px] ring-white shadow-[0_8px_18px_-4px_rgba(0,105,92,0.3)] flex items-center justify-center p-1">
              <GtstPhotoCornerBooks className="h-full w-full" />
            </div>
          )}
          {isBeautician && (
            <div className="pointer-events-none select-none absolute -bottom-4 right-1.5 z-20 h-[48px] w-[48px] sm:h-[56px] sm:w-[56px] rounded-full bg-gradient-to-br from-[#FFF1F7] via-[#FFF0F0] to-[#E8F9F1] ring-[2.5px] ring-white shadow-[0_8px_18px_-4px_rgba(255,107,107,0.28)] flex items-center justify-center p-1">
              <BeauticianPhotoCornerKit className="h-full w-full" />
            </div>
          )}
        </div>

        {/* Category Label, Bold Title, Subtitle & Summary */}
        <div className="mt-3 pr-1">
          <p className="text-[10px] sm:text-[11px] font-bold tracking-[0.01em] text-[#00695C] leading-tight">
            {program.category}
          </p>
          <h3 className="font-display text-[14px] sm:text-[16px] font-extrabold leading-[1.18] tracking-[-0.02em] text-[#172B27] mt-1">
            {program.name}
          </h3>
          {program.subtitle && (
            <p className="text-[11px] sm:text-[12px] font-semibold text-[#004D40] mt-0.5 leading-snug line-clamp-2">
              {program.subtitle}
            </p>
          )}
          <p className="text-[11px] sm:text-[11.5px] leading-[1.45] text-[#526B65] mt-1.5 line-clamp-2">
            {program.summary}
          </p>
        </div>

        {/* Compact Scannable Key Info Strip */}
        <div className="mt-2.5 flex-1 flex flex-col justify-end">
          <div className="rounded-[13px] bg-[#F5FBF8] border border-[#DDEBE5] p-2 sm:p-2.5 space-y-1.5">
            {isGtst ? (
              <div className="flex flex-wrap items-center gap-1">
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#E8F9F1] text-[#004D40] text-[9.5px] sm:text-[10.5px] font-bold">
                  <GraduationCap className="h-3 w-3 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                  Classes 6–9
                </span>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#FEF3C7] text-[#B45309] text-[9.5px] sm:text-[10.5px] font-extrabold tabular-nums">
                  <Award className="h-3 w-3 shrink-0 text-[#F59E0B]" strokeWidth={2.3} aria-hidden="true" />
                  Up to ₹1,00,000
                </span>
              </div>
            ) : isBeautician ? (
              <div className="flex flex-wrap items-center gap-1">
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#FFF0F0] text-[#C93B3B] text-[9.5px] sm:text-[10.5px] font-bold">
                  <Users className="h-3 w-3 shrink-0 text-[#FF6B6B]" strokeWidth={2.2} aria-hidden="true" />
                  Age {beauticianAge ?? '18–28'}
                </span>
                <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-[#E8F9F1] text-[#004D40] text-[9.5px] sm:text-[10.5px] font-bold">
                  {beauticianQual ?? '10th & Above'}
                </span>
              </div>
            ) : null}

            {metaItems.length > 0 && (
              <dl className="space-y-1 pt-1 border-t border-[#DDEBE5]/90">
                {metaItems.map((item) => {
                  const DetailIcon = getDetailIcon(item.label);
                  return (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-1.5 text-[10px] sm:text-[11px]"
                    >
                      <dt className="flex items-center gap-1 text-[#307D73] font-medium min-w-0">
                        <DetailIcon
                          className={`h-3 w-3 shrink-0 ${
                            isBeautician ? 'text-[#FF6B6B]' : 'text-[#00695C]'
                          }`}
                          strokeWidth={2.2}
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.label}</span>
                      </dt>
                      <dd className="font-display font-extrabold text-[#172B27] tabular-nums whitespace-nowrap shrink-0">
                        {item.value}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            )}
          </div>
        </div>
      </div>

      {/* Responsive Bottom Action Buttons (stacked cleanly in narrow 2-col mobile, side-by-side on sm+) */}
      <div
        className={`relative z-10 mt-2.5 flex flex-col gap-1.5 ${
          hasActiveRegistration ? 'sm:grid sm:grid-cols-2 sm:gap-2' : ''
        }`}
      >
        {hasActiveRegistration && renderRegisterButton()}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onViewMore(program);
          }}
          className="w-full inline-flex items-center justify-center gap-1 min-h-[38px] sm:min-h-[42px] px-2.5 py-1.5 rounded-[12px] bg-white/95 border-[1.5px] border-[#00695C] font-display text-[11.5px] sm:text-[12px] font-bold text-[#004D40] whitespace-nowrap transition-all duration-150 hover:bg-[#F5FBF8] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
        >
          <Info className="h-3.5 w-3.5 shrink-0" strokeWidth={2.1} aria-hidden="true" />
          <span>View More</span>
        </button>
      </div>
    </article>
  );
};
