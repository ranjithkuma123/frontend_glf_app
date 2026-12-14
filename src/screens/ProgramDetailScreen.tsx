import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Info,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { FOUNDATION_IDENTITY } from '../data/foundation.ts';
import { GTST_AUTH_CONFIG } from '../data/gtstAuth.ts';
import {
  createGtstStudentLoginRequest,
  isInAppBrowserProgram,
  type InAppBrowserRequest,
} from '../services/inAppBrowserPolicy.ts';
import type { FoundationProgram } from '../types/foundation.ts';
import { ProgramImage } from '../components/programs/ProgramImage.tsx';
import {
  SecondaryButton,
  SectionHeader,
  StatusBadge,
} from '../components/ui/index.ts';

const PROGRAM_VISUAL_HIGHLIGHTS: Record<string, readonly string[]> = {
  'fashion-designing': [
    'Fashion Creativity',
    'Design Skills',
    'Garment Concepts',
    'Creative Expression',
  ],
};

export interface ProgramDetailScreenProps {
  program: FoundationProgram;
  onBack: () => void;
  onOpenInAppBrowser?: (request: InAppBrowserRequest) => void;
}

/**
 * Dedicated in-app Detailed Program Screen (/programs/:id).
 * Displays verified program overview, highlights, official external portal link
 * (when available), and honest enrollment status without inventing unverified
 * fees, eligibility, durations, or registration URLs.
 */
