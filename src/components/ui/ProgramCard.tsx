import React from 'react';
import {
  ArrowRight,
  Award,
  Calendar,
  ChevronRight,
  Clock,
  FlaskConical,
  Flower2,
  GraduationCap,
  Info,
  Mail,
  Palette,
  Scissors,
  Sparkles,
  Trophy,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { GTST_AUTH_CONFIG } from '../../data/gtstAuth.ts';
import {
  createGtstStudentLoginRequest,
  isInAppBrowserProgram,
  type InAppBrowserRequest,
} from '../../services/inAppBrowserPolicy.ts';
import type { FoundationProgram, ProgramIconKey } from '../../types/foundation.ts';
import { ProgramImage } from '../programs/ProgramImage.tsx';
import { StatusBadge } from './StatusBadge.tsx';

const PROGRAM_ICONS: Record<ProgramIconKey, LucideIcon> = {
  gtst: Trophy,
  beautician: Scissors,
  rangavallika: Flower2,
  teachers: GraduationCap,
  science: FlaskConical,
  fashion: Palette,
};

/**
 * Official per-program secondary accents from the Give Laurels Foundation palette:
 * - GTST+: Deep Teal (#00695C)
 * - Teachers Academy: Emerald Green (#16834A)
 * - Science Project: Amber (#FFC107)
 * - Fashion Designing: Magenta (#E83E8C)
 * - Beautician Training: Coral (#FF6B6B)
 * - Rangavallika: Orange (#F47B20)
 */
const PROGRAM_ACCENT_STYLES: Record<
  ProgramIconKey,
  {
    bg: string;
    text: string;
    icon: string;
    kicker: string;
    subtitle: string;
    accentBar: string;
  }
> = {
  gtst: {
    bg: 'bg-[#E8F9F1]',
    text: 'text-[#004D40]',
    icon: 'text-[#00695C]',
    kicker: 'text-[#00695C]',
    subtitle: 'text-[#004D40]',
    accentBar: 'bg-[#00695C]',
  },
  teachers: {
    bg: 'bg-[#E8F9F1]',
    text: 'text-[#116337]',
    icon: 'text-[#16834A]',
    kicker: 'text-[#16834A]',
    subtitle: 'text-[#116337]',
    accentBar: 'bg-[#16834A]',
  },
  science: {
    bg: 'bg-[#FFF8E1]',
    text: 'text-[#7A5200]',
    icon: 'text-[#D49600]',
    kicker: 'text-[#B47B00]',
    subtitle: 'text-[#7A5200]',
    accentBar: 'bg-[#FFC107]',
  },
  fashion: {
    bg: 'bg-[#FDECF5]',
    text: 'text-[#9B1D58]',
    icon: 'text-[#E83E8C]',
    kicker: 'text-[#D02B78]',
    subtitle: 'text-[#9B1D58]',
    accentBar: 'bg-[#E83E8C]',
  },
  beautician: {
    bg: 'bg-[#FFF0F0]',
    text: 'text-[#B32D2D]',
    icon: 'text-[#FF6B6B]',
    kicker: 'text-[#D94343]',
    subtitle: 'text-[#B32D2D]',
    accentBar: 'bg-[#FF6B6B]',
  },
  rangavallika: {
    bg: 'bg-[#FFF3E8]',
    text: 'text-[#9E4606]',
    icon: 'text-[#F47B20]',
    kicker: 'text-[#D4620D]',
    subtitle: 'text-[#9E4606]',
    accentBar: 'bg-[#F47B20]',
  },
};

function getDetailIcon(label: string): LucideIcon {
  const lower = label.toLowerCase();
  if (lower.includes('date') || lower.includes('exam') || lower.includes('opens') || lower.includes('closes')) {
    return Calendar;
  }
  if (lower.includes('duration')) return Clock;
  if (lower.includes('eligibility') || lower.includes('open for') || lower.includes('seats') || lower.includes('age')) {
    return Users;
  }
  if (lower.includes('reward') || lower.includes('recognition') || lower.includes('qualification') || lower.includes('fee')) {
    return Award;
  }
  if (lower.includes('theme') || lower.includes('focus') || lower.includes('goal') || lower.includes('learning')) {
    return Sparkles;
  }
  return Info;
}

export interface ProgramCardProps {
  program: FoundationProgram;
  compact?: boolean;
  onSelect?: (program: FoundationProgram) => void;
  onViewMore?: (program: FoundationProgram) => void;
  onRegister?: (program: FoundationProgram) => void;
  onOpenInAppBrowser?: (request: InAppBrowserRequest) => void;
}

/**
 * Unified education-platform ProgramCard styled with the official Deep Teal,
 * Mint Green, Off White, and per-program secondary accents.
 */
export const ProgramCard: React.FC<ProgramCardProps> = ({
  program,
  compact = false,
  onSelect,
  onViewMore,
  onRegister,
  onOpenInAppBrowser,
}) => {
  const Icon = PROGRAM_ICONS[program.iconKey];
  const accent = PROGRAM_ACCENT_STYLES[program.iconKey];

  if (compact) {
    return (
      <button
        type="button"
        onClick={() => onSelect?.(program)}
        className="w-full text-left rounded-[22px] bg-white p-4 border border-[#DDEBE5] shadow-[0_8px_24px_-14px_rgba(0,77,64,0.14)] transition-all duration-150 hover:border-[#B7DFD1] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
      >
        <div className="flex items-start gap-3.5">
          <div
            className={`h-12 w-12 rounded-2xl shrink-0 flex items-center justify-center ${accent.bg} ${accent.icon}`}
          >
            <Icon className="h-[22px] w-[22px]" strokeWidth={2} aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-display text-[15px] font-bold leading-snug text-[#172B27] truncate">
                  {program.name}
                </h3>
                <p className="text-[12px] font-medium text-[#667873] mt-0.5 truncate">
                  {program.category} · {program.focusArea}
                </p>
              </div>
              <span
                className="h-8 w-8 rounded-xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={2.2} />
              </span>
            </div>
          </div>
        </div>
      </button>
    );
  }

  const isScheduleList = program.details.length >= 5;
  const isGtst = program.id === 'gtst-plus';
  const primaryLabel = program.registrationAction.label ?? 'Register Now';
  const hasActiveRegistration = program.registrationAvailable !== false;

  const handleCardOpen = () => {
    (onViewMore ?? onSelect)?.(program);
  };

  const renderPrimaryCta = () => {
    const baseClasses =
      'inline-flex items-center justify-center gap-1.5 min-h-[46px] px-4 py-2.5 rounded-[14px] font-display text-[13px] font-bold text-white whitespace-nowrap bg-gradient-to-br from-[#00796B] via-[#00695C] to-[#004D40] shadow-[0_10px_20px_-8px_rgba(0,105,92,0.46)] transition-all duration-150 hover:brightness-105 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]';

    if (program.id === 'gtst-plus' && onOpenInAppBrowser) {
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
          className={baseClasses}
        >
          <span>{primaryLabel}</span>
          <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.3} aria-hidden="true" />
        </button>
      );
    }

    if (program.registrationAction.type === 'external_url') {
      if (onOpenInAppBrowser && isInAppBrowserProgram(program.id)) {
        const targetUrl = program.registrationAction.url;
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
            className={baseClasses}
          >
            <span>{primaryLabel}</span>
            <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.3} aria-hidden="true" />
          </button>
        );
      }

      return (
        <a
          href={program.registrationAction.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className={baseClasses}
        >
          <span>{primaryLabel}</span>
          <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.3} aria-hidden="true" />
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
          className={baseClasses}
        >
          <Mail className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
          <span>{primaryLabel}</span>
        </a>
      );
    }

    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          (onRegister ?? onViewMore ?? onSelect)?.(program);
        }}
        className={baseClasses}
      >
        <span>{primaryLabel}</span>
        <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.3} aria-hidden="true" />
      </button>
    );
  };

  return (
    <article className="h-full flex flex-col justify-between rounded-[24px] bg-white border border-[#DDEBE5] p-4 shadow-[0_10px_28px_-14px_rgba(0,77,64,0.14)] transition-all duration-150 hover:border-[#B7DFD1]">
      {/* Clickable card media + overview opens detailed program screen */}
      <div
        role="button"
        tabIndex={0}
        onClick={handleCardOpen}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleCardOpen();
          }
        }}
        aria-label={`View details for ${program.name}`}
        className="group cursor-pointer rounded-[18px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
      >
        {/* Proportional 16:9 Program Image */}
        <div className="relative aspect-[16/9] w-full rounded-[16px] overflow-hidden bg-[#F2FBF7] border border-[#DDEBE5]">
          <ProgramImage
            primarySrc={program.imagePath}
            fallbackSrc={program.fallbackImagePath}
            alt={program.imageAlt}
            iconKey={program.iconKey}
            accent={program.accent}
            className={`transition-transform duration-300 group-hover:scale-[1.02] ${
              program.id === 'beautician-training' ? 'object-top' : ''
            }`}
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#004D40]/25 to-transparent"
            aria-hidden="true"
          />

          {program.highlightBadge === 'FREE' && (
            <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-xl bg-[#FFC107] text-[#004D40] font-display text-[10.5px] font-extrabold tracking-wide shadow-[0_6px_14px_-4px_rgba(0,77,64,0.35)]">
              FREE
            </span>
          )}
        </div>

        {/* Category Kicker & Status Row */}
        <div className="mt-3.5 flex items-center justify-between gap-2 flex-wrap">
          <span className={`inline-flex items-center gap-1.5 text-[11.5px] font-bold tracking-[0.01em] truncate ${accent.kicker}`}>
            <span className={`h-2 w-2 rounded-full shrink-0 ${accent.accentBar}`} aria-hidden="true" />
            <span className="truncate">{program.category}</span>
          </span>
          <StatusBadge label={program.statusLabel} variant={program.status} />
        </div>

        {/* Program Title, Subtitle & Description */}
        <div className="mt-2">
          <h3 className="font-display text-[17px] font-extrabold leading-[1.26] tracking-[-0.015em] text-[#172B27]">
            {program.name}
          </h3>
          {program.subtitle && (
            <p className={`text-[12.5px] font-semibold mt-0.5 leading-snug ${accent.subtitle}`}>
              {program.subtitle}
            </p>
          )}
          <p className="text-[13px] leading-[1.55] text-[#667873] mt-1.5">
            {program.summary}
          </p>
        </div>

        {/* Structured Info Grid */}
        <div className="mt-3.5 rounded-[16px] bg-[#F5FBF8] border border-[#DDEBE5] p-3.5 space-y-2.5">
          {isGtst && (
            <div className="flex items-start gap-2.5 pb-2.5 border-b border-[#DDEBE5]">
              <span
                className="h-8 w-8 rounded-xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0 mt-0.5"
                aria-hidden="true"
              >
                <GraduationCap className="h-4 w-4" strokeWidth={2.2} />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-[#667873] leading-none">
                  Eligibility & Merit Support
                </p>
                <p className="font-display text-[13px] font-bold text-[#172B27] mt-1 leading-snug tabular-nums">
                  Classes 6–9 Students · Scholarships up to ₹1,00,000
                </p>
              </div>
            </div>
          )}

          {isScheduleList ? (
            <dl className="divide-y divide-[#DDEBE5]/90">
              {program.details.map((item) => (
                <div
                  key={item.label}
                  className="py-1.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2"
                >
                  <dt className="flex items-center gap-1.5 text-[12px] text-[#667873] min-w-0">
                    <Calendar
                      className={`h-3.5 w-3.5 shrink-0 ${accent.icon}`}
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                  </dt>
                  <dd className="font-display text-[12px] font-bold text-[#172B27] tabular-nums whitespace-nowrap shrink-0">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5">
              {program.details.map((item, idx) => {
                const DetailIcon = getDetailIcon(item.label);
                const spanTwo =
                  program.details.length % 2 === 1 && idx === program.details.length - 1;
                return (
                  <div
                    key={item.label}
                    className={`min-w-0 ${spanTwo ? 'col-span-2 pt-2 border-t border-[#DDEBE5]/80' : ''}`}
                  >
                    <dt className="flex items-center gap-1 text-[11px] font-medium text-[#667873]">
                      <DetailIcon
                        className={`h-3.5 w-3.5 shrink-0 ${accent.icon}`}
                        strokeWidth={2.1}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </dt>
                    <dd className="font-display text-[12.5px] font-bold text-[#172B27] mt-0.5 leading-snug tabular-nums">
                      {item.value}
                    </dd>
                  </div>
                );
              })}
            </dl>
          )}
        </div>
      </div>

      {/* Responsive Independent Action Buttons */}
      <div
        className={`mt-4 pt-3.5 border-t border-[#DDEBE5] grid gap-2.5 ${
          hasActiveRegistration
            ? 'grid-cols-1 min-[335px]:grid-cols-2'
            : 'grid-cols-1'
        }`}
      >
        {hasActiveRegistration && renderPrimaryCta()}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            (onViewMore ?? onSelect)?.(program);
          }}
          className="inline-flex items-center justify-center gap-1.5 min-h-[46px] px-4 py-2.5 rounded-[14px] bg-[#E8F9F1] border border-[#B7DFD1] font-display text-[13px] font-bold text-[#004D40] whitespace-nowrap transition-all duration-150 hover:bg-[#D5F2E4] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
        >
          <span>View More</span>
          {!hasActiveRegistration && (
            <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
          )}
        </button>
      </div>
    </article>
  );
};
