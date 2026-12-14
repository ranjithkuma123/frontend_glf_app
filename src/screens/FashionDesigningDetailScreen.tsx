import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Flag,
  GraduationCap,
  Info,
  Layers,
  Mail,
  Sparkles,
  Star,
  Target,
  type LucideIcon,
} from 'lucide-react';
import { FOUNDATION_IDENTITY } from '../data/foundation.ts';
import type { FoundationProgram } from '../types/foundation.ts';
import { FoundationOrganizerCard } from '../components/programs/FoundationOrganizerCard.tsx';
import { ProgramImage } from '../components/programs/ProgramImage.tsx';
import {
  FashionAboutSewingIllustration,
  FashionFocusIcon,
  FashionStudioBannerIllustration,
} from '../components/fashion/FashionDesigningArtwork.tsx';

export interface FashionDesigningDetailScreenProps {
  program: FoundationProgram;
  onBack: () => void;
}

const FOCUS_AREA_CARDS: readonly {
  title: string;
  kind: 'creativity' | 'skills' | 'garment' | 'expression';
  cardStyle: string;
}[] = [
  {
    title: 'Fashion Creativity',
    kind: 'creativity',
    cardStyle:
      'bg-gradient-to-br from-[#FFF6FA] via-white to-[#FFEAF4] border-[#F6D6E8]',
  },
  {
    title: 'Design Skills',
    kind: 'skills',
    cardStyle:
      'bg-gradient-to-br from-[#F3F8FF] via-white to-[#E8F2FF] border-[#D6E6FC]',
  },
  {
    title: 'Garment Concepts',
    kind: 'garment',
    cardStyle:
      'bg-gradient-to-br from-[#FFFDF6] via-white to-[#F2FBF7] border-[#D6ECE3]',
  },
  {
    title: 'Creative Expression',
    kind: 'expression',
    cardStyle:
      'bg-gradient-to-br from-[#F2FBF7] via-white to-[#FCECF6] border-[#E8F9F1]',
  },
];

const DETAIL_ROW_ICONS: Record<string, LucideIcon> = {
  Focus: Target,
  Learning: GraduationCap,
  Goal: Flag,
};

/**
 * Fashion Designing Program Details Screen (/programs/fashion-designing).
 * Preserves 100% of verified FOUNDATION_PROGRAMS data, exact editorial studio photograph,
 * 4 Key Focus Areas, 3 Program Details rows, honest unpublished registration notice,
 * Back to All Programs navigation, and official untouched FoundationOrganizerCard.
 */
export const FashionDesigningDetailScreen: React.FC<
  FashionDesigningDetailScreenProps