export const ProgramDetailScreen: React.FC<ProgramDetailScreenProps> = ({
  program,
  onBack,
  onOpenInAppBrowser,
}) => {
  const primaryLabel = program.registrationAction.label ?? 'Register Now';
  const useInAppBrowser =
    Boolean(onOpenInAppBrowser) && isInAppBrowserProgram(program.id);
  const visualHighlights = PROGRAM_VISUAL_HIGHLIGHTS[program.id] ?? [];
  const hasActiveRegistration = program.registrationAvailable !== false;

  return (
    <div className="space-y-5 pb-2 animate-screen-enter">
      {/* Hero Program Card */}
      <section className="rounded-[26px] bg-white border border-[#DDEBE5] p-4 shadow-[0_14px_34px_-16px_rgba(0,105,92,0.18)]">
        <div className="relative aspect-[16/10] w-full rounded-[18px] overflow-hidden bg-[#F5FBF8] border border-[#DDEBE5]/70">
          <ProgramImage
            primarySrc={program.imagePath}
            fallbackSrc={program.fallbackImagePath}
            alt={program.imageAlt}
            iconKey={program.iconKey}
            accent={program.accent}
          />
          {program.highlightBadge === 'FREE' && (
            <span className="absolute top-3 left-3 px-3 py-1 rounded-xl bg-[#16834A] text-white font-display text-[11.5px] font-extrabold tracking-wide shadow-[0_6px_14px_-4px_rgba(36,168,117,0.65)]">
              FREE COURSE
            </span>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 flex-wrap">
          <span className="text-[12px] font-bold text-[#00695C] tracking-wide">
            {program.category}
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            <StatusBadge label={program.statusLabel} variant={program.status} />
            {program.highlightBadge && program.highlightBadge !== 'FREE' && (
              <StatusBadge label={program.highlightBadge} variant="active" />
            )}
          </div>
        </div>

        <h2 className="font-display text-[21px] font-bold leading-snug text-[#172B27] mt-2">
          {program.name}
        </h2>
        {program.subtitle && (
          <p className="text-[13px] font-semibold text-[#00695C] mt-0.5">
            {program.subtitle}
          </p>
        )}

        <p className="text-[14px] leading-relaxed text-[#667873] mt-2.5">
          {program.summary}
        </p>
      </section>

      {/* Initiative Highlights (when available, e.g., Fashion Designing) */}
      {visualHighlights.length > 0 && (
        <section aria-label="Program highlights">
          <SectionHeader
            title="Key Focus Areas"
            subtitle="Core learning and creative themes of this initiative"
            className="mb-3"
          />
          <div className="grid grid-cols-2 gap-2.5">
            {visualHighlights.map((highlight) => (
              <div
                key={highlight}
                className="rounded-[20px] bg-white border border-[#DDEBE5] p-3.5 shadow-[0_8px_22px_-14px_rgba(0,105,92,0.14)] flex items-center gap-2.5"
              >
                <span
                  className="h-8 w-8 rounded-xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <CheckCircle2 className="h-4 w-4" strokeWidth={2.2} />
                </span>
                <span className="font-display text-[13px] font-bold text-[#172B27] leading-snug">
                  {highlight}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Structured Program Information */}
      <section aria-label="Program details">
        <SectionHeader
          title="Program Details"
          subtitle="Verified initiative overview"
          className="mb-3"
        />
        <div className="rounded-[24px] bg-white border border-[#DDEBE5] px-4 py-1.5 shadow-[0_10px_26px_-16px_rgba(0,105,92,0.14)] divide-y divide-[#FFFDF6]">
          {program.details.map((item) => (
            <div
              key={item.label}
              className="py-3 flex items-center justify-between gap-3"
            >
              <span className="text-[13px] text-[#667873]">{item.label}</span>
              <span className="text-[13.5px] font-semibold text-[#172B27] text-right tabular-nums">
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Registration & Official Portal Actions */}
      <section
        aria-label="Registration options"
        className="rounded-[24px] bg-white border border-[#DDEBE5] p-4 shadow-[0_10px_26px_-16px_rgba(0,105,92,0.14)] space-y-3"
      >
        <div className="flex items-start gap-2.5">
          <span className="h-9 w-9 rounded-xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0">
            <ShieldCheck className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-display text-[15px] font-bold text-[#172B27]">
              {hasActiveRegistration ? 'Official Enrollment' : 'Registration Information'}
            </h3>
            <p className="text-[12.5px] leading-relaxed text-[#667873] mt-0.5">
              Conducted by {FOUNDATION_IDENTITY.organizationName} (
              {FOUNDATION_IDENTITY.legalIdentity}).
            </p>
          </div>
        </div>

        {hasActiveRegistration &&
          program.registrationAction.type === 'external_url' &&
          (useInAppBrowser && isInAppBrowserProgram(program.id) ? (
            <button
              type="button"
              onClick={() =>
                onOpenInAppBrowser?.({
                  url:
                    program.registrationAction.type === 'external_url'
                      ? program.registrationAction.url
                      : '',
                  title: `${program.name} Registration`,
                  programId: program.id as
                    | 'gtst-plus'
                    | 'beautician-training'
                    | 'rangavallika',
                })
              }
              className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-2xl font-display text-[14px] font-semibold text-white bg-gradient-to-br from-[#00695C] to-[#004D40] shadow-[0_10px_22px_-8px_rgba(0,105,92,0.5)] transition-all duration-150 hover:brightness-105 active:scale-[0.98]"
            >
              <span>{primaryLabel}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
            </button>
          ) : (
            <a
              href={program.registrationAction.url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-2xl font-display text-[14px] font-semibold text-white bg-gradient-to-br from-[#00695C] to-[#004D40] shadow-[0_10px_22px_-8px_rgba(0,105,92,0.5)] transition-all duration-150 hover:brightness-105 active:scale-[0.98]"
            >
              <span>{primaryLabel}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
            </a>
          ))}

        {hasActiveRegistration && program.registrationAction.type === 'mailto' && (
          <a
            href={`mailto:${program.registrationAction.email}?subject=${encodeURIComponent(
              program.registrationAction.subject,
            )}`}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-2xl font-display text-[14px] font-semibold text-white bg-gradient-to-br from-[#00695C] to-[#004D40] shadow-[0_10px_22px_-8px_rgba(0,105,92,0.5)] transition-all duration-150 hover:brightness-105 active:scale-[0.98]"
          >
            <Mail className="h-4 w-4" strokeWidth={2.1} aria-hidden="true" />
            <span>Register via Foundation Email</span>
          </a>
        )}

        {hasActiveRegistration &&
          program.id === 'gtst-plus' &&
          onOpenInAppBrowser && (
            <button
              type="button"
              onClick={() =>
                onOpenInAppBrowser(
                  createGtstStudentLoginRequest(
                    GTST_AUTH_CONFIG.studentLoginPortalUrl,
                  ),
                )
              }
              className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-2xl font-display text-[14px] font-semibold text-white bg-gradient-to-br from-[#00695C] to-[#004D40] shadow-[0_10px_22px_-8px_rgba(0,105,92,0.5)] transition-all duration-150 hover:brightness-105 active:scale-[0.98]"
            >
              <span>{primaryLabel}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
            </button>
          )}

        {program.registrationAction.type === 'route' &&
          program.id !== 'gtst-plus' && (
            <div className="rounded-2xl bg-[#F5FBF8] border border-[#DDEBE5] p-3.5 flex items-start gap-2.5">
              <Info
                className="h-4 w-4 text-[#00695C] shrink-0 mt-0.5"
                strokeWidth={2.1}
                aria-hidden="true"
              />
              <p className="text-[13px] leading-relaxed text-[#172B27]">
                {program.registrationAction.note}
              </p>
            </div>
          )}

        {program.viewMoreAction.type === 'external_url' &&
          (useInAppBrowser && isInAppBrowserProgram(program.id) ? (
            <button
              type="button"
              onClick={() =>
                onOpenInAppBrowser?.({
                  url:
                    program.viewMoreAction.type === 'external_url'
                      ? program.viewMoreAction.url
                      : '',
                  title: program.name,
                  programId: program.id as
                    | 'gtst-plus'
                    | 'beautician-training'
                    | 'rangavallika',
                })
              }
              className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-2xl bg-white border-[1.5px] border-[#00695C] font-display text-[13.5px] font-semibold text-[#00695C] transition-colors hover:bg-[#F5FBF8] active:scale-[0.98]"
            >
              <span>Visit Official Program Page</span>
              <ExternalLink className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
          ) : (
            <a
              href={program.viewMoreAction.url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-2xl bg-white border-[1.5px] border-[#00695C] font-display text-[13.5px] font-semibold text-[#00695C] transition-colors hover:bg-[#F5FBF8] active:scale-[0.98]"
            >
              <span>Visit Official Program Page</span>
              <ExternalLink className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </a>
          ))}

        <SecondaryButton
          fullWidth
          tone="lavender"
          onClick={onBack}
          leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
        >
          Back to All Programs
        </SecondaryButton>
      </section>
    </div>
  );
};