> = ({ program, onBack }) => {
  const hasActiveRegistration = program.registrationAvailable !== false;

  return (
    <div className="space-y-4 pb-2 animate-screen-enter">
      {/* 1. Premium Royal-Violet Fashion Designing Hero Banner */}
      <section
        aria-label="Fashion Designing overview"
        className="relative overflow-hidden rounded-[26px] p-4 text-white shadow-[0_18px_38px_-14px_rgba(0,105,92,0.5)]"
        style={{
          background:
            'linear-gradient(138deg, #004D40 0%, #00695C 50%, #00796B 100%)',
        }}
      >
        {/* Subtle luminous violet/pink aura */}
        <div
          className="pointer-events-none absolute -top-12 -right-10 h-36 w-36 rounded-full bg-[#FFE7F2]/20"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-16 -left-10 h-36 w-36 rounded-full bg-[#E6F5F3]/16"
          aria-hidden="true"
        />

        <div className="relative z-10">
          {/* Top Category Pill + Honest Status Pill */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#004D40] font-display text-[11px] font-extrabold tracking-[0.01em] shadow-[0_6px_16px_-6px_rgba(0,77,64,0.45)]">
              <span
                className="h-4 w-4 rounded-full bg-[#FBBF24] text-white inline-flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <Star className="h-2.5 w-2.5 fill-current" strokeWidth={2.5} />
              </span>
              <span>{program.category}</span>
            </span>

            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/18 border border-white/28 backdrop-blur-xs text-white font-display text-[10.5px] font-bold">
              {program.statusLabel}
            </span>
          </div>

          {/* Crisp Editorial Fashion Studio Photograph (exact existing project asset) */}
          <div className="mt-3 relative aspect-[16/10] w-full rounded-[18px] overflow-hidden border-[1.5px] border-white/35 bg-white/10 shadow-[0_12px_28px_-12px_rgba(0,77,64,0.55)]">
            <ProgramImage
              primarySrc={program.imagePath}
              fallbackSrc={program.fallbackImagePath}
              alt={program.imageAlt}
              iconKey={program.iconKey}
              accent={program.accent}
              className="w-full h-full object-cover object-center"
            />
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#004D40]/38 to-transparent"
              aria-hidden="true"
            />
          </div>

          {/* Title, Tagline Pill & Preserved Summary */}
          <div className="mt-3.5">
            <h2 className="font-display text-[24px] sm:text-[26px] font-extrabold tracking-tight leading-[1.08] drop-shadow-[0_2px_8px_rgba(0,77,64,0.35)]">
              <span className="text-white">FASHION </span>
              <span className="text-[#FFE66D]">DESIGNING</span>
            </h2>

            {program.subtitle && (
              <div className="mt-2.5 inline-block rounded-2xl bg-white/96 px-3.5 py-1.5 text-[#004D40] font-display text-[11.5px] sm:text-[12px] font-extrabold leading-snug shadow-[0_8px_18px_-8px_rgba(0,77,64,0.45)]">
                {program.subtitle}
              </div>
            )}

            <p className="mt-2.5 text-[12.5px] sm:text-[13px] leading-[1.5] text-[#E8F9F1] font-medium">
              {program.summary}
            </p>
          </div>
        </div>
      </section>

      {/* 2. About the Program Card with Animated Sewing Studio Illustration */}
      <section
        aria-label="About Fashion Designing"
        className="rounded-[24px] bg-white border border-[#DDEBE5] p-4 shadow-[0_10px_26px_-14px_rgba(0,105,92,0.16)]"
      >
        <div className="flex items-center justify-between gap-2.5">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5">
              <span
                className="h-9 w-9 rounded-full bg-[#FFE7F2] text-[#E83E9B] flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <Sparkles className="h-[18px] w-[18px]" strokeWidth={2.2} />
              </span>
              <h2 className="font-display text-[16px] font-extrabold text-[#172B27] tracking-tight">
                About the Program
              </h2>
            </div>

            <p className="mt-2.5 text-[12.5px] sm:text-[13px] leading-[1.5] text-[#35514B] font-medium">
              {program.summary}
            </p>
          </div>

          <FashionAboutSewingIllustration className="w-[106px] h-[84px] sm:w-[120px] sm:h-[92px]" />
        </div>
      </section>

      {/* 3. Key Focus Areas (4 Preserved Focus Cards with Animated Fashion Icons) */}
      <section aria-label="Key focus areas" className="space-y-3">
        <div className="flex items-center gap-2.5 px-0.5">
          <span
            className="h-9 w-9 rounded-xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <Layers className="h-[18px] w-[18px]" strokeWidth={2.2} />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-[16px] font-extrabold text-[#172B27] tracking-tight leading-tight">
              Key Focus Areas
            </h2>
            <p className="text-[12px] text-[#667873] font-medium mt-0.5">
              Core learning and creative themes of this initiative.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {FOCUS_AREA_CARDS.map((card) => (
            <article
              key={card.title}
              className={`rounded-[20px] border p-3 shadow-[0_8px_20px_-14px_rgba(0,105,92,0.16)] flex items-center gap-2.5 transition-transform duration-150 hover:-translate-y-0.5 ${card.cardStyle}`}
            >
              <FashionFocusIcon kind={card.kind} className="w-10 h-10 sm:w-11 sm:h-11" />
              <h3 className="font-display text-[12.5px] sm:text-[13px] font-extrabold text-[#172B27] leading-snug min-w-0">
                {card.title}
              </h3>
            </article>
          ))}
        </div>
      </section>

      {/* 4. Program Details (Exact 3 Verified Rows) */}
      <section aria-label="Program details" className="space-y-3">
        <div className="flex items-center gap-2.5 px-0.5">
          <span
            className="h-9 w-9 rounded-xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <ClipboardList className="h-[18px] w-[18px]" strokeWidth={2.2} />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-[16px] font-extrabold text-[#172B27] tracking-tight leading-tight">
              Program Details
            </h2>
            <p className="text-[12px] text-[#667873] font-medium mt-0.5">
              Verified initiative overview.
            </p>
          </div>
        </div>

        <div className="rounded-[24px] bg-white border border-[#DDEBE5] px-4 py-1.5 shadow-[0_10px_26px_-14px_rgba(0,105,92,0.16)] divide-y divide-[#E8F9F1]">
          {program.details.map((item) => {
            const RowIcon = DETAIL_ROW_ICONS[item.label] ?? Target;
            return (
              <div
                key={item.label}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 shrink-0">
                  <span
                    className="h-7 w-7 rounded-full bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <RowIcon className="h-3.5 w-3.5" strokeWidth={2.2} />
                  </span>
                  <span className="text-[13px] font-bold text-[#172B27]">
                    {item.label}
                  </span>
                </div>
                <span className="text-[13px] font-bold text-[#172B27] text-right leading-snug">
                  {item.value}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Creative Fashion Studio Banner Illustration */}
      <div className="rounded-[24px] bg-white border border-[#DDEBE5] p-1.5 shadow-[0_12px_28px_-14px_rgba(0,105,92,0.18)]">
        <FashionStudioBannerIllustration />
      </div>

      {/* 6. Registration Information & Back to All Programs */}
      <section
        aria-label="Registration information"
        className="rounded-[24px] bg-white border border-[#DDEBE5] p-4 shadow-[0_12px_28px_-14px_rgba(0,105,92,0.18)] space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="h-9 w-9 rounded-xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <ClipboardList className="h-[18px] w-[18px]" strokeWidth={2.2} />
            </span>
            <h2 className="font-display text-[16px] font-extrabold text-[#172B27] tracking-tight truncate">
              {hasActiveRegistration
                ? 'Official Enrollment'
                : 'Registration Information'}
            </h2>
          </div>

          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#E8F9F1] text-[#004D40] font-display text-[11px] font-bold shrink-0">
            {program.statusLabel}
          </span>
        </div>

        {/* Foundation legal identity notice */}
        <div className="rounded-[18px] bg-[#FFFDF6] border border-[#DDEBE5] p-3.5 flex items-start gap-2.5">
          <span
            className="h-6 w-6 rounded-full bg-white border border-[#B7DFD1] text-[#00695C] flex items-center justify-center shrink-0 mt-0.5"
            aria-hidden="true"
          >
            <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2.2} />
          </span>
          <p className="text-[12.5px] leading-[1.48] font-semibold text-[#172B27]">
            Conducted by {FOUNDATION_IDENTITY.organizationName} (
            {FOUNDATION_IDENTITY.legalIdentity}).
          </p>
        </div>

        {/* Dynamic Registration Action OR Preserved Honest Unpublished Notice */}
        {hasActiveRegistration &&
        program.registrationAction.type === 'external_url' ? (
          <a
            href={program.registrationAction.url}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-full font-display text-[14px] font-bold text-white bg-gradient-to-r from-[#00695C] to-[#004D40] shadow-[0_10px_22px_-8px_rgba(0,105,92,0.52)] transition-all duration-150 hover:brightness-105 active:scale-[0.98]"
          >
            <span>{program.registrationAction.label ?? 'Register Now'}</span>
            <ArrowRight className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
          </a>
        ) : hasActiveRegistration &&
          program.registrationAction.type === 'mailto' ? (
          <a
            href={`mailto:${program.registrationAction.email}?subject=${encodeURIComponent(
              program.registrationAction.subject,
            )}`}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-full font-display text-[14px] font-bold text-white bg-gradient-to-r from-[#00695C] to-[#004D40] shadow-[0_10px_22px_-8px_rgba(0,105,92,0.52)] transition-all duration-150 hover:brightness-105 active:scale-[0.98]"
          >
            <Mail className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
            <span>Register via Foundation Email</span>
          </a>
        ) : (
          program.registrationAction.type === 'route' &&
          program.registrationAction.note && (
            <div className="rounded-[18px] bg-[#FFFDF6] border border-[#DDEBE5] p-3.5 flex items-start gap-2.5">
              <span
                className="h-6 w-6 rounded-full bg-white border border-[#B7DFD1] text-[#00695C] flex items-center justify-center shrink-0 mt-0.5"
                aria-hidden="true"
              >
                <Info className="h-3.5 w-3.5" strokeWidth={2.2} />
              </span>
              <p className="text-[12.5px] leading-[1.48] font-semibold text-[#172B27]">
                {program.registrationAction.note}
              </p>
            </div>
          )
        )}

        <div className="pt-1 border-t border-[#E8F9F1]">
          <button
            type="button"
            onClick={onBack}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-full font-display text-[14px] font-bold text-white bg-gradient-to-r from-[#00695C] via-[#00695C] to-[#004D40] shadow-[0_12px_24px_-10px_rgba(0,105,92,0.58)] transition-all duration-150 hover:brightness-105 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={2.3} aria-hidden="true" />
            <span>Back to All Programs</span>
          </button>
        </div>
      </section>

      {/* 7. Official Organised By Card (untouched logo) */}
      <FoundationOrganizerCard />
    </div>
  );
};
